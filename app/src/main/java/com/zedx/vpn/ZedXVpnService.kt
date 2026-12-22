package com.zedx.vpn

import android.app.Notification
import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.PendingIntent
import android.app.Service
import android.content.Context
import android.content.Intent
import android.content.pm.ServiceInfo
import android.net.VpnService
import android.os.Build
import android.os.Handler
import android.os.Looper
import android.os.ParcelFileDescriptor
import org.json.JSONObject
import zedxcore.DialerController
import zedxcore.Zedxcore
import java.io.File
import java.util.concurrent.Executors
import java.util.concurrent.ScheduledExecutorService
import java.util.concurrent.TimeUnit

/** Real VPN service: Xray-core tun inbound attached to the Android VpnService file descriptor. */
class ZedXVpnService : VpnService() {

    companion object {
        const val ACTION_CONNECT = "com.zedx.vpn.action.CONNECT"
        const val ACTION_DISCONNECT = "com.zedx.vpn.action.DISCONNECT"
        const val EXTRA_LOCATION = "location"
        const val EXTRA_PROTOCOL = "protocol"
        const val EXTRA_DNS = "dns"
        const val EXTRA_MTU = "mtu"
        const val EXTRA_ADBLOCK = "adblock"
        const val EXTRA_EXCLUDED = "excluded"
        private const val CHANNEL_ID = "zedx_vpn"
        private const val NOTIFICATION_ID = 1
        private const val MAX_ATTEMPTS = 6

        fun start(ctx: Context, args: ConnectArgs) {
            val intent = Intent(ctx, ZedXVpnService::class.java)
                .setAction(ACTION_CONNECT)
                .putExtra(EXTRA_LOCATION, args.location)
                .putExtra(EXTRA_PROTOCOL, args.protocol)
                .putExtra(EXTRA_DNS, args.dns)
                .putExtra(EXTRA_MTU, args.mtu)
                .putExtra(EXTRA_ADBLOCK, args.adBlock)
                .putExtra(EXTRA_EXCLUDED, args.excluded.toTypedArray())
            if (Build.VERSION.SDK_INT >= 26) ctx.startForegroundService(intent) else ctx.startService(intent)
        }

        fun stop(ctx: Context) {
            try {
                ctx.startService(Intent(ctx, ZedXVpnService::class.java).setAction(ACTION_DISCONNECT))
            } catch (_: Exception) {
            }
        }
    }

    private val worker = Executors.newSingleThreadExecutor()
    private val main = Handler(Looper.getMainLooper())
    private var poller: ScheduledExecutorService? = null
    private var tun: ParcelFileDescriptor? = null
    private var running = false

    private val protector = object : DialerController {
        override fun protectFd(fd: Long): Boolean = protect(fd.toInt())
    }

    override fun onCreate() {
        super.onCreate()
        createChannel()
        Zedxcore.setAssetDir(File(filesDir, "xray").absolutePath)
    }

    private fun createChannel() {
        if (Build.VERSION.SDK_INT < 26) return
        val manager = getSystemService(NotificationManager::class.java) ?: return
        if (manager.getNotificationChannel(CHANNEL_ID) != null) return
        val channel = NotificationChannel(CHANNEL_ID, getString(R.string.vpn_channel_name), NotificationManager.IMPORTANCE_LOW)
        channel.setShowBadge(false)
        manager.createNotificationChannel(channel)
    }

    private fun buildNotification(text: String): Notification {
        val launch = packageManager.getLaunchIntentForPackage(packageName)
        val contentIntent = if (launch != null) {
            PendingIntent.getActivity(this, 0, launch, PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE)
        } else null
        val builder = if (Build.VERSION.SDK_INT >= 26) Notification.Builder(this, CHANNEL_ID) else Notification.Builder(this)
        builder.setSmallIcon(R.drawable.ic_stat)
            .setContentTitle("ZedX")
            .setContentText(text)
            .setOngoing(true)
            .setOnlyAlertOnce(true)
        if (contentIntent != null) builder.setContentIntent(contentIntent)
        return builder.build()
    }

