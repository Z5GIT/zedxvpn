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
    html += `<div class="location-item ${state.selected === item.code ? 'selected' : ''}" data-code="${escapeAttr(item.code)}"><span class="flag">${flagHtml(item.code)}</span><span class="location-name">${escapeHtml(name)}${i === 0 ? `<span class="fast-badge">${tr('fastest')}</span>` : ''}</span><span class="location-ping"><i class="ping-dot" style="background:${pingColor(item.best)}"></i>${number(item.best)}</span><svg class="selected-mark"><use href="#ic-check"/></svg></div>`;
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
function addPattern(defs, id, color, opacity) { const ns = 'http://www.w3.org/2000/svg'; const p = document.createElementNS(ns, 'pattern'); p.setAttribute('id', id); p.setAttribute('patternUnits', 'userSpaceOnUse'); p.setAttribute('width', '5'); p.setAttribute('height', '5'); const c = document.createElementNS(ns, 'circle'); c.setAttribute('cx', '1.5'); c.setAttribute('cy', '1.5'); c.setAttribute('r', '1.05'); c.setAttribute('fill', color); c.setAttribute('fill-opacity', opacity); p.appendChild(c); defs.appendChild(p); }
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
  const v = homeViewFor(null); state.map.setView([v.lat, v.lng], v.zoom, { animate: false });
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
  const urls = ['data/countries-110m.json', 'https://cdn.jsdelivr.net/npm/world-atlas@2.0.2/countries-110m.json', 'https://unpkg.com/world-atlas@2.0.2/countries-110m.json'];
  let topology = null;
  if (window.topojson) {
    for (const url of urls) {
      try {
        const response = await fetch(url, { cache: 'force-cache' });
        if (!response.ok) throw Error('World data HTTP ' + response.status);
        const data = await response.json();
        if (!data || !data.objects || !data.objects.countries) throw Error('World data is incomplete');
        topology = data; break;
      } catch (error) { console.warn('World map source failed:', url, error); }
    }
  }
  if (topology && window.topojson) {
    try {
      const features = topojson.feature(topology, topology.objects.countries).features;
      state.geo = { features, byId: new Map(features.map(f => [String(f.id), f])) };
      $('#mapFallback').classList.remove('show'); $('#mapLoading').classList.add('hide');
      drawMapLayers(); focusMap(); return;
    } catch (error) { console.error('World map build failed:', error); }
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
        state.origin = { code, id: ISO_NUM[code] || null, name: state.lang === 'fa' ? (PERSIAN_COUNTRIES[code] || d.name) : (EN_COUNTRIES[code] || d.name), lat: d.lat, lon: d.lon };
        if (state.map) { if (!state.geo) { const v = homeViewFor(state.origin); state.map.setView([v.lat, v.lng], v.zoom, { animate: true, duration: .5 }); } else scheduleMap(true); }
        return state.origin;
      } catch (e) { console.warn('IP lookup provider failed', e); }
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
      state.dest = { lat: geo.lat, lon: geo.lon, id: (server.num && server.num > 0) ? server.num : (geo.code && ISO_NUM[geo.code]) || null };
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
