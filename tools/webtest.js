// DOM smoke test for app/src/main/assets/ZedX.html + app.js (run with Node + jsdom).
// Usage: node tools/webtest.js
const fs = require('fs');
const path = require('path');
const { JSDOM } = require('jsdom');

const assets = path.resolve(__dirname, '..', 'app', 'src', 'main', 'assets');
const html = fs.readFileSync(path.join(assets, 'ZedX.html'), 'utf8').replace(/<script src="[^"]+"><\/script>/g, '');
const js = fs.readFileSync(path.join(assets, 'app.js'), 'utf8');

const dom = new JSDOM(html, { url: 'https://appassets.androidplatform.net/assets/ZedX.html', runScripts: 'outside-only', pretendToBeVisual: true });
const { window } = dom;
const results = { errors: [] };
window.addEventListener('error', e => results.errors.push(String(e.error || e.message)));

const nativeCalls = [];
const now = Date.now();
const stubState = { status: 'disconnected', seconds: 0, rx: 0, tx: 0, lastRx: 1200, lastTx: 300, lastSeconds: 42, attempt: 0, attemptTotal: 0 };
let updateState = { checking: false, phase: 'idle', version: '', tag: '', date: '', size: 0, url: '', notes: '', current: '1.0.0', rx: 0, speed: 0, lastCheck: 0 };
window.ZedXNative = {
  getAppInfo: () => JSON.stringify({ version: '1.0.0', versionCode: 1, xray: 'Xray 26.11.9', device: 'Pixel 7', android: '15', repo: 'Z5GIT/zedxvpn' }),
  getState: () => JSON.stringify(stubState),
  getLocations: () => JSON.stringify({ scanning: false, done: 0, total: 0, updatedAt: now - 120000, count: 350, locations: [
    { code: 'TR', nameFa: 'ترکیه', nameEn: 'Turkey', num: 792, best: 120, tested: 3, count: 20 },
    { code: 'DE', nameFa: 'آلمان', nameEn: 'Germany', num: 276, best: 180, tested: 3, count: 20 },
    { code: 'US', nameFa: 'ایالات متحده', nameEn: 'United States', num: 840, best: 260, tested: 3, count: 30 }
  ] }),
  getUpdate: () => JSON.stringify(updateState),
  checkUpdate: f => { nativeCalls.push(['checkUpdate', f]); },
  rescan: () => { nativeCalls.push(['rescan']); return true; },
  connect: (...a) => { nativeCalls.push(['connect', ...a]); stubState.status = 'connecting'; return JSON.stringify({ ok: true }); },
  disconnect: () => { nativeCalls.push(['disconnect']); stubState.status = 'disconnected'; },
  getApps: () => JSON.stringify({ apps: [{ pkg: 'org.telegram.messenger', label: 'Telegram' }, { pkg: 'com.android.chrome', label: 'Chrome' }] }),
  getServers: () => JSON.stringify({ servers: [{ id: 'abc', remark: 'TR-1', protocol: 'VLESS', host: '1.2.3.4', port: 443, code: 'TR', delay: 120 }], pinned: '' }),
  countryNum: code => ({ IR: 364, TR: 792, DE: 276, US: 840 }[String(code).toUpperCase()] || 0),
  geoForHost: () => JSON.stringify({ lat: 41, lon: 29, code: 'TR', city: 'Istanbul' }),
  setPin: (...a) => { nativeCalls.push(['setPin', ...a]); },
  startDownload: (...a) => { nativeCalls.push(['startDownload', ...a]); updateState.phase = 'downloading'; updateState.rx = 1000; updateState.speed = 500; },
  cancelDownload: () => { nativeCalls.push(['cancelDownload']); },
  installUpdate: () => { nativeCalls.push(['installUpdate']); return JSON.stringify({ ok: true }); }
};
window.matchMedia = () => ({ matches: false, addEventListener() {} });
window.fetch = () => Promise.reject(new Error('offline in test'));
window.requestAnimationFrame = cb => setTimeout(cb, 0);
window.scrollTo = () => {};

function run(code) { return window.eval('(function(){' + code + '})()'); }
function text(sel) { const el = window.document.querySelector(sel); return el ? el.textContent : null; }

try {
  window.eval(js + "\nwindow.__t = { openLocations, toggleConnection, pollNative, goBack, renderDetail, navigate, renderUpdate, selectLocation, refreshLocationsData, applyNativeState, ensureDest, callNative, connect: requestConnect };");
} catch (e) { results.errors.push('eval: ' + e.stack); }

