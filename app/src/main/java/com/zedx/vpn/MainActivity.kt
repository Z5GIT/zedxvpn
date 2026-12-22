package com.zedx.vpn

import android.app.Activity
import android.content.Intent
import android.net.Uri
import android.os.Build
import android.os.Bundle
import android.view.View
import android.webkit.WebResourceRequest
import android.webkit.WebResourceResponse
import android.webkit.WebView
import android.webkit.WebViewClient
import androidx.webkit.WebViewAssetLoader
import zedxcore.Zedxcore
import java.io.File
import java.io.FileOutputStream

class MainActivity : Activity() {

    companion object {
        const val REQUEST_VPN = 41
        private const val REQUEST_NOTIFICATIONS = 42
    }

    @Volatile
    var pendingConnect: ConnectArgs? = null

    private lateinit var webView: WebView

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        prepareCoreFiles()
        Catalog.init(applicationContext)
        if (Build.VERSION.SDK_INT >= 33) {
            try {
                requestPermissions(arrayOf(android.Manifest.permission.POST_NOTIFICATIONS), REQUEST_NOTIFICATIONS)
            } catch (_: Exception) {
            }
        }

        webView = WebView(this)
        setContentView(webView)
        webView.setBackgroundColor(0xFF050609.toInt())
        webView.overScrollMode = View.OVER_SCROLL_NEVER
        webView.settings.apply {
            javaScriptEnabled = true
            domStorageEnabled = true
            allowFileAccess = false
            allowContentAccess = false
            mediaPlaybackRequiresUserGesture = true
            setSupportZoom(false)
            builtInZoomControls = false
            displayZoomControls = false
        }

        val assetLoader = WebViewAssetLoader.Builder()
            .addPathHandler("/assets/", WebViewAssetLoader.AssetsPathHandler(this))
            .build()

        webView.webViewClient = object : WebViewClient() {
            override fun shouldInterceptRequest(view: WebView, request: WebResourceRequest): WebResourceResponse? {
                return assetLoader.shouldInterceptRequest(request.url)
            }

            override fun shouldOverrideUrlLoading(view: WebView, request: WebResourceRequest): Boolean {
                val url = request.url.toString()
                if (url.startsWith("https://appassets.androidplatform.net/")) return false
                try {
                    startActivity(Intent(Intent.ACTION_VIEW, Uri.parse(url)))
                } catch (_: Exception) {
                }
                return true
            }
        }
        webView.addJavascriptInterface(NativeBridge(this), "ZedXNative")
        webView.loadUrl("https://appassets.androidplatform.net/assets/ZedX.html")
    }

    /** Copies geosite.dat (from assets, when present) into the Xray asset folder. */
    private fun prepareCoreFiles() {
        try {
            val dir = File(filesDir, "xray")
            if (!dir.exists()) dir.mkdirs()
            val target = File(dir, "geosite.dat")
            if (!target.exists() || target.length() == 0L) {
                assets.open("geosite.dat").use { input ->
                    FileOutputStream(target).use { out ->
                        val buf = ByteArray(65536)
                        while (true) {
                            val n = input.read(buf)
                            if (n < 0) break
                            out.write(buf, 0, n)
                        }
                    }
                }
            }
            Zedxcore.setAssetDir(dir.absolutePath)
        } catch (_: Exception) {
        }
    }

    override fun onActivityResult(requestCode: Int, resultCode: Int, data: Intent?) {
        super.onActivityResult(requestCode, resultCode, data)
        if (requestCode == REQUEST_VPN) {
            val args = pendingConnect
            pendingConnect = null
            if (resultCode == RESULT_OK && args != null) {
                try {
                    ZedXVpnService.start(applicationContext, args)
                } catch (e: Exception) {
                    VpnState.status = "disconnected"
                    VpnState.error = "startFailed"
                    VpnState.errorDetail = e.message
                }
            } else {
                VpnState.status = "disconnected"
                VpnState.error = "permissionDenied"
                VpnState.errorDetail = null
            }
        }
    }

    override fun onBackPressed() {
        if (!::webView.isInitialized) {
            super.onBackPressed()
            return
        }
        webView.evaluateJavascript("(window.__zedx && window.__zedx.back && window.__zedx.back()) ? '1' : '0'") { result ->
            if (result != "\"1\"" && result != "1") {
                try {
                    finish()
                } catch (_: Exception) {
                }
            }
        }
    }

    override fun onDestroy() {
        if (::webView.isInitialized) {
            try {
                webView.destroy()
            } catch (_: Exception) {
            }
        }
        super.onDestroy()
    }
}
