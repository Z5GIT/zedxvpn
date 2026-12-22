package com.zedx.vpn

import android.content.Context
import org.json.JSONArray
import org.json.JSONObject
import java.io.File
import java.util.Collections
import java.util.concurrent.Callable
import java.util.concurrent.Executors
import java.util.concurrent.TimeUnit
import java.util.concurrent.atomic.AtomicBoolean

class ServerEntry(
    val id: String,
    val link: String,
    val protocol: String,
    val host: String,
    val port: Int,
    val remark: String,
    val code: String,
    var delay: Int = -1,
    var ok: Boolean = false
)

/**
 * Collects free configs from five GitHub sources, groups them by country and
 * measures real latency with Xray. Results are cached on the device.
 */
object Catalog {
    private const val PER_COUNTRY_TEST = 3
    private const val MAX_SAMPLES = 75
    private const val PING_TIMEOUT_MS = 2500
    private const val PING_URL = "https://www.gstatic.com/generate_204"
    private const val PING_BATCH_SIZE = 5
    private const val MAX_KEEP_PER_COUNTRY = 40
    private const val MAX_KEEP_UNKNOWN = 150
    private const val MAX_KEEP_TOTAL = 2200
    private const val CACHE_MAX_AGE_MS = 6 * 60 * 60 * 1000L

    val SOURCES = listOf(
        "https://raw.githubusercontent.com/barry-far/V2ray-Config/main/All_Configs_Sub.txt",
        "https://raw.githubusercontent.com/mahdibland/V2RayAggregator/master/sub/sub_merge.txt",
        "https://raw.githubusercontent.com/MatinGhanbari/v2ray-configs/main/subscriptions/v2ray/super-sub.txt",
        "https://raw.githubusercontent.com/iboxz/free-v2ray-collector/main/main/mix.txt",
        "https://raw.githubusercontent.com/lagzian/SS-Collector/main/configs/subscription-all.b64"
    )

    private val lock = Any()
    private val servers = LinkedHashMap<String, ServerEntry>()
    private val pins = HashMap<String, String>()
    private val outboundCache = Collections.synchronizedMap(HashMap<String, JSONObject>())
    private val scanner = Executors.newSingleThreadExecutor()
    private val scanningFlag = AtomicBoolean(false)

    @Volatile
    private var context: Context? = null

    @Volatile
    private var initialized = false

    @Volatile
    var scanning: Boolean = false
        private set

    @Volatile
    var progressDone: Int = 0
        private set

    @Volatile
    var progressTotal: Int = 0
        private set

    @Volatile
    var updatedAt: Long = 0
        private set

    @Volatile
    var lastError: String? = null
        private set

    fun init(ctx: Context) {
        if (initialized) return
        synchronized(lock) {
            if (initialized) return
            context = ctx.applicationContext
            initialized = true
        }
        loadCache()
        if (updatedAt == 0L || System.currentTimeMillis() - updatedAt > CACHE_MAX_AGE_MS) rescan()
    }

    /** Starts a fresh fetch and latency scan. Returns false when busy or connected. */
    fun rescan(): Boolean {
        if (VpnState.status != "disconnected") {
            lastError = "busy"
            return false
        }
        if (!scanningFlag.compareAndSet(false, true)) return false
        scanning = true
        lastError = null
        scanner.execute {
            try {
                doScan()
            } catch (e: Exception) {
                lastError = e.message ?: "scanFailed"
            } finally {
                scanning = false
                scanningFlag.set(false)
                persist()
            }
        }
        return true
    }

    private fun doScan() {
        progressDone = 0
        progressTotal = 0
        val fetched = fetchAll()
        if (fetched.isEmpty()) {
            lastError = "noConfigs"
            return
        }
        val grouped = fetched.groupBy { it.code }
        val keep = ArrayList<ConfigEntry>()
        for ((code, list) in grouped) {
            val limit = if (code == "XX") MAX_KEEP_UNKNOWN else MAX_KEEP_PER_COUNTRY
            keep.addAll(list.take(limit))
        }
        val limited = if (keep.size > MAX_KEEP_TOTAL) ArrayList(keep.shuffled().take(MAX_KEEP_TOTAL)) else keep
        val entries = limited.map { ServerEntry(it.id, it.link, it.protocol, it.host, it.port, it.remark, it.code) }

        val byCode = entries.groupBy { it.code }
        val buckets = byCode.mapValues { (_, list) -> list.shuffled().take(PER_COUNTRY_TEST) }
        val samples = ArrayList<ServerEntry>()
        val codes = buckets.keys.sortedByDescending { byCode[it]?.size ?: 0 }
        for (round in 0 until PER_COUNTRY_TEST) {
            for (code in codes) {
                if (samples.size >= MAX_SAMPLES) break
                val bucket = buckets[code] ?: continue
                if (round < bucket.size) samples.add(bucket[round])
            }
            if (samples.size >= MAX_SAMPLES) break
        }

        synchronized(lock) {
            servers.clear()
            entries.forEach { servers[it.id] = it }
        }
        outboundCache.clear()
        progressTotal = samples.size
        progressDone = 0
        testSamples(samples)
        updatedAt = System.currentTimeMillis()
    }

