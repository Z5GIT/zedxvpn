package com.zedx.vpn

import org.json.JSONArray
import org.json.JSONObject
import zedxcore.Zedxcore

/** Builds Xray configs and talks to the libXray JSON API through the Go bridge. */
object XrayEngine {
    private const val API_VERSION = 3
    private val IPV4 = Regex("(\\d{1,3}\\.\\d{1,3}\\.\\d{1,3}\\.\\d{1,3})")
    private val PRIVATE_IPS = listOf(
        "127.0.0.0/8", "10.0.0.0/8", "172.16.0.0/12", "192.168.0.0/16",
        "169.254.0.0/16", "100.64.0.0/10", "::1/128", "fc00::/7", "fe80::/10"
    )

    fun invoke(method: String, payload: JSONObject? = null): JSONObject {
        val request = JSONObject().put("apiVersion", API_VERSION).put("method", method)
        if (payload != null) request.put("payload", payload)
        val raw = Zedxcore.invoke(request.toString())
        return try {
            JSONObject(raw)
        } catch (_: Exception) {
            JSONObject().put("success", false).put("error", "invalid core response")
        }
    }

    /** Converts one share link into an Xray outbound object. Returns null for unsupported links. */
    fun convertLink(link: String): JSONObject? {
        val response = invoke("convertShareLinksToXrayJson", JSONObject().put("text", link))
        if (!response.optBoolean("success")) return null
        val outbounds = response.optJSONObject("data")?.optJSONArray("outbounds") ?: return null
        if (outbounds.length() == 0) return null
        return outbounds.optJSONObject(0)
    }

    data class PingResult(val success: Boolean, val delay: Int, val error: String)

    /** Real latency test: libXray opens a request through each outbound. Up to 5 outbounds per call. */
    fun pingBatch(outbounds: List<JSONObject>, timeoutMs: Int, url: String): List<PingResult> {
        val configs = JSONArray()
        outbounds.forEach { outbound ->
            val single = JSONObject().put("outbounds", JSONArray().put(outbound))
            configs.put(
                JSONObject()
                    .put("xrayJson", single.toString())
                    .put("outboundTag", outbound.optString("tag", ""))
            )
        }
        val payload = JSONObject().put("configs", configs).put("timeout", timeoutMs).put("url", url)
        val response = invoke("pingBatch", payload)
        if (!response.optBoolean("success")) {
            val message = response.optString("error", "ping failed")
            return outbounds.map { PingResult(false, -1, message) }
        }
        val results = response.optJSONObject("data")?.optJSONArray("results")
            ?: return outbounds.map { PingResult(false, -1, "no results") }
        return outbounds.indices.map { index ->
            val item = results.optJSONObject(index)
            if (item != null && item.optBoolean("success") && item.optLong("delay") > 0) {
                PingResult(true, item.optLong("delay").toInt(), "")
            } else {
                PingResult(false, -1, item?.optString("error") ?: "")
            }
        }
    }

    fun dnsIp(dns: String): String = IPV4.find(dns)?.value ?: "1.1.1.1"

    /** Full Xray config: TUN inbound -> selected proxy outbound, with DNS, direct LAN and optional ad block. */
    fun buildConfig(outbound: JSONObject, dns: String, mtu: Int, adBlock: Boolean, hasGeosite: Boolean): String {
        val proxy = JSONObject(outbound.toString()).put("tag", "proxy")
        val dnsServer = dns.trim().ifEmpty { "1.1.1.1" }
        val dnsIp = dnsIp(dnsServer)

        val root = JSONObject()
        root.put("log", JSONObject().put("loglevel", "warning"))
        root.put("stats", JSONObject())
        root.put(
            "policy",
            JSONObject().put(
                "system",
                JSONObject().put("statsOutboundUplink", true).put("statsOutboundDownlink", true)
            )
        )
        root.put(
            "dns",
            JSONObject()
                .put("servers", JSONArray().put(dnsServer).put("1.1.1.1").put("8.8.8.8"))
                .put("queryStrategy", "UseIP")
        )

        val inbounds = JSONArray()
        inbounds.put(
            JSONObject()
                .put("tag", "tun-in")
                .put("protocol", "tun")
                .put(
                    "settings",
                    JSONObject()
                        .put("name", "tun0")
                        .put("mtu", mtu)
                        .put("dns", JSONArray().put(dnsIp))
                )
        )
        root.put("inbounds", inbounds)

        val outbounds = JSONArray()
        outbounds.put(proxy)
        outbounds.put(JSONObject().put("tag", "direct").put("protocol", "freedom").put("settings", JSONObject()))
        outbounds.put(JSONObject().put("tag", "block").put("protocol", "blackhole").put("settings", JSONObject()))
        outbounds.put(JSONObject().put("tag", "dns-out").put("protocol", "dns").put("settings", JSONObject()))
        root.put("outbounds", outbounds)

        val rules = JSONArray()
        rules.put(
            JSONObject()
                .put("type", "field")
                .put("inboundTag", JSONArray().put("tun-in"))
                .put("port", "53")
                .put("outboundTag", "dns-out")
        )
        if (adBlock && hasGeosite) {
            rules.put(
                JSONObject()
                    .put("type", "field")
                    .put("domain", JSONArray().put("geosite:category-ads-all"))
                    .put("outboundTag", "block")
            )
        }
        rules.put(
            JSONObject()
                .put("type", "field")
                .put("ip", JSONArray(PRIVATE_IPS))
                .put("outboundTag", "direct")
        )
        rules.put(
            JSONObject()
                .put("type", "field")
                .put("inboundTag", JSONArray().put("tun-in"))
                .put("outboundTag", "proxy")
        )
        root.put("routing", JSONObject().put("domainStrategy", "AsIs").put("rules", rules))
        return root.toString()
    }
}
