/* Outside help: drive times (OSRM on OpenStreetMap roads), address and business lookup (US Census, OpenStreetMap). */
(function () {
  'use strict';
  const E = window.Engine, OSRM = 'https://routing.openstreetmap.de/routed-car', NOM = 'https://nominatim.openstreetmap.org/search', KEY = 'dream100.drive';
  const wait = ms => new Promise(r => setTimeout(r, ms));
  async function getJson(url, ms) {
    const c = new AbortController(), t = setTimeout(() => c.abort(), ms || 12000);
    try { const r = await fetch(url, { signal: c.signal }); if (!r.ok) throw new Error('HTTP ' + r.status); return await r.json(); } finally { clearTimeout(t); }
  }
  // Both free services ask for no more than one request a second
  const gate = gap => { let chain = Promise.resolve(); return fn => { const p = chain.then(fn); chain = p.catch(() => {}).then(r => r === null ? 0 : wait(gap)); return p; }; };
  const roadGate = gate(1050), findGate = gate(1100);

  // ---------- drive times ----------
  const k = p => p.lat.toFixed(5) + ',' + p.lng.toFixed(5), pair = (a, b) => k(a) + '>' + k(b);
  let cache = {}; try { cache = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) {}
  const save = () => { try { const ks = Object.keys(cache); if (ks.length > 12000) for (const x of ks.slice(0, ks.length - 9000)) delete cache[x]; localStorage.setItem(KEY, JSON.stringify(cache)); } catch (e) {} };
  const paths = new Map(); let downUntil = 0;
  const Drive = {
    seed(o) { for (const x in o.pairs) if (!cache[x]) cache[x] = o.pairs[x]; for (const x in o.paths || {}) paths.set(x, o.paths[x]); },
    // [seconds, metres, fromRoads]
    leg(a, b) { if (k(a) === k(b)) return [0, 0, true]; const c = cache[pair(a, b)]; return c ? [c[0], c[1], true] : E.estimate(a, b).concat(false); },
    // Fetch whatever is missing between these points. Resolves true when every pair came from real roads.
    async load(pts) {
      const u = [...new Map(pts.map(p => [k(p), p])).values()], miss = () => u.some(a => u.some(b => a !== b && !cache[pair(a, b)]));
      if (u.length < 2 || !miss()) return true;
      if (Date.now() < downUntil) return false;
      try {
        const size = 45; // blocks, so long lists stay inside the service's limit
        for (let i = 0; i < u.length; i += size) for (let j = 0; j < u.length; j += size) {
          const A = u.slice(i, i + size), B = u.slice(j, j + size);
          if (!A.some(a => B.some(b => a !== b && !cache[pair(a, b)]))) continue;
          const same = i === j, all = same ? A : A.concat(B);
          const q = same ? '' : '&sources=' + A.map((_, x) => x).join(';') + '&destinations=' + B.map((_, x) => x + A.length).join(';');
          const need = () => A.some(a => B.some(b => a !== b && !cache[pair(a, b)]));
          const d = await roadGate(() => !need() ? null : getJson(OSRM + '/table/v1/driving/' + all.map(p => p.lng.toFixed(5) + ',' + p.lat.toFixed(5)).join(';') + '?annotations=duration,distance&generate_hints=false' + q, 20000));
          if (d === null) continue;
          if (d.code !== 'Ok') throw new Error(d.code);
          A.forEach((a, x) => B.forEach((b, y) => { if (a !== b && d.durations[x][y] != null) cache[pair(a, b)] = [Math.round(d.durations[x][y]), Math.round(d.distances[x][y])]; }));
        }
        save(); return !miss();
      } catch (e) { downUntil = Date.now() + 45000; return false; }
    },
    retry() { downUntil = 0; },
    pathNow: pts => paths.get(pts.map(k).join('|')),
    // The line along the roads for the map
    async path(pts, stale) {
      const key = pts.map(k).join('|'); if (paths.has(key)) return paths.get(key);
      if (pts.length < 2 || pts.length > 95 || Date.now() < downUntil) return null;
      try {
        const d = await roadGate(() => stale && stale() ? null : getJson(OSRM + '/route/v1/driving/' + pts.map(p => p.lng.toFixed(5) + ',' + p.lat.toFixed(5)).join(';') + '?overview=full&geometries=geojson&generate_hints=false', 20000));
        if (d === null) return null;
        const c = d.routes[0].geometry.coordinates; paths.set(key, c); return c;
      } catch (e) { return null; }
    }
  };

  // ---------- finding places ----------
  // Inside the 45 minutes around Tulsa the app has its own copy of every business, corner and address (atlas.js); the web is the backup
  const A = window.Atlas, local = p => !!A && (!p || A.has(p)), OTHER = /,\s*(?!OK\b)(A[LKZR]|C[AOT]|DE|FL|GA|HI|I[DLNA]|K[SY]|LA|M[EDAINSOT]|N[EVHJMYCD]|O[HR]|PA|RI|S[CD]|T[NX]|UT|V[TA]|W[AVIY])\b/;
  const zoneBox = () => '&bounded=1&viewbox=' + [A.BOX.w, A.BOX.n, A.BOX.e, A.BOX.s].join(',');
  function census(address) { // answers script requests only, no key needed; US street addresses
    return new Promise((ok, no) => {
      const cb = 'd100geo' + Math.random().toString(36).slice(2), s = document.createElement('script');
      const done = (f, v) => { clearTimeout(t); delete window[cb]; s.remove(); f(v); }, t = setTimeout(() => { window[cb] = () => {}; no(new Error('timeout')); s.remove(); }, 15000);
      window[cb] = d => { const m = d && d.result && d.result.addressMatches && d.result.addressMatches[0]; done(ok, m ? { lat: m.coordinates.y, lng: m.coordinates.x, address: tidy(m.matchedAddress) } : null); };
      s.onerror = () => done(no, new Error('offline'));
      s.src = 'https://geocoding.geo.census.gov/geocoder/locations/onelineaddress?benchmark=Public_AR_Current&format=jsonp&callback=' + cb + '&address=' + encodeURIComponent(address);
      document.head.appendChild(s);
    });
  }
  const tidy = s => String(s).toLowerCase().replace(/\b[a-z]/g, c => c.toUpperCase()).replace(/, ([A-Za-z]{2}), (\d{5})/, (_, a, z) => ', ' + a.toUpperCase() + ' ' + z).replace(/(\d)(St|Nd|Rd|Th)\b/g, (_, n, x) => n + x.toLowerCase());
  function place(r) {
    const a = r.address || {}, x = r.extratags || {}, st = (a['ISO3166-2-lvl4'] || '').replace(/^US-/, '') || a.state || '';
    const line = [[a.house_number, a.road].filter(Boolean).join(' '), a.city || a.town || a.village || a.hamlet || a.suburb, [st, a.postcode].filter(Boolean).join(' ')].filter(Boolean).join(', ');
    const raw = x.opening_hours || '';
    return { name: r.name || '', address: line || r.display_name, lat: +r.lat, lng: +r.lon, phone: x.phone || x['contact:phone'] || '', website: x.website || x['contact:website'] || '', rawHours: raw, hours: raw ? E.parseHours(raw, { osm: true }) : null, hoursChecked: x['check_date:opening_hours'] || x.check_date || '', kind: String(r.type || '').replace(/_/g, ' ') };
  }
  const Find = {
    // Many answers, closest first. total says how many there are in all
    async search(q, near, max) {
      const here = local(near) && !OTHER.test(q); if (here) try { await A.all(); const r = A.search(q, near, max || 60); if (r.list.length) { r.list.total = r.total; return r.list; } } catch (e) {}
      let box = ''; if (here) box = zoneBox(); else if (near) box = '&viewbox=' + [near.lng - 0.8, near.lat + 0.6, near.lng + 0.8, near.lat - 0.6].map(v => v.toFixed(3)).join(',');
      return (await findGate(() => getJson(NOM + '?format=jsonv2&addressdetails=1&extratags=1&limit=6&countrycodes=us&q=' + encodeURIComponent(q) + box))).map(place);
    },
    async address(text, near) {
      let down = 0;
      if (local(near) && !OTHER.test(text)) try { await A.numbers(); const r = A.address(text, near, 1)[0]; if (r && r.sure && r.o < 110) return Object.assign({ exact: true }, r); } catch (e) {}
      try { const r = await census(text); if (r) return r; } catch (e) { down++; }
      try { const r = await Find.search(text, near); if (r[0] && !r[0].town && !r[0].street) return r[0]; } catch (e) { down++; }
      if (down === 2) throw new Error('offline');
      return null;
    }
  };
  // ---------- pet businesses on the map (OpenStreetMap) ----------
  const NKEY = 'dream100.near', KINDS = { veterinary: 'Vet', animal_boarding: 'Boarding', animal_shelter: 'Rescue', animal_training: 'Training', pet: 'Pet store', pet_grooming: 'Groomer', dog_park: 'Dog park' };
  let near = { list: [], areas: [] }; try { const n = JSON.parse(localStorage.getItem(NKEY)); if (n && n.at > Date.now() - 14 * 864e5) near = n; } catch (e) {}
  const inside = (a, b) => a.s >= b.s && a.n <= b.n && a.w >= b.w && a.e <= b.e;
  const mid = a => ({ lat: (a.s + a.n) / 2, lng: (a.w + a.e) / 2 });
  const Near = {
    down: false, busy: false, list: () => Fresh.extra().concat(A && A.ready() ? A.pets().concat(near.list.filter(x => !A.has(x))) : near.list), has: a => (A && A.ready() && A.has(mid(a))) || near.areas.some(b => inside(a, b)),
    async load(a) { // a = {s, w, n, e}
      if (A && A.has(mid(a)) && !A.ready()) { Near.busy = true; try { await A.places(); } catch (e) {} Near.busy = false; if (A.ready()) return true; }
      if (Near.has(a) || Near.busy) return false; Near.busy = true; Near.down = false;
      const box = '(' + [a.s, a.w, a.n, a.e].map(v => v.toFixed(3)).join(',') + ')', q = '[out:json][timeout:40];(nwr["amenity"~"^(veterinary|animal_boarding|animal_shelter|animal_training)$"]' + box + ';nwr["shop"~"^(pet|pet_grooming)$"]' + box + ';nwr["leisure"="dog_park"]["name"]' + box + ';);out center tags;';
      try {
        let d = null; for (const u of ['https://overpass-api.de/api/interpreter', 'https://overpass.private.coffee/api/interpreter']) { const c = new AbortController(), t = setTimeout(() => c.abort(), 45000); try { const r = await fetch(u, { method: 'POST', body: 'data=' + encodeURIComponent(q), headers: { 'content-type': 'application/x-www-form-urlencoded' }, signal: c.signal }); if (r.ok) { d = await r.json(); break; } } catch (e) {} finally { clearTimeout(t); } }
        if (!d) throw new Error('down');
        const old = new Map(near.list.map(x => [x.id, x]));
        for (const e of d.elements) { const t = e.tags || {}, lat = e.lat || (e.center || {}).lat, lng = e.lon || (e.center || {}).lon; if (!lat || !(t.name || t.phone)) continue;
          const st = [t['addr:housenumber'], t['addr:street']].filter(Boolean).join(' '), raw = t.opening_hours || '';
          old.set(e.type[0] + e.id, { id: e.type[0] + e.id, name: t.name || '', type: KINDS[t.amenity] || KINDS[t.shop] || KINDS[t.leisure] || '', lat, lng, address: t['addr:housenumber'] ? [st, t['addr:city'], ['OK', t['addr:postcode']].filter(Boolean).join(' ')].filter(Boolean).join(', ') : '', phone: E.fmtPhone(String(t.phone || t['contact:phone'] || '').split(';')[0]), website: t.website || t['contact:website'] || '', hours: raw ? E.parseHours(raw, { osm: true }) : null, checked: t['check_date:opening_hours'] || t.check_date || '' }); }
        near.list = [...old.values()]; near.areas.push(a); near.at = near.at || Date.now(); try { localStorage.setItem(NKEY, JSON.stringify(near)); } catch (e) {} Near.busy = false; return true;
      } catch (e) { Near.busy = false; Near.down = true; return false; }
    }
  };
  /* New in town: once a month the website's own GitHub compares the newest open map with the one before it (tools/new-in-town.py)
     and leaves what wasn't there last time in new-in-town.json. */
  const Fresh = {
    data: null, list: [], at: 0,
    async load() {
      if (Fresh.at > Date.now() - 36e5) return Fresh.data; Fresh.at = Date.now();
      try { const r = await fetch('new-in-town.json', { cache: 'no-cache' }); if (!r.ok) return null; Fresh.data = await r.json(); } catch (e) { Fresh.at = 0; return null; }
      if (A) try { await Promise.all([A.places(), A.numbers()]); } catch (e) {}
      Fresh.list = (Fresh.data.batches || []).flatMap(b => (b.list || []).map(x => { const g = { id: 'nw' + x.id, name: x.n.replace(/\u2019/g, "'"), type: x.t, pet: true, address: [A && x.a ? A.neat(x.a) : x.a, x.l, ['OK', x.z].filter(Boolean).join(' ')].filter(Boolean).join(', '), lat: x.lat, lng: x.lng, phone: E.fmtPhone(x.p), website: x.w, hours: null, since: b.before, release: b.release, seenOn: b.at, unsure: !!x.q }; const d = A && A.numbersReady() && A.exact(g); return d ? Object.assign(g, { lat: d.lat, lng: d.lng }) : g; }));
      Fresh.more = null; return Fresh.data;
    },
    // The ones the map's own list doesn't have yet, so they still show up as dots and in searches
    more: null, extra() { if (Fresh.more) return Fresh.more; if (!Fresh.list.length) return []; if (!A || !A.ready()) return Fresh.list; const P = A.pets(); return Fresh.more = Fresh.list.filter(f => !P.some(p => Math.abs(p.lat - f.lat) < 0.012 && Math.abs(p.lng - f.lng) < 0.015 && ((f.phone && p.phone === f.phone) || E.nameKey(p.name) === E.nameKey(f.name)))); }
  };
  // The street address at a spot, and whatever is known about the place there
  Find.at = async (p, name) => {
    let hit = null, door = null; if (local(p)) try { await Promise.all([A.places(), A.numbers()]); door = A.at(p); } catch (e) {}
    if (name) try { const b = '&bounded=1&viewbox=' + [p.lng - 0.004, p.lat + 0.004, p.lng + 0.004, p.lat - 0.004].map(v => v.toFixed(5)).join(','), r = (await findGate(() => getJson(NOM + '?format=jsonv2&addressdetails=1&extratags=1&limit=3&q=' + encodeURIComponent(name) + b))).map(place); hit = r.sort((a, c) => E.haversine(a, p) - E.haversine(c, p))[0] || null; } catch (e) {}
    if (hit && /^\d/.test(hit.address)) return hit;
    if (door) return Object.assign(hit || { name: name || '', phone: '', website: '', hours: null, kind: '' }, { address: door.address });
    const r = place(await findGate(() => getJson(NOM.replace('/search', '/reverse') + '?format=jsonv2&addressdetails=1&extratags=1&zoom=18&lat=' + p.lat + '&lon=' + p.lng))); return hit ? Object.assign(hit, { address: r.address }) : Object.assign(r, { name: name || '', phone: '', website: '', hours: null, kind: '' });
  };
  window.Drive = Drive; window.Find = Find; window.Near = Near; window.Fresh = Fresh;
})();
