// Package zedxcore wraps Xray-core for the ZedX Android app.
// It adds what libXray does not expose: starting Xray with a TUN fd that the
// Android VpnService created, reading live traffic counters and socket
// protection for VpnService.
package zedxcore

import (
	"encoding/json"
	"os"
	"strconv"
	"strings"
	"sync"

	libxray "github.com/xtls/libxray"
	"github.com/xtls/libxray/controller"
	core "github.com/xtls/xray-core/core"
	"github.com/xtls/xray-core/features/stats"
	_ "github.com/xtls/xray-core/main/distro/all"
)

// DialerController is implemented on the Java side by the VpnService so Xray's
// own sockets stay outside the tunnel.
type DialerController interface {
	ProtectFd(fd int) bool
}

var (
	mu       sync.Mutex
	instance *core.Instance
	statsMgr stats.Manager
)

const (
	uplinkCounter   = "outbound>>>proxy>>>traffic>>>uplink"
	downlinkCounter = "outbound>>>proxy>>>traffic>>>downlink"
)

// Invoke calls the libXray JSON API (link conversion, ping batch, ...).
func Invoke(requestJSON string) string {
	return libxray.Invoke(requestJSON)
}

// XrayVersion returns the version of the embedded Xray-core.
func XrayVersion() string {
	return core.Version()
}

// SetTunFd tells Xray which file descriptor is the VpnService TUN interface.
func SetTunFd(fd int) {
	_ = os.Setenv("xray.tun.fd", strconv.Itoa(fd))
	_ = os.Setenv("XRAY_TUN_FD", strconv.Itoa(fd))
}

// SetAssetDir sets the folder that holds geosite.dat and other data files.
func SetAssetDir(dir string) {
	_ = os.Setenv("xray.location.asset", dir)
}

// RegisterDialerController forwards Xray's socket protection callback.
func RegisterDialerController(c DialerController) {
	if c == nil {
		controller.RegisterDialerController(nil)
		return
	}
	controller.RegisterDialerController(func(fd uintptr) bool {
		return c.ProtectFd(int(fd))
	})
}

// Run starts Xray with the given JSON config. It returns an empty string on
// success, or the error message.
func Run(configJSON string) string {
	mu.Lock()
	defer mu.Unlock()
	if instance != nil {
		return "xray is already running"
	}
	config, err := core.LoadConfig("json", strings.NewReader(configJSON))
	if err != nil {
		return err.Error()
	}
	server, err := core.New(config)
	if err != nil {
		return err.Error()
	}
	if err := server.Start(); err != nil {
		_ = server.Close()
		return err.Error()
	}
	instance = server
	statsMgr = nil
	if feature := server.GetFeature(stats.ManagerType()); feature != nil {
		if manager, ok := feature.(stats.Manager); ok {
			statsMgr = manager
		}
	}
	return ""
}

// Stop stops the running Xray instance.
func Stop() string {
	mu.Lock()
	defer mu.Unlock()
	if instance == nil {
		return ""
	}
	err := instance.Close()
	instance = nil
	statsMgr = nil
	if err != nil {
		return err.Error()
	}
	return ""
}

// Running reports whether Xray is running.
func Running() bool {
	mu.Lock()
	defer mu.Unlock()
	return instance != nil && instance.IsRunning()
}

// Traffic returns {"up":bytes,"down":bytes} for the outbound tagged "proxy".
func Traffic() string {
	mu.Lock()
	defer mu.Unlock()
	var up, down int64
	if statsMgr != nil {
		if counter := statsMgr.GetCounter(uplinkCounter); counter != nil {
			up = counter.Value()
		}
		if counter := statsMgr.GetCounter(downlinkCounter); counter != nil {
			down = counter.Value()
		}
	}
	raw, _ := json.Marshal(map[string]int64{"up": up, "down": down})
	return string(raw)
}

// ResetTraffic zeroes the traffic counters.
func ResetTraffic() {
	mu.Lock()
	defer mu.Unlock()
	if statsMgr == nil {
		return
	}
	if counter := statsMgr.GetCounter(uplinkCounter); counter != nil {
		counter.Set(0)
	}
	if counter := statsMgr.GetCounter(downlinkCounter); counter != nil {
		counter.Set(0)
	}
}