    private fun goForeground(text: String) {
        val notification = buildNotification(text)
        if (Build.VERSION.SDK_INT >= 34) {
            startForeground(NOTIFICATION_ID, notification, ServiceInfo.FOREGROUND_SERVICE_TYPE_SPECIAL_USE)
        } else {
            startForeground(NOTIFICATION_ID, notification)
        }
    }

    private fun stopForegroundNow() {
        stopForeground(STOP_FOREGROUND_REMOVE)
    }

    override fun onStartCommand(intent: Intent?, flags: Int, startId: Int): Int {
        when (intent?.action) {
            ACTION_DISCONNECT -> {
                worker.execute {
                    teardownInternal()
                    VpnState.status = "disconnected"
                    VpnState.error = null
                    VpnState.errorDetail = null
                    main.post {
                        stopForegroundNow()
                        stopSelf()
                    }
                }
                return START_NOT_STICKY
            }
            ACTION_CONNECT -> {
                val args = ConnectArgs(
                    location = intent.getStringExtra(EXTRA_LOCATION) ?: "",
                    protocol = intent.getStringExtra(EXTRA_PROTOCOL) ?: "auto",
                    dns = intent.getStringExtra(EXTRA_DNS)?.ifBlank { "1.1.1.1" } ?: "1.1.1.1",
                    mtu = intent.getIntExtra(EXTRA_MTU, 1500).coerceIn(1280, 1500),
                    adBlock = intent.getBooleanExtra(EXTRA_ADBLOCK, true),
                    excluded = intent.getStringArrayExtra(EXTRA_EXCLUDED)?.toList() ?: emptyList()
                )
                goForeground("در حال اتصال…")
                worker.execute { connect(args) }
                return START_NOT_STICKY
            }
        }
        return START_NOT_STICKY
    }

    private fun connect(args: ConnectArgs) {
        teardownInternal()
        VpnState.status = "connecting"
        VpnState.error = null
        VpnState.errorDetail = null
        VpnState.location = args.location.ifEmpty { null }
        VpnState.serverJson = null
        VpnState.seconds = 0
        VpnState.rx = 0
        VpnState.tx = 0

        val location = args.location.ifEmpty { null }
        val candidates = Catalog.candidates(location, args.protocol).take(MAX_ATTEMPTS)
        if (candidates.isEmpty()) {
            fail("noServers", null)
            return
        }
        VpnState.attemptTotal = candidates.size
        val hasGeosite = File(filesDir, "xray/geosite.dat").exists()
        var detail: String? = null

        for ((index, entry) in candidates.withIndex()) {
            if (VpnState.status != "connecting") return
            VpnState.attempt = index + 1
            val outbound = Catalog.outboundFor(entry)
            if (outbound == null) {
                detail = "convertFailed"
                continue
            }
            val config = XrayEngine.buildConfig(outbound, args.dns, args.mtu, args.adBlock, hasGeosite)
            val pfd = establishTun(args)
            if (pfd == null) {
                fail("vpnDenied", null)
                return
            }
            Zedxcore.setTunFd(pfd.fd.toLong())
            Zedxcore.registerDialerController(protector)
            val error = Zedxcore.run(config)
            if (error.isNotEmpty()) {
                detail = error
                Zedxcore.stop()
                closeQuietly(pfd)
                continue
            }
            try {
                Thread.sleep(450)
            } catch (_: InterruptedException) {
            }
            if (!Zedxcore.running()) {
                detail = "coreStopped"
                Zedxcore.stop()
                closeQuietly(pfd)
                continue
            }
            tun = pfd
            running = true
            Zedxcore.resetTraffic()
            VpnState.status = "connected"
            VpnState.seconds = 0
            VpnState.rx = 0
            VpnState.tx = 0
            VpnState.serverJson = JSONObject()
                .put("id", entry.id)
                .put("remark", entry.remark)
                .put("protocol", entry.protocol)
                .put("host", entry.host)
                .put("port", entry.port)
                .put("code", entry.code)
                .put("countryFa", Countries.name(entry.code, true))
                .put("countryEn", Countries.name(entry.code, false))
                .put("num", Countries.num(entry.code))
                .put("delay", entry.delay)
                .toString()
            val title = entry.remark.ifBlank { entry.protocol + " · " + Countries.name(entry.code, true) }
            main.post { goForeground(title) }
            startPoller()
            return
        }
        fail("allFailed", detail)
    }