    private fun fetchAll(): List<ConfigEntry> {
        val pool = Executors.newFixedThreadPool(SOURCES.size)
        try {
            val tasks = SOURCES.map { url ->
                Callable {
                    try {
                        val body = Http.text(url, 25000)
                        val text = LinkParser.readSubscription(body)
                        val out = ArrayList<ConfigEntry>()
                        for (line in text.lineSequence()) {
                            if (!line.contains("://")) continue
                            LinkParser.parseLine(line)?.let { out.add(it) }
                        }
                        out
                    } catch (_: Exception) {
                        emptyList<ConfigEntry>()
                    }
                }
            }
            val futures = pool.invokeAll(tasks, 45, TimeUnit.SECONDS)
            val merged = LinkedHashMap<String, ConfigEntry>()
            for (future in futures) {
                val list = try {
                    if (future.isDone && !future.isCancelled) future.get() else emptyList()
                } catch (_: Exception) {
                    emptyList()
                }
                for (entry in list) if (!merged.containsKey(entry.id)) merged[entry.id] = entry
            }
            return merged.values.toList()
        } finally {
            pool.shutdownNow()
        }
    }

    private fun testSamples(samples: List<ServerEntry>) {
        for (chunk in samples.chunked(PING_BATCH_SIZE)) {
            if (VpnState.status != "disconnected") return
            val items = ArrayList<Pair<ServerEntry, JSONObject>>()
            for (entry in chunk) {
                val outbound = convert(entry) ?: continue
                items.add(entry to outbound)
            }
            if (items.isNotEmpty()) {
                val results = XrayEngine.pingBatch(items.map { it.second }, PING_TIMEOUT_MS, PING_URL)
                items.forEachIndexed { index, (entry, _) ->
                    val target = synchronized(lock) { servers[entry.id] }
                    if (target != null) {
                        val result = results.getOrNull(index)
                        if (result != null && result.success) {
                            target.delay = result.delay
                            target.ok = true
                        } else {
                            target.delay = -1
                            target.ok = false
                        }
                    }
                }
            }
            progressDone += chunk.size
        }
    }

    fun outboundFor(entry: ServerEntry): JSONObject? = convert(entry)

    private fun convert(entry: ServerEntry): JSONObject? {
        outboundCache[entry.id]?.let { return it }
        val outbound = XrayEngine.convertLink(entry.link) ?: return null
        outboundCache[entry.id] = outbound
        return outbound
    }

    /** Connection candidates in order: pinned server, fastest tested servers, then a few untested ones. */
    fun candidates(location: String?, protocol: String): List<ServerEntry> {
        synchronized(lock) {
            val active = servers.values.toList()
            val inLocation = active.filter { location == null || it.code == location }
            val filtered = if (protocol.isEmpty() || protocol == "auto") inLocation
            else inLocation.filter { it.protocol.equals(protocol, true) }
            val tested = filtered.filter { it.ok && it.delay > 0 }.sortedBy { it.delay }
            val pinKey = location ?: "auto"
            val pinned = pins[pinKey]?.let { id -> active.firstOrNull { it.id == id } }
                ?.takeIf {
                    (location == null || it.code == location) &&
                        (protocol.isEmpty() || protocol == "auto" || it.protocol.equals(protocol, true))
                }
            val untested = filtered.filter { !it.ok }.shuffled().take(6)
            val result = ArrayList<ServerEntry>()
            if (pinned != null) result.add(pinned)
            result.addAll(tested)
            val known = result.map { it.id }.toMutableSet()
            for (entry in untested) if (known.add(entry.id)) result.add(entry)
            return result
        }
    }

