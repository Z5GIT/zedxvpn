package com.zedx.vpn

data class ConnectArgs(
    val location: String,
    val protocol: String,
    val dns: String,
    val mtu: Int,
    val adBlock: Boolean,
    val excluded: List<String>
)

/** Shared connection state. The service writes, the JS bridge reads. */
object VpnState {
    @Volatile var status: String = "disconnected" // disconnected | connecting | connected
    @Volatile var location: String? = null
    @Volatile var serverJson: String? = null
    @Volatile var error: String? = null
    @Volatile var errorDetail: String? = null
    @Volatile var attempt: Int = 0
    @Volatile var attemptTotal: Int = 0
    @Volatile var seconds: Int = 0
    @Volatile var rx: Long = 0
    @Volatile var tx: Long = 0
    @Volatile var lastRx: Long = 0
    @Volatile var lastTx: Long = 0
    @Volatile var lastSeconds: Int = 0
    @Volatile var lastLocation: String? = null
    @Volatile var lastServerJson: String? = null
}
