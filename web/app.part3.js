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
    rows += res.servers.map(s => `<label class="choice-row"><span style="min-width:0;overflow:hidden;text-overflow:ellipsis">${escapeHtml(s.remark)}<br><small style="color:var(--muted)">${escapeHtml(s.protocol)} · ${number(s.delay)} ms</small></span><input type="radio" name="backupRoute" value="${escapeAttr(s.id)}" ${pinned === s.id ? 'checked' : ''}></label>`).join('');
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