    private fun establishTun(args: ConnectArgs): ParcelFileDescriptor? {
        return try {
            val builder = Builder()
                .setSession("ZedX")
                .setMtu(args.mtu)
                .addAddress("172.19.0.1", 30)
                .addAddress("fdfe:dcba:9876::1", 126)
                .addRoute("0.0.0.0", 0)
                .addRoute("::", 0)
                .addDnsServer(XrayEngine.dnsIp(args.dns))
            try {
                builder.addDisallowedApplication(packageName)
            } catch (_: Exception) {
            }
            for (pkg in args.excluded) {
                if (pkg == packageName) continue
                try {
                    builder.addDisallowedApplication(pkg)
                } catch (_: Exception) {
                }
            }
            builder.establish()
        } catch (_: Exception) {
            null
        }
    }

    private fun startPoller() {
        stopPoller()
        val scheduler = Executors.newSingleThreadScheduledExecutor()
        poller = scheduler
        scheduler.scheduleAtFixedRate({
            try {
                if (!running) return@scheduleAtFixedRate
                if (!Zedxcore.running()) {
                    worker.execute {
                        teardownInternal()
                        VpnState.status = "disconnected"
                        VpnState.error = "connectionLost"
                        main.post {
                            stopForegroundNow()
                            stopSelf()
                        }
                    }
                    return@scheduleAtFixedRate
                }
                val traffic = JSONObject(Zedxcore.traffic())
                VpnState.seconds += 1
                VpnState.rx = traffic.optLong("down")
                VpnState.tx = traffic.optLong("up")
            } catch (_: Exception) {
            }
        }, 1, 1, TimeUnit.SECONDS)
    }

    private fun stopPoller() {
        try {
            poller?.shutdownNow()
        } catch (_: Exception) {
        }
        poller = null
    }

    private fun fail(reason: String, detail: String?) {
        teardownInternal()
        VpnState.status = "disconnected"
        VpnState.error = reason
        VpnState.errorDetail = detail
        main.post {
            stopForegroundNow()
            stopSelf()
        }
    }

    /** Stops Xray and closes the TUN. Keeps the last traffic values for the UI. */
    private fun teardownInternal() {
        stopPoller()
        if (running) {
            VpnState.lastRx = VpnState.rx
            VpnState.lastTx = VpnState.tx
            VpnState.lastSeconds = VpnState.seconds
            VpnState.lastLocation = VpnState.location
            VpnState.lastServerJson = VpnState.serverJson
        }
        running = false
        try {
            Zedxcore.stop()
        } catch (_: Exception) {
        }
        tun?.let { closeQuietly(it) }
        tun = null
    }

    private fun closeQuietly(pfd: ParcelFileDescriptor) {
        try {
            pfd.close()
        } catch (_: Exception) {
        }
    }

    override fun onRevoke() {
        worker.execute {
            teardownInternal()
            VpnState.status = "disconnected"
            VpnState.error = "revoked"
            main.post {
                stopForegroundNow()
                stopSelf()
            }
        }
        super.onRevoke()
    }

    override fun onDestroy() {
        teardownInternal()
        if (VpnState.status != "disconnected") VpnState.status = "disconnected"
        worker.shutdownNow()
        super.onDestroy()
    }
}