    fun locationsJson(): String {
        val rows = JSONArray()
        var totalCount = 0
        synchronized(lock) {
            totalCount = servers.size
            val totalByCode = HashMap<String, Int>()
            for (server in servers.values) totalByCode[server.code] = (totalByCode[server.code] ?: 0) + 1
            val testedByCode = servers.values
                .filter { it.ok && it.delay > 0 && it.code != "XX" }
                .groupBy { it.code }
            val list = testedByCode.map { (code, items) ->
                JSONObject()
                    .put("code", code)
                    .put("nameFa", Countries.name(code, true))
                    .put("nameEn", Countries.name(code, false))
                    .put("num", Countries.num(code))
                    .put("best", items.minOf { it.delay })
                    .put("tested", items.size)
                    .put("count", totalByCode[code] ?: items.size)
            }.sortedBy { it.optInt("best") }
            list.forEach { rows.put(it) }
        }
        val json = JSONObject()
            .put("scanning", scanning)
            .put("done", progressDone)
            .put("total", progressTotal)
            .put("updatedAt", updatedAt)
            .put("count", totalCount)
            .put("locations", rows)
        if (lastError != null) json.put("error", lastError)
        return json.toString()
    }

    fun serversJson(location: String?): String {
        val arr = JSONArray()
        var pinned: String? = null
        synchronized(lock) {
            pinned = pins[location ?: "auto"]
            val list = servers.values
                .filter { (location == null || it.code == location) && it.ok && it.delay > 0 }
                .sortedBy { it.delay }
                .take(40)
            for (server in list) {
                arr.put(
                    JSONObject()
                        .put("id", server.id)
                        .put("remark", server.remark.ifBlank { server.protocol + " " + server.host })
                        .put("protocol", server.protocol)
                        .put("host", server.host)
                        .put("port", server.port)
                        .put("code", server.code)
                        .put("delay", server.delay)
                )
            }
        }
        return JSONObject().put("servers", arr).put("pinned", pinned).toString()
    }

    fun setPin(locationKey: String, id: String) {
        synchronized(lock) {
            if (id.isEmpty()) pins.remove(locationKey) else pins[locationKey] = id
        }
        scanner.execute { persist() }
    }

    private fun catalogFile(ctx: Context) = File(ctx.filesDir, "catalog.json")
    private fun pinsFile(ctx: Context) = File(ctx.filesDir, "pins.json")

    private fun loadCache() {
        val ctx = context ?: return
        try {
            val file = catalogFile(ctx)
            if (file.exists()) {
                val root = JSONObject(file.readText(Charsets.UTF_8))
                val arr = root.optJSONArray("servers") ?: JSONArray()
                synchronized(lock) {
                    servers.clear()
                    for (i in 0 until arr.length()) {
                        val item = arr.optJSONObject(i) ?: continue
                        val entry = ServerEntry(
                            id = item.optString("id"),
                            link = item.optString("link"),
                            protocol = item.optString("protocol"),
                            host = item.optString("host"),
                            port = item.optInt("port"),
                            remark = item.optString("remark"),
                            code = item.optString("code"),
                            delay = item.optInt("delay", -1),
                            ok = item.optBoolean("ok")
                        )
                        if (entry.id.isNotEmpty() && entry.link.isNotEmpty() && entry.code.isNotEmpty()) servers[entry.id] = entry
                    }
                }
                updatedAt = root.optLong("updatedAt")
            }
        } catch (_: Exception) {
        }
        try {
            val file = pinsFile(ctx)
            if (file.exists()) {
                val root = JSONObject(file.readText(Charsets.UTF_8))
                val obj = root.optJSONObject("pins") ?: JSONObject()
                synchronized(lock) {
                    pins.clear()
                    for (key in obj.keys()) pins[key] = obj.optString(key)
                }
            }
        } catch (_: Exception) {
        }
    }

    private fun persist() {
        val ctx = context ?: return
        try {
            val arr = JSONArray()
            val pinsCopy = HashMap<String, String>()
            synchronized(lock) {
                for (server in servers.values) {
                    arr.put(
                        JSONObject()
                            .put("id", server.id)
                            .put("link", server.link)
                            .put("protocol", server.protocol)
                            .put("host", server.host)
                            .put("port", server.port)
                            .put("remark", server.remark)
                            .put("code", server.code)
                            .put("delay", server.delay)
                            .put("ok", server.ok)
                    )
                }
                pinsCopy.putAll(pins)
            }
            val root = JSONObject().put("updatedAt", updatedAt).put("servers", arr)
            catalogFile(ctx).writeText(root.toString(), Charsets.UTF_8)
            val pinsObject = JSONObject()
            for ((key, value) in pinsCopy) pinsObject.put(key, value)
            val pinRoot = JSONObject().put("pins", pinsObject)
            pinsFile(ctx).writeText(pinRoot.toString(), Charsets.UTF_8)
        } catch (_: Exception) {
        }
    }
}
