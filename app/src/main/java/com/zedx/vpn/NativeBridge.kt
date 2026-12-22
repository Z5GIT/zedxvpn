package com.zedx.vpn

import android.content.Context
import android.content.Intent
import android.net.VpnService
import android.os.Build
import android.webkit.JavascriptInterface
import org.json.JSONArray
import org.json.JSONObject
import zedxcore.Zedxcore
import java.net.InetAddress
import java.util.concurrent.ConcurrentHashMap

/** Methods the Web UI calls through window.ZedXNative. */
class NativeBridge(private val activity: MainActivity) {
    private val ctx: Context = activity.applicationContext
    private val geoCache = ConcurrentHashMap<String, String>()

    @Volatile
    private var appsCache: String? = null

    @JavascriptInterface
    fun getAppInfo(): String {
        val json = JSONObject()
            .put("version", UpdateManager.appVersion(ctx))
            .put("versionCode", UpdateManager.appVersionCode(ctx))
            .put("device", (Build.MANUFACTURER + " " + Build.MODEL).trim())
            .put("android", Build.VERSION.RELEASE)
            .put("repo", UpdateManager.REPO)
        val xray = try {
            Zedxcore.xrayVersion()
        } catch (_: Throwable) {
            ""
        }
        json.put("xray", xray)
        return json.toString()
    }

    @JavascriptInterface
    fun getState(): String {
        val json = JSONObject()
            .put("status", VpnState.status)
            .put("seconds", VpnState.seconds)
            .put("rx", VpnState.rx)
            .put("tx", VpnState.tx)
            .put("lastRx", VpnState.lastRx)
            .put("lastTx", VpnState.lastTx)
            .put("lastSeconds", VpnState.lastSeconds)
            .put("attempt", VpnState.attempt)
            .put("attemptTotal", VpnState.attemptTotal)
        VpnState.location?.let { json.put("location", it) }
        VpnState.error?.let { json.put("error", it) }
        VpnState.errorDetail?.let { json.put("errorDetail", it) }
        VpnState.lastLocation?.let { json.put("lastLocation", it) }
        try {
            VpnState.serverJson?.let { json.put("server", JSONObject(it)) }
            VpnState.lastServerJson?.let { json.put("lastServer", JSONObject(it)) }
        } catch (_: Exception) {
        }
        return json.toString()
    }

    @JavascriptInterface
    fun connect(location: String?, protocol: String?, dns: String?, mtu: Int, adBlock: Boolean, excludedJson: String?): String {
        if (VpnState.status == "connecting") {
            return JSONObject().put("ok", false).put("error", "busy").toString()
        }
        val excluded = ArrayList<String>()
        try {
            val arr = JSONArray(excludedJson ?: "[]")
            for (i in 0 until arr.length()) arr.optString(i).takeIf { it.isNotBlank() }?.let { excluded.add(it) }
        } catch (_: Exception) {
        }
        val args = ConnectArgs(
            location = location?.trim().orEmpty().uppercase(),
            protocol = protocol?.trim()?.ifBlank { "auto" } ?: "auto",
            dns = dns?.trim()?.ifBlank { "1.1.1.1" } ?: "1.1.1.1",
            mtu = mtu.coerceIn(1280, 1500),
            adBlock = adBlock,
            excluded = excluded
        )
        if (args.location.isNotEmpty() && !Countries.ALL.containsKey(args.location)) {
            return JSONObject().put("ok", false).put("error", "badLocation").toString()
        }
        return try {
            val prepare = VpnService.prepare(ctx)
            if (prepare != null) {
                activity.pendingConnect = args
                activity.startActivityForResult(prepare, MainActivity.REQUEST_VPN)
                JSONObject().put("ok", false).put("needPermission", true).toString()
            } else {
                ZedXVpnService.start(ctx, args)
                JSONObject().put("ok", true).toString()
            }
        } catch (e: Exception) {
            JSONObject().put("ok", false).put("error", e.message ?: "startFailed").toString()
        }
    }

    @JavascriptInterface
    fun disconnect() {
        activity.pendingConnect = null
        ZedXVpnService.stop(ctx)
    }

    @JavascriptInterface
    fun getLocations(): String = Catalog.locationsJson()

    @JavascriptInterface
    fun rescan(): Boolean = Catalog.rescan()

    @JavascriptInterface
    fun getServers(location: String?): String = Catalog.serversJson(location?.trim()?.takeIf { it.isNotEmpty() })

    @JavascriptInterface
    fun setPin(location: String?, id: String?) {
        val key = location?.trim()?.takeIf { it.isNotEmpty() } ?: "auto"
        Catalog.setPin(key, id ?: "")
    }

    @JavascriptInterface
    fun geoForHost(host: String?): String {
        val value = host?.trim().orEmpty()
        if (value.isEmpty()) return JSONObject().put("error", "badHost").toString()
        geoCache[value]?.let { return it }
        return try {
            val ip = if (Regex("^[0-9.]+$|^[0-9a-fA-F:]+$").matches(value)) value
            else InetAddress.getByName(value).hostAddress ?: value
            val text = Http.text("https://ipwho.is/$ip", 7000)
            val json = JSONObject(text)
            if (json.optBoolean("success") == false) throw RuntimeException("lookup")
            val out = JSONObject()
                .put("lat", json.optDouble("latitude"))
                .put("lon", json.optDouble("longitude"))
                .put("code", json.optString("country_code"))
                .put("city", json.optString("city"))
                .put("ip", ip)
            val raw = out.toString()
            geoCache[value] = raw
            raw
        } catch (e: Exception) {
            JSONObject().put("error", e.message ?: "geoFailed").toString()
        }
    }

    @JavascriptInterface
    fun getApps(): String {
        appsCache?.let { return it }
        val result = JSONObject().put("apps", JSONArray())
        return try {
            val pm = ctx.packageManager
            val intent = Intent(Intent.ACTION_MAIN).addCategory(Intent.CATEGORY_LAUNCHER)
            val found = pm.queryIntentActivities(intent, 0)
            val labels = HashMap<String, String>()
            for (info in found) {
                val pkg = info.activityInfo?.packageName ?: continue
                if (pkg == ctx.packageName || labels.containsKey(pkg)) continue
                val label = try {
                    info.loadLabel(pm).toString().trim()
                } catch (_: Exception) {
                    pkg
                }
                labels[pkg] = label.ifEmpty { pkg }
            }
            val arr = JSONArray()
            for ((pkg, label) in labels.entries.sortedBy { it.value.lowercase() }) {
                arr.put(JSONObject().put("pkg", pkg).put("label", label))
            }
            val raw = JSONObject().put("apps", arr).toString()
            appsCache = raw
            raw
        } catch (e: Exception) {
            result.toString()
        }
    }

    @JavascriptInterface
    fun checkUpdate(force: Boolean) {
        UpdateManager.check(ctx, force)
    }

    @JavascriptInterface
    fun countryNum(code: String?): Int = Countries.ALL[code?.trim()?.uppercase()]?.num ?: 0

    @JavascriptInterface
    fun getUpdate(): String = UpdateManager.stateJson(ctx)

    @JavascriptInterface
    fun startDownload(url: String?, size: Long) {
        UpdateManager.startDownload(ctx, url ?: "", size)
    }

    @JavascriptInterface
    fun cancelDownload() {
        UpdateManager.cancel()
    }

    @JavascriptInterface
    fun installUpdate(): String = UpdateManager.install(activity).toString()
}
