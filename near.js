// What's on near you: the table is written into the page; this keeps the rows that start in the chosen window,
// measures how far each place is, and keeps the map and the table in step. The location never leaves the phone.
(() => {
  const $ = (s, r = document) => [...r.querySelectorAll(s)];
  const form = document.getElementById('near');
  const rows = $('.near-table tbody tr');
  const places = JSON.parse(document.getElementById('places').textContent);
  const tiles = JSON.parse(document.getElementById('tiles').textContent);
  const status = document.getElementById('where'), count = document.getElementById('near-count'), none = document.getElementById('near-none');
  const only = document.getElementById('only'), origin = document.getElementById('origin');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  form.hidden = false;

  // Times are compared as Vienna wall-clock strings, "2026-12-26T19:00", whatever the phone's own time zone.
  const fmt = new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Vienna', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' });
  const vienna = t => { const p = Object.fromEntries(fmt.formatToParts(t).map(x => [x.type, x.value])); return `${p.year}-${p.month}-${p.day}T${p.hour}:${p.minute}`; };
  const addDays = (iso, n) => { const d = new Date(iso.slice(0, 10) + 'T12:00:00Z'); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };

  let from = null, placeOnly = '', map = null;
  const pins = {};

  function windowNow(when) {
    const now = vienna(new Date()), today = now.slice(0, 10);
    if (when === 'soon') return [now, vienna(new Date(Date.now() + 3 * 3600e3))];
    if (when === 'tomorrow') { const t = addDays(today, 1); return [t + 'T00:00', t + 'T23:59']; }
    if (when === 'week') return [now, addDays(today, 6) + 'T23:59'];
    return [now, today + 'T23:59'];
  }
  const km = (a, b) => { // straight-line distance on the globe
    const r = Math.PI / 180, dLat = (b.lat - a.lat) * r, dLon = (b.lon - a.lon) * r;
    const h = Math.sin(dLat / 2) ** 2 + Math.cos(a.lat * r) * Math.cos(b.lat * r) * Math.sin(dLon / 2) ** 2;
    return 12742 * Math.asin(Math.sqrt(h));
  };
  const away = d => d < 0.15 ? 'Here' : d <= 2.5
    ? `${d.toFixed(1)} km<span class="sub">about ${Math.max(2, Math.round(d * 1.3 / 4.8 * 60))} min on foot</span>`
    : `${d.toFixed(1)} km`;

  function apply() {
    const f = new FormData(form), [a, b] = windowNow(f.get('when')), ns = f.get('nonstop');
    let shown = [];
    rows.forEach(tr => {
      const ok = tr.dataset.start >= a && tr.dataset.start <= b && (!ns || tr.dataset.nonstop === 'yes') && (!placeOnly || tr.dataset.place === placeOnly);
      tr.hidden = !ok;
      if (ok) shown.push(tr);
      const p = places[tr.dataset.place], cell = tr.querySelector('.d');
      tr._km = from && p ? km(from, p) : null;
      cell.innerHTML = tr._km == null ? '' : away(tr._km);
    });
    if (from) { // nearest first; the same place keeps its own times in order
      shown.sort((x, y) => (x._km ?? 1e9) - (y._km ?? 1e9) || x.dataset.start.localeCompare(y.dataset.start));
      const body = rows[0]?.parentNode;
      shown.forEach(tr => body.appendChild(tr));
    }
    document.querySelector('.near-table').classList.toggle('measured', !!from);
    none.hidden = shown.length > 0;
    const n = shown.length;
    count.textContent = `${n} screening${n === 1 ? '' : 's'}${placeOnly ? ' at ' + places[placeOnly].name : ''}${from ? ', nearest first' : ', soonest first'}`;
    drawPins(shown);
  }

  // ── the map ───────────────────────────────────────────────────────────────
  function drawPins(shown) {
    if (!map) return;
    const n = {};
    shown.forEach(tr => { n[tr.dataset.place] = (n[tr.dataset.place] || 0) + 1; });
    Object.entries(places).forEach(([id, p]) => {
      const k = n[id] || 0;
      if (!pins[id]) {
        pins[id] = L.marker([p.lat, p.lon], { keyboard: true, title: p.name, alt: p.name, riseOnHover: true }).on('click', () => focusPlace(id))
          .on('add', e => { e.target._icon.onkeydown = ev => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); ev.stopPropagation(); focusPlace(id); } }; });
      }
      const m = pins[id];
      if (!k && placeOnly !== id) { m.remove(); return; }
      const html = `<span class="pin${p.club ? ' club' : ''}${placeOnly === id ? ' on' : ''}">${k}</span>`;
      m.options.title = m.options.alt = `${p.name}: ${k} screening${k === 1 ? '' : 's'}${placeOnly === id ? ', shown alone' : ''}`;
      if (m._icon) { // change the pin in place: replacing it would throw a keyboard user's focus away
        m._icon.innerHTML = html; m._icon.title = m.options.title; m._icon.setAttribute('aria-label', m.options.title);
      } else {
        m.setIcon(L.divIcon({ className: '', html, iconSize: [34, 34], iconAnchor: [17, 17] }));
      }
      if (!map.hasLayer(m)) { m.addTo(map); m._icon.setAttribute('aria-label', m.options.title); }
    });
  }
  function fit() {
    if (!map) return;
    const pts = rows.filter(tr => !tr.hidden).map(tr => places[tr.dataset.place]).filter(Boolean).map(p => [p.lat, p.lon]);
    if (from) pts.push([from.lat, from.lon]);
    if (from && pts.length > 6) { // around the reader: the nearest few, not the whole city
      pts.sort((x, y) => km(from, { lat: x[0], lon: x[1] }) - km(from, { lat: y[0], lon: y[1] }));
      pts.length = 6;
    }
    if (pts.length) map.fitBounds(pts, { padding: [36, 36], maxZoom: 15, animate: !reduce });
  }
  function focusPlace(id) {
    placeOnly = placeOnly === id ? '' : id;
    only.hidden = !placeOnly;
    only.innerHTML = placeOnly ? `Showing ${places[id].name} only. <button type="button" class="link">Show every place</button>` : '';
    if (placeOnly) only.querySelector('button').onclick = () => focusPlace(placeOnly);
    apply();
  }
  function startMap() {
    if (!window.L) return;
    document.querySelector('.map-wrap').hidden = false;
    map = L.map('map', { scrollWheelZoom: false, zoomSnap: 0.5, zoomAnimation: !reduce, fadeAnimation: !reduce, markerZoomAnimation: !reduce }).setView([48.2056, 16.3655], 13);
    bgTiles(map, tiles.key, document.getElementById('map'));
  }

  // ── where the reader is ───────────────────────────────────────────────────
  let you = null;
  function setFrom(p, label) {
    from = p;
    status.textContent = label;
    if (map) {
      if (you) you.remove();
      you = L.marker([p.lat, p.lon], { keyboard: false, interactive: false, icon: L.divIcon({ className: '', html: '<span class="you" aria-hidden="true"></span>', iconSize: [18, 18], iconAnchor: [9, 9] }) }).addTo(map);
    }
    apply(); fit();
  }
  document.getElementById('locate').addEventListener('click', () => {
    if (!navigator.geolocation) { status.textContent = 'This browser cannot share a location. Choose a cinema to start from instead.'; return; }
    status.textContent = 'Finding where you are…';
    navigator.geolocation.getCurrentPosition(
      pos => { origin.value = ''; setFrom({ lat: pos.coords.latitude, lon: pos.coords.longitude }, 'Distances from where you are, in a straight line. Your location stays on this phone.'); },
      () => { status.textContent = 'Your location was not shared. Choose a cinema to start from instead.'; },
      { enableHighAccuracy: false, timeout: 10000, maximumAge: 300000 });
  });
  origin.addEventListener('change', () => {
    if (!origin.value) { from = null; status.textContent = ''; if (you) you.remove(); apply(); fit(); return; }
    const p = places[origin.value];
    setFrom(p, `Distances from ${p.name}, in a straight line.`);
  });
  form.addEventListener('change', e => { if (e.target !== origin) { apply(); fit(); } });
  form.addEventListener('submit', e => e.preventDefault());
  none.querySelector('[data-when]').addEventListener('click', () => { form.elements.when.value = 'week'; apply(); fit(); });
  rows.forEach(tr => { // the row a finger or pointer is on lights up its pin
    const on = v => { const m = pins[tr.dataset.place]; m?._icon?.firstChild?.classList.toggle('hot', v); };
    tr.addEventListener('pointerenter', () => on(true)); tr.addEventListener('pointerleave', () => on(false));
    tr.addEventListener('focusin', () => on(true)); tr.addEventListener('focusout', () => on(false));
  });

  { // "Today" and "Tomorrow" read faster than a date, for someone deciding now
    const today = vienna(new Date()).slice(0, 10), tomorrow = addDays(today, 1);
    $('.near-table .on').forEach(s => { if (s.dataset.date === today) s.textContent = 'Today'; else if (s.dataset.date === tomorrow) s.textContent = 'Tomorrow'; });
  }
  startMap();
  apply();
  fit();
})();
