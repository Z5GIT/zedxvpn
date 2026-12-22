# ZedX VPN

اپ اندروید VPN با هستهٔ Xray. رابط کاربری همان `ZedX.html` است که داخل WebView اجرا می‌شود و همهٔ داده‌ها از لایهٔ بومی Kotlin می‌آید.

## امکانات

- **هستهٔ واقعی:** Xray-core از طریق [libXray](https://github.com/XTLS/libXray) (`v26.11.9`) با `VpnService` و TUN داخلی Xray. پروتکل‌ها: VLESS، VMess، Trojan، Shadowsocks.
- **پنج منبع کانفیگ گیت‌هاب:**
  - `barry-far/V2ray-Config`
  - `mahdibland/V2RayAggregator`
  - `MatinGhanbari/v2ray-configs`
  - `iboxz/free-v2ray-collector`
  - `lagzian/SS-Collector`
- **انتخاب سرور واقعی:** کانفیگ‌ها بر اساس نام/پرچم کشور گروه‌بندی می‌شوند. برای هر کشور چند سرور با Xray تست می‌شود و زمان پاسخ واقعی (میلی‌ثانیه) ثبت می‌شود. «خودکار» سریع‌ترین سرور تست‌شده را انتخاب می‌کند. اگر سرور اول وصل نشد، سرورهای بعدی امتحان می‌شوند.
- **به‌روزرسانی از گیت‌هاب:** اپ نسخهٔ آخر در `Z5GIT/zedxvpn/releases/latest` را می‌خواند، صفحهٔ به‌روزرسانی را نشان می‌دهد، APK را داخل اپ دانلود می‌کند و نصب‌کنندهٔ اندروید را باز می‌کند.
- **اطلاعات واقعی:** وضعیت اتصال، زمان، ترافیک دریافت/ارسال (از آمار Xray)، پینگ سرورها، نقشه (مبدأ از IP عمومی، مقصد از موقعیت واقعی سرور متصل‌شده)، لیست برنامه‌های نصب‌شده برای تونل‌سازی جداگانه، DNS/MTU، مسدود کردن تبلیغات (`geosite:category-ads-all`)، اطلاعات دستگاه و نسخه.
- **بخش‌های غیرفعال در این نسخه:** گزارش مشکل، گزارش اتصال، گزارش خطا، ورود گوگل، خروج/حذف حساب، دستگاه‌های دیگر. این‌ها فقط پیام «در این نسخه فعال نیست» نشان می‌دهند.
- **مسیرهای پشتیبان:** لیست سرورهای تست‌شدهٔ همان لوکیشن با امکان انتخاب سرور اولویت‌دار.

## نصب

آخرین APK را از [Releases](../../releases/latest) بگیر و روی اندروید ۷ یا بالاتر نصب کن. برای نصب نسخه‌های بعدی از داخل اپ، اجازهٔ «نصب برنامه‌های ناشناس» را به ZedX بده. همهٔ نسخه‌ها با یک کلید ثابت امضا می‌شوند تا روی نسخهٔ قبلی نصب شوند.

## انتشار نسخهٔ جدید

1. نسخه را در `app/build.gradle.kts` تغییر نده؛ ورک‌فلو آن را از ورودی می‌گیرد.
2. در تب Actions، ورک‌فلو **Release APK** را با ورودی `version` (مثلاً `1.0.1`) اجرا کن.
3. ورک‌فلو هسته را با gomobile می‌سازد، APK را با کلید مخزن امضا می‌کند، تگ `v1.0.1` و Release را می‌سازد و `ZedX-v1.0.1.apk` را الصاق می‌کند.

نسخه‌های اپ قدیمی، نسخهٔ جدید را از همان Release پیدا می‌کنند و آپدیت می‌شوند.

## ساخت محلی

نیازها: JDK 17، Android SDK (API 35، Build-Tools 35)، NDK، Go 1.27، gomobile، Node (برای بررسی نحوی).

```bash
# ۰. سرهم کردن اسکریپت رابط وب از سه بخش موجود در web/
cat web/app.part1.js web/app.part2.js web/app.part3.js > app/src/main/assets/app.js
node --check app/src/main/assets/app.js

# ۱. ساخت پل Xray (یک بار، یا بعد از تغییر zedxcore/)
cd zedxcore
go install golang.org/x/mobile/cmd/gomobile@v0.0.0-20261011034528-197770444867
go install golang.org/x/mobile/cmd/gobind@v0.0.0-20261011034528-197770444867
gomobile init
gomobile bind -target=android/arm64,android/arm -androidapi 24 -trimpath \
  -ldflags="-checklinkname=0 -s -w -buildid= -extldflags=-Wl,-z,max-page-size=16384,--pack-dyn-relocs=android" \
  -o ../app/libs/zedxcore.aar .

# ۲. فایل‌های وب و geosite.dat (همان دستورهای ورک‌فلو در .github/workflows/release.yml)
#    Leaflet، topojson-client، countries-110m.json، پنج فونت وزیرمتن و geosite.dat

# ۳. ساخت APK (کلید امضا را با متغیرهای محیطی بده)
cd ..
ZEDX_KEYSTORE_PATH=... ZEDX_KEYSTORE_PASSWORD=... ZEDX_KEY_ALIAS=... ZEDX_KEY_PASSWORD=... \
  gradle :app:assembleRelease -PzedxVersionName=1.0.0 -PzedxVersionCode=10000
```

## ساختار پروژه

| مسیر | توضیح |
| --- | --- |
| `zedxcore/` | پل Go روی libXray و Xray-core: اجرای Xray با TUN fd، آمار ترافیک، محافظت سوکت‌ها |
| `app/src/main/java/com/zedx/vpn/` | سرویس VPN، جمع‌آوری و تست کانفیگ‌ها، مدیریت به‌روزرسانی، پل JavaScript |
| `web/app.part1.js` تا `part3.js` | کد رابط وب؛ ورک‌فلو آن‌ها را به `app/src/main/assets/app.js` می‌چسباند |
| `app/src/main/assets/ZedX.html` | صفحهٔ رابط کاربری. Leaflet، فونت وزیرمتن، دادهٔ نقشه و `geosite.dat` هنگام ساخت توسط ورک‌فلو دانلود می‌شوند |
| `tools/webtest.js` | تست دود رابط وب با jsdom و لایهٔ بومی ساختگی |
| `.github/workflows/release.yml` | ساخت و انتشار APK |

## مجوزها

کد اپ تحت مجوز MIT است (`LICENSE`). هستهٔ اتصال Xray-core و libXray تحت MPL-2.0 هستند. Leaflet (BSD-2-Clause)، Natural Earth (مالکیت عمومی)، topojson-client (ISC)، قلم Vazirmatn (SIL OFL 1.1) و فهرست دامنه‌ها از v2fly/domain-list-community (MIT).

## محدودیت‌ها

- کانفیگ‌ها عمومی و رایگان‌اند و متعلق به ZedX نیستند. کیفیت و پایداری آن‌ها تضمین نمی‌شود.
- فقط پروتکل‌های پشتیبانی‌شده توسط Xray (VLESS، VMess، Trojan، Shadowsocks) استفاده می‌شوند. Hysteria2، TUIC و SSR کنار گذاشته می‌شوند.
- اتصال واقعی باید روی گوشی اندروید آزمایش شود؛ در محیط ساخت (لینوکس بدون اندروید) فقط ساخت و بررسی‌های استاتیک انجام شده است.
