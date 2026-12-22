package com.zedx.vpn

import android.app.Activity
import android.content.Context
import android.content.Intent
import android.net.Uri
import android.os.Build
import android.provider.Settings
import androidx.core.content.FileProvider
import org.json.JSONObject
import java.io.File
import java.io.FileOutputStream
import java.net.HttpURLConnection
import java.net.URL
import java.util.concurrent.atomic.AtomicBoolean

/** Checks GitHub releases, downloads the new APK and opens the Android installer. */
object UpdateManager {
    const val REPO = "Z5GIT/zedxvpn"
    private const val API_URL = "https://api.github.com/repos/$REPO/releases/latest"
    private const val PREFS = "zedx_update"
    private const val CHECK_INTERVAL_MS = 24L * 60L * 60L * 1000L

    @Volatile
    var checking: Boolean = false
        private set

    /** idle | available | uptodate | error | downloading | downloaded */
    @Volatile
    var phase: String = "idle"
        private set
    @Volatile
    var version: String = ""
        private set
    @Volatile
    var tag: String = ""
        private set
    @Volatile
    var date: String = ""
        private set
    @Volatile
    var size: Long = 0
        private set
    @Volatile
    var url: String = ""
        private set
    @Volatile
    var apkFileName: String = ""
        private set
    @Volatile
    var notes: String = ""
        private set
    @Volatile
    var error: String? = null
        private set
    @Volatile
    var downloadError: String? = null
        private set
    @Volatile
    var lastCheck: Long = 0
        private set
    @Volatile
    private var rx: Long = 0
    @Volatile
    private var speed: Long = 0
    @Volatile
    private var downloading = false
    @Volatile
    private var downloadedVersion = ""
    private val cancelFlag = AtomicBoolean(false)

    private fun prefs(ctx: Context) = ctx.applicationContext.getSharedPreferences(PREFS, Context.MODE_PRIVATE)

    fun appVersion(ctx: Context): String = try {
        ctx.packageManager.getPackageInfo(ctx.packageName, 0).versionName ?: "1.0.0"
    } catch (_: Exception) {
        "1.0.0"
    }

    fun appVersionCode(ctx: Context): Int = try {
        val info = ctx.packageManager.getPackageInfo(ctx.packageName, 0)
        if (Build.VERSION.SDK_INT >= 28) info.longVersionCode.toInt() else @Suppress("DEPRECATION") info.versionCode
    } catch (_: Exception) {
        1
    }

    fun updateFile(ctx: Context): File = File(ctx.filesDir, "updates/update.apk")

    fun check(ctx: Context, force: Boolean) {
        val app = ctx.applicationContext
        if (checking) return
        if (phase == "downloading" || phase == "downloaded") return
        restore(app)
        if (!force && lastCheck > 0 && System.currentTimeMillis() - lastCheck < CHECK_INTERVAL_MS && phase != "error" && phase != "idle") return
        checking = true
        error = null
        downloadError = null
        Thread {
            try {
                val text = Http.text(API_URL, 15000)
                val json = JSONObject(text)
                val remoteTag = json.optString("tag_name").trim()
                val remoteVersion = remoteTag.removePrefix("v").removePrefix("V")
                val assets = json.optJSONArray("assets")
                var apkUrl = ""
                var apkSize = 0L
                if (assets != null) {
                    // Prefer the APK that matches this device's CPU. Fall back to the universal APK.
                    val abis = Build.SUPPORTED_ABIS ?: emptyArray()
                    val wanted = listOf("arm64-v8a", "armeabi-v7a", "x86_64", "x86").firstOrNull { abi -> abis.contains(abi) }
                    val list = ArrayList<JSONObject>()
                    for (i in 0 until assets.length()) {
                        assets.optJSONObject(i)?.let { if (it.optString("name").endsWith(".apk", true)) list.add(it) }
                    }
                    fun abiRank(name: String): Int {
                        for (abi in listOf("arm64-v8a", "armeabi-v7a", "x86_64", "x86")) {
                            if (name.contains(abi, true)) return if (abi == wanted) 0 else 2
                        }
                        return 1
                    }
                    val pick = list.minByOrNull { abiRank(it.optString("name")) }
                    if (pick != null) {
                        val name = pick.optString("name")
                        // Use a matching or universal APK only; never install an APK for another CPU.
                        if (abiRank(name) <= 1) {
                            apkUrl = pick.optString("browser_download_url")
                            apkSize = pick.optLong("size")
                            apkFileName = name
                        }
                    }
                }
                if (remoteVersion.isEmpty() || apkUrl.isEmpty()) throw RuntimeException("noReleaseApk")
                tag = remoteTag
                version = remoteVersion
                url = apkUrl
                size = apkSize
                date = json.optString("published_at").take(10)
                notes = json.optString("body", "").trim().take(1200)
                phase = if (isNewer(remoteVersion, appVersion(app))) "available" else "uptodate"
                lastCheck = System.currentTimeMillis()
            } catch (e: Exception) {
                error = e.message ?: "network"
                phase = "error"
                lastCheck = System.currentTimeMillis()
            } finally {
                checking = false
                save(app)
            }
        }.start()
    }

