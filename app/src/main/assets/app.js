'use strict';
/* ZedX Android Web UI. Every live value comes from the native layer (window.ZedXNative). */
const $ = s => document.querySelector(s);
const $$ = s => Array.from(document.querySelectorAll(s));
const tr = k => (T[state.lang] && T[state.lang][k]) || T.fa[k] || k;
const fa = n => String(n).replace(/\d/g, d => '۰۱۲۳۴۵۶۷۸۹'[d]).replace(/\./g, '٫');
const number = n => state.lang === 'fa' ? fa(n) : String(n);
const safeStore = {
  get(k, f) { try { const v = localStorage.getItem('zedx:' + k); return v === null ? f : JSON.parse(v); } catch { return f; } },
  set(k, v) { try { localStorage.setItem('zedx:' + k, JSON.stringify(v)); return true; } catch { return false; } }
};

const T = {
fa: {
  disconnected: 'متصل نیستی', tapToConnect: 'یک لمس تا اینترنت آزاد', connecting: 'در حال اتصال…', preparing: 'در حال آماده‌سازی مسیر اتصال', connected: 'متصل',
  automatic: 'خودکار', autoDesc: 'سریع‌ترین سرور تست‌شده', settings: 'تنظیمات', googleLogin: 'ورود با گوگل', googleDesc: 'در این نسخه غیرفعال است',
  connection: 'اتصال', adBlock: 'مسدود کردن تبلیغات', splitTunnel: 'تونل‌سازی جداگانه', appsOutside: 'برنامه بیرون از تونل', appsNone: 'بدون برنامه',
  advanced: 'تنظیمات پیشرفته', connectionReport: 'ارسال گزارش اتصال', connectionReportDesc: 'در این نسخه غیرفعال است', crashReport: 'ارسال گزارش خطا (کرش)', crashReportDesc: 'در این نسخه غیرفعال است',
  general: 'عمومی', language: 'زبان', appearance: 'ظاهر', systemTheme: 'هماهنگ با سیستم', darkTheme: 'تیره', lightTheme: 'روشن', devices: 'دستگاه‌ها', thisDevice: 'این گوشی',
  reportProblem: 'گزارش مشکل', backupRoutes: 'مسیرهای پشتیبان', about: 'درباره ZedX', logout: 'خروج از حساب', deleteAccount: 'حذف حساب',
  whatProblem: 'چه مشکلی؟', notConnecting: 'وصل نمی‌شود', slow: 'کند است', unstable: 'قطع و وصل می‌شود', loginIssue: 'ورود', other: 'چیز دیگر', whatHappened: 'چه شد؟',
  reportPlaceholder: 'توضیح کوتاه دربارهٔ مشکل', includedInReport: 'اطلاعات این گزارش', version: 'نسخه', device: 'دستگاه', selectedLocation: 'انتخاب اتصال', connectionStatus: 'وضعیت اتصال',
  saveReport: 'ذخیره گزارش', reportDisabledNote: 'ارسال گزارش پشتیبانی در این نسخه غیرفعال است.', disabledFeature: 'این بخش در این نسخه فعال نیست.',
  checkUpdates: 'بررسی به‌روزرسانی', privacy: 'سیاست حریم خصوصی', terms: 'شرایط استفاده', licenses: 'مجوزهای متن‌باز',
  locations: 'لوکیشن‌ها', searchCountry: 'جستجوی کشور', allLocations: 'همهٔ لوکیشن‌ها', ping: 'پینگ', fastest: 'سریع‌ترین', choose: 'انتخاب خودت', viaTunnel: 'از طریق',
  bytes: 'بایت', kb: 'کیلوبایت', mb: 'مگابایت', gb: 'گیگابایت', lastConnection: 'آخرین اتصال', minute: 'دقیقه', minutesAgo: 'دقیقه پیش',
  idleTitle: 'آماده اتصال', idleDesc: 'سوییچ را بزن تا وصل شوی', unlimited: 'ترافیک نامحدود', unlimitedDesc: 'بدون محدودیت حجم مصرفی',
  save: 'ذخیره تنظیمات', saved: 'تنظیمات ذخیره شد.', appsTitle: 'برنامه‌های خارج از تونل', appsNotice: 'برنامه‌های انتخاب‌شده از VPN خارج می‌مانند.',
  advancedTitle: 'تنظیمات پیشرفته', protocol: 'پروتکل اتصال', automaticProtocol: 'خودکار', dns: 'DNS', mtu: 'MTU', devicesTitle: 'دستگاه فعلی', routesTitle: 'مسیرهای پشتیبان',
  routesNotice: 'سرور انتخاب‌شده اول امتحان می‌شود. اگر وصل نشد، سرور بعدی امتحان می‌شود.', routesAuto: 'خودکار (سریع‌ترین)', routesEmpty: 'هنوز سرور تست‌شده‌ای نیست. لوکیشن‌ها را تازه کن.',
  scanning: 'در حال جستجوی سرورها…', scanProgress: 'تست سرور', rescanStarted: 'جستجوی سرورها شروع شد.', scanBusy: 'برای جستجوی دوباره، اول اتصال را قطع کن.',
  noConfigs: 'هیچ کانفیگی از منابع دریافت نشد.', noServers: 'سروری پیدا نشد. دکمهٔ تازه‌سازی را بزن.', mapError: 'بارگذاری نقشه ناموفق بود.', mapLoading: 'در حال آماده‌سازی نقشه…',
  splitSaved: 'تنظیمات برنامه‌ها ذخیره شد.', dnsInvalid: 'DNS معتبر نیست.', of: 'از', perSecond: 'در ثانیه', cancel: 'انصراف',
  updateTitle: 'به‌روزرسانی', checking: 'در حال بررسی به‌روزرسانی…',   updateAvailable: 'نسخه جدید لازم است', updateAvailableDesc: 'نسخه جدید ZedX آماده نصب است.',
  upToDate: 'نسخه‌ات به‌روز است', upToDateDesc: 'نسخه جدیدتری در گیت‌هاب نیست.', updateCheckFailed: 'بررسی به‌روزرسانی ناموفق بود', updateNetworkError: 'اتصال به گیت‌هاب برقرار نشد.',
  noUpdateFound: 'نسخه‌ای با فایل APK پیدا نشد.', downloadingUpdate: 'در حال دریافت به‌روزرسانی…', updateReady: 'به‌روزرسانی دانلود شد', updateReadyDesc: 'برای نصب، دکمه زیر را بزن.',
  downloadFailed: 'دریافت ناموفق بود.', downloadUpdate: 'دریافت نسخه جدید', installUpdate: 'نصب نسخه جدید', installPermission: 'اجازه نصب برنامه‌ها را به ZedX بده و دوباره بزن.', newVersion: 'نسخه جدید',
  couldNotConnect: 'اتصال برقرار نشد.', noServersForChoice: 'برای این انتخاب سرور تست‌شده‌ای نیست.', permissionDenied: 'اجازه VPN داده نشد.', connectionLost: 'اتصال قطع شد.',
  revoked: 'اتصال VPN از بیرون قطع شد.', vpnDenied: 'ساخت تونل VPN ممکن نشد.', busy: 'اتصال در حال انجام است.', badLocation: 'لوکیشن معتبر نیست.',
  androidLabel: 'اندروید', xrayLabel: 'هسته Xray', repoLabel: 'مخزن گیت‌هاب',
  privacyText: 'ZedX هیچ حساب کاربری ندارد و اطلاعات شخصی جمع‌آوری نمی‌کند. برای ساخت فهرست سرورها، فهرست‌های عمومی کانفیگ از پنج مخزن گیت‌هاب دریافت می‌شود. برای نمایش مبدأ روی نقشه، کشور و موقعیت تقریبی IP عمومی از سرویس ipwho.is پرسیده می‌شود. هنگام بررسی به‌روزرسانی، نسخه منتشرشده در مخزن Z5GIT/zedxvpn خوانده می‌شود. ترافیک شما فقط از تونل Xray روی همین گوشی عبور می‌کند و جایی ذخیره یا ارسال نمی‌شود. «گزارش مشکل»، «گزارش اتصال» و «گزارش خطا» در این نسخه غیرفعال‌اند.',
  termsText: 'ZedX ابزار متن‌باز اتصال به کانفیگ‌های عمومی است. سرورها و کانفیگ‌ها متعلق به ZedX نیستند و از مخازن عمومی گیت‌هاب جمع‌آوری می‌شوند؛ کیفیت و پایداری آن‌ها تضمین نمی‌شود. مسئولیت استفاده از اتصال مطابق قوانین محل زندگی شماست. اپ هیچ تضمینی برای دسترسی همیشگی به اینترنت آزاد نمی‌دهد.',
  licensesText: 'هسته اتصال: Xray-core (مجوز MPL-2.0) و libXray (مجوز MPL-2.0). نقشه: Leaflet (BSD-2-Clause)، Natural Earth (مالکیت عمومی) و topojson-client (ISC). قلم: Vazirmatn (SIL OFL 1.1). فهرست دامنه‌های تبلیغاتی: v2fly/domain-list-community (MIT).'
},
en: {
  disconnected: 'Disconnected', tapToConnect: 'One touch to a free internet', connecting: 'Connecting…', preparing: 'Preparing connection route', connected: 'Connected',
  automatic: 'Automatic', autoDesc: 'Fastest tested server', settings: 'Settings', googleLogin: 'Sign in with Google', googleDesc: 'Not active in this version',
  connection: 'Connection', adBlock: 'Block advertisements', splitTunnel: 'Split tunneling', appsOutside: 'apps excluded', appsNone: 'None',
  advanced: 'Advanced settings', connectionReport: 'Connection reports', connectionReportDesc: 'Not active in this version', crashReport: 'Crash reports', crashReportDesc: 'Not active in this version',
  general: 'General', language: 'Language', appearance: 'Appearance', systemTheme: 'System default', darkTheme: 'Dark', lightTheme: 'Light', devices: 'Devices', thisDevice: 'This phone',
  reportProblem: 'Report a problem', backupRoutes: 'Backup routes', about: 'About ZedX', logout: 'Sign out', deleteAccount: 'Delete account',
  whatProblem: 'What is the problem?', notConnecting: 'Not connecting', slow: 'Slow', unstable: 'Unstable connection', loginIssue: 'Login', other: 'Other', whatHappened: 'What happened?',
  reportPlaceholder: 'Briefly describe the issue', includedInReport: 'Report details', version: 'Version', device: 'Device', selectedLocation: 'Selected location', connectionStatus: 'Connection status',
  saveReport: 'Save report', reportDisabledNote: 'Sending support reports is disabled in this version.', disabledFeature: 'This section is not active in this version.',
  checkUpdates: 'Check for updates', privacy: 'Privacy policy', terms: 'Terms of use', licenses: 'Open-source licenses',
  locations: 'Locations', searchCountry: 'Search countries', allLocations: 'All locations', ping: 'Ping', fastest: 'Fastest', choose: 'Selected by you', viaTunnel: 'Via',
  bytes: 'B', kb: 'KB', mb: 'MB', gb: 'GB', lastConnection: 'Last connection', minute: 'min', minutesAgo: 'min ago',
  idleTitle: 'Ready', idleDesc: 'Flip the switch to connect', unlimited: 'Unlimited traffic', unlimitedDesc: 'No data limit',
  save: 'Save settings', saved: 'Settings saved.', appsTitle: 'Apps outside the tunnel', appsNotice: 'Selected apps bypass the VPN.',
  advancedTitle: 'Advanced settings', protocol: 'Protocol', automaticProtocol: 'Automatic', dns: 'DNS', mtu: 'MTU', devicesTitle: 'Current device', routesTitle: 'Backup routes',
  routesNotice: 'The selected server is tried first. If it fails, the next one is tried.', routesAuto: 'Automatic (fastest)', routesEmpty: 'No tested server yet. Refresh the locations.',
  scanning: 'Scanning servers…', scanProgress: 'Testing', rescanStarted: 'Server scan started.', scanBusy: 'Disconnect first to scan again.',
  noConfigs: 'No configs were received from the sources.', noServers: 'No server found. Tap refresh.', mapError: 'Map failed to load.', mapLoading: 'Preparing map…',
  splitSaved: 'App settings saved.', dnsInvalid: 'DNS is not valid.', of: 'of', perSecond: '/s', cancel: 'Cancel',
  updateTitle: 'Update', checking: 'Checking for updates…',   updateAvailable: 'A new version is required', updateAvailableDesc: 'A new ZedX version is ready to install.',
  upToDate: 'You are up to date', upToDateDesc: 'There is no newer version on GitHub.', updateCheckFailed: 'Update check failed', updateNetworkError: 'Could not reach GitHub.',
  noUpdateFound: 'No release with an APK file was found.', downloadingUpdate: 'Downloading update…', updateReady: 'Update downloaded', updateReadyDesc: 'Tap the button below to install.',
  downloadFailed: 'Download failed.', downloadUpdate: 'Download update', installUpdate: 'Install update', installPermission: 'Allow ZedX to install apps, then tap again.', newVersion: 'New version',
  couldNotConnect: 'Could not connect.', noServersForChoice: 'No tested server for this choice.', permissionDenied: 'VPN permission was denied.', connectionLost: 'Connection lost.',
  revoked: 'The VPN was stopped by the system.', vpnDenied: 'Could not create the VPN tunnel.', busy: 'A connection is in progress.', badLocation: 'Invalid location.',
  androidLabel: 'Android', xrayLabel: 'Xray core', repoLabel: 'GitHub repository',
  privacyText: 'ZedX has no user account and collects no personal data. To build the server list, public config lists are downloaded from five GitHub repositories. To show your origin on the map, the country and approximate location of your public IP is requested from ipwho.is. When checking for updates, the release published in the Z5GIT/zedxvpn repository is read. Your traffic only passes through the Xray tunnel on this phone and is not stored or sent anywhere. "Report a problem", "Connection reports" and "Crash reports" are disabled in this version.',
  termsText: 'ZedX is an open-source tool for connecting to public configs. The servers and configs are not owned by ZedX and are collected from public GitHub repositories; their quality and stability are not guaranteed. You are responsible for using the connection in line with the laws where you live. The app makes no promise of permanent access to a free internet.',
  licensesText: 'Connection core: Xray-core (MPL-2.0) and libXray (MPL-2.0). Map: Leaflet (BSD-2-Clause), Natural Earth (public domain) and topojson-client (ISC). Font: Vazirmatn (SIL OFL 1.1). Ad domain list: v2fly/domain-list-community (MIT).'
}
};

