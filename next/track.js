/* The route a round really took. Runs only between Start round and End round, with a notice on screen the whole time.
   A web page can only see the phone's position while it is open, so every check-off also saves where and when it was tapped. */
(function () {
  'use strict';
  const E = window.Engine, S = window.Store, min = () => { const d = new Date(); return Math.round((d.getHours() * 60 + d.getMinutes() + d.getSeconds() / 60) * 10) / 10; }, five = v => Math.round(v * 1e5) / 1e5;
  let watch = null, doc = null, fix = null, dirty = false, timer = null, lock = null;
  const Track = {
    state: 'off', // off, on, denied
    on: () => watch != null,
    get run() { return doc && doc.run; },
    begin(r) {
      if (doc && doc.run === r.id) return; Track.end();
      doc = { id: r.id + '_' + Date.now().toString(36), space: r.space, run: r.id, date: r.date, who: r.who, by: r.by || '', pts: [], checks: [] };
      if (!navigator.geolocation) { Track.state = 'denied'; return; }
      watch = navigator.geolocation.watchPosition(p => {
        const c = p.coords, was = Track.state; Track.state = 'on'; fix = { lat: five(c.latitude), lng: five(c.longitude), acc: Math.round(c.accuracy), at: Date.now() }; if (was !== 'on') S.emit(); if (c.accuracy > 200) return;
        const n = doc.pts.length, last = n ? { lat: doc.pts[n - 3], lng: doc.pts[n - 2], t: doc.pts[n - 1] } : null, d = last ? E.haversine(last, fix) : 1e9, t = min();
        if (d > 45 || (t - last.t > 4 && d > 20)) { doc.pts.push(fix.lat, fix.lng, t); dirty = true; }
      }, e => { if (e.code === 1) { Track.state = 'denied'; Track.halt(); S.emit(); } }, { enableHighAccuracy: true, maximumAge: 5000, timeout: 30000 });
      timer = setInterval(Track.save, 45000); Track.awake();
    },
    async awake() { try { if (navigator.wakeLock && watch != null && !document.hidden) { lock = await navigator.wakeLock.request('screen'); } } catch (e) {} },
    check(id, s) { // where a stop was checked off
      if (!doc) return; const d = doc, c = { id, s, t: min(), lat: null, lng: null, acc: null }, put = f => { c.lat = f.lat; c.lng = f.lng; c.acc = f.acc; }; d.checks = d.checks.filter(x => x.id !== id).concat(s ? [c] : []); dirty = true;
      if (!s) return Track.save(); if (fix && Date.now() - fix.at < 20000) { put(fix); return Track.save(); }
      if (Track.state === 'denied' || !navigator.geolocation) return Track.save();
      navigator.geolocation.getCurrentPosition(p => { put({ lat: five(p.coords.latitude), lng: five(p.coords.longitude), acc: Math.round(p.coords.accuracy) }); dirty = true; save(d); }, () => save(d), { enableHighAccuracy: true, timeout: 12000, maximumAge: 15000 });
    },
    save() { if (doc && dirty) { dirty = false; save(doc); } },
    halt() { if (watch != null) navigator.geolocation.clearWatch(watch); watch = null; clearInterval(timer); if (lock) { lock.release().catch(() => {}); lock = null; } },
    end() { if (!doc) return; Track.halt(); Track.save(); doc = null; fix = null; Track.state = 'off'; },
    // Everything saved for a round, joined up: [[lat, lng, minutes]] and the check-offs
    of(run) { const T = S.data.tracks.filter(t => t.run === run), pts = [], checks = new Map(); for (const t of T) { for (let i = 0; i + 2 < t.pts.length; i += 3) pts.push([t.pts[i], t.pts[i + 1], t.pts[i + 2]]); for (const c of t.checks) checks.set(c.id, c); } return { any: T.length > 0, pts: pts.sort((a, b) => a[2] - b[2]), checks: [...checks.values()].sort((a, b) => a.t - b.t) }; }
  };
  const save = d => S.put('tracks', structuredClone(d), true);
  document.addEventListener('visibilitychange', () => { if (document.hidden) Track.save(); else Track.awake(); }); addEventListener('pagehide', () => Track.save());
  window.Track = Track;
})();
