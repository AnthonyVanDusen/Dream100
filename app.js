/* Dream100 screens. */
(function () {
  'use strict';
  const E = window.Engine, S = window.Store, $ = id => document.getElementById(id), DEMO = !!window.D100_DEMO;
  const esc = v => String(v == null ? '' : v).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const PATHS = {
    route: '<circle cx="6" cy="19" r="2.5"/><circle cx="18" cy="5" r="2.5"/><path d="M8.5 19H15a3.5 3.5 0 0 0 0-7H9a3.5 3.5 0 0 1 0-7h6.500"/>', shop: '<path d="M4 10v10h16V10M3 10l2-6h14l2 6zM10 20v-6h4v6"/>', list: '<path d="M9 6h12M9 12h12M9 18h12M4 6h.01M4 12h.01M4 18h.01"/>',
    past: '<path d="M3 12a9 9 0 1 0 3-6.700L3 8M3 3v5h5M12 7v5l3.500 2"/>', gear: '<path d="M4 7h10M18 7h2M4 17h2M10 17h10"/><circle cx="16" cy="7" r="2.200"/><circle cx="8" cy="17" r="2.200"/>', plus: '<path d="M12 5v14M5 12h14"/>', dots: '<path d="M5 12h.01M12 12h.01M19 12h.01" stroke-width="3.500"/>',
    x: '<path d="M6 6l12 12M18 6L6 18"/>', left: '<path d="M15 5l-7 7 7 7"/>', right: '<path d="M9 5l7 7-7 7"/>', cal: '<rect x="3.500" y="5" width="17" height="15.500" rx="2"/><path d="M3.500 10h17M8 3v4M16 3v4"/>', ban: '<circle cx="12" cy="12" r="9"/><path d="M5.700 5.700l12.600 12.600"/>', nav: '<path d="M12 3l7.500 18L12 17l-7.500 4z"/>',
    up: '<path d="M12 16V4M7 9l5-5 5 5M4 20h16"/>', phone: '<path d="M6 3h3l2 5-2.500 1.500a12 12 0 0 0 6 6L16 13l5 2v3a3 3 0 0 1-3 3A15 15 0 0 1 3 6a3 3 0 0 1 3-3z"/>', search: '<circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/>'
  };
  const I = n => '<svg class="i" viewBox="0 0 24 24" aria-hidden="true">' + PATHS[n] + '</svg>';
  const plural = (n, w, p) => n + ' ' + (n === 1 ? w : p || w + 's');
  const TABS = [['day', 'Route', 'route'], ['biz', 'Businesses', 'shop'], ['lists', 'Set lists', 'list'], ['past', 'Visits', 'past'], ['set', 'Settings', 'gear']];
  const ui = { tab: TABS.some(t => t[0] === location.hash.slice(1)) ? location.hash.slice(1) : 'day', date: E.isoDate(new Date()), sel: null, q: '', filter: 'all', busy: false, roads: true };
  let map = null;

  // ---------- data helpers ----------
  const space = () => S.get('spaces', S.prefs.space) || S.data.spaces[0];
  const mine = col => S.data[col].filter(x => x.space === (space() || {}).id);
  const biz = id => S.get('biz', id), hasPin = b => b && typeof b.lat === 'number' && typeof b.lng === 'number';
  const lists = () => mine('lists').sort((a, b) => a.name.localeCompare(b.name, undefined, { numeric: true }));
  const byName = (a, b) => a.name.localeCompare(b.name, undefined, { numeric: true });
  const who = () => S.cloud && S.cloud.user ? S.cloud.user.uid : 'me';
  function newSpace(name) { const s = { id: S.uid(), name, start: null, stay: 10, leave: '09:00', back: true }; S.put('spaces', s, true); return s; }
  const runId = (d, w) => space().id + '_' + d + '_' + (w || who());
  const emptyRun = d => ({ id: runId(d), space: space().id, date: d, who: who(), by: S.cloud && S.cloud.user ? S.cloud.user.name : '', lists: [], added: [], removed: [], force: [], order: [], sort: 'drive', marks: {}, leave: null, back: null, from: null, plan: '' });
  const run = d => S.get('runs', runId(d || ui.date)) || emptyRun(d || ui.date);
  const edit = fn => { const r = structuredClone(run()); fn(r); S.put('runs', r); };
  const change = (label, fn) => { const undo = S.act(fn); toast(label, [['Undo', undo]]); };
  const today = () => E.isoDate(new Date()), nowMin = () => { const d = new Date(); return d.getHours() * 60 + d.getMinutes(); };
  const lastVisit = id => { let t = ''; for (const r of mine('runs')) if (r.marks[id] && r.marks[id].s === 'completed' && r.date > t) t = r.date; for (const x of (biz(id) || {}).log || []) if (x.d > t) t = x.d; return t; };
  // Everything ever written about a business, newest first
  const diary = b => mine('runs').filter(r => r.marks[b.id]).map(r => ({ d: r.date, s: r.marks[b.id].s, t: r.marks[b.id].note || '', by: r.by })).concat((b.log || []).map(x => ({ d: x.d, l: x.l, t: x.t }))).sort((x, y) => x.d === y.d ? 0 : !x.d ? 1 : !y.d ? -1 : x.d < y.d ? 1 : -1);
  const boxes = b => Math.max(0, b.treats == null || b.treats === '' ? 1 : +b.treats);
  const longDate = s => niceDate(s, { month: 'short', day: 'numeric', year: 'numeric' });
  const niceDate = (s, o) => E.fromIso(s).toLocaleDateString('en-US', o || { weekday: 'short', month: 'short', day: 'numeric' });

  // ---------- which stops make this round ----------
  function sort(r) {
    const seen = new Set(), go = [], out = [], from = {};
    for (const lid of r.lists) { const l = S.get('lists', lid); if (l) for (const id of l.stops) (from[id] = from[id] || []).push(l); }
    for (const id of Object.keys(from).concat(r.added)) {
      const b = biz(id); if (!b || seen.has(id)) continue; seen.add(id);
      const h = E.hoursOn(b, r.date), marked = r.marks[id];
      if (marked) { go.push(b); continue; }
      if (b.avoid) out.push({ b, why: 'avoid', text: b.avoidWhy || "Marked don't go" });
      else if (r.removed.includes(id)) out.push({ b, why: 'removed', text: 'Taken off this round only' });
      else if (h.state === 'closed' && !r.force.includes(id)) out.push({ b, why: 'closed', text: h.why });
      else if (!hasPin(b)) out.push({ b, why: 'nopin', text: b.address ? 'Address not found on the map yet' : 'No address yet' });
      else go.push(b);
    }
    return { go: go.filter(hasPin), out, from };
  }
  const startOf = r => r.from || space().start, leaveOf = r => E.toMin(r.leave || space().leave || '09:00'), backOf = r => r.back == null ? space().back !== false : r.back;
  const stayOf = b => +b.stay || +space().stay || 10;
  const marksInOrder = r => Object.entries(r.marks).sort((a, b) => (a[1].n || 0) - (b[1].n || 0)).map(x => x[0]);

  function planKey(r, go) { const s = startOf(r); return [go.map(b => b.id + b.lat.toFixed(4) + b.lng.toFixed(4)).sort().join(), s ? s.lat.toFixed(4) + s.lng.toFixed(4) : '-', backOf(r) ? 1 : 0, r.sort, r.sort === 'hours' ? leaveOf(r) + JSON.stringify(go.map(b => [b.hours, stayOf(b)])) : ''].join('|'); }
  let planning = 0;
  async function plan(force) {
    if (!space()) return;
    const r = run(), { go } = sort(r); if (!go.length) { if (r.order.length) { r.order = []; r.plan = ''; S.put('runs', structuredClone(r)); } return; }
    const key = planKey(r, go), src = r.roads === false && ui.roads;
    const start = startOf(r), pts = (start ? [start] : []).concat(go), known = pts.every(a => pts.every(b => a === b || Drive.leg(a, b)[2])), settled = r.plan === key && !force && !src;
    if (settled && known) return;
    const turn = ++planning;
    // Show an order right away from rough distances, then settle it with real road times
    if (settled) { ui.busy = true; paintDay(); } // planned on another device: the order stands, only the times are missing here
    else if (!known) { ui.busy = true; const q = structuredClone(r); q.order = solve(r, go); S.put('runs', q, true); paintDay(); }
    const roads = await Drive.load(pts); if (turn !== planning) return;
    ui.busy = false; ui.roads = roads;
    if (settled) { if (ui.tab === 'day') paintDay(); return; }
    const cur = run(); if (cur.id !== r.id || planKey(cur, sort(cur).go) !== key) return plan();
    const o = solve(cur, go), n = structuredClone(cur); n.order = o; n.plan = key; n.roads = roads; S.put('runs', n);
  }
  function solve(r, go) {
    const ids = new Set(go.map(b => b.id)), fixed = marksInOrder(r).filter(id => ids.has(id)), rest = go.filter(b => !r.marks[b.id]).sort((a, b) => a.id < b.id ? -1 : 1), start = startOf(r);
    if (r.sort === 'manual') { // keep the hand-made order; slot new stops where they cost least
      let o = r.order.filter(id => ids.has(id)); const missing = rest.filter(b => !o.includes(b.id));
      for (const b of missing) {
        let best = o.length, low = Infinity;
        for (let i = fixed.length; i <= o.length; i++) { const p = i ? biz(o[i - 1]) : start, q = o[i] ? biz(o[i]) : backOf(r) ? start : null, c = (p ? Drive.leg(p, b)[0] : 0) + (q ? Drive.leg(b, q)[0] : 0) - (p && q ? Drive.leg(p, q)[0] : 0); if (c < low) { low = c; best = i; } }
        o = o.slice(0, best).concat(b.id, o.slice(best));
      }
      return o;
    }
    const lastDone = fixed.filter(id => r.marks[id].s !== 'skipped').pop(), here = lastDone ? biz(lastDone) : start, back = backOf(r) && !!start;
    // Row/column 0 = where you are now; the way home is folded into the matrix as the cost of returning to 0
    const n = rest.length, D = Array.from({ length: n + 1 }, () => new Array(n + 1).fill(0));
    for (let i = 0; i < n; i++) { D[0][i + 1] = here ? Drive.leg(here, rest[i])[0] : 0; D[i + 1][0] = back ? Drive.leg(rest[i], start)[0] : 0; for (let j = 0; j < n; j++) if (i !== j) D[i + 1][j + 1] = Drive.leg(rest[i], rest[j])[0]; }
    let cost = null;
    if (r.sort === 'hours') {
      const H = rest.map(b => E.hoursOn(b, r.date)), t0 = lastDone && r.marks[lastDone].at != null ? r.marks[lastDone].at : leaveOf(r);
      cost = (o, drive) => { let t = t0, p = 0, late = 0; for (const i of o) { t += D[p][i] / 60; const f = E.fit(H[i - 1], t); if (!f.ok) { late += f.late ? 40000 : f.soon ? 4000 : 6000; } t += stayOf(rest[i - 1]); p = i; } return drive + late; };
    }
    return fixed.concat(E.order(D, { back, cost }).map(i => rest[i - 1].id));
  }
  // Times down the list. Once a stop is checked off, later times run from that moment.
  function timeline(r, stops) {
    let t = leaveOf(r), p = startOf(r), drive = 0, dist = 0, roads = true; const rows = [];
    for (const b of stops) {
      const m = r.marks[b.id]; if (m && m.s === 'skipped') { rows.push({ b, m }); continue; }
      const leg = p ? Drive.leg(p, b) : null; if (leg) { drive += leg[0]; dist += leg[1]; roads = roads && leg[2]; t += leg[0] / 60; }
      const at = m && m.at != null ? m.at : t; rows.push({ b, m, leg, at }); t = m && m.at != null ? m.at : t + stayOf(b); p = b;
    }
    let home = null; if (backOf(r) && startOf(r) && p && rows.length) { home = Drive.leg(p, startOf(r)); drive += home[0]; dist += home[1]; roads = roads && home[2]; t += home[0] / 60; }
    return { rows, drive, dist, done: t, home, roads };
  }
  function model() {
    const r = run(), s = sort(r), ids = new Map(s.go.map(b => [b.id, b])), stops = r.order.filter(id => ids.has(id)).map(id => ids.get(id));
    for (const b of s.go) if (!r.order.includes(b.id)) stops.push(b);
    const t = timeline(r, stops); return { r, s, stops, t, next: stops.find(b => !r.marks[b.id]) };
  }

  // ---------- painting ----------
  function put(el, html) { // redraw without losing the cursor or scroll place
    const a = document.activeElement, id = a && el.contains(a) ? a.id : '', at = id && 'selectionStart' in a ? a.selectionStart : null;
    el.innerHTML = html;
    if (id && $(id)) { $(id).focus({ preventScroll: true }); if (at != null) try { $(id).setSelectionRange(at, at); } catch (e) {} }
  }
  function paint() {
    const shared = S.cloud && S.cloud.user;
    if (shared && !S.data.spaces.length) { // signed in, but nothing to show yet
      for (const t of TABS) $('v-' + t[0]).hidden = true; $('tabs').innerHTML = ''; $('space').innerHTML = '';
      return put($('banner'), '<div class="banner">' + (S.cloud.ready ? 'Signed in as ' + esc(shared.email) + '. No location is shared with you yet. Ask the owner to add this email.' + (S.localCopy().biz.length ? '<button class="text" data-cloud="up">Move this device\u2019s businesses to the shared copy</button>' : '<button class="text" data-do="newspace">New location</button>') + '<button class="text" data-cloud="out">Sign out</button>' : 'Loading the shared copy\u2026') + '</div>');
    }
    if (!S.data.spaces.length) { const s = newSpace('My location'); S.setPref('space', s.id); }
    if (!S.get('spaces', S.prefs.space)) S.setPref('space', S.data.spaces[0].id);
    put($('tabs'), TABS.map(t => '<button type="button" data-tab="' + t[0] + '"' + (ui.tab === t[0] ? ' aria-current="page"' : '') + '>' + I(t[2]) + t[1] + '</button>').join(''));
    put($('space'), S.data.spaces.map(s => '<option value="' + esc(s.id) + '"' + (s.id === space().id ? ' selected' : '') + '>' + esc(s.name) + '</option>').join('') + '<option value="+">Add a location\u2026</option>');
    for (const t of TABS) $('v-' + t[0]).hidden = ui.tab !== t[0];
    put($('banner'), S.saveFailed ? '<div class="banner">This browser is not letting Dream100 save. Private windows do this. Export a backup before you close it.<button class="text" data-do="backup">Export backup</button></div>' : DEMO ? '<div class="banner">' + window.D100_DEMO + '</div>' : '');
    ({ day: paintDay, biz: paintBiz, lists: paintLists, past: paintPast, set: paintSet })[ui.tab]();
  }

  function paintDay() {
    if (ui.tab !== 'day' || !space()) return;
    const m = model(), { r, t, s } = m, hol = E.holiday(ui.date), total = m.stops.length, done = m.stops.filter(b => r.marks[b.id]).length, start = startOf(r), L = lists();
    put($('dayhead'), '<div class="datebar"><button class="icon" type="button" data-day="-1" aria-label="Day before">' + I('left') + '</button><h1>' + (ui.date === today() ? 'Today, ' : '') + niceDate(ui.date, ui.date === today() ? { month: 'short', day: 'numeric' } : undefined) + '</h1><label class="icon" title="Pick a date">' + I('cal') + '<input type="date" id="date" aria-label="Pick a date" value="' + ui.date + '"></label><button class="icon" type="button" data-day="1" aria-label="Day after">' + I('right') + '</button></div>'
      + '<div class="chips" role="group" aria-label="Set lists in this round">' + L.map(l => '<button type="button" class="chip" data-list="' + esc(l.id) + '" aria-pressed="' + r.lists.includes(l.id) + '">' + esc(l.name) + ' <b>' + l.stops.length + '</b></button>').join('') + (L.length ? '' : '<button type="button" class="chip" data-do="newlist">' + I('plus') + 'Make a set list</button>') + '</div>'
      + (total ? '<div class="sum"><div><b>' + total + '</b>' + (total === 1 ? 'stop' : 'stops') + (done ? ', ' + done + ' checked' : '') + '</div><div><b>' + E.span(t.drive) + '</b>driving, ' + E.miles(t.dist) + '</div><div><b>' + E.clock(t.done) + '</b>' + (t.home ? 'back' : 'finished') + '</div><div><b>' + m.stops.filter(b => !r.marks[b.id]).reduce((n, b) => n + boxes(b), 0) + '</b>treat boxes' + (done ? ' left' : '') + '</div></div>' : ''));

    let h = ''; $('v-day').classList.toggle('nobiz', !mine('biz').length);
    if (!mine('biz').length) h = '<div class="empty"><h2>Start with your spreadsheet</h2><p>Bring in every business at once. Dream100 finds each address on the map and makes a set list for each city or area.</p><div class="row"><button class="btn go" data-do="import">' + I('up') + 'Import spreadsheet</button><button class="btn" data-do="newbiz">Add one by hand</button></div><button class="text" data-do="sample">Look around with sample stops first</button></div>';
    else {
      h += '<div class="tools"><button class="btn small" data-do="addstop">' + I('plus') + 'Add a stop</button>' + (total ? '<button class="btn small" data-do="whole">Send route to maps</button>' : '') + seg() + '</div>';
      if (hol) h += '<div class="notice">' + esc(hol) + '. Regular hours are shown, so call ahead: many places change them.</div>';
      if (!start) h += '<div class="notice">Set where you start and the order will begin from there.<button class="text" data-do="start">Set starting point</button></div>';
      if (total && !ui.busy && !t.roads) h += '<div class="notice">Drive times are rough estimates right now because the road service didn\u2019t answer.' + (DEMO ? '' : '<button class="text" data-do="retry">Try again</button>') + '</div>';
      const H = b => E.hoursOn(b, ui.date), late = t.rows.filter(x => !x.m && x.at != null && !E.fit(H(x.b), x.at).ok).length;
      if (late && r.sort !== 'hours') h += '<div class="notice red">' + plural(late, 'stop') + (late === 1 ? ' doesn\u2019t' : ' don\u2019t') + ' fit opening hours in this order.<button class="text" data-sort="hours">Reorder to fit hours</button></div>';
      else if (r.sort === 'hours') h += '<div class="notice">Ordered to fit opening hours' + (late ? '. ' + plural(late, 'stop') + ' still can\u2019t be reached while open' : '') + '.<button class="text" data-sort="drive">Use shortest drive</button></div>';
      else if (r.sort === 'manual') h += '<div class="notice">You changed this order by hand.<button class="text" data-sort="drive">Use shortest drive</button></div>';
      if (ui.busy) h += '<div class="notice" role="status">Checking real drive times\u2026</div>';
      if (total) h += road(m, H);
      else h += '<div class="empty"><h2>No stops on this round yet</h2><p>' + (L.length ? 'Tap a set list above, or add a stop.' : 'Group businesses into a set list by area, or add single stops.') + '</p></div>';
      if (s.out.length) h += '<div class="tray"><h2>Left out of this round</h2><ul>' + s.out.map(o => '<li><div><strong>' + esc(o.b.name) + '</strong> ' + (o.why === 'avoid' ? '<span class="tag no">' + I('ban') + 'Don\u2019t go</span>' : '') + '<br><span class="muted">' + esc(o.text) + '</span></div>' + (o.why === 'closed' ? '<button class="text" data-force="' + esc(o.b.id) + '">Include anyway</button>' : o.why === 'removed' ? '<button class="text" data-back="' + esc(o.b.id) + '">Put back</button>' : '<button class="text" data-biz="' + esc(o.b.id) + '">' + (o.why === 'nopin' ? 'Fix address' : 'Open') + '</button>') + '</li>').join('') + '</ul></div>';
    }
    put($('daylist'), h);
    const nx = m.next && t.rows.find(x => x.b === m.next), left = total - done;
    put($('nextbar'), total && ui.date === today() ? (nx ? '<div class="nextbar"><div>' + (nx.leg ? E.span(nx.leg[0]) + ' to stop ' : 'Stop ') + (m.stops.indexOf(nx.b) + 1) + ' of ' + total + '<b>' + esc(nx.b.name) + '</b></div>' + goBtn(nx.b) + '</div>' : left ? '' : '<div class="nextbar"><div>' + tally(r) + '<b>Round finished</b></div></div>') : '');
    paintMap(m);
  }
  const seg = () => '<div class="seg" role="group" aria-label="Open directions in"><button type="button" data-app="google" aria-pressed="' + (S.prefs.app !== 'apple') + '">Google</button><button type="button" data-app="apple" aria-pressed="' + (S.prefs.app === 'apple') + '">Apple</button></div>';
  const goBtn = b => '<a class="btn go" target="_blank" rel="noopener" href="' + esc(E.goLink(S.prefs.app, b)) + '">' + I('nav') + 'Go<span class="sr"> to ' + esc(b.name) + ' in ' + (S.prefs.app === 'apple' ? 'Apple' : 'Google') + ' Maps</span></a>';
  const tally = r => { const c = { completed: 0, skipped: 0, closed: 0 }; for (const k in r.marks) if (biz(k)) c[r.marks[k].s]++; return Object.entries(c).filter(x => x[1]).map(x => x[1] + ' ' + x[0]).join(', ') || 'Nothing checked'; };

  const lastTime = b => { const x = diary(b).find(y => y.t && y.d !== ui.date); return x ? '<p class="last"><b>' + (x.d ? longDate(x.d) : esc(x.l)) + ':</b> ' + esc(x.t) + '</p>' : ''; };
  function road(m, H) {
    const { r, t } = m, start = startOf(r), leg = l => l ? '<div class="leg">' + E.span(l[0]) + ', ' + E.miles(l[1]) + (l[2] ? '' : ' (estimate)') + '</div>' : '';
    let h = '<ol class="road">';
    if (start) h += '<li><div class="rail"><span class="sign home">' + I('route') + '</span></div><div class="stop home"><div class="stophead"><h3>' + esc(start.label || 'Start') + '</h3><span class="eta">' + E.clock(leaveOf(r)) + '</span></div><p class="addr">' + esc(start.address || 'Current location') + '</p><button class="text" data-do="start">Change start, leave time or return</button></div></li>';
    t.rows.forEach((x, i) => {
      const b = x.b, k = x.m, hr = H(b), f = x.at != null && !k ? E.fit(hr, x.at) : { ok: true }, oneOff = !m.s.from[b.id], c = k ? { completed: 'done', skipped: 'skip', closed: 'skip' }[k.s] : '';
      h += '<li id="stop-' + esc(b.id) + '" class="' + c + (b === m.next && ui.date === today() ? ' isnext' : '') + (ui.sel === b.id ? ' issel' : '') + '"><div class="rail"><span class="sign">' + (i + 1) + '</span></div><div>' + leg(x.leg)
        + '<div class="stop"><div class="stophead"><h3><button type="button" data-biz="' + esc(b.id) + '">' + esc(b.name) + '</button></h3><span class="eta">' + (x.at != null ? E.clock(x.at) : '') + '</span><button class="icon" type="button" style="margin:-10px -6px -10px 0" data-more="' + esc(b.id) + '" aria-label="More for ' + esc(b.name) + '">' + I('dots') + '</button></div>'
        + '<div class="where"><p class="addr">' + esc(b.address) + '</p>' + (k ? '' : '<a class="btn go small" target="_blank" rel="noopener" href="' + esc(E.goLink(S.prefs.app, b)) + '">' + I('nav') + 'Go</a>') + '</div><div class="row" style="gap:6px">' + (oneOff ? '<span class="tag one">One-off</span>' : '') + (b.type ? '<span class="tag">' + esc(b.type) + '</span>' : '') + (hr.state === 'unknown' ? '<span class="tag unk">Hours: Unknown</span>' : '<span class="tag">' + (hr.special ? E.shortDate(ui.date) + ' hours: ' : '') + (hr.state === 'closed' ? 'Closed' : E.spansText(hr.spans)) + '</span>') + (boxes(b) !== 1 ? '<span class="tag box2">' + plural(boxes(b), 'treat box', 'treat boxes') + '</span>' : '') + (b.refers ? '<span class="tag ref">Refers us</span>' : '') + (f.ok ? '' : '<span class="warn">' + esc(f.text) + '</span>') + '</div>'
        + (b.notes ? '<p class="know">' + esc(b.notes) + '</p>' : '') + lastTime(b) + '<div class="marks" role="group" aria-label="Visit result for ' + esc(b.name) + '">' + [['completed', 'Completed', 'var(--green)'], ['skipped', 'Skipped', '#5d646e'], ['closed', 'Closed', 'var(--red)']].map(o => '<label class="mark" style="--c:' + o[2] + '"><input type="checkbox" data-mark="' + o[0] + '" data-id="' + esc(b.id) + '" id="mk-' + o[0] + '-' + esc(b.id) + '"' + (k && k.s === o[0] ? ' checked' : '') + '>' + o[1] + '</label>').join('') + '</div>' + (k ? '<input class="how" data-note="' + esc(b.id) + '" id="nt-' + esc(b.id) + '" placeholder="How did it go?" aria-label="How did it go at ' + esc(b.name) + '?" autocomplete="off" value="' + esc(k.note || '') + '">' : '') + '</div></div></li>';
    });
    if (t.home) h += '<li><div class="rail"><span class="sign home">' + I('route') + '</span></div><div>' + leg(t.home) + '<div class="stop home"><div class="stophead"><h3>Back to ' + esc(start.label || 'start') + '</h3><span class="eta">' + E.clock(t.done) + '</span></div></div></div></li>';
    return h + '</ol>';
  }

  let pathFor = '', pathT = null;
  function paintMap(m) {
    const s = space();
    if (!map) map = new RouteMap($('mapbox'), { center: s.start ? [s.start.lng, s.start.lat] : undefined, onPin: id => { if (!id) return; ui.sel = id; paintDay(); const el = $('stop-' + id); if (el) el.scrollIntoView({ block: 'center', behavior: 'smooth' }); else openBiz(id); } });
    const { r } = m, start = startOf(r), pins = [];
    if (start) pins.push({ id: '', lat: start.lat, lng: start.lng, label: 'S', kind: 'start', title: 'Start: ' + (start.label || start.address) });
    m.stops.forEach((b, i) => { const k = r.marks[b.id]; pins.push({ id: b.id, lat: b.lat, lng: b.lng, label: String(i + 1), kind: (k ? k.s === 'completed' ? 'done' : 'skip' : b === m.next && ui.date === today() ? 'next' : '') + (ui.sel === b.id ? ' sel' : ''), title: (i + 1) + '. ' + b.name }); });
    for (const o of m.s.out) if (o.why === 'avoid' && hasPin(o.b)) pins.push({ id: o.b.id, lat: o.b.lat, lng: o.b.lng, label: '\u00d7', kind: 'avoid', title: "Don't go: " + o.b.name });
    if (!m.stops.length && !m.s.out.length) for (const b of mine('biz')) if (hasPin(b)) pins.push({ id: b.id, lat: b.lat, lng: b.lng, label: b.avoid ? '\u00d7' : '', kind: b.avoid ? 'avoid' : 'dot', title: b.name });
    const pts = (start ? [start] : []).concat(m.stops.filter(b => !(r.marks[b.id] && r.marks[b.id].s === 'skipped')), backOf(r) && start && m.stops.length ? [start] : []), straight = pts.map(p => [p.lng, p.lat]), have = Drive.pathNow(pts);
    map.set({ pins, path: have || straight });
    const key = straight.join('|');
    if (!have && pts.length > 1 && !ui.busy && key !== pathFor) { pathFor = key; clearTimeout(pathT); pathT = setTimeout(() => Drive.path(pts, () => key !== pathFor || ui.busy).then(c => { if (!c && key === pathFor) pathFor = ''; if (c && key === pathFor && ui.tab === 'day') paintDay(); }), 500); }
  }

  // ---------- businesses ----------
  const FILTERS = [['all', 'All'], ['due', 'Not visited in 30 days'], ['nolist', 'On no list'], ['unk', 'Hours unknown'], ['nopin', 'Needs address'], ['avoid', "Don't go"]];
  const onLists = b => lists().filter(l => l.stops.includes(b.id)).map(l => l.name).join(' ');
  function bizRows() {
    const score = new Map(), q = ui.q.trim(), on = new Set(lists().flatMap(l => l.stops)), cut = E.addDays(today(), -30);
    return mine('biz').filter(b => (!q || (score.set(b.id, E.match(q, b, onLists(b))), score.get(b.id) > 0)) && ({ all: true, due: !b.avoid && lastVisit(b.id) < cut, nolist: !b.avoid && !on.has(b.id), unk: !b.avoid && !b.hours, nopin: !hasPin(b), avoid: !!b.avoid })[ui.filter]).sort((a, b) => (score.get(b.id) || 0) - (score.get(a.id) || 0) || byName(a, b));
  }
  function paintBiz() {
    const all = mine('biz'), listed = new Set(lists().flatMap(l => l.stops)), go = all.filter(b => !b.avoid && (!listed.size || listed.has(b.id))).sort(byName), cut = E.addDays(today(), -30), v = go.filter(b => lastVisit(b.id) >= cut), set = new Set(v.map(b => b.id)), n = Math.max(100, go.length);
    const rows = bizRows();
    put($('v-biz'), '<div class="row"><h1 class="grow">' + go.length + ' of 100 picked</h1><button class="btn main" data-do="newbiz">' + I('plus') + 'Add business</button><button class="btn" data-do="import">' + I('up') + 'Import spreadsheet</button></div>'
      + '<div class="panel"><div class="board" role="img" aria-label="' + v.length + ' of ' + go.length + ' businesses visited in the last 30 days">' + Array.from({ length: n }, (_, i) => { const b = v.concat(go.filter(x => !set.has(x.id)))[i]; return b ? '<i class="' + (set.has(b.id) ? 'v' : 't') + '" data-biz="' + esc(b.id) + '" title="' + esc(b.name) + '"></i>' : '<i></i>'; }).join('') + '</div><div class="key"><span class="v">' + v.length + ' visited in the last 30 days</span><span>' + (go.length - v.length) + ' still to see</span><span class="o">' + Math.max(0, 100 - go.length) + ' open spots</span></div>' + (all.length > go.length ? '<p class="muted" style="font-size:14px">Also saved: ' + all.filter(b => !b.avoid && listed.size && !listed.has(b.id)).length + ' on no list, ' + all.filter(b => b.avoid).length + ' marked don\u2019t go.</p>' : '') + '</div>'
      + geoNote()
      + '<div><label class="sr" for="q">Search businesses</label><input id="q" type="search" placeholder="Search name, street, city, phone or notes" value="' + esc(ui.q) + '" autocomplete="off"></div>'
      + '<div class="chips" role="group" aria-label="Filter">' + FILTERS.map(f => '<button type="button" class="chip" data-filter="' + f[0] + '" aria-pressed="' + (ui.filter === f[0]) + '">' + f[1] + '</button>').join('') + '</div><div class="box" id="bizrows">' + rowsHtml(rows) + '</div>');
  }
  const rowsHtml = rows => rows.length ? rows.map(b => { const l = lastVisit(b.id), on = lists().filter(x => x.stops.includes(b.id)); return '<button type="button" class="biz' + (b.avoid ? ' avoid' : '') + '" data-biz="' + esc(b.id) + '"><span><strong>' + esc(b.name) + '</strong>' + (b.aka ? ' <span class="muted">(' + esc(b.aka) + ')</span>' : '') + '<br><span class="muted">' + esc(b.address || 'No address') + '</span><span class="tags">' + (b.avoid ? '<span class="tag no">' + I('ban') + 'Don\u2019t go</span>' + (b.avoidWhy ? '<span>' + esc(b.avoidWhy) + '</span>' : '') : on.map(x => '<span class="tag">' + esc(x.name) + '</span>').join('') + (b.refers ? '<span class="tag ref">Refers us</span>' : '') + (b.hours ? '' : '<span class="tag unk">Hours: Unknown</span>')) + (hasPin(b) ? '' : '<span class="tag no">Needs address</span>') + '</span></span><span class="muted" style="text-align:end">' + (l ? 'Visited<br>' + niceDate(l, { month: 'short', day: 'numeric' }) : 'Not visited<br>yet') + '</span></button>'; }).join('') : '<div class="empty"><p>' + (mine('biz').length ? 'Nothing matches. Clear the search or pick another filter.' : 'No businesses here yet. Import your spreadsheet or add one by hand.') + '</p></div>';

  // ---------- set lists ----------
  function paintLists() {
    const L = lists();
    put($('v-lists'), '<div class="row"><h1 class="grow">Set lists</h1><button class="btn main" data-do="newlist">' + I('plus') + 'New set list</button></div><p class="muted">The stops you hit every time, by area. One-offs live on the day they\u2019re for and never change these unless you say \u201cfor good\u201d.</p>'
      + (L.length ? '<div class="lists">' + L.map(l => {
        const st = l.stops.map(biz).filter(Boolean).sort(byName), wk = [1, 2, 3, 4, 5, 6, 0].map(d => { const o = st.filter(b => !b.avoid && b.hours && (b.hours[E.DAYS[d]] || []).length).length; return [d, o]; }), max = Math.max(...wk.map(x => x[1])), unk = st.filter(b => !b.avoid && !b.hours).length;
        return '<article class="panel"><div class="row"><h2 class="grow">' + esc(l.name) + '</h2><span class="muted">' + plural(st.length, 'stop') + '</span></div><div><div class="week" role="group" aria-label="Known open stops by weekday">' + wk.map(x => '<div class="' + (max && x[1] === max ? 'best' : '') + '">' + E.DAY_NAMES[x[0]].slice(0, 3) + '<b>' + x[1] + '</b></div>').join('') + '</div><p class="muted" style="font-size:14px;margin-top:6px">Stops known to be open each day' + (unk ? '. ' + unk + ' with hours unknown' : '') + '</p></div>'
          + '<ul class="plainlist">' + st.map(b => '<li><button type="button" data-biz="' + esc(b.id) + '">' + esc(b.name) + (b.avoid ? ' <span class="tag no">Don\u2019t go</span>' : '') + '</button><button class="icon" type="button" data-off="' + esc(l.id) + '" data-id="' + esc(b.id) + '" aria-label="Take ' + esc(b.name) + ' off ' + esc(l.name) + ' for good">' + I('x') + '</button></li>').join('') + '</ul>'
          + '<div class="row"><button class="btn go small" data-planlist="' + esc(l.id) + '">Plan this today</button><button class="btn small" data-fill="' + esc(l.id) + '">Add stops</button><button class="text" data-rename="' + esc(l.id) + '">Rename or delete</button></div></article>';
      }).join('') + '</div>' : '<div class="panel empty"><h2>No set lists yet</h2><p>Make one for each area you drive, like \u201cNorth side\u201d or \u201cOwasso\u201d. Importing a spreadsheet with a city column makes them for you.</p></div>'));
  }

  // ---------- visits ----------
  function paintPast() {
    const R = mine('runs').filter(r => Object.keys(r.marks).length).sort((a, b) => a.date < b.date ? 1 : -1), n = { completed: 0, skipped: 0, closed: 0 }, cut = E.addDays(today(), -30);
    for (const r of R) if (r.date >= cut) for (const k in r.marks) n[r.marks[k].s]++;
    put($('v-past'), '<h1>Visits</h1>' + (R.length ? '<div class="panel"><h2>Last 30 days</h2><div class="sum"><div><b>' + n.completed + '</b>completed</div><div><b>' + n.skipped + '</b>skipped</div><div><b>' + n.closed + '</b>closed</div></div></div><div class="panel"><table><thead><tr><th>Round</th><th class="n">Done</th><th class="n">Skipped</th><th class="n">Closed</th></tr></thead><tbody>' + R.map(r => { const c = s => Object.values(r.marks).filter(x => x.s === s).length; return '<tr><td><button class="text" style="padding:0;min-height:32px" data-goto="' + r.date + '">' + niceDate(r.date, { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' }) + '</button><br><span class="muted">' + esc([r.lists.map(x => (S.get('lists', x) || {}).name).filter(Boolean).join(', '), r.by].filter(Boolean).join(', ')) + '</span></td><td class="n">' + c('completed') + '</td><td class="n">' + c('skipped') + '</td><td class="n">' + c('closed') + '</td></tr>'; }).join('') + '</tbody></table></div>' : '<div class="panel empty"><p>Check off a stop as completed, skipped or closed and it shows up here.</p></div>'));
  }

  // ---------- settings ----------
  function paintSet() {
    const s = space(), c = S.cloud;
    put($('v-set'), '<h1>Settings</h1><div class="lists"><div class="panel"><h2>' + esc(s.name) + '</h2><p><strong>Start from:</strong> ' + (s.start ? esc((s.start.label ? s.start.label + ', ' : '') + s.start.address) : 'Not set') + '</p><p>Leave at ' + E.clock(E.toMin(s.leave)) + ', ' + s.stay + ' min per stop, ' + (s.back === false ? 'finish at the last stop' : 'return to start') + '</p><div class="row"><button class="btn small" data-do="editspace">Edit location</button><button class="btn small" data-do="newspace">' + I('plus') + 'Add location</button></div><p class="muted">Each location keeps its own businesses, set lists and visits.</p></div>'
      + '<div class="panel"><h2>Directions open in</h2><div>' + seg() + '</div><p class="muted">Switch any time. Both show live traffic once you\u2019re driving; times in Dream100 are normal driving times without traffic.</p></div>'
      + '<div class="panel"><h2>Your data</h2><div class="row"><button class="btn small" data-do="import">Import spreadsheet</button><button class="btn small" data-do="csv">Export spreadsheet</button><button class="btn small" data-do="backup">Save backup</button><button class="btn small" data-do="restore">Restore backup</button></div></div>'
      + '<div class="panel"><h2>Phone, computer and team</h2>' + (c ? c.panel(esc) : '<p>Everything is saved in this browser on this device only. ' + (DEMO ? 'The website version will share between devices once sign-in is set up.' : 'Use a backup to copy it to another device until shared sign-in is switched on.') + '</p>') + '</div></div><p class="muted" style="font-size:14px">Map: OpenFreeMap, OpenMapTiles. Roads, places and drive times: OpenStreetMap contributors and FOSSGIS. Addresses: US Census Bureau.</p>');
  }

  // ---------- dialogs ----------
  function dialog(title, body, foot, on) {
    const d = document.createElement('dialog'); d.setAttribute('aria-label', title);
    d.innerHTML = '<form method="dialog" style="display:contents"><div class="dh"><h2>' + esc(title) + '</h2><button class="icon" type="button" data-x aria-label="Close">' + I('x') + '</button></div><div class="db">' + body + '</div>' + (foot ? '<div class="df">' + foot + '</div>' : '') + '</form>';
    document.body.append(d); const close = () => d.close(); d.addEventListener('close', () => { if (d.contains(toastEl)) document.body.append(toastEl); if (d._map) d._map.remove(); d.remove(); });
    d.querySelector('[data-x]').onclick = close; d.addEventListener('pointerdown', e => { if (e.target === d) d._out = true; }); d.addEventListener('click', e => { if (e.target === d && d._out) close(); d._out = false; });
    d.querySelector('form').addEventListener('submit', e => { e.preventDefault(); if (d._submit) d._submit(); });
    d.showModal(); const q = s => d.querySelector(s), qa = s => [...d.querySelectorAll(s)]; if (on) on({ d, q, qa, close }); return d;
  }
  let toastT = null; const toastEl = $('toast');
  function toast(text, acts) {
    const t = toastEl; clearTimeout(toastT); t.innerHTML = '<div class="toast"><span></span></div>'; t.querySelector('span').textContent = text;
    for (const [l, f] of acts || []) { const b = document.createElement('button'); b.type = 'button'; b.textContent = l; b.onclick = () => { t.replaceChildren(); f(); }; t.firstChild.append(b); }
    const open = document.querySelector('dialog[open]'); (open || document.body).append(t); toastT = setTimeout(() => { t.replaceChildren(); document.body.append(t); }, acts && acts.length ? 8000 : 4000);
  }
  const confirmBox = (title, text, label, fn) => dialog(title, '<p>' + esc(text) + '</p>', '<button class="btn bad" type="button" data-yes>' + esc(label) + '</button><button class="btn" type="button" data-no>Cancel</button>', ({ q, close }) => { q('[data-yes]').onclick = () => { close(); fn(); }; q('[data-no]').onclick = close; });

  // Address box with a Find button, shared by businesses and starting points
  const addressField = (v, label) => '<div class="fld"><label for="f-address">' + label + '</label><div class="row" style="flex-wrap:nowrap"><input id="f-address" value="' + esc(v) + '" autocomplete="off"><button class="btn" type="button" data-find>' + I('search') + 'Find</button></div><div data-found style="display:grid;gap:8px"></div></div>';
  function finder(h, opt) {
    const { q } = h, box = q('[data-found]'), btn = q('[data-find]'), say = t => { box.innerHTML = '<p class="muted" style="font-weight:400">' + esc(t) + '</p>'; };
    btn.onclick = async () => {
      const text = q('#f-address').value.trim(), name = opt.name ? opt.name().trim() : ''; if (!text && !name) return say('Type an address or a business name first.');
      btn.disabled = true; say('Looking\u2026'); let got = [], down = 0;
      if (text) try { const a = await Find.address(text); if (a) got.push(Object.assign({ name: '' }, a)); } catch (e) { down++; }
      if (name || !got.length) try { got = got.concat(await Find.search([name, text].filter(Boolean).join(', '), (space() || {}).start)); } catch (e) { down++; }
      btn.disabled = false; got = got.filter((x, i) => got.findIndex(y => E.haversine(x, y) < 25 && (y.name || '') === (x.name || '')) === i);
      if (!got.length) return say(down ? 'The address service didn\u2019t answer. Check your connection and try again.' : 'Nothing found. Add the city and state, or drop the pin on the map below.');
      box.innerHTML = got.map((g, i) => '<button class="found" type="button" data-pick="' + i + '"><strong>' + esc(g.name || g.address) + '</strong>' + (g.name ? '<span style="font-weight:400">' + esc(g.address) + '</span>' : '') + (g.hours && opt.hours ? '<span class="muted" style="font-weight:400">Hours listed on OpenStreetMap: ' + esc(E.hoursText(g.hours)) + '</span>' : '') + '</button>').join('');
      box.querySelectorAll('[data-pick]').forEach(b => b.onclick = () => { box.replaceChildren(); opt.pick(got[+b.dataset.pick]); });
    };
    q('#f-address').addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); btn.click(); } });
  }
  function pinMap(h, st) {
    const box = h.q('.pickmap'), label = h.q('[data-pin]'), say = () => { label.textContent = st.lat == null ? 'No pin yet. Use Find, or tap the map.' : 'Drag the pin or tap the map if it\u2019s off.'; };
    const at = (space() || {}).start, c = st.lat != null ? [st.lng, st.lat] : at ? [at.lng, at.lat] : undefined;
    const m = h.d._map = new RouteMap(box, { center: c, zoom: 12, onPick: (a, b) => { st.lat = a; st.lng = b; show(); } });
    const show = () => { say(); m.set({ pins: st.lat == null ? [] : [{ id: 'x', lat: st.lat, lng: st.lng, label: '', title: 'Pin', drag: true }], path: null }); }; show(); return show;
  }

  function openBiz(id, preset) {
    const old = id ? biz(id) : null, b = Object.assign({ id: S.uid(), space: space().id, name: '', type: '', address: '', phone: '', website: '', contact: '', notes: '', aka: '', log: [], treats: 1, refers: false, special: null, hours: null, hoursSource: '', hoursChecked: '', closedDates: [], avoid: false, avoidWhy: '', stay: '' }, old ? structuredClone(old) : preset || {}), st = { lat: b.lat == null ? null : b.lat, lng: b.lng == null ? null : b.lng };
    const L = lists(), H = b.hours || {}, dayRow = i => { const k = E.DAYS[i], v = H[k], mode = v == null ? 'u' : v.length ? 'o' : 'c', a = v && v[0], z = v && v[v.length - 1]; return '<div data-dayrow="' + k + '"><span>' + E.DAY_NAMES[i].slice(0, 3) + '</span><select id="h-' + k + '" aria-label="' + E.DAY_NAMES[i] + '"><option value="u"' + (mode === 'u' ? ' selected' : '') + '>Unknown</option><option value="o"' + (mode === 'o' ? ' selected' : '') + '>Open</option><option value="c"' + (mode === 'c' ? ' selected' : '') + '>Closed</option></select><div class="t"' + (mode === 'o' ? '' : ' hidden') + '><input type="time" id="a-' + k + '" aria-label="' + E.DAY_NAMES[i] + ' opens" value="' + (a ? E.toHHMM(a[0]) : '') + '"><span>to</span><input type="time" id="z-' + k + '" aria-label="' + E.DAY_NAMES[i] + ' closes" value="' + (z ? E.toHHMM(z[1] % 1440) : '') + '"></div></div>'; };
    const past = old ? diary(old) : [];
    dialog(old ? old.name : 'New business',
      '<label class="fld">Business name<input id="f-name" value="' + esc(b.name) + '" autocomplete="off"></label>' + addressField(b.address, 'Address') + '<div><div class="pickmap"></div><p class="muted" data-pin style="font-size:14px;margin-top:5px"></p></div>'
      + '<div class="fld"><span>Should we go here?</span><div class="seg" role="group"><button type="button" data-av="0" aria-pressed="' + !b.avoid + '">Yes, visit</button><button type="button" data-av="1" aria-pressed="' + !!b.avoid + '">Don\u2019t go</button></div><input id="f-why" placeholder="Why not? Shown as the warning" value="' + esc(b.avoidWhy) + '"' + (b.avoid ? '' : ' hidden') + ' aria-label="Why not to go"></div>'
      + '<fieldset style="border:0;padding:0;margin:0" class="hrs"><legend style="font-weight:600;padding:0;margin-bottom:6px">Opening hours <span class="muted" style="font-weight:400" data-src></span></legend>' + [1, 2, 3, 4, 5, 6, 0].map(dayRow).join('') + '<button class="text" type="button" data-copy>Copy Monday to Tuesday\u2013Friday</button></fieldset>'
      + '<div class="fld"><label for="f-cd">Closed on certain dates</label><div class="row" style="flex-wrap:nowrap"><input type="date" id="f-cd"><button class="btn" type="button" data-addcd>Add</button></div><div class="chips" data-cds></div></div>'
      + '<div class="fld"><span>Set lists</span>' + (L.length ? L.map(l => '<label class="check"><input type="checkbox" data-on="' + esc(l.id) + '"' + (l.stops.includes(b.id) || (preset && preset.list === l.id) ? ' checked' : '') + '>' + esc(l.name) + '</label>').join('') : '<small>No set lists yet.</small>') + '</div>'
      + '<div class="two"><label class="fld">Type<input id="f-type" list="types" value="' + esc(b.type) + '" placeholder="Vet, groomer, pet store"></label><label class="fld">Minutes at this stop<input id="f-stay" type="number" min="1" max="600" inputmode="numeric" value="' + esc(b.stay) + '" placeholder="' + esc(space().stay) + '"></label><label class="fld">Treat boxes to bring<input id="f-treats" type="number" min="0" max="50" inputmode="numeric" value="' + esc(boxes(b)) + '"></label><label class="fld">Contact person<input id="f-contact" value="' + esc(b.contact) + '"></label><label class="fld">Phone<input id="f-phone" type="tel" value="' + esc(b.phone) + '"></label></div><label class="fld">Website<input id="f-website" inputmode="url" value="' + esc(b.website) + '"></label><label class="fld">Good to know<small>Shown on the stop every time: how to find it, what they want</small><textarea id="f-notes">' + esc(b.notes) + '</textarea></label><label class="fld">Other names<input id="f-aka" value="' + esc(b.aka) + '" placeholder="Old name, so search still finds it"></label><label class="check"><input type="checkbox" id="f-refers"' + (b.refers ? ' checked' : '') + '>They refer people to us</label>'
      + '<datalist id="types">' + [...new Set(mine('biz').map(x => x.type).filter(Boolean))].map(t => '<option value="' + esc(t) + '">').join('') + '</datalist>'
      + (past.length ? '<div><h3>Visits and notes</h3><ul class="diary">' + past.map(x => '<li><b>' + (x.d ? longDate(x.d) : esc(x.l)) + '</b>' + (x.s ? ' <span class="tag">' + x.s[0].toUpperCase() + x.s.slice(1) + '</span>' : '') + (x.by ? ' <span class="muted">' + esc(x.by) + '</span>' : '') + (x.t ? '<br>' + esc(x.t) : '') + '</li>').join('') + '</ul></div>' : ''),
      '<button class="btn main" type="submit">' + (old ? 'Save' : 'Add business') + '</button>' + (old && b.phone ? '<a class="btn" href="tel:' + esc(b.phone.replace(/[^\d+]/g, '')) + '">' + I('phone') + 'Call</a>' : '') + (old ? '<button class="text bad" type="button" data-del style="margin-inline-start:auto">Delete</button>' : ''),
      h => {
        const { d, q, qa, close } = h; let touched = false; const src = () => { q('[data-src]').textContent = b.hoursSource && b.hours ? '(' + b.hoursSource + (b.hoursChecked ? ', ' + b.hoursChecked : '') + ')' : ''; }; src();
        const show = pinMap(h, st);
        finder(h, { name: () => q('#f-name').value, hours: true, pick: g => {
          st.lat = g.lat; st.lng = g.lng; if (g.address) q('#f-address').value = g.address; if (!q('#f-name').value && g.name) q('#f-name').value = g.name;
          if (g.phone && !q('#f-phone').value) q('#f-phone').value = g.phone; if (g.website && !q('#f-website').value) q('#f-website').value = g.website; if (g.kind && g.name && !q('#f-type').value) q('#f-type').value = g.kind[0].toUpperCase() + g.kind.slice(1);
          if (g.hours && !readHours(qa)) { b.hoursSource = 'from OpenStreetMap, confirm before relying on it'; b.hoursChecked = g.hoursChecked; fillHours(q, g.hours); b.hours = g.hours; touched = false; src(); } show();
        } });
        q('#f-address').addEventListener('input', () => { h.moved = true; });
        qa('[data-av]').forEach(x => x.onclick = () => { b.avoid = x.dataset.av === '1'; qa('[data-av]').forEach(y => y.setAttribute('aria-pressed', y === x)); q('#f-why').hidden = !b.avoid; if (b.avoid) q('#f-why').focus(); });
        q('.hrs').addEventListener('change', e => { touched = true; const r = e.target.closest('[data-dayrow]'); if (r && e.target.tagName === 'SELECT') r.querySelector('.t').hidden = e.target.value !== 'o'; });
        q('[data-copy]').onclick = () => { touched = true; for (const k of ['tue', 'wed', 'thu', 'fri']) { q('#h-' + k).value = q('#h-mon').value; q('#a-' + k).value = q('#a-mon').value; q('#z-' + k).value = q('#z-mon').value; q('[data-dayrow=' + k + '] .t').hidden = q('#h-mon').value !== 'o'; } };
        const cds = () => { q('[data-cds]').innerHTML = b.closedDates.slice().sort().map(x => '<button type="button" class="chip" data-rm="' + x + '" aria-label="Remove ' + x + '">' + niceDate(x) + ' ' + I('x') + '</button>').join(''); qa('[data-rm]').forEach(x => x.onclick = () => { b.closedDates = b.closedDates.filter(y => y !== x.dataset.rm); cds(); }); }; cds();
        q('[data-addcd]').onclick = () => { const v = q('#f-cd').value; if (v && !b.closedDates.includes(v)) b.closedDates.push(v); q('#f-cd').value = ''; cds(); };
        if (q('[data-del]')) q('[data-del]').onclick = () => { close(); change(old.name + ' deleted', () => { for (const l of mine('lists')) if (l.stops.includes(old.id)) S.put('lists', Object.assign({}, l, { stops: l.stops.filter(x => x !== old.id) }), true); S.del('biz', old.id, true); }); };
        d._submit = () => {
          const v = x => q('#f-' + x).value.trim(), name = v('name') || v('address'); if (!name) { q('#f-name').focus(); return toast('Give it a name first'); }
          const hrs = readHours(qa); if (hrs === false) return toast('Check the hours: each open day needs an opening and closing time');
          const n = Object.assign(b, { name, address: v('address'), type: v('type'), stay: v('stay'), contact: v('contact'), phone: v('phone'), website: v('website'), notes: q('#f-notes').value.trim(), aka: v('aka'), treats: Math.max(0, +v('treats') || 0), refers: q('#f-refers').checked, avoidWhy: b.avoid ? v('why') : '', lat: st.lat, lng: st.lng }); delete n.list; delete n.addTo;
          if (touched) { // keep lunch breaks on days that were not changed
            const keep = old && old.hours; n.hours = hrs; if (hrs && keep) for (const k of E.DAYS) if (keep[k] && keep[k].length > 1 && hrs[k] && hrs[k].length && hrs[k][0][0] === keep[k][0][0] && hrs[k][0][1] === keep[k][keep[k].length - 1][1]) hrs[k] = keep[k];
            n.hoursSource = hrs ? 'entered by you' : ''; n.hoursChecked = hrs ? niceDate(today(), { month: 'short', day: 'numeric', year: 'numeric' }) : '';
          }
          if (h.moved && old && old.address !== n.address && old.lat === n.lat && old.lng === n.lng) { n.lat = n.lng = null; n.geo = ''; } // new address, old pin: look it up again
          const on = new Set(qa('[data-on]').filter(x => x.checked).map(x => x.dataset.on)), addTo = preset && preset.addTo;
          close();
          S.act(() => { S.put('biz', n, true); for (const l of lists()) { const has = l.stops.includes(n.id); if (has !== on.has(l.id)) S.put('lists', Object.assign({}, l, { stops: has ? l.stops.filter(x => x !== n.id) : l.stops.concat(n.id) }), true); } if (addTo) { const r = structuredClone(run()); if (![...on].some(x => r.lists.includes(x))) r.added.push(n.id); S.put('runs', r, true); } });
          toast(old ? 'Saved' : name + ' added'); Geo.run(); plan();
        };
        if (!old) q('#f-name').focus();
      });
  }
  function fillHours(q, h) { for (const k of E.DAYS) { const v = h[k], m = v == null ? 'u' : v.length ? 'o' : 'c'; q('#h-' + k).value = m; q('[data-dayrow=' + k + '] .t').hidden = m !== 'o'; q('#a-' + k).value = m === 'o' ? E.toHHMM(v[0][0]) : ''; q('#z-' + k).value = m === 'o' ? E.toHHMM(v[v.length - 1][1] % 1440) : ''; } }
  function readHours(qa) { // null = all unknown, false = incomplete
    const o = {}; let known = false, bad = false;
    for (const r of qa('[data-dayrow]')) { const k = r.dataset.dayrow, m = r.querySelector('select').value, [a, z] = [...r.querySelectorAll('input')].map(x => E.toMin(x.value)); if (m === 'u') o[k] = null; else { known = true; if (m === 'c') o[k] = []; else if (a == null || z == null) bad = true; else o[k] = [[a, z === a ? 1440 + a : z < a ? z + 1440 : z]]; } }
    return bad ? false : known ? o : null;
  }

  function addStop() {
    const r = run(), s = sort(r), inRound = new Set(s.go.map(b => b.id)), L = lists(), tl = model(); let q = '', perm = false, lid = r.lists[0] || (L[0] || {}).id;
    const extra = b => { // roughly what the detour costs, before asking the road service
      if (!hasPin(b)) return null; const st = startOf(r), seq = (st ? [st] : []).concat(tl.stops, backOf(r) && st ? [st] : []); if (seq.length < 2) return seq[0] ? Drive.leg(seq[0], b)[0] : null;
      let low = Infinity; for (let i = 0; i < seq.length - 1; i++) low = Math.min(low, Drive.leg(seq[i], b)[0] + Drive.leg(b, seq[i + 1])[0] - Drive.leg(seq[i], seq[i + 1])[0]); if (!(backOf(r) && st)) low = Math.min(low, Drive.leg(seq[seq.length - 1], b)[0]); return Math.max(0, low);
    };
    const cost = new Map(mine('biz').map(b => [b.id, extra(b)]));
    dialog('Add a stop', '<div class="fld"><span>How long for?</span><div class="seg" role="group"><button type="button" data-p="0" aria-pressed="true">This round only</button><button type="button" data-p="1" aria-pressed="false"' + (L.length ? '' : ' disabled') + '>For good</button></div><label class="fld" data-lid hidden>Onto which set list?<select id="f-lid">' + L.map(l => '<option value="' + esc(l.id) + '"' + (l.id === lid ? ' selected' : '') + '>' + esc(l.name) + '</option>').join('') + '</select></label></div><div><label class="sr" for="f-q">Search</label><input id="f-q" type="search" placeholder="Search your businesses" autocomplete="off"></div><div class="box" data-rows style="border:1px solid var(--line)"></div>', '<button class="btn" type="button" data-new>' + I('plus') + 'It\u2019s a new business</button>', ({ q: $q, qa, close }) => {
      const rows = () => {
        const c = mine('biz').filter(b => !inRound.has(b.id) && (!q || E.match(q, b, onLists(b)))).sort((a, b) => (q ? E.match(q, b, '') - E.match(q, a, '') : 0) || (a.avoid ? 1 : 0) - (b.avoid ? 1 : 0) || (cost.get(a.id) ?? 1e9) - (cost.get(b.id) ?? 1e9) || byName(a, b)).slice(0, 60);
        $q('[data-rows]').innerHTML = c.map(b => { const h = E.hoursOn(b, r.date); return '<button type="button" class="biz' + (b.avoid ? ' avoid' : '') + '" data-pick="' + esc(b.id) + '"' + (b.avoid ? ' disabled' : '') + '><span><strong>' + esc(b.name) + '</strong><br><span class="muted">' + esc(b.address) + '</span><span class="tags">' + (b.avoid ? '<span class="tag no">Don\u2019t go</span>' : h.state === 'closed' ? '<span class="tag no">' + esc(h.why) + '</span>' : h.state === 'unknown' ? '<span class="tag unk">Hours: Unknown</span>' : '') + '</span></span><span class="muted">' + (b.avoid || cost.get(b.id) == null ? '' : 'about +' + Math.max(1, Math.round(cost.get(b.id) / 60)) + ' min') + '</span></button>'; }).join('') || '<div class="empty"><p>' + (q ? 'No match. Add it as a new business.' : 'Every business is already on this round.') + '</p></div>';
        qa('[data-pick]').forEach(x => x.onclick = () => {
          const b = biz(x.dataset.pick), l = S.get('lists', lid), closed = E.hoursOn(b, r.date).state === 'closed'; close();
          change(b.name + (perm ? ' added to ' + l.name + ' for good' : ' added to this round'), () => {
            if (perm && !l.stops.includes(b.id)) S.put('lists', Object.assign({}, l, { stops: l.stops.concat(b.id) }), true);
            const n = structuredClone(run()); n.removed = n.removed.filter(i => i !== b.id); const covered = n.lists.some(i => (S.get('lists', i) || { stops: [] }).stops.includes(b.id));
            if (!covered && !n.added.includes(b.id)) n.added.push(b.id); if (closed && !n.force.includes(b.id)) n.force.push(b.id); S.put('runs', n, true);
          });
        });
      }; rows();
      $q('#f-q').oninput = e => { q = e.target.value.trim().toLowerCase(); rows(); };
      qa('[data-p]').forEach(x => x.onclick = () => { perm = x.dataset.p === '1'; qa('[data-p]').forEach(y => y.setAttribute('aria-pressed', y === x)); $q('[data-lid]').hidden = !perm; });
      $q('#f-lid').onchange = e => { lid = e.target.value; };
      $q('[data-new]').onclick = () => { const name = $q('#f-q').value.trim(); close(); openBiz(null, { name, addTo: true, list: perm ? lid : null }); };
    });
  }

  function moreFor(id) {
    const m = model(), b = biz(id), on = m.r.lists.map(l => S.get('lists', l)).filter(l => l && l.stops.includes(id)), i = m.stops.findIndex(x => x.id === id), L = lists(), names = on.map(l => l.name).join(' and ');
    dialog(b.name, '<div class="row"><button class="btn grow" type="button" data-mv="-1"' + (i ? '' : ' disabled') + '>Move earlier</button><button class="btn grow" type="button" data-mv="1"' + (i < m.stops.length - 1 ? '' : ' disabled') + '>Move later</button></div>'
      + '<button class="btn" type="button" data-t="once">Take off this round only</button>'
      + (on.length ? '<button class="btn" type="button" data-t="good">Take off ' + esc(names) + ' for good</button>' : L.length ? '<div class="fld"><label for="f-keep">Keep this one-off for good on</label><div class="row" style="flex-wrap:nowrap"><select id="f-keep">' + L.map(l => '<option value="' + esc(l.id) + '">' + esc(l.name) + '</option>').join('') + '</select><button class="btn" type="button" data-t="keep">Keep</button></div></div>' : '')
      + '<button class="btn bad" type="button" data-t="avoid">' + I('ban') + 'Mark don\u2019t go</button><button class="text" type="button" data-t="open">Open details</button>', '', ({ q, qa, close }) => {
        qa('[data-mv]').forEach(x => x.onclick = () => { close(); const o = m.stops.map(s => s.id), j = i + +x.dataset.mv; [o[i], o[j]] = [o[j], o[i]]; const go = m.s.go; change('Moved', () => { const n = structuredClone(run()); n.order = o; n.sort = 'manual'; n.plan = planKey(n, go); S.put('runs', n, true); }); });
        qa('[data-t]').forEach(x => x.onclick = () => {
          const t = x.dataset.t, keep = q('#f-keep') && q('#f-keep').value; close(); if (t === 'open') return openBiz(id);
          if (t === 'avoid') return dialog('Don\u2019t go to ' + b.name, '<label class="fld">Why? Everyone sees this as the warning<input id="f-r" placeholder="Asked us not to come back"></label>', '<button class="btn bad" type="submit">Mark don\u2019t go</button>', h => { h.q('#f-r').focus(); h.d._submit = () => { const w = h.q('#f-r').value.trim(); h.close(); change(b.name + ' marked don\u2019t go', () => S.put('biz', Object.assign({}, biz(id), { avoid: true, avoidWhy: w }), true)); }; });
          change(b.name + (t === 'once' ? ' taken off this round' : t === 'good' ? ' taken off ' + names + ' for good' : ' kept on ' + S.get('lists', keep).name), () => {
            const n = structuredClone(run());
            if (t === 'once') { if (on.length) n.removed.push(id); n.added = n.added.filter(y => y !== id); delete n.marks[id]; }
            if (t === 'good') { for (const l of on) S.put('lists', Object.assign({}, l, { stops: l.stops.filter(y => y !== id) }), true); n.added = n.added.filter(y => y !== id); delete n.marks[id]; }
            if (t === 'keep') { const l = S.get('lists', keep); if (!l.stops.includes(id)) S.put('lists', Object.assign({}, l, { stops: l.stops.concat(id) }), true); }
            S.put('runs', n, true);
          });
        });
      });
  }

  function mark(id, s, on) {
    const b = biz(id), day = E.dow(ui.date), k = E.DAYS[day], n = structuredClone(run());
    if (on) n.marks[id] = { note: (n.marks[id] || {}).note || '', s, at: ui.date === today() ? nowMin() : null, n: Math.max(0, ...Object.values(n.marks).map(x => x.n || 0)) + 1 }; else delete n.marks[id];
    // a stop checked out of turn moves up behind the other checked ones, so the rest still reads top to bottom
    const o = model().stops.map(x => x.id), done = marksInOrder(n).filter(x => o.includes(x)); n.order = done.concat(o.filter(x => !n.marks[x]));
    if (o.join() === n.order.join() || n.sort === 'manual') n.plan = planKey(n, sort(n).go); else n.plan = '';
    S.put('runs', n);
    if (on && s === 'closed' && E.hoursOn(b, ui.date).state !== 'closed') toast('Marked closed', [['Closed every ' + E.DAY_NAMES[day], () => change(b.name + ' closed on ' + E.DAY_NAMES[day] + 's', () => { const h = Object.assign(Object.fromEntries(E.DAYS.map(d => [d, null])), b.hours || {}); h[k] = []; S.put('biz', Object.assign({}, biz(id), { hours: h, hoursSource: b.hoursSource || 'entered by you' }), true); })]]);
  }

  function wholeRoute() {
    const m = model(), left = m.stops.filter(b => !m.r.marks[b.id]), touch = matchMedia('(pointer:coarse)').matches, st = startOf(m.r), any = m.stops.some(b => m.r.marks[b.id]);
    const body = () => { const app = S.prefs.app, links = E.routeLinks(app, any ? null : st, left, backOf(m.r) ? st : null); return '<div>' + seg() + '</div>' + (links.length > 1 ? '<p>' + (app === 'apple' ? 'Apple Maps' : 'Google Maps') + ' takes up to ' + (app === 'apple' ? 15 : 10) + ' stops at once here, so this round opens in ' + links.length + ' parts.</p>' : '') + links.map((l, i) => '<a class="btn go" target="_blank" rel="noopener" href="' + esc(l.url) + '">' + I('nav') + (links.length > 1 ? 'Part ' + (i + 1) + ': ' : 'Open ') + (l.from > left.length ? 'drive back' : 'stops ' + l.from + ' to ' + l.to) + '</a>').join('') + (app === 'google' && touch && links.some(l => l.to - l.from > 3) ? '<p class="muted">Needs the Google Maps app. A phone browser only keeps the first 3 in-between stops.</p>' : '') + (app === 'apple' ? '<p class="muted">Opening a whole route needs iOS 18.4, macOS 15.4 or later. The Go button on each stop works either way.</p>' : ''); };
    if (!left.length) return toast('Every stop is already checked off');
    dialog('Send route to maps', '<div data-b style="display:grid;gap:14px">' + body() + '</div>', '', ({ q }) => { q('[data-b]').addEventListener('click', e => { const a = e.target.closest('[data-app]'); if (a) { e.stopPropagation(); S.setPref('app', a.dataset.app); q('[data-b]').innerHTML = body(); paint(); } }); });
  }

  function startBox(forSpace, s, title) { // edits the location's defaults, or this round only
    const r = run(), cur = forSpace ? s : null, st = Object.assign({ label: '', address: '', lat: null, lng: null }, (forSpace ? s.start : startOf(r)) || {}), lv = forSpace ? s.leave : r.leave || space().leave, bk = forSpace ? s.back !== false : backOf(r);
    dialog(title || 'Start of this round', (cur ? '<label class="fld">Location name<input id="f-sname" value="' + esc(s.name) + '"></label>' : '') + '<label class="fld">Call the starting point<input id="f-label" value="' + esc(st.label) + '" placeholder="Office"></label>' + addressField(st.address, 'Starting address') + (!DEMO && navigator.geolocation ? '<button class="text" type="button" data-here>Use where I am now</button>' : '') + '<div><div class="pickmap"></div><p class="muted" data-pin style="font-size:14px;margin-top:5px"></p></div><div class="two"><label class="fld">Leave at<input type="time" id="f-leave" value="' + esc(lv) + '"></label>' + (cur ? '<label class="fld">Usual minutes per stop<input type="number" id="f-mins" min="1" max="600" inputmode="numeric" value="' + esc(s.stay) + '"></label>' : '') + '</div><label class="check"><input type="checkbox" id="f-back"' + (bk ? ' checked' : '') + '>Return to the start at the end</label>' + (cur ? '' : '<label class="check"><input type="checkbox" id="f-always"' + (space().start ? '' : ' checked') + '>Use this for every round</label>'),
      '<button class="btn main" type="submit">Save</button>' + (cur && S.data.spaces.length > 1 && S.get('spaces', s.id) ? '<button class="text bad" type="button" data-delspace style="margin-inline-start:auto">Delete location</button>' : ''), h => {
        const { q, close, d } = h, show = pinMap(h, st); finder(h, { pick: g => { st.lat = g.lat; st.lng = g.lng; q('#f-address').value = g.address; show(); } });
        if (q('[data-here]')) q('[data-here]').onclick = () => navigator.geolocation.getCurrentPosition(p => { st.lat = p.coords.latitude; st.lng = p.coords.longitude; q('#f-address').value = ''; if (!q('#f-label').value) q('#f-label').value = 'Where I was'; show(); }, () => toast('Your location isn\u2019t available. Check the permission for this site.'), { enableHighAccuracy: true, timeout: 12000 });
        if (q('[data-delspace]')) q('[data-delspace]').onclick = () => { close(); confirmBox('Delete ' + s.name + '?', 'This removes its businesses, set lists and visits.', 'Delete location', () => change(s.name + ' deleted', () => { for (const c of ['biz', 'lists', 'runs']) for (const x of S.data[c].filter(y => y.space === s.id)) S.del(c, x.id, true); S.del('spaces', s.id, true); })); };
        d._submit = async () => {
          const typed = q('#f-address').value.trim();
          if (typed && st.lat == null) { toast('Finding that address\u2026'); try { const g = await Find.address(typed); if (g) { st.lat = g.lat; st.lng = g.lng; } } catch (e) {} if (st.lat == null) return toast('Couldn\u2019t find that address. Press Find or tap the map.'); }
          const start = st.lat == null ? null : { label: q('#f-label').value.trim(), address: typed, lat: st.lat, lng: st.lng }, leave = q('#f-leave').value || '09:00', back = q('#f-back').checked, always = cur || q('#f-always').checked; let id = null;
          if (always) { const n = Object.assign({}, cur ? s : space(), { start, leave, back }); if (cur) { n.name = q('#f-sname').value.trim() || s.name || 'Location'; n.stay = Math.max(1, +q('#f-mins').value || 10); } S.put('spaces', n, true); id = n.id; }
          if (cur) S.setPref('space', id); else { const n = structuredClone(run()); Object.assign(n, always ? { from: null, leave: null, back: null } : { from: start, leave, back }); S.put('runs', n, true); }
          close(); S.emit();
        };
      });
  }

  function listBox(id) {
    const l = id ? S.get('lists', id) : null;
    dialog(l ? 'Rename or delete' : 'New set list', '<label class="fld">Area or city<input id="f-ln" value="' + esc(l ? l.name : '') + '" placeholder="North side"></label>', '<button class="btn main" type="submit">' + (l ? 'Save' : 'Make list') + '</button>' + (l ? '<button class="text bad" type="button" data-del style="margin-inline-start:auto">Delete list</button>' : ''), ({ q, d, close }) => {
      q('#f-ln').focus(); if (l) q('[data-del]').onclick = () => { close(); change(l.name + ' deleted. Its businesses are still saved', () => S.del('lists', l.id, true)); };
      d._submit = () => { const name = q('#f-ln').value.trim(); if (!name) return; close(); const n = l ? Object.assign({}, l, { name }) : { id: S.uid(), space: space().id, name, stops: [] }; S.put('lists', n); if (!l && mine('biz').length) fillBox(n.id); };
    });
  }
  function fillBox(lid) {
    const l = S.get('lists', lid), pick = new Set(l.stops), all = mine('biz').filter(b => !b.avoid || pick.has(b.id)).sort(byName);
    dialog('Stops on ' + l.name, '<div><label class="sr" for="f-q">Search</label><input id="f-q" type="search" placeholder="Search by name, city or type" autocomplete="off"></div><div data-rows></div>', '<button class="btn main" type="submit">Save list</button>', ({ q, d, close }) => {
      const rows = () => { const t = q('#f-q').value.trim().toLowerCase(); q('[data-rows]').innerHTML = all.filter(b => !t || E.match(t, b, onLists(b))).map(b => '<label class="check" style="padding:4px 0;border-top:1px solid var(--line)"><input type="checkbox" data-c="' + esc(b.id) + '"' + (pick.has(b.id) ? ' checked' : '') + '><span>' + esc(b.name) + '<br><span class="muted" style="font-weight:400">' + esc(b.address) + '</span></span></label>').join('') || '<p class="muted">No businesses to add yet.</p>'; }; rows();
      q('#f-q').oninput = rows; q('[data-rows]').onchange = e => { const i = e.target.dataset.c; if (e.target.checked) pick.add(i); else pick.delete(i); };
      d._submit = () => { close(); change(l.name + ' saved with ' + plural(pick.size, 'stop'), () => S.put('lists', Object.assign({}, S.get('lists', lid), { stops: [...pick] }), true)); };
    });
  }

  // ---------- spreadsheet ----------
  function loadScript(src) { return new Promise((ok, no) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = () => no(new Error(src)); document.head.append(s); }); }
  function importBox() {
    dialog('Import spreadsheet', '<label class="fld">Excel, CSV or Dream100 file<input type="file" id="f-file" accept=".xlsx,.csv,.tsv,.txt,.json,application/json"></label><label class="fld">Or copy the rows, headings included, and paste them here<textarea id="f-paste"></textarea></label><div data-tabs></div><div data-map></div>', '<button class="btn main" type="submit" disabled>Import</button>', h => {
      const { q, qa, d, close } = h, go = q('[type=submit]'); let rows = null, map = {};
      const show = () => {
        const head = rows[0].map((x, i) => String(x || '').trim() || 'Column ' + (i + 1)); map = E.guessColumns(rows[0]);
        q('[data-map]').innerHTML = '<div style="display:grid;gap:14px"><h3>Match your columns</h3><div class="two">' + E.FIELDS.map(f => '<label class="fld">' + f[1] + '<select data-f="' + f[0] + '"><option value="">Not in my sheet</option>' + head.map((x, i) => '<option value="' + i + '"' + (map[f[0]] === i ? ' selected' : '') + '>' + esc(x) + '</option>').join('') + '</select></label>').join('') + '</div><label class="check"><input type="checkbox" id="f-mk" checked>Make a set list for each area or city</label><div data-pre></div></div>'; pre();
        qa('[data-f]').forEach(s => s.onchange = () => { map[s.dataset.f] = s.value === '' ? null : +s.value; pre(); });
      };
      const pre = () => { const out = E.rowsToBusinesses(rows, map), ok = out.length > 0 && (map.name != null || map.address != null); go.disabled = !ok; go.textContent = ok ? 'Import ' + plural(out.length, 'business', 'businesses') : 'Import';
        q('[data-pre]').innerHTML = ok ? '<h3>First rows</h3><div class="box" style="border:1px solid var(--line);margin-top:8px">' + out.slice(0, 3).map(b => '<div class="biz' + (b.avoid ? ' avoid' : '') + '" style="cursor:default"><span><strong>' + esc(b.name) + '</strong><br><span class="muted">' + esc(b.address || 'No address') + '</span><br>Hours: ' + esc(E.hoursText(b.hours)) + '</span><span>' + (b.avoid ? '<span class="tag no">Don\u2019t go</span>' : esc(b.area)) + '</span></div>').join('') + '</div><p class="muted" style="margin-top:8px">' + out.filter(b => b.avoid).length + ' marked don\u2019t go, ' + out.filter(b => !b.hours).length + ' with hours unknown.</p>' : '<p class="warn">Pick which column holds the business name.</p>'; };
      const use = r => { rows = r.filter(x => x.some(c => String(c == null ? '' : c).trim())); if (rows.length < 2) { rows = null; q('[data-map]').innerHTML = '<p class="warn">That has no rows under the headings.</p>'; go.disabled = true; } else { rows = rows.slice(E.findHead(rows)); show(); } };
      // A workbook with a tab per area: read them all, and let the tab name be the set list
      const joined = tabs => { const head = [], rowsOut = []; for (const t of tabs) { const at = t.rows[0].map(x => { const n = String(x == null ? '' : x).trim(); let i = head.findIndex(y => y.toLowerCase() === n.toLowerCase()); if (i < 0) i = head.push(n) - 1; return i; }); for (const r of t.rows.slice(1)) { const o = []; r.forEach((c, i) => { if (at[i] != null) o[at[i]] = c; }); o.tab = t.name; rowsOut.push(o); } } const col = head.push('Tab name') - 1; rowsOut.forEach(o => { o[col] = o.tab; for (let i = 0; i < col; i++) if (o[i] === undefined) o[i] = null; }); return [head].concat(rowsOut); };
      const sheets = tabs => {
        tabs.forEach(t => { t.rows = t.rows.slice(E.findHead(t.rows)); }); const same = tabs.length > 1 && new Set(tabs.map(t => t.rows[0].map(x => String(x || '').toLowerCase().trim()).slice(0, 2).join())).size === 1; q('[data-tabs]').innerHTML = tabs.length < 2 ? '' : '<label class="fld">Which tab?<select id="f-tab"><option value="all">All ' + tabs.length + ' tabs, one set list each</option>' + tabs.map((t, i) => '<option value="' + i + '"' + (!same && !i ? ' selected' : '') + '>' + esc(t.name) + ' (' + plural(t.rows.length - 1, 'row') + ')</option>').join('') + '</select></label>';
        const pick = v => { use(v === 'all' ? joined(tabs) : (tabs[v] || { rows: [] }).rows); if (v === 'all' && rows) { map.area = rows[0].length - 1; q('[data-f=area]').value = map.area; pre(); } };
        if (tabs.length > 1) { q('#f-tab').onchange = e => pick(e.target.value); pick(q('#f-tab').value); } else pick(0);
      };
      q('#f-file').onchange = async e => { const f = e.target.files[0]; if (!f) return; q('[data-map]').innerHTML = '<p>Reading\u2026</p>';
        try { if (/\.json$/i.test(f.name) || f.type === 'application/json') { const x = JSON.parse(await f.text()); close(); return loadSaved(x); } if (/\.xlsx$/i.test(f.name)) { if (!window.readXlsxFile) await loadScript('vendor/read-excel-file.min.js'); const tabs = (await window.readXlsxFile(f)).map(t => ({ name: t.sheet, rows: t.data.map(r => r.map(c => c instanceof Date ? E.isoDate(c) : c)).filter(r => r.some(c => String(c == null ? '' : c).trim())) })).filter(t => t.rows.length > 1); sheets(tabs); } else use(E.parseDelimited(await f.text())); }
        catch (err) { q('[data-map]').innerHTML = '<p class="warn">That file couldn\u2019t be read. Save it as .xlsx or CSV and try again, or paste the rows.</p>'; } };
      q('#f-paste').oninput = e => { if (e.target.value.trim()) use(E.parseDelimited(e.target.value)); };
      d._submit = () => { if (!rows || go.disabled) return; const mk = q('#f-mk').checked, out = E.rowsToBusinesses(rows, map); close(); bring(out, mk); };
    });
  }
  const norm = s => String(s || '').toLowerCase().replace(/[^a-z0-9]/g, '');
  function bring(out, makeLists) {
    let added = 0, same = 0; const have = new Map(mine('biz').map(b => [norm(b.name) + '|' + norm(b.address), b]));
    const undo = S.act(() => {
      const L = new Map(lists().map(l => [norm(l.name), structuredClone(l)]));
      for (const x of out) {
        const key = norm(x.name) + '|' + norm(x.address); let b = have.get(key); const area = x.area; delete x.area;
        if (b) { same++; const n = Object.assign({}, b); for (const f of ['type', 'phone', 'contact', 'website', 'notes']) if (!n[f] && x[f]) n[f] = x[f]; if (x.log && x.log.length && !(n.log || []).length) n.log = x.log; if (!n.hours && x.hours) { n.hours = x.hours; n.hoursSource = x.hoursSource; } S.put('biz', n, true); }
        else { added++; b = Object.assign({ id: S.uid(), space: space().id, closedDates: [], avoidWhy: '', stay: '', hoursChecked: '', lat: null, lng: null }, x); have.set(key, b); S.put('biz', b, true); }
        if (makeLists && area && !b.avoid) { const k = norm(area); if (!L.has(k)) L.set(k, { id: S.uid(), space: space().id, name: area, stops: [] }); const l = L.get(k); if (!l.stops.includes(b.id)) l.stops.push(b.id); }
      }
      if (makeLists) for (const l of L.values()) S.put('lists', l, true);
    });
    ui.tab = 'biz'; paint(); toast(plural(added, 'business', 'businesses') + ' imported' + (same ? ', ' + same + ' already here' : ''), [['Undo', undo]]); Geo.run();
  }
  // Finds a pin for every business that has an address but no place on the map
  const Geo = {
    on: false, left: 0, total: 0, down: false,
    async run() {
      if (Geo.on || DEMO) return; Geo.on = true; Geo.down = false; let fails = 0; const todo = () => mine('biz').filter(b => !hasPin(b) && b.address && b.geo !== 'none'); Geo.total = todo().length;
      for (let b; (b = todo()[0]);) {
        Geo.left = todo().length; if (ui.tab === 'biz') paintBiz(); let g = null;
        try { g = await Find.address(b.address); fails = 0; } catch (e) { if (++fails > 1) { Geo.down = true; break; } continue; }
        const n = biz(b.id); if (n && n.address === b.address) S.put('biz', Object.assign({}, n, g ? { lat: g.lat, lng: g.lng, geo: 'ok' } : { geo: 'none' }), true);
      }
      Geo.on = false; Geo.left = 0; S.emit();
    }
  };
  function geoNote() {
    const none = mine('biz').filter(b => !hasPin(b)), miss = none.filter(b => b.geo === 'none' || !b.address).length;
    if (Geo.on && Geo.left) return '<div class="panel" role="status"><p>Finding addresses on the map: ' + (Geo.total - Geo.left) + ' of ' + Geo.total + '</p><div class="prog"><i style="width:' + Math.round(100 * (Geo.total - Geo.left) / Math.max(1, Geo.total)) + '%"></i></div></div>';
    if (Geo.down && none.length) return '<div class="notice red" style="margin:0">Address lookup stopped because the service didn\u2019t answer.<button class="text" data-do="geo">Try again</button></div>';
    return miss ? '<div class="notice red" style="margin:0">' + plural(miss, 'business', 'businesses') + ' couldn\u2019t be placed on the map.<button class="text" data-filter="nopin">Show them</button></div>' : '';
  }

  async function saveFile(name, text, type) {
    if (window.claude && window.claude.use) try { const dl = await window.claude.use('downloads'); if (dl) { await dl.download({ filename: name, content: text, mimeType: type }); return; } } catch (e) {}
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([text], { type })); a.download = name; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 5000);
  }
  function loadSaved(x) {
    if (!x || x.app !== 'dream100' || !S.COLS.every(c => Array.isArray(x[c]))) return toast('That isn\u2019t a Dream100 file');
    const undo = S.act(() => { const mineEmpty = !mine('biz').length && !mine('lists').length ? space() : null; for (const c of S.COLS) for (const o of x[c]) if (o && typeof o.id === 'string') S.put(c, o, true); if (x.spaces[0]) S.setPref('space', x.spaces[0].id); if (mineEmpty && x.spaces[0] && mineEmpty.id !== x.spaces[0].id) S.del('spaces', mineEmpty.id, true); });
    ui.tab = 'day'; paint(); plan(); Geo.run(); scrollTo(0, 0); toast(plural(x.biz.length, 'business', 'businesses') + ' and ' + plural(x.lists.length, 'set list') + ' loaded', [['Undo', undo]]);
  }
  function restoreBox() {
    dialog('Restore backup', '<label class="fld">Backup file<input type="file" id="f-file" accept=".json"></label><p>Businesses, lists and visits in the backup are added. Anything here with the same record is replaced.</p>', '<button class="btn main" type="submit">Restore</button>', ({ q, d, close }) => {
      d._submit = async () => { const f = q('#f-file').files[0]; if (!f) return toast('Pick the backup file first');
        try { const x = JSON.parse(await f.text()); close(); loadSaved(x); } catch (e) { toast('That isn\u2019t a Dream100 file'); } };
    });
  }

  function searchBox() {
    const r = run(), inRound = new Set(sort(r).go.map(b => b.id));
    dialog('Search', '<div><label class="sr" for="f-find">Search</label><input id="f-find" type="search" placeholder="Name, street, city, phone or a word from your notes" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="search"></div><div data-hits></div>', '', ({ q, d, close }) => {
      const field = q('#f-find'), hits = q('[data-hits]'); let first = null;
      const draw = () => {
        const t = field.value.trim(), all = mine('biz'), got = t ? all.map(b => [E.match(t, b, onLists(b)), b]).filter(x => x[0]).sort((x, y) => y[0] - x[0] || (x[1].avoid ? 1 : 0) - (y[1].avoid ? 1 : 0) || byName(x[1], y[1])).slice(0, 30).map(x => x[1]) : all.filter(b => !b.avoid).sort((x, y) => { const p = lastVisit(x.id), z = lastVisit(y.id); return p < z ? 1 : p > z ? -1 : byName(x, y); }).slice(0, 8);
        first = t ? got[0] : null;
        hits.innerHTML = (t ? '' : '<p class="muted" style="margin-bottom:8px">Seen most recently</p>') + (got.map(b => {
          const h = E.hoursOn(b, ui.date), n = t && E.match(t, Object.assign({}, b, { notes: '', log: [] }), onLists(b)) === 0 ? diary(b).concat({ d: '', l: 'Good to know', t: b.notes }).find(x => E.match(t, { name: x.t }) > 0) : null;
          return '<div class="hit' + (b.avoid ? ' avoid' : '') + '"><button type="button" class="hitname" data-open="' + esc(b.id) + '"><strong>' + esc(b.name) + '</strong>' + (b.aka ? ' <span class="muted">(' + esc(b.aka) + ')</span>' : '') + '<br><span class="muted">' + esc(b.address || 'No address') + '</span></button><div class="row" style="gap:6px">' + (b.avoid ? '<span class="tag no">' + I('ban') + 'Don\u2019t go</span><span>' + esc(b.avoidWhy) + '</span>' : (onLists(b) ? lists().filter(l => l.stops.includes(b.id)).map(l => '<span class="tag">' + esc(l.name) + '</span>').join('') : '<span class="tag">On no list</span>') + (h.state === 'unknown' ? '<span class="tag unk">Hours: Unknown</span>' : '<span class="tag">' + (h.state === 'closed' ? h.why : E.spansText(h.spans)) + '</span>')) + '</div>' + (n ? '<p class="last"><b>' + (n.d ? longDate(n.d) : esc(n.l)) + ':</b> ' + esc(n.t) + '</p>' : '')
            + (b.avoid ? '' : '<div class="row"><a class="btn go small" target="_blank" rel="noopener" href="' + esc(E.goLink(S.prefs.app, b)) + '">' + I('nav') + 'Go</a>' + (b.phone ? '<a class="btn small" href="tel:' + esc(b.phone.replace(/[^\d+]/g, '')) + '">' + I('phone') + esc(b.phone) + '</a>' : '') + (inRound.has(b.id) ? '<span class="muted">On this round</span>' : '<button type="button" class="btn small" data-addone="' + esc(b.id) + '">' + I('plus') + 'Add to ' + (ui.date === today() ? 'today' : E.shortDate(ui.date)) + '</button>') + '</div>') + '</div>';
        }).join('') || '<div class="empty"><p>Nothing matches \u201c' + esc(t) + '\u201d.</p><button type="button" class="btn" data-newone>' + I('plus') + 'Add it as a new business</button></div>');
      };
      field.oninput = draw; draw(); field.focus();
      hits.addEventListener('click', e => { const o = e.target.closest('[data-open]'), a = e.target.closest('[data-addone]'), n = e.target.closest('[data-newone]'); if (o) { close(); openBiz(o.dataset.open); } else if (a) { close(); oneOff(a.dataset.addone); } else if (n) { const t = field.value.trim(); close(); openBiz(null, { name: t }); } });
      d._submit = () => { if (first) { close(); openBiz(first.id); } };
    });
  }
  function oneOff(id) {
    const b = biz(id), closed = E.hoursOn(b, ui.date).state === 'closed'; ui.tab = 'day'; ui.sel = id;
    change(b.name + ' added to ' + (ui.date === today() ? 'today' : E.shortDate(ui.date)) + (closed ? '. It\u2019s closed that day' : ''), () => { const n = structuredClone(run()); n.removed = n.removed.filter(i => i !== id); if (!n.lists.some(i => (S.get('lists', i) || { stops: [] }).stops.includes(id)) && !n.added.includes(id)) n.added.push(id); if (closed) n.force.push(id); S.put('runs', n, true); });
  }

  const DO = {
    search: searchBox,
    newbiz: () => openBiz(), import: importBox, sample: () => { ui.date = window.D100_SAMPLE.load(S) || ui.date; paint(); plan(); scrollTo(0, 0); }, addstop: addStop, whole: wholeRoute, start: () => startBox(false), newlist: () => listBox(), retry: () => { Drive.retry(); pathFor = ''; plan(true); }, geo: () => Geo.run(),
    editspace: () => startBox(true, space(), 'Edit location'), newspace: () => startBox(true, { id: S.uid(), name: '', start: null, stay: 10, leave: '09:00', back: true }, 'New location'), restore: restoreBox,
    backup: () => saveFile('dream100-backup-' + today() + '.json', JSON.stringify(Object.assign({ app: 'dream100' }, S.data)), 'application/json'),
    csv: () => saveFile('dream100-businesses.csv', '\ufeff' + E.toCsv([['Business name', 'Address', 'Set lists', 'Type', 'Phone', 'Contact', 'Website', 'Hours', 'Hours source', 'Treat boxes', 'Refers us', "Don't go", 'Why', 'Last visit', 'Good to know', 'Latest note']].concat(mine('biz').sort(byName).map(b => [b.name, b.address, lists().filter(l => l.stops.includes(b.id)).map(l => l.name).join('; '), b.type, b.phone, b.contact, b.website, E.hoursText(b.hours), b.hoursSource, boxes(b), b.refers ? 'yes' : '', b.avoid ? 'yes' : '', b.avoidWhy, lastVisit(b.id), b.notes, (diary(b).find(x => x.t) || {}).t || '']))), 'text/csv')
  };
  document.addEventListener('click', e => {
    const x = e.target.closest('[data-tab],[data-day],[data-list],[data-do],[data-app],[data-sort],[data-force],[data-back],[data-biz],[data-more],[data-filter],[data-off],[data-planlist],[data-fill],[data-rename],[data-goto],[data-cloud]'); if (!x || x.closest('dialog')) return; const a = x.dataset;
    if (a.tab) { clearTimeout(toastT); toastEl.replaceChildren(); ui.tab = a.tab; try { history.replaceState(null, '', '#' + a.tab); } catch (err) {} paint(); if (a.tab === 'day') plan(); $('main').scrollTop = 0; scrollTo(0, 0); }
    else if (a.day) { ui.date = E.addDays(ui.date, +a.day); ui.sel = null; paint(); plan(); }
    else if (a.list) edit(r => { r.lists = r.lists.includes(a.list) ? r.lists.filter(i => i !== a.list) : r.lists.concat(a.list); });
    else if (a.do) DO[a.do] && DO[a.do](); else if (a.app) { S.setPref('app', a.app); paint(); }
    else if (a.sort) edit(r => { r.sort = a.sort; r.plan = ''; });
    else if (a.force) edit(r => { r.force.push(a.force); }); else if (a.back) edit(r => { r.removed = r.removed.filter(i => i !== a.back); });
    else if (a.more) moreFor(a.more); else if (a.filter) { ui.filter = a.filter; paintBiz(); }
    else if (a.off) { const l = S.get('lists', a.off), b = biz(a.id); change(b.name + ' taken off ' + l.name + ' for good', () => S.put('lists', Object.assign({}, l, { stops: l.stops.filter(i => i !== a.id) }), true)); }
    else if (a.planlist) { ui.tab = 'day'; ui.date = today(); edit(r => { if (!r.lists.includes(a.planlist)) r.lists.push(a.planlist); }); paint(); }
    else if (a.fill) fillBox(a.fill); else if (a.rename) listBox(a.rename); else if (a.goto) { ui.tab = 'day'; ui.date = a.goto; paint(); plan(); }
    else if (a.cloud) S.cloud && S.cloud.act(a.cloud, { toast, dialog, esc, space, confirmBox }); else if (a.biz) openBiz(a.biz);
  });
  document.addEventListener('change', e => {
    const t = e.target; if (t.closest('dialog')) return;
    if (t.dataset.mark) mark(t.dataset.id, t.dataset.mark, t.checked);
    else if (t.dataset.note) { const n = structuredClone(run()), k = n.marks[t.dataset.note]; if (k) { k.note = t.value.trim(); S.put('runs', n); } }
    else if (t.id === 'date' && t.value) { ui.date = t.value; ui.sel = null; paint(); plan(); }
    else if (t.id === 'space') { if (t.value === '+') { paint(); DO.newspace(); } else { S.setPref('space', t.value); ui.sel = null; paint(); plan(); Geo.run(); } }
  });
  document.addEventListener('input', e => { if (e.target.id === 'q') { ui.q = e.target.value; put($('bizrows'), rowsHtml(bizRows())); } });
  document.addEventListener('keydown', e => { if (document.querySelector('dialog[open]')) return; const typing = /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName); if ((e.key === '/' && !typing) || ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k')) { e.preventDefault(); searchBox(); } });
  addEventListener('hashchange', () => { const t = location.hash.slice(1); if (TABS.some(x => x[0] === t) && t !== ui.tab) { ui.tab = t; paint(); plan(); } });
  addEventListener('online', () => { Drive.retry(); plan(); Geo.run(); });
  // A phone left open overnight should wake up on the new day
  let seenDay = today(); document.addEventListener('visibilitychange', () => { if (!document.hidden && today() !== seenDay) { if (ui.date === seenDay) ui.date = today(); seenDay = today(); paint(); plan(); } });

  S.on(() => { paint(); plan(); });
  window.App = { ui, plan, Geo, toast };
  if (window.D100_BOOT) window.D100_BOOT(S, ui);
  paint(); plan(); Geo.run();
  if (window.Cloud) window.Cloud.start({ toast });
  if ('serviceWorker' in navigator && location.protocol === 'https:' && !DEMO) navigator.serviceWorker.register('sw.js').catch(() => {});
})();