setTimeout(() => {
  results.home = {
    title: text('#statusTitle'), sub: text('#statusSubtitle'),
    locTitle: text('#locationTitle'), locSub: text('#locationSubtitle'), locMeta: text('#locationMeta'),
    traffic: text('#trafficTitle') + ' | ' + text('#trafficSubtitle'),
    appsCount: text('#appsCount'), device: text('#deviceValue'), version: text('#aboutVersion'),
    mapFallback: window.document.querySelector('#mapFallback').className
  };
  // Location sheet
  run('__t.openLocations()');
  results.sheetItems = window.document.querySelectorAll('#locationList .location-item').length;
  results.sheetFirst = text('#locationList .location-item .location-name');
  results.heading = text('#locationList .list-heading');
  // Select Turkey
  window.document.querySelector('#locationList .location-item[data-code="TR"]').dispatchEvent(new window.MouseEvent('click', { bubbles: true }));
  results.afterSelect = { title: text('#locationTitle'), sub: text('#locationSubtitle'), meta: text('#locationMeta') };
  // Connect
  run('__t.toggleConnection()');
  results.connectCall = nativeCalls.filter(c => c[0] === 'connect');
  stubState.status = 'connected'; stubState.seconds = 75; stubState.rx = 2048; stubState.tx = 1024;
  stubState.server = { id: 'abc', remark: 'TR-1', protocol: 'VLESS', host: '1.2.3.4', port: 443, code: 'TR', countryFa: 'ترکیه', countryEn: 'Turkey', num: 792, delay: 120 };
  run('__t.pollNative()');
  results.connected = { status: text('#statusTitle'), sub: text('#statusSubtitle'), traffic: text('#trafficTitle') + ' | ' + text('#trafficSubtitle'), switchState: window.document.querySelector('#connectionSwitch').getAttribute('aria-checked') };
  // Disconnect
  stubState.status = 'disconnected'; stubState.error = 'connectionLost';
  run('__t.pollNative()');
  results.disconnected = { status: text('#statusTitle'), traffic: text('#trafficTitle') + ' | ' + text('#trafficSubtitle'), toast: text('#toast') };
  // Detail pages
  window.document.querySelector('#settings [data-open="split"]').dispatchEvent(new window.MouseEvent('click', { bubbles: true }));
  results.split = { title: text('#detailTitle'), rows: window.document.querySelectorAll('#detailContent .detail-row').length, toggles: window.document.querySelectorAll('#detailContent .app-toggle').length };
  const tg = window.document.querySelector('#detailContent .app-toggle');
  tg.dispatchEvent(new window.MouseEvent('click', { bubbles: true }));
  results.splitAfterToggle = { appsCount: text('#appsCount'), checked: tg.getAttribute('aria-checked') };
  run('__t.goBack(); __t.renderDetail("advanced"); __t.navigate("detailPage")');
  results.advanced = { title: text('#detailTitle'), hasProtocol: !!window.document.querySelector('#protocolSelect'), hasDns: !!window.document.querySelector('#dnsInput'), hasMtu: !!window.document.querySelector('#mtuSelect') };
  run('__t.goBack(); __t.renderDetail("devices"); __t.navigate("detailPage")');
  results.devices = { title: text('#detailTitle'), text: text('#detailContent').slice(0, 120) };
  run('__t.goBack(); __t.renderDetail("routes"); __t.navigate("detailPage")');
  results.routes = { title: text('#detailTitle'), radios: window.document.querySelectorAll('#detailContent input[name="backupRoute"]').length };
  run('__t.goBack(); __t.renderDetail("privacy"); __t.navigate("detailPage")');
  results.privacy = { title: text('#detailTitle'), len: (text('#detailContent') || '').length };
  run('__t.goBack()');
  // About + report + update
  window.document.querySelector('#settings [data-open="about"]').dispatchEvent(new window.MouseEvent('click', { bubbles: true }));
  results.about = { page: window.document.querySelector('#about').className, version: text('#aboutVersion') };
  updateState = { checking: false, phase: 'available', version: '1.1.0', tag: 'v1.1.0', date: '2026-12-22', size: 24117248, url: 'https://example.com/ZedX-v1.1.0.apk', notes: 'Bug fixes', current: '1.0.0', rx: 0, speed: 0 };
  window.document.querySelector('#about [data-open="updates"]').dispatchEvent(new window.MouseEvent('click', { bubbles: true }));
  run('__t.pollNative()');
  results.updateAvailable = { title: text('#updateTitle'), desc: text('#updateDesc'), version: text('#updateVersionChip'), size: text('#updateSizeChip'), downloadHidden: window.document.querySelector('#updateDownload').hidden, installHidden: window.document.querySelector('#updateInstall').hidden, chipsHidden: window.document.querySelector('#updateChips').hidden };
  window.document.querySelector('#updateDownload').dispatchEvent(new window.MouseEvent('click', { bubbles: true }));
  updateState.phase = 'downloading'; updateState.rx = 1048576; updateState.speed = 524288;
  run('__t.pollNative()');
  results.updateDownloading = { title: text('#updateTitle'), count: text('#progressCount'), percent: text('#progressPercent'), speed: text('#progressSpeed'), cancelHidden: window.document.querySelector('#updateCancel').hidden };
  updateState.phase = 'downloaded';
  run('__t.pollNative()');
  results.updateDownloaded = { title: text('#updateTitle'), desc: text('#updateDesc'), installHidden: window.document.querySelector('#updateInstall').hidden };
  window.document.querySelector('#updateInstall').dispatchEvent(new window.MouseEvent('click', { bubbles: true }));
  results.installCall = nativeCalls.filter(c => c[0] === 'installUpdate');
  // Language switch
  run('__t.goBack(); __t.goBack(); __t.goBack();');
  window.document.querySelector('#settings #languageRow')?.dispatchEvent(new window.MouseEvent('click', { bubbles: true }));
  run('__t.navigate("settings")');
  window.document.querySelector('#languageRow').dispatchEvent(new window.MouseEvent('click', { bubbles: true }));
  results.english = { status: text('#statusTitle'), locSub: text('#locationSubtitle'), title: window.document.title, dir: window.document.documentElement.dir };
  console.log(JSON.stringify(results, null, 1));
  process.exit(0);
}, 900);
