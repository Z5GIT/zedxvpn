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
  idleTitle: 'آماده اتصال', idleDesc: 'سوییچ را بزن تا وصل شوی',
  save: 'ذخیره تنظیمات', saved: 'تنظیمات ذخیره شد.', appsTitle: 'برنامه‌های خارج از تونل', appsNotice: 'برنامه‌های انتخاب‌شده از VPN خارج می‌مانند.',
  advancedTitle: 'تنظیمات پیشرفته', protocol: 'پروتکل اتصال', automaticProtocol: 'خودکار', dns: 'DNS', mtu: 'MTU', devicesTitle: 'دستگاه فعلی', routesTitle: 'مسیرهای پشتیبان',
  routesNotice: 'سرور انتخاب‌شده اول امتحان می‌شود. اگر وصل نشد، سرور بعدی امتحان می‌شود.', routesAuto: 'خودکار (سریع‌ترین)', routesEmpty: 'هنوز سرور تست‌شده‌ای نیست. لوکیشن‌ها را تازه کن.',
  scanning: 'در حال جستجوی سرورها…', scanProgress: 'تست سرور', rescanStarted: 'جستجوی سرورها شروع شد.', scanBusy: 'برای جستجوی دوباره، اول اتصال را قطع کن.',
  noConfigs: 'هیچ کانفیگی از منابع دریافت نشد.', noServers: 'سروری پیدا نشد. دکمهٔ تازه‌سازی را بزن.', mapError: 'بارگذاری نقشه ناموفق بود.', mapLoading: 'در حال آماده‌سازی نقشه…',
  splitSaved: 'تنظیمات برنامه‌ها ذخیره شد.', dnsInvalid: 'DNS معتبر نیست.', of: 'از', perSecond: 'در ثانیه', cancel: 'انصراف',
  updateTitle: 'به‌روزرسانی', checking: 'در حال بررسی به‌روزرسانی…', updateAvailable: 'نسخه جدید موجود است', updateAvailableDesc: 'نسخه جدید ZedX آماده نصب است.',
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
  idleTitle: 'Ready', idleDesc: 'Flip the switch to connect',
  save: 'Save settings', saved: 'Settings saved.', appsTitle: 'Apps outside the tunnel', appsNotice: 'Selected apps bypass the VPN.',
  advancedTitle: 'Advanced settings', protocol: 'Protocol', automaticProtocol: 'Automatic', dns: 'DNS', mtu: 'MTU', devicesTitle: 'Current device', routesTitle: 'Backup routes',
  routesNotice: 'The selected server is tried first. If it fails, the next one is tried.', routesAuto: 'Automatic (fastest)', routesEmpty: 'No tested server yet. Refresh the locations.',
  scanning: 'Scanning servers…', scanProgress: 'Testing', rescanStarted: 'Server scan started.', scanBusy: 'Disconnect first to scan again.',
  noConfigs: 'No configs were received from the sources.', noServers: 'No server found. Tap refresh.', mapError: 'Map failed to load.', mapLoading: 'Preparing map…',
  splitSaved: 'App settings saved.', dnsInvalid: 'DNS is not valid.', of: 'of', perSecond: '/s', cancel: 'Cancel',
  updateTitle: 'Update', checking: 'Checking for updates…', updateAvailable: 'A new version is available', updateAvailableDesc: 'A new ZedX version is ready to install.',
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
de:'<rect width="36" height="12" fill="#111"/><rect y="12" width="36" height="12" fill="#dd0000"/><rect y="24" width="36" height="12" fill="#ffce00"/>',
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
  origin: null,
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
    $('#trafficTitle').textContent = tr('idleTitle');
    $('#trafficSubtitle').textContent = tr('idleDesc');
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
    ? `<svg class="chevron"><use href="#ic-left"/></svg><span class="ping">${number(loc.best)}</span><span class="ping-dot" style="background:${pingColor(loc.best)}"></span>`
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