    fun startDownload(ctx: Context, downloadUrl: String, totalSize: Long) {
        val app = ctx.applicationContext
        if (downloading) return
        val targetUrl = downloadUrl.ifEmpty { url }
        if (apkFileName.isEmpty() && targetUrl.isNotEmpty()) apkFileName = targetUrl.substringAfterLast('/')
        if (targetUrl.isEmpty()) {
            downloadError = "badUrl"
            return
        }
        downloading = true
        cancelFlag.set(false)
        downloadError = null
        rx = 0
        speed = 0
        if (totalSize > 0) size = totalSize
        phase = "downloading"
        Thread {
            var conn: HttpURLConnection? = null
            try {
                val file = updateFile(app)
                file.parentFile?.mkdirs()
                if (file.exists()) file.delete()
                conn = (URL(targetUrl).openConnection() as HttpURLConnection)
                conn.connectTimeout = 20000
                conn.readTimeout = 30000
                conn.instanceFollowRedirects = true
                conn.setRequestProperty("User-Agent", Http.UA)
                val code = conn.responseCode
                if (code !in 200..299) throw RuntimeException("HTTP $code")
                val length = conn.contentLengthLong
                if (length > 0) size = length
                conn.inputStream.use { input ->
                    FileOutputStream(file).use { out ->
                        val buf = ByteArray(65536)
                        var lastTick = System.currentTimeMillis()
                        var lastBytes = 0L
                        while (true) {
                            if (cancelFlag.get()) throw RuntimeException("cancelled")
                            val n = input.read(buf)
                            if (n < 0) break
                            out.write(buf, 0, n)
                            rx += n
                            val now = System.currentTimeMillis()
                            if (now - lastTick >= 400) {
                                val instant = (rx - lastBytes) * 1000L / (now - lastTick)
                                speed = if (speed == 0L) instant else (speed * 6 + instant * 4) / 10
                                lastTick = now
                                lastBytes = rx
                            }
                        }
                    }
                }
                if (cancelFlag.get()) throw RuntimeException("cancelled")
                if (file.length() == 0L) throw RuntimeException("emptyFile")
                downloadedVersion = version
                phase = "downloaded"
            } catch (e: Exception) {
                phase = "available"
                downloadError = if (cancelFlag.get()) null else (e.message ?: "downloadFailed")
                try {
                    updateFile(app).delete()
                } catch (_: Exception) {
                }
            } finally {
                downloading = false
                try {
                    conn?.disconnect()
                } catch (_: Exception) {
                }
                save(app)
            }
        }.start()
    }

    fun cancel() {
        if (downloading) cancelFlag.set(true)
    }

