/* The map. Live streets from OpenFreeMap; if they can't load, a plain drawn map keeps pins and order readable. */
(function () {
  'use strict';
  const STYLE = 'https://tiles.openfreemap.org/styles/positron', el = (c, t) => { const e = document.createElement(t || 'div'); e.className = c; return e; };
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
    constructor(box, opt) { this.box = box; this.opt = opt || {}; this.view = { pins: [], path: null }; this.marks = []; this.fitKey = ''; this.start(); }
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
        m.addSource('road', { type: 'geojson', data: { type: 'FeatureCollection', features: [] } });
        const round = { 'line-cap': 'round', 'line-join': 'round' };
        m.addLayer({ id: 'road-a', type: 'line', source: 'road', layout: round, paint: { 'line-color': '#fff', 'line-width': 10 } });
        m.addLayer({ id: 'road-b', type: 'line', source: 'road', layout: round, paint: { 'line-color': '#121212', 'line-width': 7 } });
        m.addLayer({ id: 'road-c', type: 'line', source: 'road', layout: { 'line-join': 'round' }, paint: { 'line-color': '#ffdd2e', 'line-width': 1.8, 'line-dasharray': [3, 2.4] } });
        this.ready = true; this.paint();
      });
      if (this.opt.onPick) m.on('click', e => this.opt.onPick(e.lngLat.lat, e.lngLat.lng));
      this.ro = new ResizeObserver(() => m.resize()); this.ro.observe(b); this.paint();
    }
    pinEl(p) {
      const b = el('pin ' + (p.kind || ''), 'button'); b.type = 'button'; b.textContent = p.label || ''; b.setAttribute('aria-label', p.title); b.title = p.title;
      b.onclick = e => { e.stopPropagation(); this.opt.onPin && this.opt.onPin(p.id); }; return b;
    }
    set(v) { this.view = v; this.paint(); }
    paint() {
      const v = this.view, line = v.path && v.path.length > 1 ? v.path : null;
      if (this.live) {
        this.marks.forEach(x => x.remove()); this.marks = v.pins.slice().reverse().map(p => {
          const mk = new maplibregl.Marker({ element: this.pinEl(p), draggable: !!p.drag, anchor: 'center' }).setLngLat([p.lng, p.lat]).addTo(this.live);
          if (p.drag) mk.on('dragend', () => { const l = mk.getLngLat(); this.opt.onPick(l.lat, l.lng); });
          return mk;
        });
        if (this.ready) this.live.getSource('road').setData({ type: 'FeatureCollection', features: line ? [{ type: 'Feature', properties: {}, geometry: { type: 'LineString', coordinates: line } }] : [] });
      }
      const key = v.pins.map(p => p.lat.toFixed(4) + p.lng.toFixed(4)).sort().join();
      if (key !== this.fitKey) { this.fitKey = key; this.fit(); } else if (this.plain) this.drawPlain();
    }
    bounds() { const a = this.view.pins; if (!a.length) return null; const X = a.map(p => p.lng), Y = a.map(p => p.lat); return [Math.min(...X), Math.min(...Y), Math.max(...X), Math.max(...Y)]; }
    fit() {
      const b = this.bounds();
      if (this.live) { if (b) this.live.fitBounds([[b[0], b[1]], [b[2], b[3]]], { padding: 46, maxZoom: 14, animate: this.ready && !still(), duration: 500 }); }
      else if (this.plain) {
        const r = this.box.getBoundingClientRect(), P = this.plain; if (!r.width) return;
        if (b) { const w = Math.max(wx(b[2]) - wx(b[0]), 2e-5), h = Math.max(wy(b[1]) - wy(b[3]), 2e-5); P.s = Math.min((r.width - 92) / w, (r.height - 92) / h, 256 * 2 ** 15); P.x = (wx(b[0]) + wx(b[2])) / 2; P.y = (wy(b[1]) + wy(b[3])) / 2; }
        this.drawPlain();
      }
    }
    focus(lat, lng) { if (this.live) this.live.easeTo({ center: [lng, lat], zoom: Math.max(this.live.getZoom(), 12), duration: still() ? 0 : 500 }); else if (this.plain) { this.plain.x = wx(lng); this.plain.y = wy(lat); this.drawPlain(); } }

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
      P.pins.replaceChildren(...v.pins.slice().reverse().map(p => { const e = this.pinEl(p); e.style.left = X(p.lng) + 'px'; e.style.top = Y(p.lat) + 'px'; return e; }));
    }
  }
  window.RouteMap = RouteMap;
})();
