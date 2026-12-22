<div align="center">

# ZedX

Android VPN app with the Xray core.

<p>
  <a href="https://github.com/Z5GIT/zedxvpn/releases/latest/download/ZedX.apk">
    <b>Download ZedX.apk</b>
  </a>
</p>

[![Latest Release](https://img.shields.io/github/v/release/Z5GIT/zedxvpn?label=Latest&color=2563eb&labelColor=1e293b)](https://github.com/Z5GIT/zedxvpn/releases/latest)
[![Android](https://img.shields.io/badge/Android-7.0%2B-16a34a?labelColor=1e293b)](#download)

[Releases](https://github.com/Z5GIT/zedxvpn/releases) · [Verification](#verification) · [فارسی](#fa)

</div>

---

## Download

Most Android phones only need the universal APK ([**`ZedX.apk`**](https://github.com/Z5GIT/zedxvpn/releases/latest/download/ZedX.apk)). Direct links for all files in the [latest release](https://github.com/Z5GIT/zedxvpn/releases/latest):

| File | Target |
| --- | --- |
| [**`ZedX.apk`**](https://github.com/Z5GIT/zedxvpn/releases/latest/download/ZedX.apk) | All Android phones — 64-bit & 32-bit (Recommended) |
| [`ZedX-arm64-v8a.apk`](https://github.com/Z5GIT/zedxvpn/releases/latest/download/ZedX-arm64-v8a.apk) | 64-bit ARM Android phones (smaller file, used by in-app updates) |
| [`ZedX-armeabi-v7a.apk`](https://github.com/Z5GIT/zedxvpn/releases/latest/download/ZedX-armeabi-v7a.apk) | Older 32-bit ARM Android phones |
| [`ZedX-x86_64.apk`](https://github.com/Z5GIT/zedxvpn/releases/latest/download/ZedX-x86_64.apk) | Android emulators & Chromebooks |
| [`SHA256SUMS`](https://github.com/Z5GIT/zedxvpn/releases/latest/download/SHA256SUMS) | SHA-256 checksums |

All files have the same package name (`com.zedx.vpn`) and the same signing key. Install only one of them on a phone.

## Features

- **Real core:** Xray-core through [libXray](https://github.com/XTLS/libXray) (`v26.11.9`) with Android `VpnService` and Xray TUN. Protocols: VLESS, VMess, Trojan, Shadowsocks.
- **Five GitHub config sources:**
  - `barry-far/V2ray-Config`
  - `mahdibland/V2RayAggregator`
  - `MatinGhanbari/v2ray-configs`
  - `iboxz/free-v2ray-collector`
  - `lagzian/SS-Collector`
- **Real server selection:** configs are grouped by country. For each country a few servers are tested with Xray and the real latency (ms) is stored. "Auto" picks the fastest tested server. If the first server fails, the next servers are tried.
- **Updates from GitHub:** the app reads `releases/latest`, shows the update page, downloads the APK that matches the phone CPU (arm64-v8a, armeabi-v7a or x86_64), and opens the Android installer.
- **Real data:** connection status, time, download/upload traffic (from Xray stats), server ping, map (origin from public IP, destination from the real location of the connected server), installed app list for split tunneling, DNS/MTU, ad block (`geosite:category-ads-all`), device info and version.
- **Not active in this version:** problem report, connection report, crash report, Google login, logout/delete account, other devices. These only show the message «در این نسخه فعال نیست».
- **Backup routes:** list of tested servers of the same location, with a pinned first server.

## Installation & Updates

### Android

1. Download and open **`ZedX.apk`**.
2. If prompted by Android, allow **Install unknown apps** for your browser or file manager.
3. Updates install directly over the existing version — no need to uninstall first. The app also checks for updates automatically and downloads the file for your phone CPU.

If Android shows a package error:

- **"App not installed" / "Package appears to be invalid":** the APK is for another CPU (for example arm64-v8a on an x86_64 emulator), or the installed ZedX has a different signature. Install `ZedX.apk` (universal), or uninstall the old ZedX first, then install again.
- **"There was a problem parsing the package":** the download is incomplete. Download the file again and compare its SHA-256 with `SHA256SUMS`.

## Verification

Verify file integrity using `SHA256SUMS` from the release page:

```bash
sha256sum --check --ignore-missing SHA256SUMS
```

On Windows PowerShell:

```powershell
Get-FileHash .\ZedX.apk -Algorithm SHA256
```

Verify the Android APK signing certificate:

```bash
apksigner verify --print-certs ZedX.apk
```

Expected Android SHA-256 signing certificate fingerprint:

```text
41:42:D3:CF:30:1D:44:3B:ED:3C:29:AE:49:BC:1E:66:37:DE:BD:6E:32:BE:A0:BF:32:EA:4D:1A:CE:9F:9E:36
```

---

<a id="fa"></a>

<div dir="rtl">

## فارسی

[English](#zedx) · [انتشارها](https://github.com/Z5GIT/zedxvpn/releases)

### دانلود و نصب

آخرین نسخهٔ ZedX برای **اندروید ۷ به بالا** (۶۴ و ۳۲ بیتی):

<p>
  <a href="https://github.com/Z5GIT/zedxvpn/releases/latest/download/ZedX.apk">دانلود مستقیم ZedX.apk (همهٔ گوشی‌ها)</a>
</p>

| فایل | دستگاه |
| --- | --- |
| [**`ZedX.apk`**](https://github.com/Z5GIT/zedxvpn/releases/latest/download/ZedX.apk) | همهٔ گوشی‌های اندروید — ۶۴ و ۳۲ بیتی (پیشنهادی) |
| [`ZedX-arm64-v8a.apk`](https://github.com/Z5GIT/zedxvpn/releases/latest/download/ZedX-arm64-v8a.apk) | گوشی‌های ۶۴ بیتی ARM (حجم کمتر، مورد استفاده در آپدیت درون‌برنامه‌ای) |
| [`ZedX-armeabi-v7a.apk`](https://github.com/Z5GIT/zedxvpn/releases/latest/download/ZedX-armeabi-v7a.apk) | گوشی‌های قدیمی‌تر ۳۲ بیتی |
| [`ZedX-x86_64.apk`](https://github.com/Z5GIT/zedxvpn/releases/latest/download/ZedX-x86_64.apk) | شبیه‌سازها و کروم‌بوک‌ها |
| [`SHA256SUMS`](https://github.com/Z5GIT/zedxvpn/releases/latest/download/SHA256SUMS) | هش SHA-256 برای بررسی سلامت فایل |

همهٔ فایل‌ها یک نام بسته (`com.zedx.vpn`) و یک کلید امضا دارند. روی گوشی فقط یکی از آن‌ها را نصب کنید.

#### نصب روی اندروید

1. فایل **`ZedX.apk`** را دانلود و باز کنید.
2. در صورت درخواست اندروید، دسترسی **نصب برنامه‌های ناشناس** را برای مرورگر یا فایل‌منیجر فعال کنید.
3. برای به‌روزرسانی‌های بعدی نیازی به حذف نسخهٔ قبلی نیست. اپ خودش نسخهٔ جدید را پیدا می‌کند و فایل مناسب پردازندهٔ گوشی را دانلود می‌کند.

اگر اندروید خطای بسته داد:

- **«برنامه نصب نشد» یا «بسته نامعتبر است»:** فایل برای پردازندهٔ دیگری است (مثلاً arm64-v8a روی شبیه‌ساز x86_64)، یا امضای ZedX نصب‌شده فرق دارد. فایل `ZedX.apk` (یونیورسال) را نصب کنید، یا اول نسخهٔ قبلی ZedX را حذف کنید و بعد دوباره نصب کنید.
- **«خطا در تجزیهٔ بسته»:** دانلود کامل نشده است. فایل را دوباره بگیرید و هش SHA-256 آن را با `SHA256SUMS` مقایسه کنید.

### امکانات

- **هستهٔ واقعی:** Xray-core از طریق libXray با `VpnService` اندروید و TUN داخلی Xray. پروتکل‌ها: VLESS، VMess، Trojan، Shadowsocks.
- **پنج منبع کانفیگ گیت‌هاب:** `barry-far/V2ray-Config`، `mahdibland/V2RayAggregator`، `MatinGhanbari/v2ray-configs`، `iboxz/free-v2ray-collector` و `lagzian/SS-Collector`.
- **انتخاب سرور واقعی:** برای هر کشور چند سرور با Xray تست می‌شود و زمان پاسخ واقعی ثبت می‌شود. «خودکار» سریع‌ترین سرور را انتخاب می‌کند.
- **به‌روزرسانی از گیت‌هاب:** اپ نسخهٔ آخر را از `Z5GIT/zedxvpn/releases/latest` می‌خواند، APK مناسب گوشی را داخل اپ دانلود می‌کند و نصب‌کنندهٔ اندروید را باز می‌کند.
- **اطلاعات واقعی:** وضعیت اتصال، زمان، ترافیک دریافت/ارسال، پینگ سرورها، نقشه (مبدأ از IP عمومی، مقصد از موقعیت سرور متصل‌شده)، لیست برنامه‌ها برای تونل‌سازی جداگانه، DNS/MTU، مسدود کردن تبلیغات (`geosite:category-ads-all`)، اطلاعات دستگاه و نسخه.
- **بخش‌های غیرفعال در این نسخه:** گزارش مشکل، گزارش اتصال، گزارش خطا، ورود گوگل، خروج/حذف حساب و دستگاه‌های دیگر. این‌ها فقط پیام «در این نسخه فعال نیست» نشان می‌دهند.
- **مسیرهای پشتیبان:** لیست سرورهای تست‌شدهٔ همان لوکیشن با امکان انتخاب سرور اولویت‌دار.

### بررسی سلامت فایل

```bash
sha256sum --check --ignore-missing SHA256SUMS
apksigner verify --print-certs ZedX.apk
```

اثر انگشت SHA-256 گواهی امضای اندروید:

```text
41:42:D3:CF:30:1D:44:3B:ED:3C:29:AE:49:BC:1E:66:37:DE:BD:6E:32:BE:A0:BF:32:EA:4D:1A:CE:9F:9E:36
```

## Release a new version

1. Do not change the version in `app/build.gradle.kts`; the workflow reads it from the input.
2. In the Actions tab, run the **Release APK** workflow with the `version` input (for example `1.0.1`).
3. The workflow builds the Xray core with gomobile for arm64, arm and amd64, builds four APKs (universal + one per CPU), signs them with the repository key, creates the tag `v1.0.1` and the Release, writes `SHA256SUMS`, and uploads all files.

Older app versions find the new release in the same place and update in the app.

## Local build

Needs: JDK 17, Android SDK (API 35, Build-Tools 35), NDK, Go 1.27, gomobile, Node (for the syntax check).

```bash
# 0. Assemble the web UI script from the three parts in web/
cat web/app.part1.js web/app.part2.js web/app.part3.js > app/src/main/assets/app.js
node --check app/src/main/assets/app.js

# 1. Build the Xray bridge (once, or after changing zedxcore/)
cd zedxcore
go install golang.org/x/mobile/cmd/gomobile@v0.0.0-20261011034528-197770444867
go install golang.org/x/mobile/cmd/gobind@v0.0.0-20261011034528-197770444867
gomobile init
gomobile bind -target=android/arm64,android/arm,android/amd64 -androidapi 24 -trimpath \
  -ldflags="-checklinkname=0 -s -w -buildid= -extldflags=-Wl,-z,max-page-size=16384,--pack-dyn-relocs=android" \
  -o ../app/libs/zedxcore.aar .

# 2. Web files and geosite.dat (same commands as the workflow in .github/workflows/release.yml)
#    Leaflet, topojson-client, countries-110m.json, five Vazirmatn fonts and geosite.dat

# 3. Build the APKs (give the signing key in environment variables)
cd ..
ZEDX_KEYSTORE_PATH=... ZEDX_KEYSTORE_PASSWORD=... ZEDX_KEY_ALIAS=... ZEDX_KEY_PASSWORD=... \
  gradle :app:assembleRelease -PzedxVersionName=1.0.0 -PzedxVersionCode=10000
# Output: app/build/outputs/apk/release/app-{universal,arm64-v8a,armeabi-v7a,x86_64}-release.apk
```

## Project layout

| Path | Description |
| --- | --- |
| `zedxcore/` | Go bridge over libXray and Xray-core: runs Xray with the TUN fd, traffic stats, socket protection |
| `app/src/main/java/com/zedx/vpn/` | VPN service, config collection and testing, update manager, JavaScript bridge |
| `web/app.part1.js` to `part3.js` | Web UI code; the workflow joins them into `app/src/main/assets/app.js` |
| `app/src/main/assets/ZedX.html` | UI page. Leaflet, Vazirmatn, map data and `geosite.dat` are downloaded by the workflow at build time |
| `tools/webtest.js` | Smoke test of the web UI with jsdom and a fake native layer |
| `.github/workflows/release.yml` | Build and publish the APKs |

## Licenses

App code is MIT (`LICENSE`). Xray-core and libXray are MPL-2.0. Leaflet (BSD-2-Clause), Natural Earth (public domain), topojson-client (ISC), Vazirmatn font (SIL OFL 1.1), and the domain list from v2fly/domain-list-community (MIT).

## Limits

- Configs are public and free; they do not belong to ZedX. Their quality and stability are not guaranteed.
- Only protocols supported by Xray are used (VLESS, VMess, Trojan, Shadowsocks). Hysteria2, TUIC and SSR are skipped.
- A real connection must be tested on an Android phone; in the build environment (Linux without Android) only builds and static checks are done.

</div>