/* Flags and country names for the origin marker */
const FLAGS={
tr:'<rect width="36" height="36" fill="#e30a17"/><circle cx="14" cy="18" r="8.5" fill="#fff"/><circle cx="16.5" cy="18" r="6.8" fill="#e30a17"/><path d="m24 18-3 1 2 3-.1-3.3 2.7-2-3.1.8-1.1-3" fill="#fff"/>',
de:'<rect width="36" height="36" fill="#111"/><rect y="12" width="36" height="12" fill="#dd0000"/><rect y="24" width="36" height="12" fill="#ffce00"/>',
nl:'<rect width="36" height="12" fill="#ae1c28"/><rect y="12" width="36" height="12" fill="#fff"/><rect y="24" width="36" height="12" fill="#21468b"/>',
fr:'<rect width="12" height="36" fill="#0055a4"/><rect x="12" width="12" height="36" fill="#fff"/><rect x="24" width="12" height="36" fill="#ef4135"/>',
se:'<rect width="36" height="36" fill="#006aa7"/><rect x="10" width="7" height="36" fill="#fecc00"/><rect y="14.5" width="36" height="7" fill="#fecc00"/>',
ch:'<rect width="36" height="36" fill="#da291c"/><rect x="15" y="8" width="6" height="20" fill="#fff"/><rect x="8" y="15" width="20" height="6" fill="#fff"/>',
gb:'<rect width="36" height="36" fill="#012169"/><path d="M0 0 36 36M36 0 0 36" stroke="#fff" stroke-width="7"/><path d="M0 0 36 36M36 0 0 36" stroke="#c8102e" stroke-width="2.3"/><path d="M18 0v36M0 18h36" stroke="#fff" stroke-width="11"/><path d="M18 0v36M0 18h36" stroke="#c8102e" stroke-width="6"/>'};

