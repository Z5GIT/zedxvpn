package com.zedx.vpn

import android.util.Base64
import org.json.JSONObject
import java.net.URLDecoder
import java.security.MessageDigest

data class ConfigEntry(
    val id: String,
    val link: String,
    val protocol: String,
    val host: String,
    val port: Int,
    val remark: String,
    val code: String
)

/** Parses share links (vless, vmess, trojan, ss) into a small record for the server list. */
object LinkParser {
    private val PROTOCOLS = mapOf(
        "vless" to "VLESS",
        "vmess" to "VMess",
        "trojan" to "Trojan",
        "ss" to "Shadowsocks"
    )

    fun decodeBase64(text: String): String? {
        val clean = text.trim().replace(Regex("\\s+"), "").replace('-', '+').replace('_', '/')
        if (clean.isEmpty()) return null
        val padded = clean + "=".repeat((4 - clean.length % 4) % 4)
        return try {
            String(Base64.decode(padded, Base64.DEFAULT), Charsets.UTF_8)
        } catch (_: Exception) {
            null
        }
    }

    /** Subscription bodies are either plain links or one base64 block. */
    fun readSubscription(body: String): String {
        val text = body.trim()
        if (text.contains("://")) return text
        return decodeBase64(text) ?: text
    }

    fun parseLine(rawLine: String): ConfigEntry? {
        val line = rawLine.trim()
        val schemeEnd = line.indexOf("://")
        if (schemeEnd <= 0) return null
        val scheme = line.substring(0, schemeEnd).lowercase()
        val protocol = PROTOCOLS[scheme] ?: return null

        val hashIndex = line.indexOf('#')
        val fragment = if (hashIndex >= 0) decodeFragment(line.substring(hashIndex + 1)) else ""
        val body = if (hashIndex >= 0) line.substring(0, hashIndex) else line
        val afterScheme = body.substring(schemeEnd + 3)

        if (scheme == "vmess") {
            val jsonText = decodeBase64(afterScheme.substringBefore('?')) ?: return null
            val json = try { JSONObject(jsonText) } catch (_: Exception) { return null }
            val host = json.optString("add").trim()
            val port = json.optString("port").toIntOrNull() ?: 0
            if (host.isEmpty() || port <= 0) return null
            val remark = json.optString("ps").ifBlank { fragment }.trim()
            val credential = json.optString("id")
            return buildEntry(line, protocol, host, port, remark, credential)
        }

        val atIndex = afterScheme.lastIndexOf('@')
        val credential: String
        val hostPortSection: String
        if (atIndex >= 0) {
            credential = afterScheme.substring(0, atIndex)
            hostPortSection = afterScheme.substring(atIndex + 1)
        } else {
            credential = afterScheme.substringBefore('?')
            hostPortSection = afterScheme.substringBefore('?')
        }
        val authority = hostPortSection.substringBefore('/').substringBefore('?')
        val host: String
        val port: Int
        if (authority.startsWith("[")) {
            val end = authority.indexOf(']')
            if (end < 0) return null
            host = authority.substring(1, end)
            port = authority.substringAfter("]:", "").toIntOrNull() ?: 0
        } else {
            val colon = authority.lastIndexOf(':')
            if (colon <= 0) return null
            host = authority.substring(0, colon)
            port = authority.substring(colon + 1).toIntOrNull() ?: 0
        }
        if (host.isEmpty() || port <= 0 || port > 65535) return null
        return buildEntry(line, protocol, host, port, fragment, credential)
    }

    private fun buildEntry(
        link: String,
        protocol: String,
        host: String,
        port: Int,
        remark: String,
        credential: String
    ): ConfigEntry {
        val id = sha1Short("$protocol|$host|$port|$credential")
        val cleanRemark = remark.replace(Regex("\\s+"), " ").trim().take(80)
        return ConfigEntry(id, link, protocol, host, port, cleanRemark, Countries.detect(cleanRemark))
    }

    private fun decodeFragment(fragment: String): String {
        return try {
            URLDecoder.decode(fragment.replace("+", "%2B"), "UTF-8")
        } catch (_: Exception) {
            fragment
        }
    }

    fun sha1Short(text: String): String {
        val digest = MessageDigest.getInstance("SHA-1").digest(text.toByteArray(Charsets.UTF_8))
        val sb = StringBuilder()
        for (i in 0 until 8) sb.append(String.format("%02x", digest[i]))
        return sb.toString()
    }
}
