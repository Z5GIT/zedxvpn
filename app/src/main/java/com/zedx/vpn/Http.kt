package com.zedx.vpn

import java.io.ByteArrayOutputStream
import java.net.HttpURLConnection
import java.net.URL
import java.util.zip.GZIPInputStream

/** Small HTTP helper. All calls are blocking and run outside the main thread. */
object Http {
    const val UA = "ZedX/1.0 (Android)"

    fun text(url: String, timeoutMs: Int = 20000): String = String(bytes(url, timeoutMs), Charsets.UTF_8)

    fun bytes(url: String, timeoutMs: Int = 20000, maxBytes: Int = 32 * 1024 * 1024): ByteArray {
        val conn = URL(url).openConnection() as HttpURLConnection
        try {
            conn.connectTimeout = timeoutMs
            conn.readTimeout = timeoutMs
            conn.instanceFollowRedirects = true
            conn.setRequestProperty("User-Agent", UA)
            conn.setRequestProperty("Accept", "*/*")
            conn.setRequestProperty("Accept-Encoding", "gzip")
            val code = conn.responseCode
            if (code !in 200..299) throw RuntimeException("HTTP $code")
            val raw = conn.inputStream
            val stream = if (conn.contentEncoding?.contains("gzip", true) == true) GZIPInputStream(raw) else raw
            stream.use { input ->
                val out = ByteArrayOutputStream()
                val buf = ByteArray(65536)
                while (true) {
                    val n = input.read(buf)
                    if (n < 0) break
                    out.write(buf, 0, n)
                    if (out.size() > maxBytes) throw RuntimeException("Response too large")
                }
                return out.toByteArray()
            }
        } finally {
            conn.disconnect()
        }
    }
}
