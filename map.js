/* The map. Live streets and business names from OpenFreeMap, aerial photos from the US Geological Survey; if they can't load, a plain drawn map keeps pins and order readable. */
(function () {
  'use strict';
  const STYLE = 'https://tiles.openfreemap.org/styles/liberty', AERIAL = 'https://basemap.nationalmap.gov/arcgis/rest/services/USGSImageryOnly/MapServer/tile/{z}/{y}/{x}', el = (c, t) => { const e = document.createElement(t || 'div'); e.className = c; return e; };
  const wx = lng => (lng + 180) / 360, wy = lat => { const s = Math.sin(lat * Math.PI / 180); return 0.5 - Math.log((1 + s) / (1 - s)) / (4 * Math.PI); };
  const still = () => matchMedia('(prefers-reduced-motion:reduce)').matches;
  let styleJson = null;
  async function loadStyle() {
    if (styleJson) return styleJson;
    if (!window.maplibregl) throw new Error('no library');
    const c = document.createElement('canvas'); if (!(c.getContext('webgl2') || c.getContext('webgl'))) throw new Error('no webgl');
    const a = new AbortController(), t = setTimeout(() => a.abort(), 9000);
    try { const r = await fetch(STYLE, { signal: a.signal }); if (!r.ok) throw new Error('style'); return styleJson = await r.json(); } finally { clearTimeout(t); }
  }

  class RouteMap {
    constructor(box, opt) { this.box = box; this.opt = opt || {}; this.view = { pins: [], path: null }; this.mode = this.opt.mode || 'map'; this.marks = []; this.fitKey = ''; this.start(); }
    async start() {
      this.box.replaceChildren(); this.live = null; this.plain = null;
      try { const s = await loadStyle(); if (this.dead) return; this.makeLive(s); } catch (e) { if (!this.dead) this.makePlain(); }
    }
    remove() { this.dead = true; if (this.live) this.live.remove(); if (this.ro) this.ro.disconnect(); this.box.replaceChildren(); }

    // ----- live -----
    makeLive(style) {
      const b = el('map-live'); this.box.append(b);
      const m = this.live = new maplibregl.Map({ container: b, style, center: this.opt.center || [-95.9, 36.1], zoom: this.opt.zoom || 10, attributionControl: { compact: true }, dragRotate: false, pitchWithRotate: false });
      m.touchZoomRotate.disableRotation(); m.addControl(new maplibregl.NavigationControl({ showCompass: false }), 'top-right');
      m.on('load', () => {
        const L = m.getStyle().layers, text = !!m.getStyle().glyphs, firstName = (L.find(l => l.type === 'symbol') || {}).id, fc = { type: 'FeatureCollection', features: [] };
        // Shops and offices by name, sooner and larger than the stock map shows them
        this.poi = L.filter(l => l['source-layer'] === 'poi' && l.type === 'symbol').map(l => l.id);
        const clutter = ['!', ['in', ['get', 'class'], ['literal', ['parking', 'bicycle_parking', 'bus', 'motorcycle_parking', 'charging_station', 'toilets', 'waste_basket', 'recycling', 'gate', 'lift_gate', 'bollard', 'picnic_site', 'swimming_pool', 'pitch', 'shelter', 'telephone', 'post_box', 'atm']]]];
        this.poi.forEach(id => { try { const f = m.getFilter(id); m.setFilter(id, f ? ['all', f, clutter] : clutter); if (/transit/.test(id)) return; m.setLayerZoomRange(id, 14, 24); m.setLayoutProperty(id, 'text-size', 13); m.setLayoutProperty(id, 'text-font', ['Noto Sans Regular']); m.setPaintProperty(id, 'text-color', '#3c4048'); m.setPaintProperty(id, 'text-halo-width', 1.6); m.setPaintProperty(id, 'text-halo-color', '#fff'); } catch (e) {} });
        this.streets = L.filter(l => l['source-layer'] === 'transportation_name' && l.type === 'symbol' && !/shield/.test(l.id)).map(l => [l.id, (l.paint || {})['text-color'], (l.paint || {})['text-halo-color'], (l.paint || {})['text-halo-width']]);
        this.flat = L.filter(l => l.type !== 'symbol' && l.type !== 'background').map(l => l.id);
        m.addSource('aerial', { type: 'raster', tiles: [AERIAL], tileSize: 256, maxzoom: 16, attribution: 'Aerial photos: USGS' });
        m.addLayer({ id: 'aerial', type: 'raster', source: 'aerial', layout: { visibility: 'none' } }, firstName);
        const round = { 'line-cap': 'round', 'line-join': 'round' };
        m.addSource('plan', { type: 'geojson', data: fc }); m.addLayer({ id: 'plan', type: 'line', source: 'plan', layout: round, paint: { 'line-color': '#5b6fc4', 'line-width': 5, 'line-opacity': 0.75, 'line-dasharray': [1.2, 1.6] } });
        m.addSource('road', { type: 'geojson', data: fc });
        m.addLayer({ id: 'road-a', type: 'line', source: 'road', layout: round, paint: { 'line-color': '#fff', 'line-width': 10 } });
        m.addLayer({ id: 'road-b', type: 'line', source: 'road', layout: round, paint: { 'line-color': '#121212', 'line-width': 7 } });
        m.addLayer({ id: 'road-c', type: 'line', source: 'road', layout: { 'line-join': 'round' }, paint: { 'line-color': '#ffdd2e', 'line-width': 1.8, 'line-dasharray': [3, 2.4] } });
        for (const [id, fill, ring] of [['near', '#ffffff', '#2a46a5'], ['mine', ['match', ['get', 'mood'], 'love', '#ffdd2e', 'like', '#fff3a8', 'no', '#c1121f', '#ffffff'], '#121212']]) {
          m.addSource(id, { type: 'geojson', data: fc }); m.addLayer({ id, type: 'circle', source: id, paint: { 'circle-radius': ['interpolate', ['linear'], ['zoom'], 9, 4, 13, 7, 16, 10], 'circle-color': fill, 'circle-stroke-color': ring, 'circle-stroke-width': 2.2 } });
          if (text) m.addLayer({ id: id + '-name', type: 'symbol', source: id, minzoom: id === 'near' ? 11.5 : 10.8, layout: { 'text-field': ['get', 'name'], 'text-font': ['Noto Sans Bold'], 'text-size': ['interpolate', ['linear'], ['zoom'], 11, 12, 16, 15], 'text-anchor': 'top', 'text-offset': [0, 0.75], 'text-max-width': 9, 'text-optional': true }, paint: { 'text-color': id === 'near' ? '#223b90' : '#121212', 'text-halo-color': '#fff', 'text-halo-width': 1.8 } });
        }
        m.addSource('stops', { type: 'geojson', data: fc }); if (text) m.addLayer({ id: 'stops', type: 'symbol', source: 'stops', layout: { 'text-field': ['get', 'name'], 'text-font': ['Noto Sans Bold'], 'text-size': 13, 'text-anchor': 'top', 'text-offset': [0, 1.5], 'text-max-width': 9 }, paint: { 'text-color': '#121212', 'text-halo-color': '#fff', 'text-halo-width': 2 } });
        this.ready = true; this.setMode(this.mode); this.paint(); if (this.opt.onReady) this.opt.onReady();
      });
      if (this.opt.onPlace) {
        const at = e => { const have = ['mine', 'mine-name', 'stops', 'near', 'near-name'].concat(this.poi || []).filter(id => m.getLayer(id)), p = e.point, g = 9; return this.ready ? m.queryRenderedFeatures([[p.x - g, p.y - g], [p.x + g, p.y + g]], { layers: have }).sort((a, b) => have.indexOf(a.layer.id) - have.indexOf(b.layer.id))[0] : null; };
        m.on('click', e => { const f = at(e); if (!f) return this.opt.onPlace(null); const c = f.geometry.type === 'Point' ? f.geometry.coordinates : [e.lngLat.lng, e.lngLat.lat], P = f.properties; this.opt.onPlace(/^(mine|stops)/.test(f.layer.id) ? { mine: P.id } : /^near/.test(f.layer.id) ? { near: P.id } : { name: P['name:en'] || P.name_en || P.name || '', kind: String(P.subclass || P.class || '').replace(/_/g, ' '), lat: c[1], lng: c[0] }); });
        m.on('mousemove', e => { m.getCanvas().style.cursor = at(e) ? 'pointer' : ''; }); m.on('moveend', () => this.opt.onMove && this.opt.onMove());
      }
      if (this.opt.onPick) m.on('click', e => this.opt.onPick(e.lngLat.lat, e.lngLat.lng));
      this.ro = new ResizeObserver(() => m.resize()); this.ro.observe(b); this.paint();
    }
    pinEl(p) {
      const b = el('pin ' + (p.kind || ''), 'button'); b.type = 'button'; b.textContent = p.label || ''; b.setAttribute('aria-label', p.title); b.title = p.title;
      b.onclick = e => { e.stopPropagation(); this.opt.onPin && this.opt.onPin(p.id); }; return b;
    }
    set(v) { this.view = v; this.paint(); }
    // Street map or aerial photo, street names on both
    setMode(k) { this.mode = k; const m = this.live; if (!m || !this.ready) return; const air = k === 'air'; m.setLayoutProperty('aerial', 'visibility', air ? 'visible' : 'none'); for (const id of this.flat) try { m.setLayoutProperty(id, 'visibility', air ? 'none' : 'visible'); } catch (e) {} for (const [id, c, h, w] of this.streets || []) try { m.setPaintProperty(id, 'text-color', air ? '#fff' : c); m.setPaintProperty(id, 'text-halo-color', air ? '#1c1e21' : h); m.setPaintProperty(id, 'text-halo-width', air ? 1.8 : w); } catch (e) {} }
    area() { if (!this.live) return null; const b = this.live.getBounds(); return { s: b.getSouth(), w: b.getWest(), n: b.getNorth(), e: b.getEast(), z: this.live.getZoom() }; }
    dots(id, list) { const s = this.ready && this.live.getSource(id); if (s) s.setData({ type: 'FeatureCollection', features: list.map(o => ({ type: 'Feature', properties: { id: o.id, name: o.name, mood: o.mood || '' }, geometry: { type: 'Point', coordinates: [o.lng, o.lat] } })) }); }
    paint() {
      const v = this.view, line = v.path && v.path.length > 1 ? v.path : null;
      if (this.live) {
        this.marks.forEach(x => x.remove()); this.marks = v.pins.slice().reverse().map(p => {
          const mk = new maplibregl.Marker({ element: this.pinEl(p), draggable: !!p.drag, anchor: 'center' }).setLngLat([p.lng, p.lat]).addTo(this.live);
          if (p.drag) mk.on('dragend', () => { const l = mk.getLngLat(); this.opt.onPick(l.lat, l.lng); });
          return mk;
        });
        const draw = (id, l) => this.live.getSource(id).setData({ type: 'FeatureCollection', features: l && l.length > 1 ? [{ type: 'Feature', properties: {}, geometry: { type: 'LineString', coordinates: l } }] : [] });
        if (this.ready) { draw('road', line); draw('plan', v.plan); this.dots('mine', v.mine || []); this.dots('near', v.near || []); this.dots('stops', v.stops || []); }
      }
      const key = v.pins.filter(p => !p.gone).map(p => p.lat.toFixed(4) + p.lng.toFixed(4)).sort().join() || 'all' + (v.mine || []).length;
      if (key !== this.fitKey) { this.fitKey = key; this.fit(); } else if (this.plain) this.drawPlain();
    }
    bounds() { let a = this.view.pins.filter(p => !p.gone); if (!a.length) a = (this.view.mine || []).concat(this.view.pins); if (!a.length) return null; const X = a.map(p => p.lng), Y = a.map(p => p.lat); return [Math.min(...X), Math.min(...Y), Math.max(...X), Math.max(...Y)]; }
    fit() {
      const b = this.bounds();
      if (this.live) { if (b) this.live.fitBounds([[b[0], b[1]], [b[2], b[3]]], { padding: 46, maxZoom: 14, animate: this.ready && !still(), duration: 500 }); }
      else if (this.plain) {
        const r = this.box.getBoundingClientRect(), P = this.plain; if (!r.width) return;
        if (b) { const w = Math.max(wx(b[2]) - wx(b[0]), 2e-5), h = Math.max(wy(b[1]) - wy(b[3]), 2e-5); P.s = Math.min((r.width - 92) / w, (r.height - 92) / h, 256 * 2 ** 15); P.x = (wx(b[0]) + wx(b[2])) / 2; P.y = (wy(b[1]) + wy(b[3])) / 2; }
        this.drawPlain();
      }
    }
    focus(lat, lng, near) { if (this.live) this.live.easeTo({ center: [lng, lat], zoom: Math.max(this.live.getZoom(), near || 12), duration: still() ? 0 : 500 }); else if (this.plain) { this.plain.x = wx(lng); this.plain.y = wy(lat); this.drawPlain(); } }

    // ----- plain -----
    makePlain() {
      const c = this.opt.center || [-95.9, 36.1], P = this.plain = { x: wx(c[0]), y: wy(c[1]), s: 256 * 2 ** 10 }, b = el('map-plain'), bg = window.D100_BACKDROP;
      if (bg) { P.img = el('map-img', 'img'); P.img.alt = ''; P.img.draggable = false; P.img.src = bg.src; b.append(P.img); }
      P.svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); P.pins = el('map-pins'); b.append(P.svg, P.pins);
      const z = el('map-zoom'); z.innerHTML = '<button type="button" aria-label="Zoom in">+</button><button type="button" aria-label="Zoom out">\u2212</button>';
      z.children[0].onclick = () => this.zoom(1.6); z.children[1].onclick = () => this.zoom(1 / 1.6);
      const note = el('map-note'); note.innerHTML = bg ? bg.note : 'Street map can\u2019t load right now. Pins and order still work. <button type="button">Try again</button>';
      const again = note.querySelector('button'); if (again) again.onclick = () => this.start();
      this.box.append(b, z, note);
      const pts = new Map(); let gap = 0;
      b.onpointerdown = e => { if (e.target.closest('.pin')) return; pts.set(e.pointerId, [e.clientX, e.clientY]); b.setPointerCapture(e.pointerId); gap = 0; };
      b.onpointermove = e => {
        const o = pts.get(e.pointerId); if (!o) return;
        if (pts.size === 1) { P.x -= (e.clientX - o[0]) / P.s; P.y -= (e.clientY - o[1]) / P.s; }
        pts.set(e.pointerId, [e.clientX, e.clientY]);
        if (pts.size === 2) { const [p, q] = [...pts.values()], d = Math.hypot(p[0] - q[0], p[1] - q[1]); if (gap) P.s = Math.min(Math.max(P.s * d / gap, 256 * 32), 256 * 2 ** 18); gap = d; }
        this.drawPlain();
      };
      b.onpointerup = b.onpointercancel = e => { pts.delete(e.pointerId); gap = 0; };
      b.addEventListener('wheel', e => { e.preventDefault(); this.zoom(e.deltaY < 0 ? 1.18 : 1 / 1.18); }, { passive: false });
      this.ro = new ResizeObserver(() => { if (!P.sized) { P.sized = this.box.clientWidth > 0; this.fit(); } else this.drawPlain(); }); this.ro.observe(this.box); this.paint(); this.fit();
    }
    zoom(f) { this.plain.s = Math.min(Math.max(this.plain.s * f, 256 * 32), 256 * 2 ** 18); this.drawPlain(); }
    drawPlain() {
      const P = this.plain, W = this.box.clientWidth, H = this.box.clientHeight, v = this.view; if (!W) return;
      const X = lng => (wx(lng) - P.x) * P.s + W / 2, Y = lat => (wy(lat) - P.y) * P.s + H / 2, bg = window.D100_BACKDROP;
      if (P.img) { const [w, s, e, n] = bg.bounds; Object.assign(P.img.style, { left: X(w) + 'px', top: Y(n) + 'px', width: X(e) - X(w) + 'px', height: Y(s) - Y(n) + 'px' }); }
      const d = (v.path || []).map((c, i) => (i ? 'L' : 'M') + X(c[0]).toFixed(1) + ' ' + Y(c[1]).toFixed(1)).join('');
      P.svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H);
      P.svg.innerHTML = d ? '<g fill="none" stroke-linejoin="round" stroke-linecap="round"><path d="' + d + '" stroke="#fff" stroke-width="10"/><path d="' + d + '" stroke="#121212" stroke-width="7"/><path d="' + d + '" stroke="#ffdd2e" stroke-width="1.8" stroke-dasharray="6 5" stroke-linecap="butt"/></g>' : '';
      P.pins.replaceChildren(...(v.mine || []).filter(o => !v.pins.some(p => p.id === o.id)).map(o => ({ id: o.id, lat: o.lat, lng: o.lng, label: o.mood === 'no' ? '\u00d7' : '', kind: o.mood === 'no' ? 'avoid dot' : 'dot', title: o.name })).concat(v.pins.slice().reverse()).map(p => { const e = this.pinEl(p); e.style.left = X(p.lng) + 'px'; e.style.top = Y(p.lat) + 'px'; return e; }));
    }
  }
  window.RouteMap = RouteMap;
})();