function escapeAttr(s) { return String(s).replace(/[&"'<>]/g, c => ({ '&': '&amp;', '"': '&quot;', "'": '&#39;', '<': '&lt;', '>': '&gt;' }[c])); }
function escapeHtml(s) { return escapeAttr(s); }
function truncate(s, n) { s = String(s || ''); return s.length > n ? s.slice(0, n - 1) + '…' : s; }
function toast(message) { const el = $('#toast'); el.textContent = message; el.classList.add('show'); clearTimeout(toast.timer); toast.timer = setTimeout(() => el.classList.remove('show'), 2600); }
function fmtBytes(value) { value = Number(value) || 0; if (value < 1024) return number(Math.round(value)) + ' ' + tr('bytes'); if (value < 1048576) return number((value / 1024).toFixed(1)) + ' ' + tr('kb'); if (value < 1073741824) return number((value / 1048576).toFixed(1)) + ' ' + tr('mb'); return number((value / 1073741824).toFixed(2)) + ' ' + tr('gb'); }
function timeLabel(seconds) { const h = Math.floor(seconds / 3600), m = Math.floor(seconds % 3600 / 60), s = seconds % 60; const value = [h, m, s].map(n => String(n).padStart(2, '0')).join(':'); return state.lang === 'fa' ? fa(value) : value; }
function pingColor(ms) { return ms <= 350 ? '#34d65c' : ms <= 800 ? '#f5aa2d' : '#f0605d'; }

/* ---------- Native bridge ---------- */
const native = (typeof window.ZedXNative === 'object' && window.ZedXNative) ? window.ZedXNative : null;
function callNative(method, ...args) {
  if (!native || typeof native[method] !== 'function') return null;
  try {
    const raw = native[method](...args);
    if (raw === undefined || raw === null) return null;
    if (typeof raw === 'string') { try { return JSON.parse(raw); } catch { return raw; } }
    return raw;
  } catch (e) { console.warn('native call failed', method, e); return null; }
}

/* ---------- State ---------- */
const state = {
  lang: safeStore.get('lang', 'fa'),
  theme: safeStore.get('theme', 'dark'),
  prefs: safeStore.get('prefs', { adBlock: true, connectionReport: false, crashReport: false }),
  selected: safeStore.get('selected', null),
  connected: false,
  connecting: false,
  seconds: 0,
  rx: 0,
  tx: 0,
  origin: { code: 'IR', id: 364, name: 'ایران', lat: 35.6892, lon: 51.3890 },
  originPromise: null,
  map: null,
  geo: null,
  svgRenderer: null,
  baseLayer: null,
  sourceLayer: null,
  destinationLayer: null,
  markerLayer: null,
  routeLayer: null,
  detail: null,
  protocol: safeStore.get('protocol', 'auto'),
  dns: safeStore.get('dns', '1.1.1.1'),
  mtu: safeStore.get('mtu', '1500'),
  excludedApps: safeStore.get('excludedApps', {}),
  locations: [],
  loc: { scanning: false, done: 0, total: 0, updatedAt: 0, count: 0, error: null },
  srv: { status: 'disconnected', seconds: 0, rx: 0, tx: 0, lastRx: 0, lastTx: 0, lastSeconds: 0 },
  dest: null,
  destKey: null,
  geoPending: null,
  info: {},
  apps: [],
  update: { checking: false, phase: 'idle' },
  lastErrorShown: null,
  updating: false
};
if (!['fa', 'en'].includes(state.lang)) state.lang = 'fa';
if (!['dark', 'light', 'system'].includes(state.theme)) state.theme = 'dark';
if (!state.prefs || typeof state.prefs !== 'object') state.prefs = { adBlock: true, connectionReport: false, crashReport: false };
state.prefs.connectionReport = false; state.prefs.crashReport = false;
if (typeof state.selected !== 'string' || !/^[A-Z]{2}$/.test(state.selected)) state.selected = null;
if (!['auto', 'VLESS', 'VMess', 'Trojan', 'Shadowsocks'].includes(state.protocol)) state.protocol = 'auto';
if (!['1280', '1420', '1500'].includes(String(state.mtu))) state.mtu = '1500';
if (!state.excludedApps || typeof state.excludedApps !== 'object' || Array.isArray(state.excludedApps)) state.excludedApps = {};

function flagHtml(code) {
  const svg = FLAGS[code];
  if (svg) return svg;
  const emoji = (code && /^[A-Z]{2}$/.test(code)) ? String.fromCodePoint(...[...code].map(c => 0x1F1E6 + c.charCodeAt(0) - 65)) : '';
  if (emoji && code !== 'XX') return `<span class="flag-emoji">${emoji}</span>`;
  return '<span class="flag-emoji">🌐</span>';
}
function locByCode(code) { return state.locations.find(l => l.code === code) || null; }
function locName(loc) { return state.lang === 'fa' ? loc.nameFa : loc.nameEn; }
function selectedLoc() { return state.selected ? locByCode(state.selected) : null; }
function locNameSafe() { const loc = selectedLoc(); return loc ? locName(loc) : tr('automatic'); }
function excludedList() { return Object.keys(state.excludedApps).filter(k => state.excludedApps[k]); }

/* ---------- Theme and language ---------- */
function applyTheme() { const effective = state.theme === 'system' ? (matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark') : state.theme; $('#app').dataset.theme = effective; }
function applyLanguage() {
  const dir = state.lang === 'fa' ? 'rtl' : 'ltr';
  document.documentElement.lang = state.lang; document.documentElement.dir = dir; document.title = 'ZedX';
  $$('[data-i18n]').forEach(el => { const key = el.dataset.i18n; if (T[state.lang][key]) el.textContent = tr(key); });
  $$('[data-placeholder]').forEach(el => el.placeholder = tr(el.dataset.placeholder));
  $('#languageValue').textContent = state.lang === 'fa' ? 'فارسی' : 'English';
  $('#themeValue').textContent = tr(state.theme === 'light' ? 'lightTheme' : state.theme === 'dark' ? 'darkTheme' : 'systemTheme');
  $('#protocolValue').textContent = state.protocol === 'auto' ? tr('automaticProtocol') : state.protocol;
  $('#deviceValue').textContent = tr('thisDevice');
  $('#mapLoading').textContent = tr('mapLoading');
  updateAppsCount(); renderLocationCard(); renderLocationList(); updateLive(); updateInfoTexts(); renderUpdate(); updateBadge();
  if (state.detail) renderDetail(state.detail);
}
function updateInfoTexts() {
  const info = state.info || {};
  $('#aboutVersion').textContent = 'Android · ' + (info.version || '');
  $('#reportVersion').textContent = 'ZedX ' + (info.version || '') + ' · Xray ' + truncate(info.xray || '', 24);
  $('#reportDevice').textContent = (info.device || '') + ' · Android ' + (info.android || '');
}
function updateAppsCount() { const n = excludedList().length; $('#appsCount').textContent = n ? number(n) + ' ' + tr('appsOutside') : tr('appsNone'); }

/* ---------- Home screen ---------- */
function updateTraffic() {
  if (state.connected || state.connecting) {
    $('#trafficTitle').textContent = fmtBytes(state.rx + state.tx);
    $('#trafficSubtitle').textContent = '↓ ' + fmtBytes(state.rx) + ' · ↑ ' + fmtBytes(state.tx);
  } else if (state.srv.lastSeconds > 0) {
    $('#trafficTitle').textContent = tr('lastConnection');
    $('#trafficSubtitle').textContent = fmtBytes((state.srv.lastRx || 0) + (state.srv.lastTx || 0)) + ' · ' + number(Math.floor(state.srv.lastSeconds / 60)) + ' ' + tr('minute');
  } else {
    $('#trafficTitle').textContent = tr('unlimited');
    $('#trafficSubtitle').textContent = tr('unlimitedDesc');
  }
}
function serverLabel(server) {
  if (!server) return '';
  const name = state.lang === 'fa' ? server.countryFa : server.countryEn;
  if (server.remark) return truncate(server.remark, 30);
  return (name && server.code !== 'XX') ? name : server.host;
}
function updateLive() {
  let title, sub;
  if (state.connecting) {
    title = tr('connecting');
    const s = state.srv || {};
    sub = tr('preparing') + ((s.attemptTotal > 1 && s.attempt > 0) ? ' · ' + number(s.attempt) + '/' + number(s.attemptTotal) : '');
  } else if (state.connected) {
    title = tr('connected');
    sub = `${tr('viaTunnel')} ${serverLabel(state.srv.server) || 'ZedX'} · ${timeLabel(state.seconds)}`;
  } else {
    title = tr('disconnected'); sub = tr('tapToConnect');
  }
  const h = $('#statusTitle'), p = $('#statusSubtitle');
  if (h.textContent !== title) { h.textContent = title; h.classList.remove('text-enter'); void h.offsetWidth; h.classList.add('text-enter'); }
  if (p.textContent !== sub) { p.textContent = sub; p.classList.remove('text-enter'); void p.offsetWidth; p.classList.add('text-enter'); }
  $('#reportStatus').textContent = state.connected ? tr('connected') : tr('disconnected');
  $('#reportLocation').textContent = locNameSafe();
  const sw = $('#connectionSwitch');
  sw.setAttribute('aria-checked', String(state.connected));
  sw.classList.toggle('busy', state.connecting);
  $('#switchIcon').innerHTML = state.connected ? '<use href="#ic-check"/>' : '<use href="#ic-power"/>';
  updateTraffic();
}
function renderLocationCard() {
  const loc = selectedLoc();
  $('#locationFlag').innerHTML = loc ? flagHtml(loc.code) : '<svg viewBox="0 0 36 36"><circle cx="18" cy="18" r="18" fill="#4388f5"/><path d="m20 5-10 15h7l-1 11 11-15h-7z" fill="#fff"/></svg>';
  $('#locationTitle').textContent = loc ? locName(loc) : tr('automatic');
  $('#locationSubtitle').textContent = loc ? tr('choose') : tr('autoDesc');
  $('#locationMeta').innerHTML = loc
    ? `<svg class="chevron"><use href="#ic-left"/></svg><span class="ping">${loc.best}</span><span class="ping-dot" style="background:${pingColor(loc.best)}"></span>`
    : '<svg class="chevron"><use href="#ic-left"/></svg>';
  $('#reportLocation').textContent = loc ? locName(loc) : tr('automatic');
}
function scanSummary() {
  const loc = state.loc;
  if (loc.scanning) return ' · ' + tr('scanProgress') + ' ' + number(loc.done || 0) + '/' + number(loc.total || 0);
  if (loc.updatedAt > 0) { const mins = Math.max(0, Math.floor((Date.now() - loc.updatedAt) / 60000)); return ' · ' + (mins < 1 ? tr('scanProgress') + ' ✓' : number(mins) + ' ' + tr('minutesAgo')); }
  return '';
}
function renderLocationList() {
  if (!state.sheetOpen) return;
  const q = ($('#locationSearch').value || '').trim().toLowerCase();
  const loc = state.loc || {};
  let html = `<div class="auto-location ${state.selected === null ? 'selected' : ''}" data-code=""><span class="auto-bolt"><svg><use href="#ic-bolt"/></svg></span><span class="auto-copy"><span class="auto-title">${tr('automatic')}</span><br><span class="auto-sub">${tr('autoDesc')}</span></span><svg class="selected-mark"><use href="#ic-check"/></svg></div>`;
  html += `<div class="list-heading"><span>${tr('allLocations')}${escapeHtml(scanSummary())}</span><span>${loc.scanning ? tr('scanning') : tr('ping')}</span></div>`;
  let count = 0;
  state.locations.forEach((item, i) => {
    const name = locName(item);
    const hay = (item.nameFa + ' ' + item.nameEn + ' ' + item.code).toLowerCase();
    if (q && !hay.includes(q)) return;
    count++;
    html += `<div class="location-item ${state.selected === item.code ? 'selected' : ''}" data-code="${escapeAttr(item.code)}"><span class="flag">${flagHtml(item.code)}</span><span class="location-name">${escapeHtml(name)}${i === 0 ? `<span class="fast-badge">${tr('fastest')}</span>` : ''}</span><span class="location-ping"><i class="ping-dot" style="background:${pingColor(item.best)}"></i>${item.best}</span><svg class="selected-mark"><use href="#ic-check"/></svg></div>`;
  });
  if (!count) {
    let note = tr('noServers');
    if (loc.scanning) note = tr('scanning') + (loc.total ? ' ' + number(loc.done || 0) + '/' + number(loc.total) : '');
    else if (loc.error === 'noConfigs') note = tr('noConfigs');
    html += `<div class="detail-note">${escapeHtml(note)}</div>`;
  }
  $('#locationList').innerHTML = html;
}
function refreshLocationsData() {
  const res = callNative('getLocations');
  if (!res) return;
  state.loc = { scanning: !!res.scanning, done: res.done || 0, total: res.total || 0, updatedAt: res.updatedAt || 0, count: res.count || 0, error: res.error || null };
  state.locations = Array.isArray(res.locations) ? res.locations : [];
  if (state.selected && !state.loc.scanning && state.loc.updatedAt > 0 && !state.locations.some(l => l.code === state.selected)) {
    state.selected = null; safeStore.set('selected', null);
  }
}

/* ---------- Map (Leaflet + Natural Earth, bundled locally) ---------- */
function addPattern(defs, id, color, opacity) { const ns = 'http://www.w3.org/2000/svg'; const p = document.createElementNS(ns, 'pattern'); p.setAttribute('id', id); p.setAttribute('patternUnits', 'userSpaceOnUse'); p.setAttribute('width', '10'); p.setAttribute('height', '10'); const c = document.createElementNS(ns, 'circle'); c.setAttribute('cx', '5'); c.setAttribute('cy', '5'); c.setAttribute('r', '2'); c.setAttribute('fill', color); c.setAttribute('fill-opacity', opacity); p.appendChild(c); defs.appendChild(p); }
function addSvgDefs() { if (!state.map) return; const svg = state.svgRenderer && state.svgRenderer._container; if (!svg || svg.querySelector('#zdx-patterns')) return; const ns = 'http://www.w3.org/2000/svg'; const defs = document.createElementNS(ns, 'defs'); defs.setAttribute('id', 'zdx-patterns'); addPattern(defs, 'zdx-land-dots', '#8290ad', '.54'); addPattern(defs, 'zdx-origin-dots', '#4388f5', '1'); addPattern(defs, 'zdx-dest-dots', '#35df6b', '1'); const gradient = document.createElementNS(ns, 'linearGradient'); gradient.setAttribute('id', 'zdx-route-gradient'); gradient.setAttribute('x1', '0'); gradient.setAttribute('y1', '0'); gradient.setAttribute('x2', '1'); gradient.setAttribute('y2', '0'); [['0', '#35df6b'], ['.52', '#49cbbd'], ['1', '#4388f5']].forEach(([o, col]) => { const stop = document.createElementNS(ns, 'stop'); stop.setAttribute('offset', o); stop.setAttribute('stop-color', col); gradient.appendChild(stop); }); defs.appendChild(gradient); svg.insertBefore(defs, svg.firstChild); }
function getCountryFeature(id) { return state.geo && state.geo.byId.get(String(id)) || null; }
function addCountryPattern(feature, pattern, color) { if (!feature || !state.map) return null; const group = L.layerGroup().addTo(state.map); L.geoJSON(feature, { renderer: state.svgRenderer, style: { color, weight: .8, opacity: .72, fillColor: color, fillOpacity: .14, lineCap: 'round', lineJoin: 'round' }, interactive: false }).addTo(group); L.geoJSON(feature, { renderer: state.svgRenderer, style: { color, weight: .8, opacity: .86, fillColor: `url(#${pattern})`, fillOpacity: 1, lineCap: 'round', lineJoin: 'round' }, interactive: false }).addTo(group); return group; }
function markerIcon(type) { return L.divIcon({ className: 'zdx-marker-wrapper', html: `<span class="zdx-marker ${type}"><i class="halo" style="background:currentColor"></i><i class="pulse"></i><i class="core"></i><i class="point"></i></span>`, iconSize: [24, 24], iconAnchor: [12, 12] }); }
function clearLayer(layer) { if (layer && state.map && state.map.hasLayer(layer)) state.map.removeLayer(layer); }
function countryBounds(feature) { if (!feature) return null; const layer = L.geoJSON(feature); return layer.getBounds().isValid() ? layer.getBounds() : null; }
function homeViewFor(origin) { if (origin && origin.lon > -25 && origin.lon < 70 && origin.lat > 15 && origin.lat < 62) return { lat: 37, lng: 27, zoom: 2.85 }; return origin ? { lat: origin.lat, lng: origin.lon, zoom: 2.5 } : { lat: 35, lng: 30, zoom: 2.25 }; }
function focusMap() {
  if (!state.map) return; state.map.invalidateSize({ pan: false });
  if ((state.connected || state.connecting) && state.dest) {
    const dest = state.dest; const b = L.latLng(dest.lat, dest.lon);
    if (state.origin) { const a = L.latLng(state.origin.lat, state.origin.lon); const bounds = L.latLngBounds(a, b); const fb = countryBounds(getCountryFeature(state.origin.id)); const tb = countryBounds(getCountryFeature(dest.id)); if (fb) bounds.extend(fb); if (tb) bounds.extend(tb); state.map.fitBounds(bounds.pad(.2), { animate: true, duration: .65, maxZoom: 3.6 }); }
    else state.map.setView(b, 3.1, { animate: true, duration: .55 });
  } else { const v = homeViewFor(state.origin); state.map.setView([v.lat, v.lng], v.zoom, { animate: true, duration: .55 }); }
}
function makeCurvePoints(from, to) { const p1 = state.map.latLngToLayerPoint(from), p2 = state.map.latLngToLayerPoint(to); const dx = p2.x - p1.x, dy = p2.y - p1.y, len = Math.hypot(dx, dy) || 1; const bend = Math.min(58, Math.max(16, len * .14)); const nx = dy / len, ny = -dx / len; const c1 = L.point(p1.x + dx * .31 + nx * bend, p1.y + dy * .31 + ny * bend); const c2 = L.point(p1.x + dx * .70 + nx * bend, p1.y + dy * .70 + ny * bend); const points = []; for (let i = 0; i <= 32; i++) { const t = i / 32, u = 1 - t; const x = u * u * u * p1.x + 3 * u * u * t * c1.x + 3 * u * t * t * c2.x + t * t * t * p2.x; const y = u * u * u * p1.y + 3 * u * u * t * c1.y + 3 * u * t * t * c2.y + t * t * t * p2.y; points.push(state.map.layerPointToLatLng([x, y])); } return points; }
function drawMapLayers() {
  if (!state.map || !state.geo) return;
  [state.baseLayer, state.sourceLayer, state.destinationLayer, state.markerLayer, state.routeLayer].forEach(clearLayer);
  state.baseLayer = state.sourceLayer = state.destinationLayer = state.markerLayer = state.routeLayer = null;
  state.svgRenderer = state.svgRenderer || L.svg({ padding: .55 });
  const renderer = state.svgRenderer;
  state.baseLayer = L.geoJSON(state.geo.features, { renderer, style: () => ({ color: '#252d3c', weight: .43, opacity: .62, fillColor: 'url(#zdx-land-dots)', fillOpacity: 1 }), interactive: false }).addTo(state.map);
  addSvgDefs();
  const source = state.origin;
  const dest = (state.connected || state.connecting) ? state.dest : null;
  if (source && source.id) state.sourceLayer = addCountryPattern(getCountryFeature(source.id), 'zdx-origin-dots', '#4388f5');
  state.markerLayer = L.layerGroup().addTo(state.map);
  if (source) L.marker([source.lat, source.lon], { icon: markerIcon('origin'), keyboard: false, interactive: false }).addTo(state.markerLayer);
  if (dest) {
    if (dest.id && (!source || String(source.id) !== String(dest.id))) state.destinationLayer = addCountryPattern(getCountryFeature(dest.id), 'zdx-dest-dots', '#35df6b');
    L.marker([dest.lat, dest.lon], { icon: markerIcon('destination'), keyboard: false, interactive: false }).addTo(state.markerLayer);
    if (source) {
      const pts = makeCurvePoints([source.lat, source.lon], [dest.lat, dest.lon]);
      state.routeLayer = L.layerGroup().addTo(state.map);
      L.polyline(pts, { renderer, color: '#43c9a5', weight: 10, opacity: .16, interactive: false, lineCap: 'round' }).addTo(state.routeLayer);
      L.polyline(pts, { renderer, color: '#43c9a5', weight: 2.6, opacity: .98, className: 'zdx-route-line', interactive: false, lineCap: 'round' }).addTo(state.routeLayer);
      if (state.connected) L.polyline(pts, { renderer, color: '#fff', weight: 1.3, opacity: .55, dashArray: '2 15', className: 'zdx-route-flow', interactive: false, lineCap: 'round' }).addTo(state.routeLayer);
      [.28, .56, .81].forEach(t => { const i = Math.round(t * (pts.length - 1)); L.circleMarker(pts[i], { renderer, radius: 3.3, color: '#61cbed', weight: 1.4, fillColor: '#10151e', fillOpacity: 1, interactive: false }).addTo(state.routeLayer); });
    }
  }
}
function createMap() {
  if (!window.L) { $('#mapLoading').classList.add('hide'); $('#mapFallback').textContent = tr('mapError'); $('#mapFallback').classList.add('show'); return; }
  if (state.map) return;
  state.map = L.map('map', { zoomControl: false, attributionControl: false, preferCanvas: false, scrollWheelZoom: false, doubleClickZoom: false, boxZoom: false, keyboard: false, tap: true, dragging: true, touchZoom: true, inertia: true, minZoom: 1.6, maxZoom: 5.2, zoomSnap: .25, zoomDelta: .5, worldCopyJump: true });
  const v = homeViewFor(state.origin); state.map.setView([v.lat, v.lng], v.zoom, { animate: false });
  state.map.on('moveend zoomend', () => { if (state.connected || state.connecting) redrawRouteOnly(); });
}
function redrawRouteOnly() {
  if (!state.map || !state.geo || !(state.connected || state.connecting) || !state.origin || !state.dest) return;
  if (!state.routeLayer) return;
  const pts = makeCurvePoints([state.origin.lat, state.origin.lon], [state.dest.lat, state.dest.lon]);
  const layers = state.routeLayer.getLayers();
  const lines = layers.filter(x => x instanceof L.Polyline && !(x instanceof L.CircleMarker));
  lines.forEach(x => x.setLatLngs(pts));
  const nodes = layers.filter(x => x instanceof L.CircleMarker);
  [.28, .56, .81].forEach((t, i) => { if (nodes[i]) nodes[i].setLatLng(pts[Math.round(t * (pts.length - 1))]); });
}
async function loadWorldData() {
  const urls = ['data/countries-50m.json', 'https://cdn.jsdelivr.net/npm/world-atlas@2.0.2/countries-50m.json', 'https://unpkg.com/world-atlas@2.0.2/countries-50m.json'];
  let topology = null;
  if (window.topojson) {
    for (const url of urls) {
      try {
        const response = await fetch(url, { cache: 'force-cache' });
        if (!response.ok) throw Error('World data HTTP ' + response.status);
        const data = await response.json();
        if (!data || !data.objects || !data.objects.countries) throw Error('World data is incomplete');
        topology = data; break;
      } catch (error) { /* try next source */ }
    }
  }
  if (topology && window.topojson) {
    try {
      const features = topojson.feature(topology, topology.objects.countries).features;
      state.geo = { features, byId: new Map(features.map(f => [String(f.id), f])) };
      $('#mapFallback').classList.remove('show'); $('#mapLoading').classList.add('hide');
      drawMapLayers(); focusMap(); return;
    } catch (error) { /* fall through to fallback */ }
  }
  $('#mapLoading').classList.add('hide'); $('#mapFallback').textContent = tr('mapError'); $('#mapFallback').classList.add('show');
}
function scheduleMap(focus = false) { if (!state.map) return; if (state._mapFrame) return; state._mapFrame = requestAnimationFrame(() => { state._mapFrame = 0; if (!state.geo) return; drawMapLayers(); if (focus) focusMap(); }); }
function refreshMapView() { if (!state.map || !state.geo) return; drawMapLayers(); focusMap(); }

/* Origin country is estimated from the public IP. GPS permission is not requested. */
async function requestJson(url, timeout = 4500) { const controller = new AbortController(); const timer = setTimeout(() => controller.abort(), timeout); try { const r = await fetch(url, { cache: 'no-store', mode: 'cors', signal: controller.signal, headers: { Accept: 'application/json' } }); if (!r.ok) throw Error('HTTP ' + r.status); return await r.json(); } finally { clearTimeout(timer); } }
async function detectOrigin(force = false) {
  if (state.origin && !force) return state.origin;
  if (state.originPromise) return state.originPromise;
  state.originPromise = (async () => {
    const providers = [
      async () => { const d = await requestJson('https://ipwho.is/'); if (d.success === false) throw Error('ipwho'); return { code: d.country_code, name: d.country, lat: Number(d.latitude), lon: Number(d.longitude) }; },
      async () => { const d = await requestJson('https://ipapi.co/json/'); if (d.error) throw Error('ipapi'); return { code: d.country_code, name: d.country_name, lat: Number(d.latitude), lon: Number(d.longitude) }; },
      async () => { const d = await requestJson('https://get.geojs.io/v1/ip/geo.json'); return { code: d.country_code, name: d.country, lat: Number(d.latitude), lon: Number(d.longitude) }; }
    ];
    for (const provider of providers) {
      try {
        const d = await provider();
        if (!d.name || !Number.isFinite(d.lat) || !Number.isFinite(d.lon) || Math.abs(d.lat) > 85 || Math.abs(d.lon) > 180) continue;
        const code = String(d.code || '').toUpperCase();
        const num = callNative('countryNum', code);
        state.origin = { code, id: (Number.isFinite(num) && num > 0) ? num : (code === 'IR' ? 364 : null), name: state.lang === 'fa' ? (d.name || code) : (d.name || code), lat: d.lat, lon: d.lon };
        if (state.map) { if (!state.geo) { const v = homeViewFor(state.origin); state.map.setView([v.lat, v.lng], v.zoom, { animate: true, duration: .5 }); } else scheduleMap(true); }
        return state.origin;
      } catch (e) { /* offline: keep Tehran default */ }
    }
    return null;
  })().finally(() => { state.originPromise = null; });
  return state.originPromise;
}

/* ---------- Connection control ---------- */
function errorText(s) {
  const map = { noServers: 'noServersForChoice', allFailed: 'couldNotConnect', permissionDenied: 'permissionDenied', vpnDenied: 'vpnDenied', connectionLost: 'connectionLost', revoked: 'revoked', busy: 'busy', badLocation: 'badLocation' };
  return tr(map[s.error] || 'couldNotConnect') + (s.errorDetail ? ' (' + truncate(s.errorDetail, 60) + ')' : '');
}
function requestConnect() {
  const r = callNative('connect', state.selected || '', state.protocol, state.dns, Number(state.mtu), !!state.prefs.adBlock, JSON.stringify(excludedList()));
  if (!r) return;
  if (r.ok) { state.connecting = true; state.srv.status = 'connecting'; updateLive(); refreshMapView(); }
  else if (r.needPermission) { state.connecting = true; state.srv.status = 'connecting'; updateLive(); }
  else { state.connecting = false; toast(tr('couldNotConnect') + (r.error ? ' (' + truncate(r.error, 40) + ')' : '')); }
}
function toggleConnection() {
  if (state.connecting) return;
  if (state.connected) { callNative('disconnect'); setTimeout(pollNative, 150); return; }
  state.connecting = true; state.lastErrorShown = null; updateLive(); refreshMapView();
  requestConnect();
}
function stopConnection() { callNative('disconnect'); setTimeout(pollNative, 150); }
function ensureDest(server) {
  if (!server || !server.host) return;
  const key = server.host + '|' + (server.num || 0);
  if (state.destKey === key) return;
  if (state.geoPending === key) return;
  state.geoPending = key; state.destKey = key; state.dest = null;
  setTimeout(() => {
    const geo = callNative('geoForHost', server.host);
    if (state.geoPending === key) state.geoPending = null;
    if (state.destKey !== key) return;
    if (geo && Number.isFinite(geo.lat) && Number.isFinite(geo.lon)) {
      const num = (server.num && server.num > 0) ? server.num : callNative('countryNum', geo.code);
      state.dest = { lat: geo.lat, lon: geo.lon, id: (Number.isFinite(num) && num > 0) ? num : null };
      scheduleMap(true);
    }
  }, 60);
}
function applyNativeState(s) {
  const prevStatus = state.srv.status;
  state.srv = Object.assign({}, state.srv, s);
  const key = s.server ? (s.server.id + '|' + s.server.host) : '';
  const prevKey = state._serverKey || '';
  state._serverKey = key;
  state.connected = s.status === 'connected';
  state.connecting = s.status === 'connecting';
  if (state.connected || state.connecting) {
    state.seconds = s.seconds || 0; state.rx = s.rx || 0; state.tx = s.tx || 0;
    if (s.status === 'connected' && s.server) ensureDest(s.server);
  }
  if (s.error) {
    const sig = s.error + '|' + (s.errorDetail || '');
    if (state.lastErrorShown !== sig) { state.lastErrorShown = sig; toast(errorText(s)); }
  } else { state.lastErrorShown = null; }
  if (prevStatus !== s.status || prevKey !== key) { updateLive(); refreshMapView(); }
  else updateLive();
}

/* ---------- Polling native state ---------- */
let pollTick = 0;
function pollNative() {
  if (!native) return;
  const s = callNative('getState');
  if (s) applyNativeState(s);
  if (state.loc.scanning || state.sheetOpen) {
    refreshLocationsData();
    if (state.sheetOpen) renderLocationList();
    renderLocationCard(); updateLive();
  }
  const nav = navigation[navigation.length - 1];
  if (nav === 'updatePage') {
    const u = callNative('getUpdate');
    if (u) { state.update = u; renderUpdate(); }
  }
  if (pollTick % 2 === 0) {
    const u = callNative('getUpdate');
    if (u) { state.update = u; updateBadge(); }
  }
  pollTick++;
}

/* ---------- Update page ---------- */
function updateBadge() {
  const u = state.update || {}; const badge = $('#updateBadge');
  const fresh = (u.phase === 'available' || u.phase === 'downloaded' || u.phase === 'downloading') && u.version;
  badge.hidden = !fresh;
  if (fresh) badge.textContent = tr('newVersion') + ' ' + u.version;
}
function renderUpdate() {
  const u = state.update || {};
  const phase = u.checking ? 'checking' : (u.phase || 'idle');
  let title = tr('checking'), desc = '', errorLine = '', showChips = false;
  const advanced = phase === 'available' || phase === 'downloading' || phase === 'downloaded';
  if (advanced) {
    showChips = true;
    if (phase === 'available') { title = tr('updateAvailable'); desc = u.notes ? truncate(u.notes, 180) : tr('updateAvailableDesc'); if (u.downloadError) errorLine = tr('downloadFailed') + ' (' + truncate(u.downloadError, 60) + ')'; }
    else if (phase === 'downloading') { title = tr('downloadingUpdate'); }
    else { title = tr('updateReady'); desc = tr('updateReadyDesc'); }
  } else if (phase === 'uptodate') { title = tr('upToDate'); desc = tr('upToDateDesc'); }
  else if (phase === 'error') { title = tr('updateCheckFailed'); desc = (u.error === 'noReleaseApk') ? tr('noUpdateFound') : (tr('updateNetworkError') + (u.error ? ' (' + truncate(u.error, 50) + ')' : '')); }
  $('#updateTitle').textContent = title;
  $('#updateDesc').textContent = desc;
  const chips = $('#updateChips');
  chips.hidden = !showChips;
  if (showChips) {
    $('#updateVersionChip').innerHTML = (state.lang === 'fa' ? 'نسخهٔ ' : 'Version ') + '<bdi>' + escapeHtml(u.version || '') + '</bdi> <bdi>' + escapeHtml(u.date || '') + '</bdi>';
    $('#updateSizeChip').textContent = (state.lang === 'fa' ? 'حجم: ' : 'Size: ') + fmtBytes(u.size || 0);
  }
  const errEl = $('#updateError'); errEl.hidden = !errorLine; errEl.textContent = errorLine;
  const downloading = phase === 'downloading', done = phase === 'downloaded';
  $('#updateDownload').hidden = !(phase === 'available' && u.url);
  $('#updateInstall').hidden = !done;
  $('#updateCancel').hidden = !downloading;
  $('#updateProgress').hidden = !downloading;
  if (downloading) {
    const total = u.size || 0, rx = u.rx || 0;
    const pct = total > 0 ? Math.max(0, Math.min(100, Math.floor(rx / total * 100))) : 0;
    $('#progressCount').textContent = fmtBytes(rx) + ' ' + tr('of') + ' ' + fmtBytes(total);
    $('#progressPercent').textContent = state.lang === 'fa' ? number(pct) + '٪' : pct + '%';
    $('#progressFill').style.width = pct + '%';
    const speed = u.speed || 0;
    $('#progressSpeed').hidden = !(speed > 0 && rx > 0);
    if (speed > 0 && rx > 0) $('#progressSpeed').textContent = fmtBytes(speed) + (state.lang === 'fa' ? ' ' + tr('perSecond') : tr('perSecond'));
  }
}
function openUpdatePage() {
  state.update = callNative('getUpdate') || state.update;
  renderUpdate(); navigate('updatePage');
  callNative('checkUpdate', true);
  setTimeout(pollNative, 300);
}

/* ---------- Navigation ---------- */
const navigation = ['home'];
function navigate(id) { const current = navigation[navigation.length - 1], target = $('#' + id); if (!target || id === current) return; $('#' + current).classList.add('under'); target.classList.remove('hidden', 'under'); target.scrollTop = 0; navigation.push(id); }
function leavePage(current) {
  if (current === 'updatePage') callNative('cancelDownload');
}
function goBack() {
  if ($('#locationSheet').classList.contains('open')) { closeLocations(); return; }
  if (navigation.length < 2) return;
  const current = navigation.pop();
  leavePage(current);
  $('#' + current).classList.add('hidden');
  $('#' + navigation[navigation.length - 1]).classList.remove('under');
}
window.__zedx = { back() { const sheet = $('#locationSheet').classList.contains('open'); if (!sheet && navigation.length < 2) return false; goBack(); return true; } };
$('#profile').addEventListener('click', () => navigate('settings'));
$$('[data-back]').forEach(b => b.addEventListener('click', goBack));
document.addEventListener('keydown', e => { if (e.key === 'Escape') { if ($('#locationSheet').classList.contains('open')) closeLocations(); else goBack(); } });

/* ---------- Location sheet ---------- */
function openLocations() {
  state.sheetOpen = true;
  refreshLocationsData(); renderLocationCard(); renderLocationList();
  $('#locationSheet').classList.add('open'); $('#dim').classList.add('open');
}
function closeLocations() { state.sheetOpen = false; $('#locationSheet').classList.remove('open'); $('#dim').classList.remove('open'); }
function selectLocation(code) {
  const next = code || null;
  const changed = next !== state.selected;
  state.selected = next; safeStore.set('selected', next);
  renderLocationCard(); renderLocationList(); closeLocations();
  refreshMapView();
  if (changed && (state.connected || state.connecting)) requestConnect();
  else updateLive();
}
$('#locationRow').addEventListener('click', openLocations);
$('#locationRow').addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openLocations(); } });
$('#closeLocations').addEventListener('click', closeLocations);
$('#dim').addEventListener('click', closeLocations);
$('#locationSearch').addEventListener('input', renderLocationList);
$('#refreshLocations').addEventListener('click', () => {
  if (state.connected || state.connecting) { toast(tr('scanBusy')); return; }
  const ok = callNative('rescan');
  if (ok) { state.loc.scanning = true; toast(tr('rescanStarted')); renderLocationList(); setTimeout(pollNative, 500); }
  else { toast(tr('scanBusy')); }
});
$('#locationList').addEventListener('click', e => { const row = e.target.closest('[data-code]'); if (!row) return; selectLocation(row.dataset.code); });

/* ---------- Switch (tap and drag) ---------- */
function attachSwitch() {
  const button = $('#connectionSwitch'), knob = button.querySelector('.switch-knob');
  let active = false, startX = 0, startLeft = 0, pointerId = null, moved = false;
  function bounds() { const width = button.clientWidth, kw = knob.getBoundingClientRect().width, pad = button.clientWidth * .055; return { min: pad, max: width - kw - pad }; }
  function setLeft(value) { const b = bounds(); const x = Math.max(b.min, Math.min(b.max, value)); knob.style.left = x + 'px'; return x; }
  function clearInline() { knob.style.left = ''; knob.style.transition = ''; button.classList.remove('dragging'); }
  function finish(cancel = false) {
    if (!active) return; active = false;
    try { if (pointerId !== null && button.hasPointerCapture(pointerId)) button.releasePointerCapture(pointerId); } catch { }
    pointerId = null; button.classList.remove('dragging');
    if (cancel) { clearInline(); return; }
    const b = bounds(), x = parseFloat(knob.style.left), shouldConnect = moved ? x < (b.min + b.max) / 2 : !state.connected;
    clearInline();
    if (shouldConnect !== state.connected && !state.connecting) toggleConnection();
  }
  button.addEventListener('pointerdown', e => {
    if (state.connecting || !e.isPrimary) return;
    e.preventDefault(); active = true; moved = false; pointerId = e.pointerId; startX = e.clientX;
    const b = bounds(); startLeft = state.connected ? b.min : b.max;
    button.classList.add('dragging'); button.setPointerCapture(pointerId);
  });
  button.addEventListener('pointermove', e => { if (!active || e.pointerId !== pointerId) return; const dx = e.clientX - startX; if (Math.abs(dx) > 3) moved = true; setLeft(startLeft + dx); });
  button.addEventListener('pointerup', e => { if (e.pointerId === pointerId) finish(false); });
  button.addEventListener('pointercancel', e => { if (e.pointerId === pointerId) finish(true); });
  button.addEventListener('lostpointercapture', () => finish(true));
  button.addEventListener('click', e => { if (e.detail === 0 && !state.connecting) toggleConnection(); });
}

/* ---------- Preferences ---------- */
$$('[data-pref]').forEach(button => {
  const key = button.dataset.pref;
  if (key === 'connectionReport' || key === 'crashReport') {
    button.setAttribute('aria-checked', 'false');
    button.disabled = true;
    button.addEventListener('click', () => toast(tr('disabledFeature')));
    return;
  }
  button.setAttribute('aria-checked', String(state.prefs[key] !== false));
  button.addEventListener('click', () => {
    state.prefs[key] = button.getAttribute('aria-checked') !== 'true';
    button.setAttribute('aria-checked', String(state.prefs[key]));
    safeStore.set('prefs', { adBlock: state.prefs.adBlock !== false, connectionReport: false, crashReport: false });
  });
});
$('#accountCard').addEventListener('click', () => toast(tr('disabledFeature')));
$('#accountCard').addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toast(tr('disabledFeature')); } });
$$('[data-action]').forEach(row => row.addEventListener('click', () => toast(tr('disabledFeature'))));
$('#languageRow').addEventListener('click', () => { state.lang = state.lang === 'fa' ? 'en' : 'fa'; safeStore.set('lang', state.lang); applyLanguage(); });
$('#themeRow').addEventListener('click', () => { state.theme = state.theme === 'dark' ? 'light' : state.theme === 'light' ? 'system' : 'dark'; safeStore.set('theme', state.theme); applyTheme(); $('#themeValue').textContent = tr(state.theme === 'light' ? 'lightTheme' : state.theme === 'dark' ? 'darkTheme' : 'systemTheme'); });

