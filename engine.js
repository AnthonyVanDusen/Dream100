/* Dream 100 engine: opening hours, route order, map links, spreadsheet rows. No page code in here. */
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
    if ((biz.closedDates || []).includes(date)) return { state: 'closed', why: 'Closed on ' + shortDate(date), special: true };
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
        name: name || street, address, log, area: get(r, 'area') || section || city, type: get(r, 'type'), phone: get(r, 'phone'), contact: get(r, 'contact'), website: get(r, 'website'),
        notes: [get(r, 'notes'), unread ? 'Hours in the spreadsheet, not readable: ' + raw : ''].filter(Boolean).join('\n'),
        hours, hoursSource: hours ? 'Your spreadsheet' : '', avoid: looksAvoid(av, head[map.avoid])
      };
    }).filter(Boolean);
  }
  function toCsv(rows) { return rows.map(r => r.map(v => { v = String(v == null ? '' : v); if (/^[=+@]/.test(v)) v = "'" + v; return /[",\n]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v; }).join(',')).join('\r\n'); }

  root.Engine = { DAYS, DAY_NAMES, isoDate, fromIso, addDays, dow, holiday, clock, toMin, toHHMM, span, miles, parseHours, spansText, hoursText, hoursOn, fit, haversine, estimate, order, spot, goLink, routeLinks, parseDelimited, match, findHead, shortDate, FIELDS, guessColumns, rowsToBusinesses, looksAvoid, toCsv };
})(typeof window === 'undefined' ? globalThis : window);