    fun install(activity: Activity): JSONObject {
        val file = updateFile(activity)
        if (!file.exists() || file.length() == 0L) return JSONObject().put("ok", false).put("error", "noFile")
        // Verify the downloaded APK against SHA256SUMS published with the release.
        try {
            val expectedName = apkFileName.ifEmpty { url.substringAfterLast('/') }
            val sumsUrl = if (url.isNotEmpty()) url.substringBeforeLast('/') + "/SHA256SUMS" else ""
            if (sumsUrl.isEmpty()) throw RuntimeException("noSumsUrl")
            val sumsText = Http.text(sumsUrl, 20000)
            var expectedHash = ""
            for (line in sumsText.lineSequence()) {
                val parts = line.trim().split(Regex("\\s+"))
                if (parts.size >= 2 && parts[1].trimStart('*').endsWith(expectedName, true)) {
                    expectedHash = parts[0]
                    break
                }
            }
            if (expectedHash.isEmpty()) throw RuntimeException("noChecksum")
            val digest = java.security.MessageDigest.getInstance("SHA-256")
            file.inputStream().use { input ->
                val buf = ByteArray(65536)
                while (true) {
                    val n = input.read(buf)
                    if (n < 0) break
                    digest.update(buf, 0, n)
                }
            }
            val actualHash = digest.digest().joinToString("") { "%02x".format(it) }
            if (!actualHash.equals(expectedHash, ignoreCase = true)) {
                try { file.delete() } catch (_: Exception) { }
                return JSONObject().put("ok", false).put("error", "checksumMismatch")
            }
        } catch (e: Exception) {
            try { file.delete() } catch (_: Exception) { }
            return JSONObject().put("ok", false).put("error", e.message ?: "verifyFailed")
        }
        if (Build.VERSION.SDK_INT >= 26 && !activity.packageManager.canRequestPackageInstalls()) {
            try {
                activity.startActivity(Intent(Settings.ACTION_MANAGE_UNKNOWN_APP_SOURCES, Uri.parse("package:" + activity.packageName)))
            } catch (_: Exception) {
            }
            return JSONObject().put("ok", false).put("needPermission", true)
        }
        return try {
            val uri = FileProvider.getUriForFile(activity, "com.zedx.vpn.files", file)
            val intent = Intent(Intent.ACTION_VIEW)
                .setDataAndType(uri, "application/vnd.android.package-archive")
                .addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION or Intent.FLAG_ACTIVITY_NEW_TASK)
            intent.clipData = android.content.ClipData.newRawUri("apk", uri)
            activity.startActivity(intent)
            JSONObject().put("ok", true)
        } catch (e: Exception) {
            JSONObject().put("ok", false).put("error", e.message ?: "installFailed")
        }
    }

    fun stateJson(ctx: Context): String {
        val app = ctx.applicationContext
        restore(app)
        val json = JSONObject()
            .put("checking", checking)
            .put("phase", phase)
            .put("version", version)
            .put("tag", tag)
            .put("date", date)
            .put("size", size)
            .put("url", url)
            .put("notes", notes)
            .put("current", appVersion(app))
            .put("rx", rx)
            .put("speed", speed)
            .put("lastCheck", lastCheck)
        if (error != null) json.put("error", error)
        if (downloadError != null) json.put("downloadError", downloadError)
        return json.toString()
    }

    private fun isNewer(remote: String, current: String): Boolean {
        fun parts(value: String): List<Int> = value.split(Regex("[^0-9]+")).filter { it.isNotEmpty() }.map { it.toIntOrNull() ?: 0 }
        val a = parts(remote)
        val b = parts(current)
        val n = maxOf(a.size, b.size)
        for (i in 0 until n) {
            val x = a.getOrElse(i) { 0 }
            val y = b.getOrElse(i) { 0 }
            if (x != y) return x > y
        }
        return false
    }

    private fun save(ctx: Context) {
        try {
            val savedPhase = when (phase) {
                "downloading" -> "downloading"
                else -> phase
            }
            prefs(ctx).edit()
                .putLong("lastCheck", lastCheck)
                .putString("phase", savedPhase)
                .putString("version", version)
                .putString("tag", tag)
                .putString("date", date)
                .putLong("size", size)
                .putString("url", url)
                .putString("notes", notes)
                .putString("downloadedVersion", downloadedVersion)
                .putString("error", error)
                .apply()
        } catch (_: Exception) {
        }
    }

    private fun restore(ctx: Context) {
        if (lastCheck == 0L) {
            val p = prefs(ctx)
            val savedLast = p.getLong("lastCheck", 0)
            if (savedLast == 0L) return
            lastCheck = savedLast
            version = p.getString("version", "") ?: ""
            tag = p.getString("tag", "") ?: ""
            date = p.getString("date", "") ?: ""
            size = p.getLong("size", 0)
            url = p.getString("url", "") ?: ""
            notes = p.getString("notes", "") ?: ""
            downloadedVersion = p.getString("downloadedVersion", "") ?: ""
            val savedPhase = p.getString("phase", "idle") ?: "idle"
            phase = when (savedPhase) {
                "downloading" -> if (updateFile(ctx).exists() && downloadedVersion == version) "downloaded" else "idle"
                "downloaded" -> if (updateFile(ctx).exists()) "downloaded" else "idle"
                "available" -> {
                    error = p.getString("error", null)
                    "available"
                }
                else -> "idle"
            }
        }
        if (phase == "downloaded" && !updateFile(ctx).exists()) phase = "idle"
    }
}