/* ---------- Detail pages ---------- */
function detailRow(title, subtitle = '', tail = '') { return `<div class="detail-row"><div class="detail-main"><strong>${title}</strong>${subtitle ? `<small>${subtitle}</small>` : ''}</div>${tail}</div>`; }
function toggleHtml(key, checked, label) { return `<button class="toggle-mini app-toggle" data-app="${escapeAttr(key)}" role="switch" aria-checked="${checked}" aria-label="${escapeAttr(label || key)}"></button>`; }
function renderDetail(key) {
  state.detail = key;
  const titleKeys = { split: 'appsTitle', advanced: 'advancedTitle', devices: 'devicesTitle', routes: 'routesTitle', privacy: 'privacy', terms: 'terms', licenses: 'licenses' };
  $('#detailTitle').textContent = tr(titleKeys[key] || 'settings');
  let html = '';
  if (key === 'split') {
    const res = callNative('getApps');
    const apps = (res && Array.isArray(res.apps)) ? res.apps : [];
    html = apps.map(a => {
      const letter = Array.from(String(a.label || '?'))[0] || '?';
      return detailRow(`<span class="app-symbol">${escapeHtml(letter.toUpperCase())}</span> ${escapeHtml(a.label)}`, '', toggleHtml(a.pkg, !!state.excludedApps[a.pkg], a.label));
    }).join('') + `<div class="detail-note">${tr('appsNotice')}</div>`;
  } else if (key === 'advanced') {
    html = `<div class="choice-row"><span>${tr('protocol')}</span><select id="protocolSelect" class="detail-control"><option value="auto">${tr('automaticProtocol')}</option><option value="VLESS">VLESS</option><option value="VMess">VMess</option><option value="Trojan">Trojan</option><option value="Shadowsocks">Shadowsocks</option></select></div>` +
      `<div class="choice-row"><label for="dnsInput">${tr('dns')}</label><input id="dnsInput" class="detail-control" value="${escapeAttr(state.dns)}" inputmode="url" style="direction:ltr"></div>` +
      `<div class="choice-row"><label for="mtuSelect">${tr('mtu')}</label><select id="mtuSelect" class="detail-control"><option>1280</option><option>1420</option><option>1500</option></select></div>` +
      `<div style="padding:14px"><button class="action-btn" id="saveAdvanced">${tr('save')}</button></div>`;
  } else if (key === 'devices') {
    const info = state.info || {};
    html = detailRow(tr('version'), 'ZedX ' + escapeHtml(info.version || '')) +
      detailRow(tr('androidLabel'), escapeHtml(info.android || '')) +
      detailRow(tr('device'), escapeHtml(info.device || '')) +
      detailRow(tr('xrayLabel'), escapeHtml(truncate(info.xray || '—', 60))) +
      detailRow(tr('repoLabel'), escapeHtml(info.repo || ''));
  } else if (key === 'routes') {
    const code = state.selected || '';
    const res = callNative('getServers', code) || { servers: [] };
    const pinned = res.pinned || '';
    let rows = '';
    if (!res.servers.length) rows += `<div class="detail-note">${tr('routesEmpty')}</div>`;
    rows += `<label class="choice-row"><span>${tr('routesAuto')}</span><input type="radio" name="backupRoute" value="" ${!pinned ? 'checked' : ''}></label>`;
    rows += res.servers.map(s => `<label class="choice-row"><span style="min-width:0;overflow:hidden;text-overflow:ellipsis">${escapeHtml(s.remark)}<br><small style="color:var(--muted)">${escapeHtml(s.protocol)} · ${s.delay} ms</small></span><input type="radio" name="backupRoute" value="${escapeAttr(s.id)}" ${pinned === s.id ? 'checked' : ''}></label>`).join('');
    html = rows + `<div class="detail-note">${tr('routesNotice')}</div>`;
  } else {
    const k = key === 'privacy' ? 'privacyText' : key === 'terms' ? 'termsText' : 'licensesText';
    html = `<div class="detail-note">${tr(k)}</div>`;
  }
  $('#detailContent').innerHTML = html;
  const protocol = $('#protocolSelect');
  if (protocol) {
    protocol.value = state.protocol; $('#mtuSelect').value = state.mtu;
    $('#saveAdvanced').addEventListener('click', () => {
      const dns = $('#dnsInput').value.trim();
      if (dns && !/^[\w.:/-]{2,80}$/.test(dns)) { toast(tr('dnsInvalid')); return; }
      state.protocol = protocol.value; state.dns = dns || '1.1.1.1'; state.mtu = $('#mtuSelect').value;
      safeStore.set('protocol', state.protocol); safeStore.set('dns', state.dns); safeStore.set('mtu', state.mtu);
      $('#protocolValue').textContent = state.protocol === 'auto' ? tr('automaticProtocol') : state.protocol;
      toast(tr('saved'));
    });
  }
  $$('.app-toggle').forEach(b => b.addEventListener('click', () => {
    const pkg = b.dataset.app; const next = b.getAttribute('aria-checked') !== 'true';
    if (next) state.excludedApps[pkg] = true; else delete state.excludedApps[pkg];
    b.setAttribute('aria-checked', String(next));
    safeStore.set('excludedApps', state.excludedApps);
    updateAppsCount();
    toast(tr('splitSaved'));
  }));
  $$('[name="backupRoute"]').forEach(r => r.addEventListener('change', () => {
    const code = state.selected || '';
    callNative('setPin', code, r.value || '');
    if (r.value) toast(tr('saved'));
  }));
}
$$('[data-open]').forEach(row => row.addEventListener('click', () => {
  const key = row.dataset.open;
  if (key === 'report') { navigate('report'); return; }
  if (key === 'about') { navigate('about'); return; }
  if (key === 'updates') { openUpdatePage(); return; }
  renderDetail(key); navigate('detailPage');
}));

