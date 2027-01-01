/* Dream100 engine: opening hours, route order, map links, spreadsheet rows. No page code in here. */
(function (root) {
  'use strict';
  const DAYS = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'];
  const DAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

  // ---------- dates ----------
  const pad = n => String(n).padStart(2, '0');
  const isoDate = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
  const fromIso = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
  const addDays = (s, n) => { const d = fromIso(s); d.setDate(d.getDate() + n); return isoDate(d); };
  const dow = s => fromIso(s).getDay();

  function holiday(s) {
    const d = fromIso(s), m = d.getMonth() + 1, day = d.getDate(), w = d.getDay(), nth = Math.ceil(day / 7);
    const fixed = { '1-1': "New Year's Day", '7-4': 'Independence Day', '12-24': 'Christmas Eve', '12-25': 'Christmas Day', '12-31': "New Year's Eve" };
    if (fixed[m + '-' + day]) return fixed[m + '-' + day];
    if (m === 5 && w === 1 && day > 24) return 'Memorial Day';
    if (m === 9 && w === 1 && nth === 1) return 'Labor Day';
    if (m === 11 && w === 4 && nth === 4) return 'Thanksgiving';
    return '';
  }

  // ---------- clock ----------
  function clock(min) {
    min = ((Math.round(min) % 1440) + 1440) % 1440;
    const h = Math.floor(min / 60), m = min % 60;
    return (h % 12 || 12) + (m ? ':' + pad(m) : '') + (h < 12 ? ' AM' : ' PM');
  }
  const toMin = s => { const m = /^(\d{1,2}):(\d\d)$/.exec(s || ''); return m ? +m[1] * 60 + +m[2] : null; };
  const toHHMM = m => pad(Math.floor(m / 60) % 24) + ':' + pad(m % 60);
  function span(sec) {
    const m = Math.round(sec / 60);
    if (m < 1) return 'under 1 min';
    return m < 60 ? m + ' min' : Math.floor(m / 60) + ' hr' + (m % 60 ? ' ' + (m % 60) + ' min' : '');
  }
  const miles = m => { const v = m / 1609.344; return (v < 10 ? v.toFixed(1) : Math.round(v)) + ' mi'; };

  // ---------- opening hours ----------
  // hours = null (unknown) or {mon: [[480,1020]], sat: [] (closed), sun: null (unknown)}
  const DAY_RE = '(?:sundays?|mondays?|tuesdays?|wednesdays?|thursdays?|fridays?|saturdays?|sun|mon|tues|tue|weds|wed|thurs|thur|thu|fri|sat|su|mo|tu|we|th|fr|sa|m|t|w|f)';
  const dayIndex = t => {
    t = t.toLowerCase();
    const two = t.slice(0, 2);
    const i = ['su', 'mo', 'tu', 'we', 'th', 'fr', 'sa'].indexOf(two);
    if (i >= 0) return i;
    return { m: 1, t: 2, w: 3, f: 5 }[t] ?? -1;
  };

  function timePair(a, b, osm) {
    const A = { h: +a[1], m: +(a[2] || 0), p: (a[3] || '')[0] }, B = { h: +b[1], m: +(b[2] || 0), p: (b[3] || '')[0] };
    if (A.m > 59 || B.m > 59 || A.h > 24 || B.h > 24) return null;
    const twelve = (x, p) => (x.h % 12 + (p === 'p' ? 12 : 0)) * 60 + x.m;
    let s, e;
    if (osm || (!A.p && !B.p && (A.h > 12 || B.h > 12 || /^0/.test(a[1])))) { s = A.h * 60 + A.m; e = B.h * 60 + B.m; }
    else {
      if ((A.p && A.h > 12) || (B.p && B.h > 12) || !A.h || !B.h || A.h > 12 || B.h > 12) return null;
      let ap = A.p, bp = B.p;
      if (!ap) { if (A.h >= 6 && A.h < 12) ap = 'a'; else if (bp === 'p' && A.h !== 12 && A.h < B.h) ap = 'p'; else if (A.h === 12 && bp === 'p') ap = 'p'; else return null; }
      if (!bp) { if (ap === 'a') bp = B.h === 12 || B.h * 60 + B.m <= A.h * 60 + A.m ? 'p' : null; else bp = 'p'; }
      if (!bp) return null; // "9am-11" could be morning or night: do not guess
      s = twelve(A, ap); e = twelve(B, bp);
    }
    if (e === 0 || (e < s && e <= 360)) e = e === 0 ? 1440 : e + 1440; // past midnight
    return e > s ? [s, e] : null;
  }

  function parseHours(text, opt) {
    const osm = !!(opt && opt.osm);
    let s = String(text == null ? '' : text).trim();
    if (!s) return null;
    s = s.toLowerCase().replace(/[\u2010-\u2015]/g, '-').replace(/\u00a0|\u202f/g, ' ');
    const all = v => Object.fromEntries(DAYS.map(d => [d, v.map(x => x.slice())]));
    if (/^(open\s*)?24\s*\/\s*7$|^open 24 hours( daily)?$|^24 hours$/.test(s)) return all([[0, 1440]]);
    s = s.replace(/a\.m\.?/g, 'am').replace(/p\.m\.?/g, 'pm').replace(/\bnoon\b/g, '12pm').replace(/\bmidnight\b/g, '12am')
      .replace(/\b(through|thru|until|till|to)\b/g, '-').replace(/\band\b|&|\+/g, ',').replace(/\bopen 24 hours\b/g, '0:00-24:00')
      .replace(/\b(every ?day|daily|7 days a week|7 days)\b/g, 'mo-su').replace(/\bweekdays\b/g, 'mo-fr').replace(/\bweekends?\b/g, 'sa,su')
      .replace(/\bmth\b/g, 'mo-th').replace(/\bph\b[^;]*/g, '').replace(/\b(hours?|open)\b:?/g, ' ');
    const T = '(\\d{1,2})(?:[:.](\\d\\d))?\\s*(am|pm|a|p)?(?![a-z\\d])';
    const re = new RegExp('(' + T + '\\s*-\\s*' + T + ')|(' + DAY_RE + ')(?![a-z])|(closed|off)|([-,;:|/\\n\\r\\s.()]+)', 'gy');
    const out = {}; let days = [], range = false, started = false, last = -1, m, pos = 0, any = false;
    const set = v => { if (!days.length) return false; for (const d of days) { if (v === null) out[d] = []; else (out[d] = out[d] || []).push(v.slice()); } any = true; return true; };
    while (pos < s.length) {
      re.lastIndex = pos; m = re.exec(s);
      if (!m) return null; // something here is not understood: say unknown instead of guessing
      pos = re.lastIndex;
      if (m[1]) {
        const p = timePair([0, m[2], m[3], m[4]], [0, m[5], m[6], m[7]], osm);
        if (!p) return null;
        if (!started) for (const d of days) delete out[d];
        if (!set(p)) return null; started = true; range = false;
      } else if (m[8]) {
        const i = dayIndex(m[8]); if (i < 0) return null;
        if (started) { days = []; started = false; range = false; last = -1; }
        if (range && last >= 0) { let k = last; while (k !== i) { k = (k + 1) % 7; if (!days.includes(DAYS[k])) days.push(DAYS[k]); } }
        else if (!days.includes(DAYS[i])) days.push(DAYS[i]);
        last = i; range = false;
      } else if (m[9]) { if (!set(null)) return null; started = true; }
      else range = /-/.test(m[10]) && !started;
    }
    if (!any || (days.length && !started)) return null;
    for (const d of DAYS) if (!(d in out)) out[d] = osm ? [] : null;
    for (const d of DAYS) if (out[d]) out[d].sort((a, b) => a[0] - b[0]);
    return out;
  }

  const spansText = v => v == null ? 'Unknown' : !v.length ? 'Closed' : v.map(([a, b]) => a === 0 && b === 1440 ? 'Open 24 hours' : clock(a) + '\u2013' + clock(b)).join(', ');
  function hoursText(h) {
    if (!h) return 'Unknown';
    const order = [1, 2, 3, 4, 5, 6, 0], parts = [];
    for (let i = 0; i < 7;) {
      const t = spansText(h[DAYS[order[i]]]); let j = i;
      while (j < 6 && spansText(h[DAYS[order[j + 1]]]) === t) j++;
      const a = DAY_NAMES[order[i]].slice(0, 3), b = DAY_NAMES[order[j]].slice(0, 3);
      parts.push((i === j ? a : a + '\u2013' + b) + ' ' + (t === 'Closed' || t === 'Unknown' ? t.toLowerCase() : t));
      i = j + 1;
    }
    return parts.join(', ');
  }
  const shortDate = s => fromIso(s).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  function hoursOn(biz, date) {
    const sp = biz.special && biz.special[date]; if (sp) return sp.length ? { state: 'open', spans: sp, special: true } : { state: 'closed', why: 'Closed on ' + shortDate(date), special: true };
    const v = biz.hours ? biz.hours[DAYS[dow(date)]] : null;
    if (v == null) return { state: 'unknown' };
    if (!v.length) return { state: 'closed', why: 'Closed on ' + DAY_NAMES[dow(date)] + 's' };
    return { state: 'open', spans: v };
  }
  // How an arrival time sits against the day's hours
  function fit(h, at) {
    if (h.state !== 'open') return { ok: true };
    for (const [a, b] of h.spans) if (at >= a && at < b) return b - at < 15 ? { ok: false, soon: true, text: 'Closes at ' + clock(b) } : { ok: true };
    const next = h.spans.find(x => x[0] > at);
    if (next) return { ok: false, text: 'Not open until ' + clock(next[0]) };
    return { ok: false, late: true, text: 'Closes at ' + clock(h.spans[h.spans.length - 1][1]) + ', before you arrive' };
  }

  // ---------- distance and order ----------
  function haversine(a, b) {
    const R = 6371008.8, r = Math.PI / 180, dLat = (b.lat - a.lat) * r, dLng = (b.lng - a.lng) * r;
    const x = Math.sin(dLat / 2) ** 2 + Math.cos(a.lat * r) * Math.cos(b.lat * r) * Math.sin(dLng / 2) ** 2;
    return 2 * R * Math.asin(Math.sqrt(x));
  }
  // Rough drive when the road service can't be reached: straight line x1.3, town speed rising with distance
  function estimate(a, b) {
    const m = haversine(a, b) * 1.3; if (m < 1) return [0, 0];
    const mph = m < 5000 ? 25 : m < 20000 ? 32 : 48;
    return [Math.round(m / (mph * 0.44704) + 45), Math.round(m)];
  }

  /* order(D, opt): D[i][j] seconds, index 0 = start, 1..n = stops. Returns stop indexes in visiting order.
     Up to 16 stops the answer is the true shortest; above that, a strong search. */
  function order(D, opt) {
    opt = opt || {};
    const n = D.length - 1, back = !!opt.back, cost = opt.cost;
    if (n <= 0) return [];
    if (n === 1) return [1];
    const drive = o => { let t = 0, p = 0; for (const i of o) { t += D[p][i]; p = i; } return back ? t + D[p][0] : t; };
    if (n <= 16 && !cost) {
      const F = 1 << n, best = new Float64Array(F * n).fill(Infinity), from = new Int8Array(F * n).fill(-1);
      for (let i = 0; i < n; i++) best[(1 << i) * n + i] = D[0][i + 1];
      for (let S = 1; S < F; S++) for (let i = 0; i < n; i++) {
        const c = best[S * n + i]; if (c === Infinity || !(S >> i & 1)) continue;
        for (let j = 0; j < n; j++) if (!(S >> j & 1)) { const k = (S | 1 << j) * n + j, v = c + D[i + 1][j + 1]; if (v < best[k]) { best[k] = v; from[k] = i; } }
      }
      let S = F - 1, at = 0, low = Infinity;
      for (let i = 0; i < n; i++) { const v = best[S * n + i] + (back ? D[i + 1][0] : 0); if (v < low) { low = v; at = i; } }
      const out = []; while (at >= 0) { out.push(at + 1); const p = from[S * n + at]; S ^= 1 << at; at = p; }
      return out.reverse();
    }
    const score = cost ? o => cost(o, drive(o)) : drive;
    const nearest = first => {
      const left = new Set(Array.from({ length: n }, (_, i) => i + 1)), o = []; let p = 0;
      if (first) { o.push(first); left.delete(first); p = first; }
      while (left.size) { let b = 0, v = Infinity; for (const j of left) if (D[p][j] < v) { v = D[p][j]; b = j; } o.push(b); left.delete(b); p = b; }
      return o;
    };
    const improve = o => {
      let c = score(o), better = true;
      while (better) {
        better = false;
        for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) {
          const t = o.slice(0, i).concat(o.slice(i, j + 1).reverse(), o.slice(j + 1)), v = score(t);
          if (v < c - 0.01) { o = t; c = v; better = true; }
        }
        for (let len = 1; len <= 3; len++) for (let i = 0; i + len <= n; i++) {
          const seg = o.slice(i, i + len), rest = o.slice(0, i).concat(o.slice(i + len));
          for (let k = 0; k <= rest.length; k++) {
            const t = rest.slice(0, k).concat(seg, rest.slice(k)), v = score(t);
            if (v < c - 0.01) { o = t; c = v; better = true; i = n; break; }
          }
        }
      }
      return [o, c];
    };
    let bestO = null, bestC = Infinity, seed = 7;
    const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    const starts = [nearest(0)];
    for (let i = 1; i <= n && starts.length < (n > 30 ? 6 : 12); i++) starts.push(nearest(i));
    for (const s of starts) { const [o, c] = improve(s); if (c < bestC) { bestC = c; bestO = o; } }
    for (let r = 0; r < (n > 45 ? 10 : n > 30 ? 30 : 120); r++) { // shake and retry
      const a = [1, 2, 3].map(() => 1 + Math.floor(rnd() * (n - 1))).sort((x, y) => x - y), b = bestO;
      const [o, c] = improve(b.slice(0, a[0]).concat(b.slice(a[1], a[2]), b.slice(a[0], a[1]), b.slice(a[2])));
      if (c < bestC - 0.01) { bestC = c; bestO = o; }
    }
    return bestO;
  }

  // ---------- links to the two map apps ----------
  const spot = p => p.address && p.address.trim() ? p.address.trim() : p.lat.toFixed(6) + ',' + p.lng.toFixed(6);
  function goLink(app, p) {
    const q = encodeURIComponent(spot(p));
    return app === 'apple' ? 'https://maps.apple.com/directions?destination=' + q + '&mode=driving'
      : 'https://www.google.com/maps/dir/?api=1&destination=' + q + '&travelmode=driving&dir_action=navigate';
  }
  // Whole route. Google takes 9 in-between stops in the app and on a computer, 3 in a phone browser, and 2,048 characters, so long days are split.
  function routeLinks(app, start, stops, end, max) {
    max = max || (app === 'apple' ? 14 : 9);
    const pts = stops.concat(end ? [end] : []), out = []; let i = 0, from = start;
    const make = (a, part) => {
      const dest = part[part.length - 1], mid = part.slice(0, -1);
      if (app === 'apple') return 'https://maps.apple.com/directions?' + (a ? 'source=' + encodeURIComponent(spot(a)) + '&' : '') + mid.map(p => 'waypoint=' + encodeURIComponent(spot(p)) + '&').join('') + 'destination=' + encodeURIComponent(spot(dest)) + '&mode=driving';
      return 'https://www.google.com/maps/dir/?api=1' + (a ? '&origin=' + encodeURIComponent(spot(a)) : '') + '&destination=' + encodeURIComponent(spot(dest)) + (mid.length ? '&waypoints=' + encodeURIComponent(mid.map(spot).join('|')) : '') + '&travelmode=driving';
    };
    while (i < pts.length) {
      let k = Math.min(max + 1, pts.length - i);
      while (k > 1 && make(from, pts.slice(i, i + k)).length > 2000) k--;
      out.push({ from: i + 1, to: Math.min(i + k, stops.length), url: make(from, pts.slice(i, i + k)) });
      from = pts[i + k - 1]; i += k;
    }
    return out;
  }

  // ---------- search ----------
  const words = v => String(v == null ? '' : v).toLowerCase().replace(/['\u2019]/g, '').split(/[^a-z0-9]+/).filter(Boolean);
  function near(a, b, max) { // is a within max typos of b (or of the start of b)
    const n = a.length; let row = Array.from({ length: b.length + 1 }, (_, i) => i);
    for (let i = 1; i <= n; i++) { const r = [i]; let low = i; for (let j = 1; j <= b.length; j++) { r[j] = Math.min(r[j - 1] + 1, row[j] + 1, row[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); low = Math.min(low, r[j]); } if (low > max) return false; row = r; }
    return Math.min(...row.slice(Math.max(0, n - max))) <= max;
  }
  // 0 = no match. Every word typed has to match something; small typos are forgiven.
  function match(query, b, extra) {
    const digits = query.replace(/\D/g, ''); if (digits.length >= 4 && !/[a-z]/i.test(query)) return (b.phone || '').replace(/\D/g, '').includes(digits) || words(b.address).some(w => w.startsWith(digits)) ? 5 : 0;
    const q = words(query); if (!q.length) return 1;
    const F = [[words(b.name), 6], [words(b.aka), 5], [words(b.type).concat(words(extra)), 3], [words(b.address), 3], [words(b.contact), 3], [words(b.notes).concat(words((b.log || []).map(x => x.t).join(' '))), 1]]; let total = 0;
    for (const t of q) {
      let best = 0;
      for (const [ws, v] of F) for (const w of ws) { const k = w === t ? 1 : w.startsWith(t) ? 0.9 : t.length > 2 && w.includes(t) ? 0.6 : t.length > 4 && w.length > 3 && near(t, w, t.length > 7 ? 2 : 1) ? 0.45 : 0; if (k * v > best) best = k * v; }
      if (!best) return 0; total += best;
    }
    return total / q.length + (words(b.name)[0] || '').startsWith(q[0]) * 1;
  }

  // ---------- spreadsheets ----------
  // Real sheets have titles above the headings: find the row that looks most like headings
  function findHead(rows) {
    let best = 0, score = 1; rows.slice(0, 15).forEach((r, i) => { const n = Object.keys(guessColumns(r)).length; if (n > score) { score = n; best = i; } }); return best;
  }
  const SECTION = /^(list|route|area|zone|day|week|section|monday|tuesday|wednesday|thursday|friday)\b.{0,24}$/i;

  function parseDelimited(text) {
    text = String(text).replace(/^\ufeff/, '');
    const first = text.split(/\r?\n/)[0] || '', sep = ['\t', ',', ';'].map(c => [c, first.split(c).length]).sort((a, b) => b[1] - a[1])[0][0];
    const rows = []; let row = [], cell = '', q = false;
    for (let i = 0; i < text.length; i++) {
      const c = text[i];
      if (q) { if (c === '"') { if (text[i + 1] === '"') { cell += '"'; i++; } else q = false; } else cell += c; }
      else if (c === '"' && !cell) q = true;
      else if (c === sep) { row.push(cell); cell = ''; }
      else if (c === '\n' || c === '\r') { if (c === '\r' && text[i + 1] === '\n') i++; row.push(cell); rows.push(row); row = []; cell = ''; }
      else cell += c;
    }
    if (cell || row.length) { row.push(cell); rows.push(row); }
    return rows.filter(r => r.some(x => String(x).trim()));
  }
  const FIELDS = [
    ['name', 'Business name', /^(business( name)?|company( name)?|name|location name|place|store|clinic|account|client)$/i, /business|company|name/i],
    ['address', 'Street address', /^(address|street( address)?|full address|location|address ?1)$/i, /address|street/i],
    ['city', 'City', /^(city|town)$/i, /city|town/i],
    ['state', 'State', /^(state|st|province)$/i, /^state/i],
    ['zip', 'ZIP', /^(zip|zip ?code|postal( code)?)$/i, /zip|postal/i],
    ['area', 'Area / set list', /^(area|route|region|territory|set ?list|zone|list|group)$/i, /area|route|region|zone|list/i],
    ['type', 'Business type', /^(type|category|kind|industry|business type)$/i, /type|category/i],
    ['phone', 'Phone', /^(phone|phone ?(number|#)|telephone|tel|cell|number)$/i, /phone|tel/i],
    ['contact', 'Contact person', /^(contact( name| person)?|owner|manager|point of contact|poc)$/i, /contact|manager|owner/i],
    ['website', 'Website', /^(website|web|url|site)$/i, /website|url/i],
    ['hours', 'Opening hours', /^(hours|opening hours|business hours|hours of operation|open)$/i, /hours/i],
    ['avoid', "Don't go", /^(status|do not (go|visit)|don'?t (go|visit)|avoid|dnv|blacklist|visit\??)$/i, /do not|don'?t|avoid|status/i],
    ['notes', 'Notes', /^(notes?|comments?|remarks|details)$/i, /note|comment/i]
  ];
  function guessColumns(head) {
    const map = {}, used = new Set(), h = head.map(x => String(x == null ? '' : x).trim());
    for (const pass of [2, 3]) for (const f of FIELDS) if (map[f[0]] == null) {
      const i = h.findIndex((x, k) => x && !used.has(k) && f[pass].test(x));
      if (i >= 0) { map[f[0]] = i; used.add(i); }
    }
    return map;
  }
  const looksAvoid = (v, head) => {
    v = String(v == null ? '' : v).trim(); if (!v) return false;
    if (/do ?n[o']?t (go|visit|return)|do not|don'?t|avoid|never|blacklist|banned|not welcome/i.test(v)) return true;
    const negative = /do ?n[o']?t|avoid|dnv|black/i.test(head || '');
    if (negative) return /^(y|yes|true|x|1|\u2713|\u2714)$/i.test(v);
    return /^visit/i.test(head || '') && /^(n|no|false|0)$/i.test(v);
  };
  function rowsToBusinesses(rows, map) {
    const get = (r, f) => map[f] == null || map[f] === '' ? '' : String(r[map[f]] == null ? '' : r[map[f]]).trim(), head = rows[0] || [];
    let section = ''; const used = new Set(Object.values(map)), past = head.map((h, i) => { h = String(h == null ? '' : h).trim(); return used.has(i) || !h ? null : /^\d{4}-\d\d-\d\d$/.test(h) ? { d: h, l: '' } : /^(notes?|step|visit|last)\b/i.test(h) ? { d: '', l: h } : null; });
    return rows.slice(1).map(r => {
      const name = get(r, 'name'), street = get(r, 'address'), city = get(r, 'city'), st = get(r, 'state'), zip = get(r, 'zip');
      if (!name && !street) return null;
      if (SECTION.test(name) && !get(r, 'phone') && !city) { section = name; return null; }
      const log = past.map((p, i) => { const t = String(p && r[i] != null ? r[i] : '').trim(); return t && t !== '-' && !/^\d{4}-\d\d-\d\d$/.test(t) ? { d: p.d, l: p.l, t } : null; }).filter(Boolean);
      const has = (a, b) => b && a.toLowerCase().includes(b.toLowerCase());
      let address = street; if (city && !has(street, city)) address += (address ? ', ' : '') + city;
      const tail = [st && !new RegExp('\\b' + st.replace(/\W/g, '') + '\\b', 'i').test(street) ? st : '', zip && !has(street, zip) ? zip : ''].filter(Boolean).join(' ');
      if (tail) address += (address ? ', ' : '') + tail;
      const raw = get(r, 'hours'), hours = parseHours(raw), av = map.avoid == null || map.avoid === '' ? '' : r[map.avoid];
      const unread = raw && !hours && !/^(unknown|n\/?a|\?+|-+)$/i.test(raw);
      return {
        name: name || street, address, log, area: phoneLike(get(r, 'area')) ? '' : get(r, 'area') || section, type: get(r, 'type'), phone: phoneLike(get(r, 'phone')) ? fmtPhone(get(r, 'phone')) : get(r, 'phone'), contact: get(r, 'contact'), website: get(r, 'website'),
        notes: [get(r, 'notes'), unread ? 'Hours in the spreadsheet, not readable: ' + raw : ''].filter(Boolean).join('\n'),
        hours, hoursSource: hours ? 'Your spreadsheet' : '', avoid: looksAvoid(av, head[map.avoid])
      };
    }).filter(Boolean);
  }
  function toCsv(rows) { return rows.map(r => r.map(v => { v = String(v == null ? '' : v); if (/^[=+@]/.test(v)) v = "'" + v; return /[",\n]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v; }).join(',')).join('\r\n'); }

  // ---------- telling names, addresses, phones and cities apart ----------
  const CITIES = ['Tulsa', 'Broken Arrow', 'Bixby', 'Jenks', 'Owasso', 'Glenpool', 'Sapulpa', 'Sand Springs', 'Catoosa', 'Coweta', 'Claremore', 'Collinsville', 'Skiatook', 'Wagoner', 'Kiefer', 'Mounds', 'Haskell', 'Verdigris', 'Inola', 'Sperry', 'Kellyville', 'Beggs', 'Okmulgee', 'Muskogee', 'Bartlesville', 'Pryor', 'Oologah', 'Leonard', 'Prattville', 'Porter', 'Oklahoma City', 'Edmond', 'Norman', 'Moore', 'Stillwater'];
  const PHONE = /\(?\b\d{3}\)?[\s.-]*\d{3}[\s.-]*\d{4}\b/g, digits = v => String(v == null ? '' : v).replace(/\D/g, '').replace(/^1(?=\d{10}$)/, '');
  const phoneLike = v => { const t = String(v == null ? '' : v).trim(); return /^[\d\s().+\/-]{7,24}$/.test(t) && digits(t).length >= 7 && digits(t).length <= 11 && !/^\d{4}-\d\d-\d\d/.test(t); };
  const fmtPhone = v => { const d = digits(v); return d.length === 10 ? '(' + d.slice(0, 3) + ') ' + d.slice(3, 6) + '-' + d.slice(6) : String(v || '').trim(); };
  const ROADS = /\b(st|str|street|ave|av|avenue|rd|road|dr|drive|pl|place|blvd|boulevard|expy|expressway|expwy|hwy|highway|ln|lane|ct|court|pkwy|parkway|way|ter|terrace|cir|circle|loop|trl|trail|e?ave)\b/i;
  const TRADE = /\b(vet|veterinar\w*|animal|pets?|hospital|clinic|groom\w*|kennels?|dogs?|paws?|salon|spa|k-?9|agriculture|boarding|daycare|resort|lodge|rescue|humane|spca|petsmart|petco|feed|supply|supplies|cat|feline|canine|center|shop|store|cafe|coffee|school|church|market|bank)\b/i;
  function looksAddress(v) {
    const t = String(v == null ? '' : v).trim(); if (!/^#?\d{1,6}[a-z]?\s+\S/i.test(t)) return false;
    if (/\b(ok|oklahoma)\b\.?,?\s*\d{5}|,\s*\d{5}\s*$/i.test(t)) return true;
    return !TRADE.test(t) && (ROADS.test(t) || /^\d+\s+[nsew]\.?\s+\S/i.test(t) || CITIES.some(c => new RegExp(',\\s*' + c + '\\b', 'i').test(t)));
  }
  const badName = b => { const n = String(b.name || '').trim(); return !n || phoneLike(n) || looksAddress(n) || (!!b.address && words(n).join('') === words(b.address).join('')); };
  function cityOf(addr) {
    const s = String(addr || '').replace(PHONE, ' ').replace(/\b(usa|united states)\b/gi, ' ').replace(/\s+/g, ' ').trim(); if (!s) return '';
    let at = -1, hit = ''; for (const c of CITIES) { const m = [...s.matchAll(new RegExp('(?:^|[,\\s])(' + c + ')(?=\\s*(?:[,.;]|$|ok\\b|okla|\\d{5}))', 'gi'))].pop(); if (m && m.index > at) { at = m.index; hit = c; } }
    if (hit) return hit;
    const p = s.split(',').map(x => x.replace(/\b(ok|oklahoma)\b\.?/gi, '').replace(/\b\d{5}(-\d{4})?\b/g, '').trim());
    for (let i = p.length - 1; i > 0; i--) if (/^[a-z][a-z .'-]{2,}$/i.test(p[i]) && !/^(suite|ste|unit|apt|bldg|building)\b/i.test(p[i]) && !ROADS.test(p[i])) return p[i].toLowerCase().replace(/\b[a-z]/g, c => c.toUpperCase());
    return '';
  }
  // House number plus the street's main word: the same place however it was typed
  const addrKey = a => { const m = /^\W*(\d+)\s+(.*)$/.exec(String(a || '').toLowerCase().split(',')[0].replace(/[.#]/g, ' ')); if (!m) return ''; const w = m[2].split(/\s+/).filter(x => x && !/^(n|s|e|w|north|south|east|west)$/.test(x)); return w.length ? m[1] + ' ' + w[0].replace(/(\d)(st|nd|rd|th)$/, '$1') : ''; };
  const nameKey = v => words(v).filter(w => !/^(the|and|of|inc|llc|hospital|clinic|animal|veterinary|vet|pet)$/.test(w)).join('');
  const phonesOf = b => new Set([digits(b.phone)].concat((String(b.notes || '').match(PHONE) || []).map(digits)).filter(x => x.length === 10));

  // Pair up two copies of the list. Returns [incoming, local] pairs, best evidence first.
  function pairUp(inc, loc) {
    const S = []; for (const a of inc) { const pa = phonesOf(a), ka = [addrKey(a.address), addrKey(a.was)].filter(Boolean), na = [a.name].concat(String(a.aka || '').split(',')).map(nameKey).filter(Boolean);
      for (const b of loc) {
        if (a.id === b.id) { S.push([99, a, b]); continue; }
        const bad = badName(b), pb = phonesOf(b), kb = [addrKey(b.address), bad ? addrKey(b.name) : ''].filter(Boolean); let v = 0;
        const ph = [...pa].some(x => pb.has(x)), ad = ka.some(x => kb.includes(x)), nm = !bad && [b.name].concat(String(b.aka || '').split(',')).map(nameKey).some(x => x && na.includes(x));
        if (ph) v += 5; else if (digits(a.phone).length === 10 && digits(b.phone).length === 10) v -= 1; if (ad) v += 4; if (nm) v += 3;
        if (nm && !ad && !ph && cityOf(a.address) !== cityOf(b.address)) v = 0;
        if (nm && !ph && !ad && inc.filter(x => nameKey(x.name) === nameKey(a.name)).length > 1) v = 0; // a chain: the name alone proves nothing
        if (ad && !ph && !nm && !bad) v = 0; // same building, different business
        if (v >= 3) S.push([v, a, b]);
      } }
    S.sort((x, y) => y[0] - x[0]); const A = new Set(), L = new Set(), out = []; for (const [, a, b] of S) if (!A.has(a) && !L.has(b)) { A.add(a); L.add(b); out.push([a, b]); } return out;
  }
  // One record out of two. Anything typed by hand stays; an import with an address for a name is replaced.
  function mergeBiz(loc, inc) {
    const keep = { id: loc.id, space: loc.space };
    if (badName(loc)) { const n = Object.assign({}, loc, inc, keep); if (loc.avoid && !inc.avoid) { n.avoid = true; n.avoidWhy = loc.avoidWhy; } if (loc.mood && loc.moodBy === 'you') { n.mood = loc.mood; n.moodBy = 'you'; } if (loc.notes && !looksAddress(loc.notes) && !phoneLike(loc.notes) && !String(inc.notes || '').includes(loc.notes.trim()) && !(inc.log || []).some(x => x.t.includes(loc.notes.trim()))) n.notes = [inc.notes, loc.notes].filter(Boolean).join('\n'); return n; }
    const n = Object.assign({}, loc); for (const k of Object.keys(inc)) if (!(k in keep) && (n[k] == null || n[k] === '' || (Array.isArray(n[k]) && !n[k].length))) n[k] = inc[k];
    if (!loc.hours && inc.hours) { n.hours = inc.hours; n.hoursSource = inc.hoursSource; n.hoursChecked = inc.hoursChecked; n.special = inc.special; } else if (loc.hours) { n.special = loc.special || (JSON.stringify(loc.hours) === JSON.stringify(inc.hours) ? inc.special : null); }
    if (loc.lat == null && inc.lat != null) { n.lat = inc.lat; n.lng = inc.lng; } return n;
  }

  // ---------- which stops for a day ----------
  // Too many for one day: take the ones that are close together and have waited longest. c = [{id, lat, lng, days, bonus}]
  function pickDay(c, max, start) {
    if (c.length <= max) return c.map(x => x.id);
    const km = (a, b) => haversine(a, b) / 1000, val = x => Math.min(x.days, 400) + (x.bonus || 0), left = c.slice().sort((a, b) => val(b) - val(a) || (start ? km(start, a) - km(start, b) : 0) || (a.id < b.id ? -1 : 1));
    const got = [left.shift()], gap = new Map(left.map(x => [x, km(x, got[0])]));
    while (got.length < max) { let b = 0, v = -Infinity; left.forEach((x, i) => { const s = val(x) - 60 * gap.get(x); if (s > v) { v = s; b = i; } }); const n = left.splice(b, 1)[0]; got.push(n); for (const x of left) gap.set(x, Math.min(gap.get(x), km(x, n))); }
    return got.map(x => x.id);
  }

  // ---------- planned route against the one driven ----------
  function toLine(p, line) { // metres from a point to a [lng, lat] line
    const kx = 111320 * Math.cos(p.lat * Math.PI / 180), ky = 110540; let low = Infinity;
    for (let i = 0; i < line.length - 1; i++) { const ax = (line[i][0] - p.lng) * kx, ay = (line[i][1] - p.lat) * ky, dx = (line[i + 1][0] - line[i][0]) * kx, dy = (line[i + 1][1] - line[i][1]) * ky, q = dx * dx + dy * dy, t = q ? Math.max(0, Math.min(1, -(ax * dx + ay * dy) / q)) : 0; low = Math.min(low, Math.hypot(ax + t * dx, ay + t * dy)); }
    return low;
  }
  /* audit(o): o.planned ids in planned order, o.marks {id:{s,at,n,why,note}}, o.checks [{id,s,t,lat,lng,acc}], o.pts [[lat,lng,min]], o.biz(id), o.leg(a,b)->[sec,m], o.stay(b), o.line planned path, o.over = the round is finished */
  function audit(o) {
    const ids = Object.keys(o.marks).filter(o.biz).sort((a, b) => (o.marks[a].n || 0) - (o.marks[b].n || 0)), pos = new Map(o.planned.map((x, i) => [x, i + 1])), nm = i => o.biz(i).name, F = [], add = (k, id, text, at) => F.push({ k, id, text, at: at == null ? null : at });
    const went = ids.filter(i => o.marks[i].s !== 'skipped');
    for (const i of ids) { const m = o.marks[i]; if (m.s === 'skipped') add('skip', i, 'Skipped ' + nm(i) + (m.note ? ': ' + m.note : ''), m.at); if (o.planned.length && !pos.has(i)) add('extra', i, nm(i) + ' wasn\u2019t on the plan', m.at); }
    if (o.over) for (const i of o.planned) if (!o.marks[i] && o.biz(i)) add('missed', i, 'Never checked off ' + nm(i));
    // Longest run of stops that kept the planned order; the rest were taken out of turn
    const seq = went.filter(i => pos.has(i)), best = seq.map(() => 1), from = seq.map(() => -1); for (let i = 0; i < seq.length; i++) for (let j = 0; j < i; j++) if (pos.get(seq[j]) < pos.get(seq[i]) && best[j] + 1 > best[i]) { best[i] = best[j] + 1; from[i] = j; }
    let e = best.indexOf(Math.max(0, ...best)); const kept = new Set(); while (e >= 0 && seq.length) { kept.add(seq[e]); e = from[e]; }
    const rank = new Map(o.planned.filter(i => went.includes(i)).map((x, i) => [x, i + 1])); seq.forEach((i, k) => { if (!kept.has(i)) add('order', i, nm(i) + ' was stop ' + rank.get(i) + ' on the plan, visited ' + (k + 1) + ordinal(k + 1), o.marks[i].at); });
    for (const c of o.checks || []) { const b = o.biz(c.id), m = o.marks[c.id]; if (!b || !m || m.s !== c.s || c.lat == null || b.lat == null || c.s === 'skipped') continue; const d = haversine(c, b); if (d - Math.min(c.acc || 0, 400) > 350) add('away', c.id, 'Checked off ' + nm(c.id) + ' from ' + miles(d) + ' away', m.at); }
    for (let i = 1; i < went.length; i++) { const a = went[i - 1], b = went[i], x = o.marks[a].at, y = o.marks[b].at; if (x == null || y == null || y < x) continue; const want = o.leg(o.biz(a), o.biz(b))[0] / 60 + o.stay(o.biz(b)), over = y - x - want; if (over > 20) add('gap', b, span((y - x) * 60) + ' from ' + nm(a) + ' to ' + nm(b) + ', about ' + span(over * 60) + ' longer than expected', y); }
    if (o.line && o.line.length > 1) { let run = []; const end = () => { if (run.length > 2 && run[run.length - 1][2] - run[0][2] >= 4) { const far = Math.max(...run.map(p => p[3])), t = run[0][2], prev = went.filter(i => o.marks[i].at != null && o.marks[i].at <= t).pop(); add('off', null, 'Off the planned route for ' + span((run[run.length - 1][2] - t) * 60) + (prev ? ' after ' + nm(prev) : '') + ', up to ' + miles(far) + ' away', t); } run = []; }; for (const p of o.pts || []) { const d = toLine({ lat: p[0], lng: p[1] }, o.line); if (d > 900) run.push(p.concat(d)); else end(); } end(); }
    return F.sort((a, b) => (a.at == null ? 9999 : a.at) - (b.at == null ? 9999 : b.at));
  }
  const ordinal = n => { const t = n % 100; return t > 10 && t < 14 ? 'th' : ['th', 'st', 'nd', 'rd'][n % 10] || 'th'; };

  // ---------- reading columns by what is in them ----------
  function sniff(rows, map) { // rows without headings; fixes a match that put phones or addresses in the wrong place
    const cols = Math.max(0, ...rows.map(r => r.length)), look = rows.slice(0, 60), share = (i, f) => { const v = look.map(r => String(r[i] == null ? '' : r[i]).trim()).filter(Boolean); return v.length ? v.filter(f).length / v.length : 0; };
    const ph = [], ad = [], tx = []; for (let i = 0; i < cols; i++) { if (share(i, phoneLike) > 0.6) ph.push(i); else if (share(i, looksAddress) > 0.5) ad.push(i); else if (share(i, v => /[a-z]{3}/i.test(v) && v.length < 70 && !/^\d/.test(v)) > 0.7 && new Set(look.map(r => r[i])).size > look.length / 2) tx.push(i); }
    const m = Object.assign({}, map), free = i => !Object.values(m).includes(i); for (const f of ['name', 'area', 'city', 'type', 'contact', 'notes']) if (m[f] != null && (ph.includes(m[f]) || (f !== 'notes' && ad.includes(m[f])))) m[f] = null;
    if (m.phone == null || !ph.includes(m.phone)) { const i = ph.find(free); if (i != null) m.phone = i; } if (m.address == null) { const i = ad.find(free); if (i != null) m.address = i; }
    if (m.name == null) { const i = tx.find(free); if (i != null) m.name = i; } for (const k in m) if (m[k] == null) delete m[k]; return m;
  }

  // Tulsa on the west bank of the Arkansas River, from downtown's bend to Jenks. Checked against bridges and riverside addresses.
  const RIVER = [[36.1435, -96.0045], [36.129, -95.998], [36.1175, -95.9875], [36.0895, -95.9845], [36.061, -95.984], [36.0465, -95.975], [36.0235, -95.956], [35.98, -95.92]];
  function westTulsa(p) { if (p.lat > RIVER[0][0] || p.lat < RIVER[RIVER.length - 1][0]) return false; for (let i = 1; i < RIVER.length; i++) { const [a, x] = RIVER[i - 1], [b, y] = RIVER[i]; if (p.lat <= a && p.lat >= b) return p.lng < x + (y - x) * (a - p.lat) / (a - b); } return false; }
  /* Share stops out between k drivers: even numbers, each part in one area. Tries many straight cuts and pie slices from the start
     and keeps the one where the longest drive is shortest. Same input, same answer. */
  function split(P, k, start) {
    const n = P.length; if (k < 2 || n < 2) return [P.slice()].concat(Array.from({ length: Math.max(0, k - 1) }, () => []));
    const B = P.slice().sort((a, b) => a.id < b.id ? -1 : 1), kx = Math.cos((start || B[0]).lat * Math.PI / 180), c = start || { lat: B.reduce((s, b) => s + b.lat, 0) / n, lng: B.reduce((s, b) => s + b.lng, 0) / n };
    const tour = L => { const left = L.slice(); let p = c, t = 0; while (left.length) { let j = 0, low = Infinity; left.forEach((b, i) => { const d = haversine(p, b); if (d < low) { low = d; j = i; } }); t += low; p = left.splice(j, 1)[0]; } return t + haversine(p, c); };
    const cutUp = L => Array.from({ length: k }, (_, i) => L.slice(Math.round(i * n / k), Math.round((i + 1) * n / k)));
    let best = null, low = Infinity; const score = parts => { const T = parts.map(tour), s = Math.max(...T) + 0.25 * T.reduce((a, b) => a + b, 0); if (s < low - 1e-6) { low = s; best = parts; } };
    for (let a = 0; a < 24; a++) { const t = a * Math.PI / 24, x = Math.cos(t) * kx, y = Math.sin(t); score(cutUp(B.map(b => [b.lng * x + b.lat * y, b]).sort((p, q) => p[0] - q[0]).map(z => z[1]))); }
    const round = B.map(b => [Math.atan2(b.lat - c.lat, (b.lng - c.lng) * kx), b]).sort((p, q) => p[0] - q[0]).map(z => z[1]), step = Math.max(1, Math.floor(n / 36));
    for (let i = 0; i < n; i += step) score(cutUp(round.slice(i).concat(round.slice(0, i))));
    return best;
  }
  // What a main note asks for. Only clauses that ask for something count, so "they already have cards out" adds nothing.
  const NUMS = { a: 1, an: 1, one: 1, two: 2, both: 0, three: 3, four: 4, five: 5, six: 6 };
  const ITEMS = [['treat', /\b(?:treat boxe?s?|boxe?s? of treats?|treats?)\b/i], ['cookie', /\bcookies?\b/i], ['flyer', /\bfl[yi]ers?\b/i], ['card', /\b(?:business )?cards?\b/i], ['book', /\b(?:potty )?books?\b/i]];
  function wants(note) {
    const out = {};
    for (const c of String(note || '').replace(/(\S+)(\s+)(?=(?:they|take|bring|drop|leave|needs?|wants?)\b)/gi, (m, w, gap) => /(?:n['\u2019]?t|^not|^no|^never|^to)$/i.test(w) ? m : w + '; ').split(/[.!;,\n]+|\band\b|\bplus\b|&/i).reduce((A, x) => { // "bring cookies, cards and flyers": the asking word carries over to the bare items after it
      const t = x.trim(); if (!t) return A; const bare = ITEMS.reduce((s, i) => s.replace(new RegExp(i[1].source, 'gi'), ''), t).replace(/\b(?:\d+|an?|one|two|both|three|four|five|six|dozen|extra|more|some|the|our|also|lots|of)\b/gi, '').replace(/[^a-z]/gi, '') === '';
      const no = /\b(?:don['\u2019]?t|do not|doesn['\u2019]?t|didn['\u2019]?t|no|not|never|without|already|had|have|has|gave|left|took|brought|dropped)\b/i.test(t), ask = /\b(?:bring|take|drop|leave|give|need|needs|want|wants|extra|more|ask(?:ed|s)? for|love|loves)\b/i.test(t);
      A.push({ t, no, ok: !no && (ask || (bare && (!A.length || A[A.length - 1].ok || A[A.length - 1].plain))), plain: bare }); return A; }, [])) {
      if (!c.ok) { if (!c.no && ITEMS.some(i => i[1].test(c.t))) out.miss = true; continue; } // mentioned, but not clearly asked for: somebody should read it
      for (const [k, re] of ITEMS) { const m = re.exec(c.t); if (!m) continue; const before = c.t.slice(0, m.index), q = before.match(/(\d+\+?|\b(?:an?|one|two|three|four|five|six))?\s*(dozen)?\s+(?:extra |more |big |small )?$/i) || [], n = (q[1] ? parseInt(q[1], 10) || NUMS[q[1].toLowerCase()] || 0 : q[2] ? 1 : 0) * (q[2] ? 12 : 1); out[k] = { n: Math.max(n, (out[k] || {}).n || 0), up: /\+$/.test(q[1] || '') || !!(out[k] || {}).up, x: /\b(?:extra|more|lots)\b/i.test(before) || !!(out[k] || {}).x }; }
    }
    return out;
  }
  root.Engine = { split, wants, westTulsa, CITIES, digits, phoneLike, fmtPhone, looksAddress, badName, cityOf, addrKey, nameKey, pairUp, mergeBiz, pickDay, toLine, audit, sniff, DAYS, DAY_NAMES, isoDate, fromIso, addDays, dow, holiday, clock, toMin, toHHMM, span, miles, parseHours, spansText, hoursText, hoursOn, fit, haversine, estimate, order, spot, goLink, routeLinks, parseDelimited, match, findHead, shortDate, FIELDS, guessColumns, rowsToBusinesses, looksAvoid, toCsv };
})(typeof window === 'undefined' ? globalThis : window);