/* ---------- Report page: shown, but disabled in this version ---------- */
$$('.report-chip').forEach(b => b.addEventListener('click', () => { $$('.report-chip').forEach(x => x.classList.remove('selected')); b.classList.add('selected'); }));
$('#reportText').addEventListener('input', e => { $('#reportCount').textContent = state.lang === 'fa' ? fa(e.target.value.length) + ' از ۲۰۰۰' : e.target.value.length + ' / 2000'; });
$('#sendReport').addEventListener('click', () => toast(tr('disabledFeature')));
$('#sendReport').disabled = true;

/* ---------- Update buttons ---------- */
$('#updateDownload').addEventListener('click', () => {
  const u = state.update || {};
  if (!u.url) return;
  callNative('startDownload', u.url, u.size || 0);
  state.update = Object.assign({}, u, { phase: 'downloading', rx: 0, speed: 0, downloadError: null });
  renderUpdate();
  setTimeout(pollNative, 200);
});
$('#updateCancel').addEventListener('click', () => { callNative('cancelDownload'); setTimeout(pollNative, 250); });
$('#updateInstall').addEventListener('click', () => {
  const r = callNative('installUpdate');
  if (r && r.needPermission) toast(tr('installPermission'));
  else if (r && !r.ok) toast(tr('downloadFailed'));
});

/* ---------- Init ---------- */
function resizeMap() { if (state.map) { state.map.invalidateSize({ pan: false }); if (state.connected || state.connecting) redrawRouteOnly(); } }
window.addEventListener('resize', resizeMap, { passive: true });
window.addEventListener('orientationchange', () => setTimeout(resizeMap, 120), { passive: true });
if (matchMedia('(prefers-color-scheme: light)').addEventListener) matchMedia('(prefers-color-scheme: light)').addEventListener('change', () => { if (state.theme === 'system') applyTheme(); });
$('#connectionSwitch').setAttribute('aria-checked', 'false');
$('#connectionSwitch').addEventListener('contextmenu', e => e.preventDefault());

state.info = callNative('getAppInfo') || {};
refreshLocationsData();
applyTheme();
applyLanguage();
attachSwitch();
createMap();
if (state.map) state.map.whenReady(() => { loadWorldData(); });
detectOrigin().then(() => { if (state.map && state.geo) scheduleMap(true); });
const initUpdate = callNative('getUpdate');
if (initUpdate) { state.update = initUpdate; updateBadge(); }
callNative('checkUpdate', false);
pollNative();
setInterval(pollNative, 700);
