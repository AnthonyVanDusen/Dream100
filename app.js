/* Dream100 screens. */
(function () {
  'use strict';
  const E = window.Engine, S = window.Store, $ = id => document.getElementById(id), DEMO = !!window.D100_DEMO;
  const esc = v => String(v == null ? '' : v).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const PATHS = { star: '<path d="M12 3.500l2.600 5.500 6 .8-4.400 4.100 1.100 6L12 17l-5.300 2.900 1.100-6L3.400 9.800l6-.8z"/>', mic: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.500 11.500a6.500 6.500 0 0 0 13 0M12 18v3M8.500 21h7"/>', flag: '<path d="M6 21V4M6 5h11l-2.500 3.500L17 12H6"/>', box: '<path d="M4 8l8-4 8 4v9l-8 4-8-4zM4 8l8 4 8-4M12 12v9"/>', print: '<path d="M7 9V4h10v5M7 17H4V9h16v8h-3M7 14h10v6H7z"/>', send: '<path d="M12 15V4M8 8l4-4 4 4M5 13v7h14v-7"/>', folk: '<circle cx="12" cy="8" r="4"/><path d="M4 20c1-4 4-6 8-6s7 2 8 6"/>', fork: '<path d="M12 21v-7M12 14L5 7M12 14l7-7M5 12V7h5M14 7h5v5"/>',
    route: '<circle cx="6" cy="19" r="2.5"/><circle cx="18" cy="5" r="2.5"/><path d="M8.5 19H15a3.5 3.5 0 0 0 0-7H9a3.5 3.5 0 0 1 0-7h6.500"/>', shop: '<path d="M4 10v10h16V10M3 10l2-6h14l2 6zM10 20v-6h4v6"/>', list: '<path d="M9 6h12M9 12h12M9 18h12M4 6h.01M4 12h.01M4 18h.01"/>',
    past: '<path d="M3 12a9 9 0 1 0 3-6.700L3 8M3 3v5h5M12 7v5l3.500 2"/>', gear: '<path d="M4 7h10M18 7h2M4 17h2M10 17h10"/><circle cx="16" cy="7" r="2.200"/><circle cx="8" cy="17" r="2.200"/>', plus: '<path d="M12 5v14M5 12h14"/>', dots: '<path d="M5 12h.01M12 12h.01M19 12h.01" stroke-width="3.500"/>',
    x: '<path d="M6 6l12 12M18 6L6 18"/>', left: '<path d="M15 5l-7 7 7 7"/>', right: '<path d="M9 5l7 7-7 7"/>', cal: '<rect x="3.500" y="5" width="17" height="15.500" rx="2"/><path d="M3.500 10h17M8 3v4M16 3v4"/>', ban: '<circle cx="12" cy="12" r="9"/><path d="M5.700 5.700l12.600 12.600"/>', nav: '<path d="M12 3l7.500 18L12 17l-7.500 4z"/>',
    up: '<path d="M12 16V4M7 9l5-5 5 5M4 20h16"/>', cam: '<path d="M4 8h3.500L9 5.500h6L16.500 8H20a1 1 0 0 1 1 1v9.500a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1z"/><circle cx="12" cy="13.500" r="3.500"/>', check: '<path d="M5 12.500l4.500 4.500L19 7.500"/>', phone: '<path d="M6 3h3l2 5-2.500 1.500a12 12 0 0 0 6 6L16 13l5 2v3a3 3 0 0 1-3 3A15 15 0 0 1 3 6a3 3 0 0 1 3-3z"/>', big: '<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>', copy: '<rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V6a2 2 0 0 1 2-2h8"/>', love: '<path d="M12 20s-7.500-4.600-7.500-10.200A4.200 4.200 0 0 1 12 7.300a4.200 4.200 0 0 1 7.500 2.500C19.500 15.400 12 20 12 20z"/>', like: '<path d="M7 11v9H4v-9zM7 11l4-8a2.200 2.200 0 0 1 2.200 2.200V9H19a1.800 1.800 0 0 1 1.800 2.100l-1.200 7.200A2 2 0 0 1 17.600 20H7"/>', new: '<path d="M12 3l2.600 5.700 6.200.7-4.600 4.200 1.300 6.100L12 16.600l-5.500 3.100 1.300-6.100-4.600-4.200 6.200-.7z"/>', hate: '<circle cx="12" cy="12" r="9"/><path d="M8.500 16.500a4.500 4.500 0 0 1 7 0M9 9.500h.01M15 9.500h.01"/>', rec: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="3.500" fill="currentColor"/>', pin: '<path d="M12 21s-7-6.300-7-11.500a7 7 0 0 1 14 0C19 14.700 12 21 12 21z"/><circle cx="12" cy="9.500" r="2.500"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/>', bulb: '<path d="M9 18h6M10 21h4M8.500 15.500A6.500 6.500 0 1 1 15.500 15.500c-.6.5-.9 1.200-.9 2.500H9.400c0-1.300-.3-2-.9-2.500z"/>', down: '<path d="M5 9l7 7 7-7"/>', upp: '<path d="M5 15l7-7 7 7"/>'
  };
  const I = n => '<svg class="i" viewBox="0 0 24 24" aria-hidden="true">' + PATHS[n] + '</svg>';
  const plural = (n, w, p) => n + ' ' + (n === 1 ? w : p || w + 's');
  const TABS = [['day', 'Route', 'route'], ['biz', 'Businesses', 'shop'], ['lists', 'Lists', 'list'], ['past', 'Visits', 'past'], ['ideas', 'Ideas', 'bulb'], ['set', 'Settings', 'gear']];
  const ui = { tab: TABS.some(t => t[0] === location.hash.slice(1)) ? location.hash.slice(1) : 'day', date: E.isoDate(new Date()), sel: null, q: '', bf: null, busy: false, roads: true, place: null, big: false };
  const MOODS = [['love', 'Loves us'], ['like', 'Likes us'], ['new', 'New'], ['hate', 'Hates us']], MOOD = Object.fromEntries(MOODS), REASONS = ['Holiday', 'Construction', 'Weather', 'Short staffed or emergency', 'Lunch or closed early', 'Closed this day every week', 'Moved', 'Closed for good'];
  let map = null;

  // ---------- data helpers ----------
  const space = () => S.get('spaces', S.prefs.space) || S.data.spaces[0];
  const mine = col => S.data[col].filter(x => x.space === (space() || {}).id);
  const biz = id => S.get('biz', id), hasPin = b => b && typeof b.lat === 'number' && typeof b.lng === 'number';
  /* Lists sit in groups. A list can cover towns: a business with an address there lands on it by itself, unless somebody placed the
     business by hand. That placing is kept on the business (on), so two people adding places never overwrite each other's list. */
  const GROUPS = [['dogs', 'Dog places'], ['police', 'Police stations'], ['pets', 'Pet friendly places']];
  const AREAS = [['bixby', 'Bixby/Glenpool', ['Bixby', 'Glenpool']], ['ba', 'Broken Arrow/Coweta', ['Broken Arrow', 'Coweta']], ['catoosa', 'Catoosa/Verdigris/Inola', ['Catoosa', 'Verdigris', 'Inola']], ['tulsa', 'Tulsa', ['Tulsa']], ['jenks', 'Jenks', ['Jenks']], ['sand', 'Sand Springs/W Tulsa', ['Sand Springs', 'Prattville', 'West Tulsa']], ['owasso', 'Owasso', ['Owasso'], true]];
  const lists = () => mine('lists').sort((a, b) => (a.pos == null ? 999 : a.pos) - (b.pos == null ? 999 : b.pos) || a.name.localeCompare(b.name, undefined, { numeric: true }));
  const groups = () => { const g = (space() || {}).groups; return g && g.length ? g : GROUPS.map(x => ({ id: x[0], name: x[1] })); };
  const kindOf = b => b.kind || 'dogs', zoneOf = b => { const c = cityOf(b); return c === 'Tulsa' && hasPin(b) && E.westTulsa(b) ? 'West Tulsa' : c; };
  function homes(b, L) { // the lists a business is on
    L = L || lists(); if (b.on) { const on = b.on.filter(id => L.some(l => l.id === id)); if (on.length || !b.on.length) return on; }
    const z = zoneOf(b).toLowerCase(), k = kindOf(b), a = L.find(l => l.group === k && (l.towns || []).some(t => t.toLowerCase() === z));
    return (a ? [a.id] : []).concat(b.on ? [] : L.filter(l => l !== a && (l.stops || []).includes(b.id)).map(l => l.id));
  }
  const roster = () => { const L = lists(), M = new Map(L.map(l => [l.id, []])); for (const b of mine('biz')) for (const id of homes(b, L)) M.get(id).push(b); return M; };
  // Businesses that are only on lists that are switched off
  const asleep = () => { const L = lists(), off = new Set(L.filter(l => l.off).map(l => l.id)), out = new Set(); if (off.size) for (const b of mine('biz')) { const h = homes(b, L); if (h.length && h.every(id => off.has(id))) out.add(b.id); } return out; };
  const listName = id => { if (String(id).startsWith('g:')) { const g = groups().find(x => x.id === id.slice(2)); return g ? 'All ' + g.name[0].toLowerCase() + g.name.slice(1) : ''; } return (S.get('lists', id) || {}).name || ''; };
  const chosen = r => !!(r.lists.length || r.cities.length || r.moods.length), routeName = r => r.lists.map(listName).concat(r.cities, r.moods.map(m => MOOD[m])).filter(Boolean).join(', ');
  const cities = new Map(), cityOf = b => { const k = b.address || ''; if (!cities.has(k)) cities.set(k, E.cityOf(k) || 'No city'); return cities.get(k); };
  const seenBiz = id => mine('runs').some(r => r.marks[id] && r.marks[id].s === 'completed') || ((biz(id) || {}).log || []).length > 0;
  const moodOf = b => MOOD[b.mood] ? b.mood : seenBiz(b.id) ? 'like' : 'new', noGo = b => !!b.avoid || b.mood === 'hate', shutNow = (b, d) => { const c = b.check; return !c ? '' : c.s === 'closed' ? 'Closed for good' : c.s === 'temp' ? 'Closed for now' : c.s === 'today' && c.d === d ? 'Closed today' : ''; }, mainOf = b => {
    if (b.main != null) return b.main; // nobody has written one yet, so start from what is already known
    const line = String(b.notes || '').split('\n').map(x => x.trim()).find(x => x && !/^(sheet had|the sheet had|number in the sheet|backup tab|crossed out|marked |from the backup|moved)/i.test(x)) || '';
    return ((boxes(b) > 1 ? 'Bring ' + boxes(b) + ' treat boxes. ' : '') + line).trim().slice(0, 160);
  }, shelf = b => b.mood === 'hate' ? 'hate' : b.avoid ? 'no' : moodOf(b);
  const moodTag = b => { const m = shelf(b); return m === 'no' ? '<span class="tag no">' + I('ban') + 'Don\u2019t go</span>' : '<span class="tag m-' + m + '">' + I(m) + MOOD[m] + '</span>'; };
  const manager = () => !(S.cloud && S.cloud.user) || ((space() || {}).owners || []).includes(S.cloud.user.email);
  const byName = (a, b) => a.name.localeCompare(b.name, undefined, { numeric: true });
  const who = () => S.cloud && S.cloud.user ? S.cloud.user.uid : 'me';
  // ---------- who drives what ----------
  // Drivers go by email, so somebody can be put on a day before they have ever signed in
  const shared = () => !!(S.cloud && S.cloud.user), myKey = () => shared() ? S.cloud.user.email : 'me', emailOf = uid => (S.get('people', uid) || {}).e || (uid === who() ? myKey() : ''), uidOf = e => e === myKey() ? who() : (mine('people').find(p => p.e === e) || {}).id || '';
  const drivers = () => { const s = space() || {}, M = new Map(); for (const p of mine('people')) M.set(p.e, p.n); if (shared()) M.set(myKey(), S.cloud.user.name); for (const e of (s.emails || []).concat(s.owners || [], ...mine('plans').map(p => p.who || []))) if (!M.has(e)) M.set(e, ''); return [...M.keys()].filter(e => e !== 'me').sort((a, b) => a === myKey() ? -1 : b === myKey() ? 1 : a < b ? -1 : 1); };
  const fullName = e => (mine('people').find(p => p.e === e) || {}).n || (e === myKey() && shared() ? S.cloud.user.name : ''), callHim = e => { const n = fullName(e).replace(/@.*/, '').trim(); return n ? n.split(/\s+/)[0] : (x => x[0].toUpperCase() + x.slice(1))(String(e).split('@')[0]); };
  const nameOf = e => { const n = callHim(e), twins = drivers().filter(x => x !== e && callHim(x) === n); return twins.length ? fullName(e) || e : n; };
  const plansOn = d => mine('plans').filter(p => p.d === d && (String(p.list).startsWith('g:') || S.get('lists', p.list))).sort((a, b) => (a.at || 0) - (b.at || 0) || (a.id < b.id ? -1 : 1));
  const plannedFor = d => [...new Set(plansOn(d).filter(p => !(p.who || []).length || p.who.includes(myKey())).map(p => p.list))];
  // The split this person is part of, and which driver a business falls to. A place added since the split goes to whoever is closest.
  const splitOf = (d, list) => plansOn(d).find(p => p.list === list && p.half && p.half[myKey()]);
  function sideOf(p) {
    const at = new Map(), pins = []; for (const e of Object.keys(p.half).sort()) for (const id of p.half[e]) { at.set(id, e); const b = biz(id); if (hasPin(b)) pins.push([b, e]); }
    return b => { if (at.has(b.id)) return at.get(b.id); let low = Infinity, e = Object.keys(p.half).sort()[0]; if (hasPin(b)) for (const [x, y] of pins) { const d = E.haversine(x, b); if (d < low) { low = d; e = y; } } return e; };
  }
  const stopsOn = list => { const M = roster(), L = lists().filter(l => String(list).startsWith('g:') ? l.group === list.slice(2) && !l.off : l.id === list), O = new Map(); for (const l of L) for (const b of M.get(l.id)) if (!noGo(b)) O.set(b.id, b); return [...O.values()]; };
  function halve(L, d, W) { // W: the drivers. Whoever already checked places off keeps them
    const B = [...new Map(L.flatMap(id => stopsOn(id)).map(b => [b.id, b])).values()].filter(b => !shutNow(b, d) && E.hoursOn(b, d).state !== 'closed'), parts = E.split(B.filter(hasPin), W.length, space().start).map(x => x.map(b => b.id)), did = W.map(e => { const u = uidOf(e), r = u && S.get('runs', runId(d, u)); return new Set(r ? Object.keys(r.marks) : []); });
    const perms = a => a.length < 2 ? [a] : a.flatMap((x, i) => perms(a.slice(0, i).concat(a.slice(i + 1))).map(y => [x].concat(y))); let best = null, top = -1; for (const o of perms(W.map((_, i) => i))) { const n = o.reduce((s, part, i) => s + parts[part].filter(id => did[i].has(id)).length, 0); if (n > top) { top = n; best = o; } }
    const half = {}; W.forEach((e, i) => { half[e] = parts[best[i]].slice(); }); W.forEach((e, i) => { for (const id of did[i]) if (B.some(b => b.id === id)) { for (const o of W) half[o] = half[o].filter(x => x !== id); half[e].push(id); } }); return half;
  }
  const names = W => W.map(nameOf).join(', ').replace(/, ([^,]*)$/, ' and $1'), planId = (d, list) => space().id + '_' + d + '_' + list, planPut = (d, list, o) => S.put('plans', Object.assign({ id: planId(d, list), space: space().id, d, list, who: [], half: null, at: Date.now() }, S.get('plans', planId(d, list)), o), true);
  const fullList = id => { const l = S.get('lists', id), g = l && groups().find(x => x.id === l.group); return g && lists().some(x => x.id !== id && x.name === l.name) ? l.name + ' ' + g.name[0].toLowerCase() + g.name.slice(1) : listName(id); };
  const planText = d => plansOn(d).map(p => fullList(p.list) + ((p.who || []).length ? ' (' + names(p.who) + ')' : '')).join(', ');
  function splitUp(L, W, d) { W = [...new Set(W)].sort(); const half = halve(L, d, W); for (const id of L) { const on = new Set(stopsOn(id).map(b => b.id)); planPut(d, id, { who: W, half: Object.fromEntries(W.map(e => [e, half[e].filter(x => on.has(x))])) }); } }
  const ways = n => n === 2 ? 'in half' : n + ' ways', listWords = L => L.map(fullList).join(', ').replace(/, ([^,]*)$/, ' and $1');
  const doSplit = (L, W, d) => change(listWords(L) + ' split ' + ways(W.length) + ' with ' + names(W.filter(e => e !== myKey())), () => splitUp(L, W, d));
  // Dropping a list that was split hands the whole thing back to whoever is left
  function leaveSplit(d, L) { const gone = []; S.act(() => { for (const id of L) { const p = splitOf(d, id), left = (p.who || []).filter(e => e !== myKey()); if (left.length > 1) splitUp([id], left, d); else planPut(d, id, { who: left, half: null }); gone.push([names(left), fullList(id)]); } }); if (gone.length) toast(gone[0][0] + ' now ' + (/ and /.test(gone[0][0]) ? 'have' : 'has') + ' all of ' + gone.map(x => x[1]).join(', ')); }
  // Somebody else who already has one of these lists that day
  const rivals = (d, L) => !shared() || d < today() ? [] : [...new Set(mine('runs').filter(r => r.date === d && r.who !== who() && r.ended == null && (r.lists || []).some(x => L.includes(x))).map(r => emailOf(r.who)).concat(plansOn(d).filter(p => L.includes(p.list)).flatMap(p => p.who || [])))].filter(e => e && e !== myKey()).sort();
  const openLists = r => r.lists.filter(id => !splitOf(r.date, id)), clash = r => openLists(r).filter(id => rivals(r.date, [id]).length);
  function offerSplit() {
    const r = run(), L = clash(r); if (!L.length) return; const O = rivals(r.date, L), W = O.concat(myKey()), on = r.date === today() ? 'today' : niceDate(r.date, { weekday: 'long' });
    dialog(names(O) + (O.length > 1 ? ' have ' : ' has ') + listWords(L) + ' too', '<p>Split it ' + ways(W.length) + ' so no place gets visited twice ' + on + '. Each of you gets stops that are close together.</p>', '<button class="btn go" type="submit">Split it ' + ways(W.length) + '</button><button class="btn" type="button" data-keep>Keep the whole list</button>', ({ d, q, close }) => { q('[data-keep]').onclick = close; d._submit = () => { close(); doSplit(L, W, r.date); scrollTo(0, 0); }; });
  }
  // Somebody who isn't on the list of names yet: a full email, or only the part in front of the @
  function askDriver(add) { dialog('Who is driving?', '<label class="fld">Their work email<small>Or only the part before the @</small><input id="f-who" autocomplete="off" autocapitalize="none" spellcheck="false"></label>', '<button class="btn main" type="submit">Add</button>', ({ d, q, close }) => { q('#f-who').focus(); d._submit = () => { let v = q('#f-who').value.trim().toLowerCase(); if (v && !v.includes('@')) v = v.replace(/\s+/g, '') + '@' + myKey().split('@')[1]; if (!/^[^@\s]+@[^@\s]+[.][^@\s]+$/.test(v)) return toast('Type an email'); close(); add(v); }; }); }
  const driverChips = (W, skipMe) => [...new Set(drivers().concat(W))].filter(e => !skipMe || e !== myKey()).map(e => '<button type="button" class="chip" data-who="' + esc(e) + '" aria-pressed="' + W.includes(e) + '">' + esc(nameOf(e)) + (e === myKey() ? ' (me)' : '') + '</button>').join('') + '<button type="button" class="chip" data-else>' + I('plus') + 'Someone else</button>';
  function splitBox() {
    const r = run(), L = openLists(r), W = rivals(r.date, L); if (!L.length) return;
    dialog('Split ' + listWords(L), '<p>Each of you gets stops that are close together, and no place gets visited twice. Theirs is waiting when they open Dream100 ' + (r.date === today() ? 'today' : 'for ' + niceDate(r.date)) + '.</p><div class="fld"><span>Split it with</span><div class="chips" role="group"></div></div><p class="muted" data-say></p>', '<button class="btn go" type="submit">Split it</button>', ({ d, q, close }) => {
      const draw = () => { q('.chips').innerHTML = driverChips(W, true); const n = new Set(L.flatMap(id => stopsOn(id)).filter(b => !shutNow(b, r.date) && E.hoursOn(b, r.date).state !== 'closed').map(b => b.id)).size; q('[data-say]').textContent = W.length ? 'About ' + Math.round(n / (W.length + 1)) + ' stops each.' : ''; q('[type=submit]').disabled = !W.length; }; draw();
      d.addEventListener('click', e => { const x = e.target.closest('[data-who],[data-else]'); if (!x) return; if ('else' in x.dataset) return askDriver(v => { if (v !== myKey() && !W.includes(v)) W.push(v); draw(); }); const i = W.indexOf(x.dataset.who); if (i < 0) W.push(x.dataset.who); else W.splice(i, 1); draw(); });
      d._submit = () => { if (!W.length) return toast('Pick who to split it with'); close(); doSplit(L, W.concat(myKey()), r.date); scrollTo(0, 0); };
    });
  }
  const splitsOn = r => r.lists.map(id => splitOf(r.date, id)).filter(Boolean).sort((a, b) => a.id < b.id ? -1 : 1);
  function splitNote(r) {
    const P = splitsOn(r), C = clash(r); let h = '';
    if (P.length) { const N = new Map(), seen = new Set(); for (const p of P) { const side = sideOf(p); for (const b of stopsOn(p.list)) if (!seen.has(b.id) && !shutNow(b, r.date) && E.hoursOn(b, r.date).state !== 'closed') { seen.add(b.id); const e = side(b); N.set(e, (N.get(e) || []).concat(b.id)); } }
      const O = [...new Set(P.flatMap(p => p.who))].filter(e => e !== myKey()).sort();
      h += '<div class="notice split">' + I('fork') + '<span class="grow"><b>You and ' + esc(names(O)) + ' split ' + esc(listWords(P.map(p => p.list))) + '.</b> ' + O.map(e => { const u = uidOf(e), R = u && S.get('runs', runId(r.date, u)), I2 = N.get(e) || [], done = R ? I2.filter(id => R.marks[id]).length : 0; return esc(nameOf(e)) + ' has ' + plural(I2.length, 'stop') + (done ? ', ' + done + ' done' : ''); }).join('. ') + '.</span><button class="text" type="button" data-do="unsplit">Undo split</button></div>'; }
    if (C.length) h += '<div class="notice split">' + I('fork') + '<span class="grow">' + esc(names(rivals(r.date, C))) + (rivals(r.date, C).length > 1 ? ' have ' : ' has ') + esc(listWords(C)) + ' too.</span><button class="btn small" type="button" data-do="offersplit">Split it</button></div>';
    return h;
  }
  const unsplit = () => { const r = run(), P = splitsOn(r); change('Split undone. Everybody has the whole list again', () => P.forEach(p => S.put('plans', Object.assign({}, p, { half: null }), true))); };
  // Each person leaves their name here once, so managers can pick them as a driver
  const greeted = new Set(); function hello() { const s = space(); if (!shared() || !s || greeted.has(s.id) || !window.Cloud.here.has(s.id + '/people')) return; greeted.add(s.id); const p = mine('people').find(x => x.id === who()); if (!p || p.n !== S.cloud.user.name || p.e !== myKey()) S.put('people', Object.assign({}, p, { id: who(), space: s.id, n: S.cloud.user.name, e: myKey() }), true); }
  function newSpace(name) { const s = { id: S.uid(), name, start: null, stay: 10, leave: '09:00', back: true }; S.put('spaces', s, true); return s; }
  const runId = (d, w) => space().id + '_' + d + '_' + (w || who());
  const emptyRun = d => ({ id: runId(d), space: space().id, date: d, who: who(), by: S.cloud && S.cloud.user ? S.cloud.user.name : '', lists: [], added: [], removed: [], force: [], order: [], sort: 'drive', marks: {}, leave: null, back: null, from: null, plan: '', cities: [], moods: [], began: null, ended: null, planned: [] });
  /* The order is worked out on each device, but only the page where somebody last changed the route saves it. If every open device saved its own result, two of them would overwrite each other forever. */
  const DEV = S.uid(), drafts = new Map(), sigs = new WeakMap(), sig = o => { if (!sigs.has(o)) sigs.set(o, JSON.stringify(o)); return sigs.get(o); };
  const run = d => { const e = emptyRun(d || ui.date), s = S.get('runs', e.id), w = drafts.get(e.id), P = s ? [] : plannedFor(e.date); if (!s) e.lists = P; return Object.assign(e, w && w.base === (s ? sig(s) : '') && (s || w.P === P.join()) ? w.r : s); }; // a day nobody has touched opens on the list it was scheduled with
  const save = (r, quiet) => S.put('runs', Object.assign(r, { dev: DEV }), quiet);
  const keep = (r, quiet) => { const s = S.get('runs', r.id); if (s && s.dev === DEV) { if (JSON.stringify(s) !== JSON.stringify(r)) S.put('runs', r, quiet); else if (!quiet) paint(); return; } drafts.set(r.id, { base: s ? sig(s) : '', r, P: s ? '' : plannedFor(r.date).join() }); if (!quiet) S.emit(); };
  const edit = fn => { const r = structuredClone(run()), was = r.lists.filter(id => splitOf(r.date, id)); fn(r); save(r); const lost = was.filter(id => !r.lists.includes(id)); if (lost.length) leaveSplit(r.date, lost); };
  const change = (label, fn) => { const undo = S.act(fn); toast(label, [['Undo', undo]]); };
  const today = () => E.isoDate(new Date()), nowMin = () => { const d = new Date(); return d.getHours() * 60 + d.getMinutes(); };
  const lastVisit = id => { let t = ''; for (const r of mine('runs')) if (r.marks[id] && r.marks[id].s === 'completed' && r.date > t) t = r.date; for (const x of (biz(id) || {}).log || []) if (x.d > t) t = x.d; return t; };
  // Everything ever written about a business, newest first
  const diary = b => mine('runs').filter(r => r.marks[b.id]).map(r => ({ d: r.date, s: r.marks[b.id].s, t: r.marks[b.id].note || '', by: r.by })).concat((b.log || []).map(x => ({ d: x.d, l: x.l, t: x.t }))).sort((x, y) => x.d === y.d ? 0 : !x.d ? 1 : !y.d ? -1 : x.d < y.d ? 1 : -1);
  const boxes = b => Math.max(0, b.treats == null || b.treats === '' ? 1 : +b.treats);
  const longDate = s => niceDate(s, { month: 'short', day: 'numeric', year: 'numeric' });
  const niceDate = (s, o) => E.fromIso(s).toLocaleDateString('en-US', o || { weekday: 'short', month: 'short', day: 'numeric' });

  // The day a place was marked don't go, for the monthly report
  const putRaw = S.put; S.put = (col, o, quiet) => { if (col === 'biz') { const was = S.get('biz', o.id); if (o.avoid && was && !was.avoid && !o.avoidAt) o.avoidAt = today(); else if (!o.avoid && o.avoidAt) delete o.avoidAt; } return putRaw(col, o, quiet); };
  const bornOf = b => b.born || (/^pd-/.test(b.id) ? '2026-12-31' : '');

  // ---------- the people at each place ----------
  const folks = b => b.people || (b.contact ? [{ n: b.contact }] : []);
  const folkText = p => '<b>' + esc(p.n) + '</b>' + (p.r ? ', ' + esc(p.r) : '') + (p.l ? '. ' + esc(p.l.replace(/[.]$/, '')) + '.' : '');
  const folkRow = (p, i) => '<div class="folk" data-folk><div class="two"><label class="fld">Name<input data-f="n" value="' + esc(p.n || '') + '" autocomplete="off"></label><label class="fld">Job<input data-f="r" value="' + esc(p.r || '') + '" placeholder="Front desk" autocomplete="off"></label></div><label class="fld">What they like or said<input data-f="l" value="' + esc(p.l || '') + '" placeholder="Likes snickerdoodles, has a husky" autocomplete="off" maxlength="160"></label>' + (p.n ? '<button class="text bad" type="button" data-nofolk>Remove ' + esc(p.n) + '</button>' : '') + '</div>';
  const folkForm = b => '<div data-folks>' + folks(b).concat(folks(b).length ? [] : [{}]).map(folkRow).join('') + '</div><button class="text" type="button" data-morefolk>' + I('plus') + 'Add another person</button>';
  const wireFolks = d => d.addEventListener('click', e => { const x = e.target.closest('[data-morefolk],[data-nofolk]'); if (!x) return; if ('nofolk' in x.dataset) x.closest('[data-folk]').remove(); else { const w = d.querySelector('[data-folks]'); w.insertAdjacentHTML('beforeend', folkRow({})); w.lastElementChild.querySelector('input').focus(); } });
  const readFolks = (d, b) => [...d.querySelectorAll('[data-folk]')].map(x => { const v = k => x.querySelector('[data-f=' + k + ']').value.trim(), was = folks(b).find(p => p.n === v('n')); return v('n') || v('l') ? Object.assign({ d: today() }, was, { n: v('n') || 'Someone', r: v('r'), l: v('l') }) : null; }).filter(Boolean);
  const withFolks = P => ({ people: P, contact: P.map(p => p.n).join(', ') });
  function folkBox(id) {
    const b = biz(id); dialog('People at ' + b.name, '<p class="muted">The next person who visits sees this on the stop.</p>' + folkForm(b), '<button class="btn main" type="submit">Save</button>', ({ d, q, close }) => {
      wireFolks(d); const I0 = [...d.querySelectorAll('[data-f=n]')].find(x => !x.value); if (I0) I0.focus(); d._submit = () => { const P = readFolks(d, biz(id)); close(); change('People saved', () => S.put('biz', Object.assign({}, biz(id), withFolks(P)), true)); }; });
  }

  // ---------- referrals ----------
  const refs = () => mine('refs').sort((a, b) => a.d < b.d ? 1 : a.d > b.d ? -1 : a.id < b.id ? 1 : -1), refCount = () => { const M = new Map(); for (const r of mine('refs')) M.set(r.b, (M.get(r.b) || 0) + 1); return M; };
  const addRef = (id, n, d) => { const b = biz(id), undo = S.act(() => S.put('refs', { id: S.uid(), space: space().id, b: id, d: d || today(), n: n || '', by: shared() ? S.cloud.user.name : '', who: who() }, true)), c = refCount().get(id); toast('Referral from ' + b.name + ' counted. ' + (c === 1 ? 'Their first one' : 'That makes ' + c), [['Undo', undo]]); };
  function refBox() {
    dialog('Who sent them?', '<label class="fld">Search the business<input id="f-rq" type="search" placeholder="Name, street, city or phone" autocomplete="off"></label><details class="extra"><summary>Add the customer\u2019s name or another date</summary><div class="two"><label class="fld">Customer or dog<input id="f-rn" autocomplete="off" maxlength="80"></label><label class="fld">Date<input id="f-rd" type="date" max="' + today() + '" value="' + today() + '"></label></div></details><p class="muted">Tap the business and it\u2019s counted.</p><div data-rows></div>', '', ({ d, q, close }) => {
      const C = refCount(), draw = () => { const t = q('#f-rq').value.trim(), B = mine('biz').map(b => [b, t ? E.match(t, b, onLists(b)) : 1]).filter(x => x[1] > 0).sort((a, b) => b[1] - a[1] || (C.get(b[0].id) || 0) - (C.get(a[0].id) || 0) || byName(a[0], b[0])).slice(0, 40); q('[data-rows]').innerHTML = B.length ? '<ul class="pickrows">' + B.map(([b]) => '<li><button type="button" class="pickrow" data-ref="' + esc(b.id) + '"><span><b>' + esc(b.name) + '</b><small>' + esc(b.address || '') + '</small></span>' + (C.get(b.id) ? '<b class="n">' + C.get(b.id) + '</b>' : '') + '</button></li>').join('') + '</ul>' : '<p class="muted">No business matches that.</p>'; }; draw();
      q('#f-rq').oninput = draw; q('#f-rq').focus(); d._submit = () => { const x = q('[data-ref]'); if (x && q('#f-rq').value.trim()) x.click(); };
      d.addEventListener('click', e => { const x = e.target.closest('[data-ref]'); if (!x) return; const n = q('#f-rn').value.trim(), day = q('#f-rd').value || today(); close(); addRef(x.dataset.ref, n, day); });
    });
  }

  // ---------- what one person picked for themselves ----------
  // Favorites and dismissed suggestions stay with the person, so the phone and the computer match
  const mySelf = () => mine('people').find(p => p.id === who()), own = (k, d) => (shared() ? (mySelf() || {})[k] : ((S.prefs.own || {})[space().id] || {})[k]) || d;
  const setOwn = (k, v) => { if (!shared()) { const s = space().id, o = S.prefs.own || {}; S.setPref('own', Object.assign({}, o, { [s]: Object.assign({}, o[s], { [k]: v }) })); return S.emit(); } if (!window.Cloud.here.has(space().id + '/people')) return toast('Still loading. Try again in a second.'); S.put('people', Object.assign({ n: S.cloud.user.name, e: myKey() }, mySelf(), { id: who(), space: space().id, [k]: v })); };
  // ---------- favorites, and the lists that get driven most ----------
  // A route is one list or several together: "tulsa" or "jenks+tulsa"
  const keyOf = L => [...new Set(L)].sort().join('+'), idsIn = k => String(k).split('+'), realList = id => String(id).startsWith('g:') ? groups().some(g => 'g:' + g.id === id) : !!S.get('lists', id) && !S.get('lists', id).off, real = k => idsIn(k).every(realList);
  const favs = () => own('fav', []).filter(real), pinned = () => lists().filter(l => l.top && !l.off).map(l => l.id), isFav = k => own('fav', []).includes(k);
  function star(k) { const F = own('fav', []), on = !F.includes(k); setOwn('fav', on ? F.concat(k) : F.filter(x => x !== k)); toast(on ? routeWords(k) + ' stays at the top now' : routeWords(k) + ' is off your favorites'); }
  const starBtn = k => '<button type="button" class="icon star" data-fav="' + esc(k) + '" aria-pressed="' + isFav(k) + '" aria-label="' + (isFav(k) ? 'Take ' : 'Keep ') + esc(routeWords(k)) + (isFav(k) ? ' off your favorites' : ' at the top as a favorite') + '">' + I('star') + '</button>';
  const routeWords = k => listWords(idsIn(k));
  // How often each list went out in the last 90 days. Driving it counts, only picking it counts a little
  function usage() {
    const cut = E.addDays(today(), -90), M = new Map(), at = (k, d, w) => { const o = M.get(k) || { days: new Set(), n: 0 }; if (d) o.days.add(d); o.n += w; M.set(k, o); };
    for (const r of mine('runs')) { const L = (r.lists || []).filter(realList); if (r.date < cut || !L.length) continue; const drove = Object.keys(r.marks || {}).length > 0; for (const id of L) at(id, drove && r.date, drove ? 1 : 0.1); if (L.length > 1 && L.length < 5) at(keyOf(L), drove && r.date, drove ? 1 : 0.1); }
    return M;
  }
  // ---------- how far each list is ----------
  /* A round is every place on a list seen once. It closes by itself when the last one is seen, and the next visit opens a new one.
     Worked out from the visits each time, so nobody has to start or stop anything. Managers can start one early (list.from). */
  const INKS = ['#257de0', '#f47230', '#00b894', '#f2a600', '#ee7fac', '#008a17', '#6a4ce2'];
  let roundKey = null, roundData = null;
  function rounds() { // every completed visit, oldest first, and a fixed color for each person
    const R = S.data.runs; if (roundKey === R && roundData && roundData.n === sumMarks()) return roundData;
    const V = [], seen = []; for (const r of mine('runs')) for (const id in r.marks) if (r.marks[id].s === 'completed') V.push({ id, d: r.date, w: r.who || 'me', by: r.by, o: (r.marks[id].at == null ? 2000 : r.marks[id].at) });
    V.sort((a, b) => a.d < b.d ? -1 : a.d > b.d ? 1 : a.o - b.o || (a.id < b.id ? -1 : 1)); for (const v of V) if (!seen.includes(v.w)) seen.push(v.w);
    roundKey = R; return roundData = { V, people: seen, n: sumMarks(), last: new Map(V.map(v => [v.id, v])) };
  }
  const sumMarks = () => { let n = 0; for (const r of mine('runs')) for (const id in r.marks) n += r.marks[id].s === 'completed' ? 31 + (r.marks[id].at || 0) % 7 : 1; return n + ':' + mine('runs').length + ':' + space().id; };
  const personOf = (w, by) => !shared() ? 'You' : w === who() ? 'You' : emailOf(w) ? nameOf(emailOf(w)) : String(by || 'Someone').split(/\s+/)[0], inkOf = w => INKS[rounds().people.indexOf(w)] || '#8b929c';
  function progress(k) {
    const ids = idsIn(k), must = [...new Map(ids.flatMap(id => stopsOn(id)).map(b => [b.id, b])).values()].filter(b => !b.check || (b.check.s !== 'closed' && b.check.s !== 'temp')), need = new Map(must.map(b => [b.id, b]));
    const from = ids.map(id => (S.get('lists', id) || {}).from || '').sort().pop(); let got = new Map(), start = '', done = '';
    for (const v of rounds().V) { if (!need.has(v.id) || v.d < from) continue; if (done && v.d > done) { got = new Map(); start = ''; done = ''; } if (!start) start = v.d; if (!got.has(v.id)) got.set(v.id, v); if (!done && got.size && must.every(b => got.has(b.id) || bornOf(b) > v.d)) done = v.d; }
    const by = new Map(); for (const v of got.values()) { const o = by.get(v.w) || { w: v.w, name: personOf(v.w, v.by), n: 0 }; o.n++; by.set(v.w, o); }
    const P = rounds().people; return { last: [...got.values()].reduce((a, v) => v.d > a ? v.d : a, ''), total: must.length, seen: got.size, left: must.filter(b => !got.has(b.id)), got, start, done, by: [...by.values()].sort((a, b) => P.indexOf(a.w) - P.indexOf(b.w)) };
  }
  const monthDay = d => niceDate(d, { month: 'short', day: 'numeric' });
  // One bar: a piece for each person, and what is left stays empty
  const bar = p => p.total ? '<span class="bar" role="img" aria-label="' + p.seen + ' of ' + p.total + ' seen' + (p.by.length ? ': ' + esc(p.by.map(x => x.name + ' ' + x.n).join(', ')) : '') + '">' + p.by.map(x => '<i title="' + esc(x.name) + ': ' + x.n + '" style="flex:' + x.n + ';background:' + inkOf(x.w) + '"></i>').join('') + (p.total > p.seen ? '<i class="rest" style="flex:' + (p.total - p.seen) + '"></i>' : '') + '</span>' : '';
  const sayDone = p => p.done ? 'All ' + p.total + ' seen, finished ' + monthDay(p.done) : p.seen ? p.seen + ' of ' + p.total + ' seen' : 'None seen yet';
  const whoSaw = p => p.by.length ? '<span class="whosaw">' + p.by.map(x => '<span><i style="background:' + inkOf(x.w) + '"></i>' + esc(x.name) + ' ' + x.n + '</span>').join('') + (p.done ? '' : '<span class="muted">' + (p.total - p.seen) + ' left</span>') + '</span>' : '';
  // The started list with the least left on it
  const finishNext = () => { let best = null; for (const l of lists()) { if (l.off) continue; const p = progress(l.id); if (!p.seen || p.done || p.total < 2) continue; if (!best || p.left.length < best.p.left.length || (p.left.length === best.p.left.length && p.total > best.p.total)) best = { l, p }; } return best; };
  // Drive only what this round still needs
  function driveLeft(id) { const p = progress(id), skip = [...p.got.keys()].filter(x => !(run(today()).marks[x])); ui.tab = 'day'; ui.date = today(); ui.big = false; setList(id); edit(r => { r.removed = [...new Set(r.removed.concat(skip))]; r.plan = ''; }); paint(); plan(); scrollTo(0, 0); }
  const seenBefore = r => r.lists.length && !later(r) ? [...new Set(r.lists.flatMap(id => { const p = progress(id); return p.done ? [] : [...p.got.values()].filter(v => v.d < r.date).map(v => v.id); }))].filter(id => !r.marks[id] && !r.removed.includes(id) && !r.added.includes(id)) : [];
  // ---------- the map by last visit ----------
  const HEAT = [['v0', 'This month'], ['v1', 'Last month'], ['v2', 'Longer ago'], ['v3', 'Not yet']];
  const heatOf = (d, T = today()) => { if (!d) return 'v3'; const m = (+T.slice(0, 4) * 12 + +T.slice(5, 7)) - (+d.slice(0, 4) * 12 + +d.slice(5, 7)); return m <= 0 ? 'v0' : m === 1 ? 'v1' : 'v2'; };
  const heats = () => { const L = new Map([...rounds().last].map(([id, v]) => [id, v.d])); for (const b of mine('biz')) for (const x of b.log || []) if (x.d && x.d > (L.get(b.id) || '')) L.set(b.id, x.d); return b => heatOf(L.get(b.id)); };
  // ---------- new in town ----------
  const shortRel = s => E.fromIso(String(s).slice(0, 10)).toLocaleDateString('en-US', { month: 'long' }), gone = () => new Set(own('notnew', []));
  // Within about 45 minutes, not ours yet, and not waved off
  const townNews = () => { const s = startAt(), no = gone(); return Fresh.list.filter(f => !no.has(f.id) && !(s && E.estimate(s, f)[0] > 3000) && !ownOf(f)).map(f => Object.assign({}, f, { mi: s ? E.haversine(s, f) / 1609.34 : null })).sort((a, b) => (a.release < b.release ? 1 : a.release > b.release ? -1 : 0) || (a.mi || 0) - (b.mi || 0)); };
  const nextLook = () => { const d = new Date(); return new Date(d.getFullYear(), d.getMonth() + 1, 1).toLocaleDateString('en-US', { month: 'long', day: 'numeric' }); };
  const townNote = () => { const D = Fresh.data; if (!D || !D.release || own('sawtown', '') === D.release) return ''; const n = townNews().filter(f => f.release === D.release && !f.unsure).length; return n ? '<div class="notice town">' + I('shop') + '<span class="grow"><b>' + plural(n, 'new place') + ' in town</b> since ' + shortRel((D.batches[0] || {}).before) + '. Vets, groomers and pet stores you don\u2019t have yet.</span><button class="btn small" type="button" data-do="town">See them</button><button class="icon" type="button" data-do="towndone" aria-label="Hide this">' + I('x') + '</button></div>' : ''; };
  function townBox() {
    dialog('New in town', '<div data-town class="town"></div>', '<button class="btn" type="submit">Done</button>', ({ d, q, close }) => {
      const added = new Map(); let wait = !Fresh.data;
      const card = f => { const b = added.get(f.id) && biz(added.get(f.id)); return '<li><div class="fl"><strong>' + esc(f.name) + '</strong><span class="mi">' + miles(f.mi) + '</span></div><span class="muted">' + esc([f.type, f.address].filter(Boolean).join(' \u00b7 ')) + '</span>' + (f.phone || f.website ? '<span class="links">' + (f.phone ? '<a href="tel:' + esc(f.phone.replace(/[^\d+]/g, '')) + '">' + esc(f.phone) + '</a>' : '') + (f.website ? '<a target="_blank" rel="noopener" href="' + esc(web(f.website)) + '">Website</a>' : '') + '</span>' : '') + '<div class="row">' + (b ? '<span class="tag ref">' + I('check') + 'Added to ' + esc(homes(b).map(fullList).join(', ') || 'Businesses') + '</span>' : '<button class="btn go small" type="button" data-tadd="' + esc(f.id) + '">' + I('plus') + 'Add</button><button class="btn small" type="button" data-tmap="' + esc(f.id) + '">' + I('pin') + 'Map</button><button class="text" type="button" data-tno="' + esc(f.id) + '">Not for us</button>') + '</div></li>'; };
      const keep = new Map(), draw = () => {
        if (wait) { q('[data-town]').innerHTML = '<p role="status">Looking at the newest map\u2026</p>'; return; } const D = Fresh.data; if (!D) { q('[data-town]').innerHTML = '<p>The list couldn\u2019t load. Check your connection and open this again.</p>'; return; }
        for (const f of townNews()) keep.set(f.id, f); const no = gone(), X = [...keep.values()].filter(f => !no.has(f.id)), rel = [...new Set(X.map(f => f.release))];
        q('[data-town]').innerHTML = '<p class="muted">Places on the newest map that weren\u2019t there the month before. Some may have been open a while and only just got listed. Next look: ' + nextLook() + '.</p>' + (X.length ? rel.map(r => { const K = X.filter(f => f.release === r), A = K.filter(f => !f.unsure), U = K.filter(f => f.unsure); return (A.length ? '<h3>New since ' + shortRel(K[0].since) + '</h3><ul class="newslist">' + A.map(card).join('') + '</ul>' : '') + (U.length ? '<details' + (A.length ? '' : ' open') + '><summary><h3>' + plural(U.length, 'more') + ' that might be a breeder, trainer or farm</h3></summary><ul class="newslist">' + U.map(card).join('') + '</ul></details>' : ''); }).join('') : '<p><b>Nothing new right now.</b> You have them all, or you waved them off.</p>');
      }; draw(); if (wait || !Fresh.list.length) Fresh.load().then(() => { wait = false; if (d.open) draw(); });
      d.addEventListener('click', e => { const x = e.target.closest('[data-tadd],[data-tmap],[data-tno]'); if (!x) return; const a = x.dataset, f = keep.get(a.tadd || a.tmap || a.tno); if (!f) return; const open = [...d.querySelectorAll('details')].map(y => y.open), again = () => { draw(); d.querySelectorAll('details').forEach((y, i) => { y.open = !!open[i]; }); };
        if (a.tadd) { const b = newBiz({ name: f.name, type: f.type, address: f.address, phone: f.phone, website: f.website, lat: f.lat, lng: f.lng, kind: groups().some(g => g.id === 'dogs') ? 'dogs' : groups()[0].id }); S.put('biz', b); added.set(f.id, b.id); again(); }
        else if (a.tno) { setOwn('notnew', own('notnew', []).concat(f.id).slice(-400)); again(); }
        else { close(); onMap(f.name, Object.assign({}, f)); } });
      d.addEventListener('close', () => { const D = Fresh.data; if (D && D.release && own('sawtown', '') !== D.release && (!shared() || window.Cloud.here.has(space().id + '/people'))) setOwn('sawtown', D.release); paint(); plan(); }); d._submit = close;
    });
  }
  // ---------- talk instead of typing ----------
  // A microphone that writes into a field. Without speech on this phone, it opens the keyboard, which has its own microphone
  function micOn(btn, f, say, o = {}) {
    let base = '', h = null; const off = () => { btn.classList.remove('on'); btn.setAttribute('aria-pressed', 'false'); btn.querySelector('span').textContent = f.value.trim() ? 'Keep talking' : 'Tap and talk'; h = null; };
    const put1 = t => { f.value = (base ? base + ' ' : '') + t; f.scrollTop = f.scrollHeight; f.dispatchEvent(new Event('input', { bubbles: true })); };
    const go = () => {
      if (h) { h.stop(); return; } base = f.value.trim(); let got = '';
      h = Talk.start({ text: t => { got = t; put1(t); }, state: (s, why) => {
        if (s === 'on') { btn.classList.add('on'); btn.setAttribute('aria-pressed', 'true'); btn.querySelector('span').textContent = 'Stop'; say('Listening\u2026'); return; }
        if (got) put1(Talk.tidy(got)); off(); if (got) return say(o.done || 'Check it over, then save.');
        if (why === 'blocked' || why === 'none' || why === 'nomic') { say(why === 'blocked' ? 'The microphone is blocked for this page. Tap the microphone on your keyboard instead, or type it.' : 'Talking isn\u2019t available in this browser. Tap the microphone on your keyboard instead, or type it.'); f.focus(); }
        else say(why === 'net' ? 'No connection for speech right now. Type it, or try again.' : 'Didn\u2019t hear anything. Tap and try again.');
      } });
    };
    btn.onclick = go; return go;
  }
  const micBtn = '<button type="button" class="mic" data-mic aria-pressed="false">' + I('mic') + '<span>Tap and talk</span></button>';
  function talkBox(id) {
    const b = biz(id), k = run().marks[id]; if (!b || !k) return;
    dialog(k.s === 'completed' ? 'How did it go at ' + b.name + '?' : 'What happened at ' + b.name + '?', '<div class="talk">' + micBtn + '<p class="muted" role="status" data-say>Say it like you would to a coworker.</p></div><label class="fld">Visit note<textarea id="f-talk" rows="5">' + esc(k.note || '') + '</textarea></label>', '<button class="btn main" type="submit">Save note</button>', ({ d, q, close }) => {
      const go = micOn(q('[data-mic]'), q('#f-talk'), t => { q('[data-say]').textContent = t; }); go(); d.addEventListener('close', () => Talk.stop());
      d._submit = () => { const t = q('#f-talk').value.trim(); Talk.stop(); close(); change('Note saved', () => { const n = structuredClone(run()); if (n.marks[id]) n.marks[id].note = t; save(n, true); }); };
    });
  }
  // ---------- which stops make this round ----------
  // Everything on the chosen lists. No limit: the point is to finish the list.
  function matched(r) {
    const from = {}, on = (b, w) => { (from[b.id] = from[b.id] || []).push(w); }, want = b => (!r.moods.length || r.moods.includes(moodOf(b))) && (!r.cities.length || r.cities.includes(cityOf(b)));
    if (r.lists.length) { const M = roster(), L = lists(), me = myKey(), theirs = new Set(), set = new Set(); for (const p of splitsOn(r)) { const side = sideOf(p); for (const b of stopsOn(p.list)) if (!set.has(b.id)) { set.add(b.id); if (side(b) !== me) theirs.add(b.id); } } for (const id of r.lists) { for (const l of String(id).startsWith('g:') ? L.filter(x => x.group === id.slice(2) && !x.off) : L.filter(x => x.id === id)) for (const b of M.get(l.id)) if (want(b) && !theirs.has(b.id)) on(b, l.name); } }
    else if (chosen(r)) { const off = asleep(); for (const b of mine('biz')) if (!off.has(b.id) && want(b)) on(b, cityOf(b)); }
    return from;
  }
  function sort(r) {
    const seen = new Set(), go = [], out = [], from = matched(r);
    for (const id of Object.keys(from).concat(r.added, Object.keys(r.marks))) { // what was already checked off today stays, even after switching lists
      const b = biz(id); if (!b || seen.has(id)) continue; seen.add(id);
      const h = E.hoursOn(b, r.date), marked = r.marks[id];
      if (marked) { go.push(b); continue; }
      if (noGo(b)) out.push({ b, why: 'avoid', text: b.avoidWhy || (b.mood === 'hate' ? 'On the Hates us list' : "Marked don't go") });
      else if (r.removed.includes(id)) out.push({ b, why: 'removed', text: 'Taken off this round only' });
      else if (shutNow(b, r.date) && !r.force.includes(id)) out.push({ b, why: 'closed', text: shutNow(b, r.date) + ', found ' + E.shortDate(b.check.d) + (b.check.t ? ': ' + b.check.t : '') });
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
    if (locked() || !space()) return;
    const r = run(), { go } = sort(r); if (!go.length) { if (r.order.length) { r.order = []; r.plan = ''; keep(structuredClone(r)); } return; }
    const key = planKey(r, go), src = r.roads === false && ui.roads;
    const start = startOf(r), pts = (start ? [start] : []).concat(go), known = pts.every(a => pts.every(b => a === b || Drive.leg(a, b)[2])), settled = r.plan === key && !force && !src;
    if (settled && known) return;
    const turn = ++planning;
    // Show an order right away from rough distances, then settle it with real road times
    if (settled) { ui.busy = true; paintDay(); } // planned on another device: the order stands, only the times are missing here
    else if (!known) { ui.busy = true; const q = structuredClone(r); q.order = solve(r, go); keep(q, true); paintDay(); }
    const roads = await Drive.load(pts); if (turn !== planning) return;
    ui.busy = false; ui.roads = roads;
    if (settled) { if (ui.tab === 'day') paintDay(); return; }
    const cur = run(); if (cur.id !== r.id || planKey(cur, sort(cur).go) !== key) return plan();
    const o = solve(cur, go), n = structuredClone(cur); n.order = o; n.plan = key; n.roads = roads; keep(n);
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
    let t = leaveOf(r), p = startOf(r), drive = 0, dist = 0, roads = true, left = 0, leftDist = 0; const rows = [];
    for (const b of stops) {
      const m = r.marks[b.id]; if (m && m.s === 'skipped') { rows.push({ b, m }); continue; }
      const leg = p ? Drive.leg(p, b) : null; if (leg) { drive += leg[0]; dist += leg[1]; roads = roads && leg[2]; t += leg[0] / 60; if (!m) { left += leg[0]; leftDist += leg[1]; } }
      const at = m && m.at != null ? m.at : t; rows.push({ b, m, leg, at }); t = m && m.at != null ? m.at : t + stayOf(b); p = b;
    }
    let home = null; if (backOf(r) && startOf(r) && p && rows.length) { home = Drive.leg(p, startOf(r)); drive += home[0]; dist += home[1]; roads = roads && home[2]; t += home[0] / 60; left += home[0]; leftDist += home[1]; }
    return { rows, drive, dist, done: t, home, roads, left, leftDist };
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
  // With a shared list, nothing on the site opens until somebody signs in
  const coming = () => !!(S.cloud && S.cloud.user) && !mine('biz').length && !window.Cloud.here.has((space() || {}).id);
  const locked = () => !!window.D100_CLOUD && !DEMO && !(S.cloud && S.cloud.user);
  function gate(shared) {
    const st = window.Cloud ? window.Cloud.state : 'loading', b = (a, t, c) => '<button class="btn ' + (c || '') + '" type="button" data-cloud="' + a + '">' + t + '</button>', lost = '<h1>No connection</h1><p>Dream100 needs a connection to open here the first time.</p><button class="btn go" type="button" data-do="reload">Try again</button>';
    for (const d of document.querySelectorAll('dialog[open]')) if (!shared) d.close();
    $('gate').innerHTML = '<div class="gatebox"><div class="brand">Dream100</div>' + (shared ? st === 'denied' || S.cloud.ready
      ? (st === 'denied' ? '<h1>This account doesn\u2019t have access</h1><p>You\u2019re signed in as ' + esc(shared.email) + '.</p>' : '<h1>Nothing is shared yet</h1><p>You\u2019re signed in as ' + esc(shared.email) + '. The list shows up here once a manager shares it.</p>') + b('out', 'Use a different account', 'go') + (location.hash === '#setup' ? '<h2>First-time setup</h2>' + (S.localCopy().biz.some(x => x.space !== 'sample') ? b('up', 'Share the list on this device') : '<button class="btn" type="button" data-do="import">Load a Dream100 file</button>') + '<button class="btn" type="button" data-do="newspace">Start an empty location</button>' : '')
      : st === 'offline' ? lost : '<p role="status">Loading\u2026</p>'
      : st === 'loading' ? '<p role="status">Checking your sign-in\u2026</p>'
      : st === 'offline' ? lost
      : st === 'verify' ? window.Cloud.panel(esc)
      : '<h1>Sign in to continue</h1>' + b('in', 'Sign in with Google', 'go')) + '</div>';
  }
  function paint() {
    const shared = S.cloud && S.cloud.user, shut = locked() || (shared && !S.data.spaces.length);
    document.body.classList.toggle('locked', !!shut); if (shut) return gate(shared); $('gate').replaceChildren();
    if (!S.data.spaces.length) { const s = newSpace(Repair.HOME); S.setPref('space', s.id); }
    if (!S.get('spaces', S.prefs.space)) S.setPref('space', S.data.spaces[0].id);
    put($('tabs'), TABS.map(t => '<button type="button" data-tab="' + t[0] + '"' + (ui.tab === t[0] ? ' aria-current="page"' : '') + '>' + I(t[2]) + t[1] + '</button>').join(''));
    put($('space'), S.data.spaces.map(s => '<option value="' + esc(s.id) + '"' + (s.id === space().id ? ' selected' : '') + '>' + esc(s.name) + '</option>').join('') + '<option value="+">Add a location\u2026</option>');
    for (const t of TABS) $('v-' + t[0]).hidden = ui.tab !== t[0];
    document.body.classList.toggle('mapbig', ui.big && ui.tab === 'day');
    put($('banner'), S.cloud && S.cloud.user && window.Cloud.ready && ui.tab !== 'set' && window.Cloud.waiting() ? '<div class="banner">' + plural(window.Cloud.waiting(), 'business is', 'businesses are') + ' only on this device.<button class="text" data-cloud="up">Move to the shared list</button></div>' : S.saveFailed ? '<div class="banner">This browser is not letting Dream100 save. Private windows do this. Export a backup before you close it.<button class="text" data-do="backup">Export backup</button></div>' : DEMO ? '<div class="banner">' + window.D100_DEMO + '</div>' : '');
    ({ day: paintDay, biz: paintBiz, lists: paintLists, past: paintPast, ideas: paintIdeas, set: paintSet })[ui.tab]();
  }

  function paintDay() {
    if (ui.tab !== 'day' || !space()) return;
    const m = model(), { r, t, s } = m, hol = E.holiday(ui.date), total = m.stops.length, done = m.stops.filter(b => r.marks[b.id]).length, start = startOf(r), any = chosen(r), name = routeName(r);
    put($('dayhead'), '<div class="datebar"><button class="icon" type="button" data-day="-1" aria-label="Day before">' + I('left') + '</button><h1>' + (ui.date === today() ? 'Today, ' : '') + niceDate(ui.date, ui.date === today() ? { month: 'short', day: 'numeric' } : undefined) + '</h1><label class="icon" title="Pick a date">' + I('cal') + '<input type="date" id="date" aria-label="Pick a date" value="' + ui.date + '"></label><button class="icon" type="button" data-day="1" aria-label="Day after">' + I('right') + '</button></div>'
      + (mine('biz').length ? '<div class="listbar"><button type="button" class="listbtn" data-do="picklist" aria-label="' + (any ? 'List: ' + esc(name) + '. Change it' : 'Pick a list') + '">' + I('list') + '<span>' + (any ? esc(name) : 'Pick a list') + '</span>' + I('search') + '</button>' + (r.lists.length ? starBtn(keyOf(r.lists)) + '<label class="who">Who <select id="who"><option value="">Everyone</option>' + MOODS.slice(0, 3).map(x => '<option value="' + x[0] + '"' + (r.moods.includes(x[0]) ? ' selected' : '') + '>' + x[1] + '</option>').join('') + '</select></label>' : '') + '</div>' : '')
      + (total ? '<div class="sum"><div><b>' + (done ? total - done : total) + '</b>' + (done ? 'left of ' + total : total === 1 ? 'stop' : 'stops') + '</div><div><b>' + E.span(done ? t.left : t.drive) + '</b>driving' + (done ? ' left' : '') + ', ' + E.miles(done ? t.leftDist : t.dist) + '</div><div><b>' + E.clock(t.done) + '</b>' + (t.home ? 'back' : 'finished') + '</div><div><b>' + m.stops.filter(b => !r.marks[b.id]).reduce((n, b) => n + boxes(b), 0) + '</b>treat boxes' + (done ? ' left' : '') + '</div></div>' : ''));

    let h = ''; $('v-day').classList.toggle('nobiz', !mine('biz').length); $('v-day').classList.toggle('nolist', !any && !total);
    if (coming()) h = '<div class="empty"><p role="status">Loading your businesses\u2026</p></div>';
    else if (!mine('biz').length) h = '<div class="empty"><h2>Start with your spreadsheet</h2><p>Bring in every business at once. Dream100 finds each address on the map and sorts them onto lists by area.</p><div class="row"><button class="btn go" data-do="import">' + I('up') + 'Import spreadsheet</button><button class="btn" data-do="newbiz">Add one by hand</button></div><button class="text" data-do="sample">Look around with sample stops first</button></div>';
    else {
      const nextDay = upcoming()[0], isDay = dreamDays().includes(ui.date), checked = space().checked && space().checked.d === ui.date;
      h += '<div class="sched"><button class="btn go" type="button" data-do="schedule">' + I('cal') + 'Schedule Dream100</button><button class="btn phoneonly" type="button" data-do="onmap">' + I('search') + 'Search the map</button>' + (nextDay ? '<p>Next: ' + (nextDay === ui.date ? '<b>' + (nextDay === today() ? 'today' : niceDate(nextDay)) + '</b>' : '<button class="text" type="button" data-goto="' + nextDay + '">' + (nextDay === today() ? 'today' : niceDate(nextDay)) + '</button>') + '</p>' : '') + newsBtn() + '</div>';
      const planned = planText(ui.date), ready = plannedFor(ui.date); if (planned && (isDay || (ready.length && !ready.some(id => r.lists.includes(id))))) h += '<div class="notice">' + I('cal') + '<span class="grow">' + (isDay ? 'Scheduled: ' : 'Planned for you: ') + esc(isDay ? planned : listWords(ready)) + '</span>' + (ready.length && !ready.some(id => r.lists.includes(id)) ? '<button class="text" type="button" data-do="useplan">Use it</button>' : '') + '</div>';
      else if (isDay && !checked && ui.date > today()) h += '<div class="notice">Dream100 is scheduled for this day.<button class="text" type="button" data-do="schedule">Pick the list</button></div>';
      h += townNote() + splitNote(r);
      { const was = any ? seenBefore(r) : []; if (was.length) h += '<div class="notice">' + I('check') + '<span class="grow">' + plural(was.length, 'place') + ' here ' + (was.length === 1 ? 'was' : 'were') + ' already seen this round.</span><button class="text" type="button" data-do="leaveseen">Leave ' + (was.length === 1 ? 'it' : 'them') + ' out</button></div>'; }
      if (isDay && !checked && ui.date === today() && nowMin() > 480) h += '<div class="notice red">Today\u2019s business check hasn\u2019t been run. Ask Claude to run it.</div>';
      if (!any && !total) h += '<div class="picker"><h2>Which list are you driving?</h2>' + pickField('lq', ui.lq) + '<div id="pickrows">' + pickRows(ui.lq) + '</div></div>';
      h += '<div class="tools"><button class="btn small" data-do="addstop">' + I('plus') + 'Add a stop</button>' + (total ? '<button class="btn small" data-do="whole">Open entire route</button><button class="btn small" data-do="loading">' + I('box') + 'Loading list</button>' : '') + (total && shared() && openLists(r).length && !clash(r).length && ui.date >= today() ? '<button class="btn small" data-do="split">' + I('fork') + 'Split with someone</button>' : '') + (total ? seg() : '') + '</div>';
      h += okNote();
      if (hol) h += '<div class="notice">' + esc(hol) + '. Regular hours are shown, so call ahead: many places change them.</div>';
      if (!start) h += '<div class="notice">Set where you start and the order will begin from there.<button class="text" data-do="start">Set starting point</button></div>';
      if (total && !ui.busy && !t.roads) h += '<div class="notice">Drive times are rough estimates right now because the road service didn\u2019t answer.' + (DEMO ? '' : '<button class="text" data-do="retry">Try again</button>') + '</div>';
      const H = b => E.hoursOn(b, ui.date), late = t.rows.filter(x => !x.m && x.at != null && !E.fit(H(x.b), x.at).ok).length;
      if (late && r.sort !== 'hours') h += '<div class="notice red">' + plural(late, 'stop') + (late === 1 ? ' doesn\u2019t' : ' don\u2019t') + ' fit opening hours in this order.<button class="text" data-sort="hours">Reorder to fit hours</button></div>';
      else if (r.sort === 'hours') h += '<div class="notice">Ordered to fit opening hours' + (late ? '. ' + plural(late, 'stop') + ' still can\u2019t be reached while open' : '') + '.<button class="text" data-sort="drive">Use shortest drive</button></div>';
      else if (r.sort === 'manual') h += '<div class="notice">You changed this order by hand.<button class="text" data-sort="drive">Use shortest drive</button></div>';
      if (ui.busy) h += '<div class="notice" role="status">Checking real drive times\u2026</div>';
      if (total) h += road(m, H);
      else if (any) h += '<div class="empty"><h2>Nothing to drive on ' + esc(name) + '</h2><p>' + (s.out.length ? 'Every business on it is closed, taken off or marked don\u2019t go for this day.' : 'This list is empty. Pick another one or add a stop.') + '</p></div>';
      if (s.out.length) { const c = k => s.out.filter(o => o.why === k).length, bits = [[c('closed'), 'closed'], [c('avoid'), 'don\u2019t go'], [c('removed'), 'taken off'], [c('nopin'), 'without a place on the map']].filter(x => x[0]).map(x => x[0] + ' ' + x[1]).join(', ');
        h += '<details class="tray"' + (s.out.length < 4 || ui.trayOpen ? ' open' : '') + '><summary><h2>Left out of this route</h2><span class="muted">' + bits + '</span></summary><ul>' + s.out.map(o => '<li><div><strong>' + esc(o.b.name) + '</strong> ' + (o.why === 'avoid' ? '<span class="tag no">' + I('ban') + 'Don\u2019t go</span>' : '') + '<br><span class="muted">' + esc(o.text) + '</span></div>' + (o.why === 'closed' ? '<button class="text" data-force="' + esc(o.b.id) + '">Include anyway</button>' : o.why === 'removed' ? '<button class="text" data-back="' + esc(o.b.id) + '">Put back</button>' : '<button class="text" data-biz="' + esc(o.b.id) + '">' + (o.why === 'nopin' ? 'Fix address' : 'Open') + '</button>') + '</li>').join('') + '</ul></details>'; }
    }
    put($('daylist'), h); Pics.fill($('daylist'));
    const nx = m.next && t.rows.find(x => x.b === m.next), left = total - done;
    const live = r.began != null && r.ended == null && ui.date === today(), rec = Track.run === r.id;
    put($('nextbar'), total && ui.date === today() ? (live && space().track !== false ? '<div class="recbar"><span class="' + (Track.state === 'on' ? 'on' : '') + '">' + I('rec') + (Track.state === 'on' ? 'Your route is being recorded' + (S.cloud && S.cloud.user ? ' for your manager' : '') : Track.state === 'denied' ? 'Location is off, only check-off times are saved' : rec ? 'Finding your location\u2026' : 'Route recording is paused') + '</span>' + (rec ? '' : '<button class="text" type="button" data-do="resume">Resume</button>') + '<button class="text" type="button" data-do="endround">End round</button></div>' : '')
      + (nx ? '<div class="nextbar"><div>' + (nx.leg ? E.span(nx.leg[0]) + ' to stop ' : 'Stop ') + (m.stops.indexOf(nx.b) + 1) + ' of ' + total + '<b>' + esc(nx.b.name) + '</b></div>' + (r.began == null && !done ? '<button class="btn" type="button" data-do="begin">Start round</button>' : '') + goBtn(nx.b) + '</div>' : left ? '' : '<div class="nextbar"><div>' + tally(r) + '<b>Round finished</b></div>' + (live ? '<button class="btn go" type="button" data-do="endround">End round</button>' : '') + '</div>') : '');
    paintMap(m);
  }
  const seg = () => '<div class="seg" role="group" aria-label="Open directions in"><button type="button" data-app="google" aria-pressed="' + (S.prefs.app !== 'apple') + '">Google</button><button type="button" data-app="apple" aria-pressed="' + (S.prefs.app === 'apple') + '">Apple</button></div>';
  const goBtn = b => '<a class="btn go" target="_blank" rel="noopener" href="' + esc(E.goLink(S.prefs.app, b)) + '">' + I('nav') + 'Go<span class="sr"> to ' + esc(b.name) + ' in ' + (S.prefs.app === 'apple' ? 'Apple' : 'Google') + ' Maps</span></a>';
  const tally = r => { const c = { completed: 0, skipped: 0, closed: 0 }; for (const k in r.marks) if (biz(k)) c[r.marks[k].s]++; return Object.entries(c).filter(x => x[1]).map(x => x[1] + ' ' + x[0]).join(', ') || 'Nothing checked'; };

  const lastTime = b => { const x = diary(b).find(y => y.t && y.d !== ui.date); return x ? '<p class="last"><b>' + (x.d ? longDate(x.d) : esc(x.l)) + ':</b> ' + esc(x.t) + '</p>' : ''; };
  // ---------- pictures and the main note ----------
  const picStrip = b => { const P = Pics.of(b), busy = Pics.busy.has(b.id); return '<div class="pics">' + P.map(p => '<button type="button" class="pic" data-seepic="' + esc(b.id) + '" aria-label="Pictures of ' + esc(b.name) + '"' + (p.w && p.h ? ' style="aspect-ratio:' + Math.min(1.8, Math.max(0.7, p.w / p.h)).toFixed(2) + '"' : '') + '><img alt="' + esc(b.name) + '" data-pic="' + esc(p.id) + '" data-space="' + esc(b.space) + '"' + (Pics.src(p.id) ? ' src="' + Pics.src(p.id) + '"' : '') + '></button>').join('') + (P.length < Pics.MAX ? '<button type="button" class="addpic" data-addpic="' + esc(b.id) + '"' + (busy ? ' disabled' : '') + '>' + I('cam') + (busy ? 'Adding\u2026' : 'Add picture') + '</button>' : '') + '</div>'; };
  function addPic(id) { // the picker lives outside the list, so a redraw can't lose it
    const i = document.createElement('input'); i.type = 'file'; i.accept = 'image/*'; i.multiple = true; i.hidden = true; (document.querySelector('dialog[open]') || document.body).append(i);
    i.onchange = async () => { const f = [...i.files]; i.remove(); if (!f.length) return; const n = await Pics.add(id, f); toast(n.done ? plural(n.done, 'picture') + ' added' + (n.bad ? ', ' + n.bad + ' couldn\u2019t be read' : '') : 'That picture couldn\u2019t be read. Try a photo or a screenshot.'); };
    i.addEventListener('cancel', () => i.remove()); i.click();
  }
  function seePics(id) {
    const b = biz(id); if (!b) return;
    dialog(b.name, '<div class="album">' + Pics.of(b).map(p => '<figure class="pic"><img alt="' + esc(b.name) + '" data-pic="' + esc(p.id) + '" data-space="' + esc(b.space) + '"' + (Pics.src(p.id) ? ' src="' + Pics.src(p.id) + '"' : '') + '><figcaption><span>' + esc([p.by, p.at ? longDate(E.isoDate(new Date(p.at))) : ''].filter(Boolean).join(', ')) + '</span><button class="text bad" type="button" data-rmpic="' + esc(p.id) + '">Remove</button></figcaption></figure>').join('') + '</div>', '<button class="btn" type="button" data-addpic>' + I('cam') + 'Add picture</button>', ({ d, q, qa, close }) => {
      Pics.fill(d); q('[data-addpic]').onclick = () => { close(); addPic(id); };
      qa('[data-rmpic]').forEach(x => x.onclick = () => { if (x.dataset.sure) { close(); Pics.remove(id, x.dataset.rmpic); toast('Picture removed'); } else { x.dataset.sure = 1; x.textContent = 'Tap again to remove'; } });
    });
  }
  function mainBox(id) {
    const b = biz(id), quick = ['Extra cards', 'Extra cookies', 'Flyers', 'Potty books', 'Call when there'];
    dialog('Main note for ' + b.name, '<label class="fld">What to bring or remember<textarea id="f-main" maxlength="160" rows="3">' + esc(mainOf(b)) + '</textarea></label><div class="chips" role="group" aria-label="Quick add">' + quick.map(x => '<button type="button" class="chip" data-q="' + x + '">' + x + '</button>').join('') + '</div>', '<button class="btn main" type="submit">Save</button>', ({ d, q, qa, close }) => {
      const f = q('#f-main'); f.focus(); f.setSelectionRange(f.value.length, f.value.length);
      qa('[data-q]').forEach(x => x.onclick = () => { const v = f.value.trim(); if (!v.toLowerCase().includes(x.dataset.q.toLowerCase())) f.value = (v ? v.replace(/[.,]$/, '') + ', ' + x.dataset.q.toLowerCase() : x.dataset.q).slice(0, 160); f.focus(); });
      d._submit = () => { const v = f.value.trim(); close(); S.put('biz', Object.assign({}, biz(id), { main: v })); toast('Main note saved'); };
    });
  }

  // ---------- is everybody still open? ----------
  const found = () => mine('biz').filter(b => b.check && !noGo(b) && (b.check.s !== 'today' || b.check.d === ui.date));
  const okNote = () => { const last = space().checked; return !found().length && last && last.d === today() && ui.date === today() ? '<div class="notice good">' + I('check') + 'Checked today: all ' + last.n + ' businesses look open.</div>' : ''; };
  const WORD = { closed: 'Closed for good', temp: 'Closed for now', today: 'Closed today', moved: 'Moved' }, chKey = c => [c.d, c.s, c.a || ''].join('|');
  const chText = c => WORD[c.s] + (c.s === 'moved' && c.a ? ' to ' + c.a : '') + '. ' + (c.t ? c.t.replace(/[.]$/, '') + '. ' : '') + 'Found ' + E.shortDate(c.d) + '.';
  // Changes this person hasn't dismissed yet. Dismissing only quiets the pop-up: a closed place stays off the route either way.
  const news = () => { const seen = S.prefs.seen || {}, off = asleep(); return mine('biz').filter(b => b.check && !noGo(b) && !off.has(b.id) && (b.check.s !== 'today' || b.check.d === today()) && seen[b.id] !== chKey(b.check)).sort(byName); };
  const quiet = B => { const o = {}; for (const b of mine('biz')) if (b.check && (S.prefs.seen || {})[b.id]) o[b.id] = S.prefs.seen[b.id]; for (const b of B) if (b && b.check) o[b.id] = chKey(b.check); S.setPref('seen', o); };
  const newsBtn = () => { const n = news().length; return n ? '<button class="btn small alert" type="button" data-do="changes">' + plural(n, 'change') + '</button>' : ''; };
  const told = new Set(), typingNow = () => { const a = document.activeElement; return !!a && (a.tagName === 'TEXTAREA' || (a.tagName === 'INPUT' && !/^(checkbox|radio|button)$/.test(a.type))); };
  document.addEventListener('focusout', () => setTimeout(tellNews, 400)); // it waits while somebody is typing
  function tellNews() {
    if (locked() || !space() || coming() || /^#(runcheck|load)/.test(location.hash) || document.querySelector('dialog[open]') || typingNow()) return;
    const N = news(); if (N.some(b => !told.has(b.id + chKey(b.check)))) newsBox();
  }
  function newsBox() {
    const N = news(); if (!N.length) return; N.forEach(b => told.add(b.id + chKey(b.check)));
    dialog(plural(N.length, 'business has', 'businesses have') + ' changed', '<ul class="newslist"></ul>', '<button class="btn" type="button" data-all>Dismiss all</button>', ({ d, q, close }) => {
      const draw = () => { const L = news(); if (!L.length) return close(); q('.dh h2').textContent = plural(L.length, 'business has', 'businesses have') + ' changed'; q('[data-all]').hidden = L.length < 2; q('.newslist').innerHTML = L.map(b => '<li><p><b>' + esc(b.name) + '</b><br>' + esc(chText(b.check)) + '</p><div class="row"><button class="btn small" type="button" data-ok="' + esc(b.id) + '" aria-label="Dismiss ' + esc(b.name) + '">Dismiss</button><button class="btn main small" type="button" data-ed="' + esc(b.id) + '" aria-label="Edit ' + esc(b.name) + '">Edit</button></div></li>').join(''); }; draw();
      d.addEventListener('click', e => { const x = e.target.closest('[data-ok],[data-ed],[data-all]'); if (!x) return; const id = x.dataset.ok || x.dataset.ed; quiet(id ? [biz(id)] : news()); if (x.dataset.ed) { close(); openBiz(id); } else draw(); });
      d.addEventListener('close', () => paint());
    });
  }
  function fix(id, how) {
    const b = biz(id), c = b.check || {}, n = Object.assign({}, b, { check: null });
    if (how === 'edit') return openBiz(id);
    if (how === 'gone') { n.avoid = true; n.avoidWhy = 'Closed for good, found ' + longDate(c.d) + (c.t ? '. ' + c.t : ''); }
    if (how === 'addr') { n.address = c.a; n.lat = n.lng = null; n.geo = ''; n.notes = [b.notes, 'Moved from ' + b.address + '.'].filter(Boolean).join('\n'); }
    if (how === 'no') n.checkNo = { s: c.s, a: c.a || '', d: today() };
    change(b.name + { gone: ' moved to Don\u2019t go', addr: ' has its new address', no: ' stays as it was' }[how], () => S.put('biz', n, true)); Geo.run();
  }
  // ---------- Dream100 days ----------
  const dayHere = () => { try { return new Date().toLocaleDateString('en-CA', { timeZone: space().tz || undefined }); } catch (e) { return today(); } };
  const dreamDays = () => ((space() || {}).days || []).slice().sort(), upcoming = () => dreamDays().filter(d => d >= today());
  function setDay(d, on) { const s = space(), keep = (s.days || []).filter(x => x !== d && x >= E.addDays(today(), -90)); S.put('spaces', Object.assign({}, s, { days: on ? keep.concat(d).sort() : keep, tz: Intl.DateTimeFormat().resolvedOptions().timeZone || s.tz || '' })); }
  // Taking a day off also drops its lists and drivers
  const dropDay = d => change(niceDate(d) + ' taken off', () => { setDay(d, false); for (const p of plansOn(d)) S.del('plans', p.id, true); });
  const topIds = () => { const T = topLists(); return [...new Set(T.P.concat(T.most).flatMap(x => idsIn(x.k)))].filter(id => !id.startsWith('g:')); };
  function scheduleBox() {
    let sel = '', more = false, m = (ui.date > today() ? ui.date : today()).slice(0, 7);
    dialog('Schedule Dream100', '<p>Tap a day, then pick the list' + (shared() ? ' and who is driving' : '') + '.</p><div class="calendar"></div><div data-plan></div><div data-up></div><p class="muted" data-how></p>', '<button class="btn main" type="submit">Done</button>', ({ d, q, close }) => {
      const row = (p, used) => '<div class="planrow"><label class="fld">Which list?<select data-planlist="' + esc(p ? p.list : '') + '"><option value="">' + (p ? 'No list' : 'Pick a list') + '</option>' + listOptions(p && p.list, l => l.id, l => fullList(l.id), l => (p && l.id === p.list) || (!l.off && stopsOn(l.id).length), p ? [] : topIds()).replace(/<option value="([^"]*)"/g, (t, id) => used.has(id) && (!p || id !== p.list) ? t + ' disabled' : t) + '<optgroup label="Everything in a group">' + groups().filter(g => lists().filter(l => l.group === g.id && !l.off && stopsOn(l.id).length).length > 1).map(g => '<option value="g:' + esc(g.id) + '"' + (p && p.list === 'g:' + g.id ? ' selected' : used.has('g:' + g.id) ? ' disabled' : '') + '>' + esc(listName('g:' + g.id)) + '</option>').join('') + '</optgroup></select></label>'
        + (p && shared() ? '<div class="fld"><span>Who is driving?</span><div class="chips" role="group" data-row="' + esc(p.list) + '"><button type="button" class="chip" data-anyone aria-pressed="' + !(p.who || []).length + '">Anyone</button>' + driverChips(p.who || []) + '</div></div>' + ((p.who || []).length > 1 ? '<p class="muted">' + (p.half ? 'Split ' + ways(p.who.length) + ': ' + p.who.map(e => esc(nameOf(e)) + ' ' + (p.half[e] || []).length).join(', ') + ' stops. No place gets visited twice. ' : 'Not split. Everybody gets the whole list. ') + '<button class="text" type="button" data-halve="' + esc(p.list) + '">' + (p.half ? 'Don\u2019t split' : 'Split it') + '</button></p>' : '') : '') + '</div>';
      const draw = focus => {
        const [y, mo] = m.split('-').map(Number), first = new Date(y, mo - 1, 1), n = new Date(y, mo, 0).getDate(), on = new Set(dreamDays()), T = today(), past = m <= T.slice(0, 7); if (sel && !on.has(sel)) sel = '';
        q('.calendar').innerHTML = '<div class="calhead"><button class="icon" type="button" data-mon="-1" aria-label="Month before"' + (past ? ' disabled' : '') + '>' + I('left') + '</button><h3 aria-live="polite">' + first.toLocaleDateString('en-US', { month: 'long', year: 'numeric' }) + '</h3><button class="icon" type="button" data-mon="1" aria-label="Month after">' + I('right') + '</button></div><div class="calgrid">' + ['S', 'M', 'T', 'W', 'T', 'F', 'S'].map(x => '<span aria-hidden="true">' + x + '</span>').join('') + '<i style="grid-column:span ' + (first.getDay() || 1) + '"' + (first.getDay() ? '' : ' hidden') + '></i>' + Array.from({ length: n }, (_, i) => { const k = m + '-' + String(i + 1).padStart(2, '0'); return '<button type="button" data-d="' + k + '" aria-pressed="' + on.has(k) + '" aria-label="' + niceDate(k, { weekday: 'long', month: 'long', day: 'numeric' }) + '"' + (k < T ? ' disabled' : '') + ' class="' + (k === T ? 'now' : '') + (k === sel ? ' sel' : '') + '">' + (i + 1) + '</button>'; }).join('') + '</div>';
        const P = sel ? plansOn(sel) : [], used = new Set(P.map(p => p.list));
        q('[data-plan]').innerHTML = sel ? '<div class="dayplan"><div class="row"><h3 class="grow">' + niceDate(sel, { weekday: 'long', month: 'long', day: 'numeric' }) + '</h3><button class="text bad" type="button" data-drop="' + sel + '">Take this day off</button></div>' + P.map(p => row(p, used)).join('') + (!P.length || more ? row(null, used) : '<button class="text" type="button" data-another>' + I('plus') + 'Add another list</button>') + '</div>' : '';
        q('[data-how]').innerHTML = upcoming().some(d => d > today()) ? 'Send Claude these dates and every business gets looked up at 6:36 those mornings, and on no other day. Closed ones come off that day\u2019s route.<br><button class="btn small" type="button" data-dates style="margin-top:10px">' + I('copy') + 'Copy dates for Claude</button>' : '';
        const U = upcoming(), late = U.includes(T) && !(space().checked && space().checked.d === T) && nowMin() > 390;
        q('[data-up]').innerHTML = (U.length ? '<h3>Scheduled</h3><ul class="plainlist dayslist">' + U.map(k => '<li><span class="grow"><b>' + niceDate(k, { weekday: 'long', month: 'short', day: 'numeric' }) + '</b>' + (k === T ? ' (today)' : '') + (E.holiday(k) ? ' <span class="tag">' + esc(E.holiday(k)) + '</span>' : '') + '<br><span class="muted">' + (esc(planText(k)) || 'No list picked yet') + '</span></span>' + (k === sel ? '' : '<button class="text" type="button" data-d="' + k + '" data-edit aria-label="Change ' + niceDate(k) + '">Change</button>') + '<button class="text" type="button" data-open="' + k + '">See route</button></li>').join('') + '</ul>' : '') + (late ? '<p class="warn">This morning\u2019s check time has passed. For today, ask Claude to run it now.</p>' : '');
        const f = focus && q(focus); if (f) { f.focus(); const w = f.closest('.planrow'); if (w) w.scrollIntoView({ block: 'nearest' }); }
      }; draw();
      const at = list => '[data-row="' + CSS.escape(list) + '"] ', setWho = (list, W) => { S.act(() => { if (W.length > 1) splitUp([list], W, sel); else planPut(sel, list, { who: W, half: null }); }); };
      d.addEventListener('change', e => { const t = e.target; if (!('planlist' in t.dataset)) return; const was = t.dataset.planlist, now = t.value; if (was === now) return; const old = was ? S.get('plans', planId(sel, was)) || {} : {}, W = old.who || []; more = false; S.act(() => { if (was) S.del('plans', planId(sel, was), true); if (now) { planPut(sel, now, Object.assign({ who: W, half: null }, old.at ? { at: old.at } : {})); if (W.length > 1) splitUp([now], W, sel); } }); draw(now ? '[data-planlist="' + CSS.escape(now) + '"]' : '[data-planlist]'); });
      d.addEventListener('click', e => { const x = e.target.closest('[data-mon],[data-d],[data-open],[data-drop],[data-dates],[data-who],[data-anyone],[data-else],[data-halve],[data-another]'); if (!x || x.disabled) return; const a = x.dataset, list = x.closest('[data-row]') && x.closest('[data-row]').dataset.row, now = () => (S.get('plans', planId(sel, list)) || {}).who || [];
        if ('dates' in a) { const t = 'Run my Dream100 business check at 6:36 AM on only these dates: ' + upcoming().filter(k => k > today()).map(k => niceDate(k, { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })).join('; ') + '. Use a one-time task for each date, never a daily one. The steps are saved in my scheduled task "Dream100 business check".'; (navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject()).then(() => toast('Copied. Paste it to Claude'), () => { q('[data-how]').innerHTML = '<textarea rows="5" readonly>' + esc(t) + '</textarea>'; q('[data-how] textarea').select(); }); return; }
        if (a.mon) { const [y, mo] = m.split('-').map(Number), z = new Date(y, mo - 1 + +a.mon, 1); m = E.isoDate(z).slice(0, 7); draw('[data-mon="' + a.mon + '"]'); }
        else if (a.d) { if (!dreamDays().includes(a.d)) setDay(a.d, true); sel = a.d; more = false; m = sel.slice(0, 7); draw(a.d && '[data-d="' + a.d + '"]'); const p = q('.dayplan'); if (p) p.scrollIntoView({ block: 'nearest' }); }
        else if (a.drop) { dropDay(a.drop); sel = ''; draw('[data-d="' + a.drop + '"]'); }
        else if ('another' in a) { more = true; draw('[data-planlist=""]'); }
        else if (a.who) { const W = now(), i = W.indexOf(a.who); setWho(list, i < 0 ? W.concat(a.who) : W.filter(y => y !== a.who)); draw(at(list) + '[data-who="' + CSS.escape(a.who) + '"]'); }
        else if ('anyone' in a) { setWho(list, []); draw(at(list) + '[data-anyone]'); }
        else if ('else' in a) askDriver(v => { const W = now(); if (!W.includes(v)) setWho(list, W.concat(v)); draw(at(list) + '[data-who="' + CSS.escape(v) + '"]'); });
        else if (a.halve) { const p = S.get('plans', planId(sel, a.halve)); S.act(() => { if (p.half) planPut(sel, a.halve, { half: null }); else splitUp([a.halve], p.who, sel); }); draw('[data-halve="' + CSS.escape(a.halve) + '"]'); }
        else if (a.open) { close(); ui.tab = 'day'; ui.date = a.open; paint(); plan(); scrollTo(0, 0); } });
      d.addEventListener('close', () => { paint(); plan(); }); d._submit = close;
    });
  }
  // The page the morning check opens (#runcheck). It says in plain words whether there is anything to do today.
  let ran = false;
  function runCheck() {
    if (ran || location.hash !== '#runcheck' || locked() || !space() || coming() || !mine('biz').length) return; ran = true;
    const T = dayHere(), s = space(), on = (s.days || []).includes(T), done = s.checked && s.checked.d === T; S.put('spaces', Object.assign({}, s, { helper: new Date().toISOString() }), true);
    if (on && !done) return checkBox('RUN THE CHECK. Dream100 is scheduled for today, ' + T + '.');
    dialog('Business check', '<p><strong>' + (on ? 'ALREADY DONE. Today\u2019s check, ' + T + ', was saved.' : 'NOTHING TO DO. Dream100 is not scheduled for today, ' + T + '.') + '</strong></p>', '', () => {});
  }

  // Results come in one line per business: id | open, closed, temporarily closed, closed today, moved, unknown or note | detail | new address
  function takeResults(text) {
    const T = dayHere();
    const kind = t => /^note$/i.test(t) ? 'note' : /today/i.test(t) ? 'today' : /temp|for now/i.test(t) ? 'temp' : /moved/i.test(t) ? 'moved' : /closed/i.test(t) ? 'closed' : /^open/i.test(t) ? 'open' : ''; let n = 0, news = 0, notes = 0, odd = 0;
    S.act(() => {
      for (const line of String(text).split('\n')) {
        const p = line.split('|').map(x => x.trim()); if (p.length < 2) continue; const b = biz(p[0]), s = kind(p[1]); if (!b || b.space !== space().id || (!s && !/^unknown/i.test(p[1]))) { odd++; continue; }
        if (s === 'note') { S.put('biz', Object.assign({}, b, { main: (p[2] || '').slice(0, 160) }), true); notes++; continue; }
        if (!s) continue; n++;
        if (s === 'open') { if (b.check) S.put('biz', Object.assign({}, b, { check: null }), true); continue; }
        const was = b.checkNo, same = was && was.s === s && norm(was.a) === norm(p[3]) && E.addDays(was.d, 60) > T; if (same || (s === 'moved' && p[3] && E.addrKey(p[3]) === E.addrKey(b.address))) continue;
        if (!b.check || b.check.s !== s || norm(b.check.a) !== norm(p[3]) || s === 'today') S.put('biz', Object.assign({}, b, { check: { d: T, s, t: (p[2] || '').slice(0, 200), a: p[3] || '' } }), true); news++;
      }
      if (n) S.put('spaces', Object.assign({}, space(), { checked: { d: T, n } }), true);
    });
    return { n, news, notes, odd };
  }
  function checkBox(say) {
    const off = asleep(), L = mine('biz').filter(b => !noGo(b) && !off.has(b.id)).sort(byName);
    dialog('Business check', (typeof say === 'string' ? '<p><strong>' + esc(say) + '</strong></p>' : '') + '<label class="fld">Businesses to look up (' + L.length + ')<textarea id="f-tocheck" readonly rows="6">' + L.map(b => [b.id, b.name, b.address, b.phone].map(x => String(x || '').replace(/[|\n]/g, ' ')).join(' | ')).map(esc).join('\n') + '</textarea></label><label class="fld">Results<small>One per line: id | open, closed, temporarily closed, closed today or moved | what was found | new address</small><textarea id="f-results" rows="6"></textarea></label>', '<button class="btn main" type="submit">Save results</button>', ({ d, q, close }) => {
      d._submit = () => { const r = takeResults(q('#f-results').value); if (!r.n && !r.notes) return toast('No results found in that text'); close(); toast([r.n && r.n + ' checked', r.n && plural(r.news, 'change'), r.notes && plural(r.notes, 'note') + ' saved', r.odd && plural(r.odd, 'line') + ' skipped'].filter(Boolean).join(', ')); };
    });
  }

  const askFor = b => { const P = folks(b); return P.length ? '<button type="button" class="askfor" data-folks="' + esc(b.id) + '">' + I('folk') + '<span>Ask for ' + P.slice(0, 2).map(folkText).join('<br>or ') + (P.length > 2 ? '<br>and ' + (P.length - 2) + ' more' : '') + '</span></button>' : ''; };
  // ---------- what goes in the car ----------
  const PACK = [['treat', 'Treat boxes'], ['flyer', 'Flyers'], ['card', 'Business cards'], ['book', 'Potty books'], ['cookie', 'Cookies']];
  function loadingBox() {
    const r = run(), key = r.id, B = model().stops.filter(b => !r.marks[b.id]), W = new Map(B.map(b => [b.id, E.wants(mainOf(b))])), day = ui.date === today() ? 'today' : niceDate(ui.date), got = () => S.prefs.packed && S.prefs.packed.k === key ? S.prefs.packed.v : [];
    const rows = PACK.map(([k, t]) => { if (k === 'treat') { const n = b => Math.max(boxes(b), (W.get(b.id).treat || {}).n || 0), N = B.reduce((s, b) => s + n(b), 0), big = B.filter(b => n(b) > 1); return [k, t, N, N ? (big.length ? '1 for each stop, except ' + big.map(b => b.name + ' (' + n(b) + ')').join(', ') : '1 for each of ' + plural(B.length, 'stop')) : '']; }
      const L = B.filter(b => W.get(b.id)[k]), some = L.map(b => W.get(b.id)[k]); return [k, t, L.length, L.map((b, i) => b.name + (some[i].n > 1 ? ' (' + some[i].n + (some[i].up ? '+' : '') + ')' : some[i].x ? ' (extra)' : '')).join(', ')]; });
    const zero = B.filter(b => boxes(b) === 0 && !(W.get(b.id).treat || {}).n); rows[0][3] += zero.length && rows[0][3] ? '. None for ' + zero.map(b => b.name).join(', ') : '';
    const calls = B.filter(b => /\bcall (?:first|ahead|before)\b/i.test(mainOf(b))), other = B.filter(b => W.get(b.id).miss || (/\b(?:bring|take|drop off|grab)\b/i.test(mainOf(b)) && !Object.keys(W.get(b.id)).length));
    const line = x => '<li><label class="check"><input type="checkbox" data-got="' + x[0] + '"' + (got().includes(x[0]) ? ' checked' : '') + (x[2] ? '' : ' disabled') + '><span class="grow"><b>' + x[1] + '</b>' + (x[2] ? x[3] ? '<small>' + esc(x[3]) + '</small>' : '' : '<small>No main note asks for these</small>') + '</span>' + (x[2] ? '<b class="n">' + x[2] + (x[0] === 'treat' ? '' : '<small>' + (x[2] === 1 ? 'stop' : 'stops') + '</small>') + '</b>' : '') + '</label></li>';
    dialog('Loading list for ' + day, '<p class="muted">' + plural(B.length, 'stop') + (routeName(r) ? ', ' + esc(r.lists.length ? listWords(r.lists) : routeName(r)) : '') + '. Added up from the main notes.</p><ul class="packlist">' + rows.filter(x => x[0] !== 'cookie' || x[2]).map(line).join('') + '</ul>' + (other.length ? '<div><h3>Also in the notes</h3><ul class="plainlist">' + other.map(b => '<li><span><b>' + esc(b.name) + '</b><br>' + esc(mainOf(b)) + '</span></li>').join('') + '</ul></div>' : '') + (calls.length ? '<div><h3>Call before you go</h3><ul class="plainlist">' + calls.map(b => '<li><span class="grow">' + esc(b.name) + '</span>' + (b.phone ? '<a class="btn small" href="tel:' + esc(b.phone.replace(/[^\d+]/g, '')) + '">' + I('phone') + esc(b.phone) + '</a>' : '<span class="muted">No phone yet</span>') + '</li>').join('') + '</ul></div>' : ''), '<button class="btn main" type="submit">Done</button>', ({ d, close }) => {
      d.addEventListener('change', e => { const k = e.target.dataset.got; if (k) S.setPref('packed', { k: key, v: got().filter(x => x !== k).concat(e.target.checked ? k : []) }); }); d._submit = close;
    });
  }
  function road(m, H) {
    const { r, t } = m, start = startOf(r);
    let h = '<ol class="road">';
    if (start) h += '<li><div class="rail"><span class="sign home">' + I('route') + '</span></div><div class="stop home"><div class="stophead"><h3>' + esc(start.label || 'Start') + '</h3><button class="text" data-do="start">Change</button></div></div></li>';
    t.rows.forEach((x, i) => {
      const b = x.b, k = x.m, c = k ? { completed: 'done', skipped: 'skip', closed: 'skip' }[k.s] : '', mv = b.check && b.check.s === 'moved' && !k, note = mainOf(b);
      h += '<li id="stop-' + esc(b.id) + '" class="' + c + (b === m.next && ui.date === today() ? ' isnext' : '') + (ui.sel === b.id ? ' issel' : '') + '"><div class="rail"><span class="sign">' + (i + 1) + '</span></div>'
        + '<div class="stop"><div class="stophead"><h3><button type="button" data-more="' + esc(b.id) + '">' + esc(b.name) + '</button></h3>' + (k ? '' : '<a class="btn go small" target="_blank" rel="noopener" href="' + esc(E.goLink(S.prefs.app, b)) + '">' + I('nav') + 'Directions<span class="sr"> to ' + esc(b.name) + '</span></a>') + '</div>'
        + (mv ? '<p class="warn">Looks like it moved' + (b.check.a ? ' to ' + esc(b.check.a) : '') + '. Tap the name to fix it.</p>' : '')
        + (k ? '' : '<button type="button" class="mainnote' + (note ? '' : ' none') + '" data-main="' + esc(b.id) + '">' + (note ? '<span class="sr">Main note: </span>' + esc(note) : I('plus') + 'Add a main note') + '</button>' + askFor(b) + picStrip(b))
        + '<div class="marks" role="group" aria-label="Visit result for ' + esc(b.name) + '">' + [['completed', 'Completed', 'var(--green)'], ['skipped', 'Skipped', '#5d646e'], ['closed', 'Closed', 'var(--red)']].map(o => '<label class="mark" style="--c:' + o[2] + '"><input type="checkbox" data-mark="' + o[0] + '" data-id="' + esc(b.id) + '" id="mk-' + o[0] + '-' + esc(b.id) + '"' + (k && k.s === o[0] ? ' checked' : '') + '>' + o[1] + '</label>').join('') + '</div>' + (k ? '<div class="saywrap"><textarea class="how" rows="' + Math.min(6, Math.max(1, Math.ceil(String(k.note || '').length / 34))) + '" data-note="' + esc(b.id) + '" id="nt-' + esc(b.id) + '" placeholder="' + { completed: 'How did it go?', skipped: 'Why was it skipped?', closed: 'Anything else about it being closed?' }[k.s] + '" aria-label="Note about ' + esc(b.name) + '" autocomplete="off">' + esc(k.note || '') + '</textarea><button type="button" class="micbtn" data-talk="' + esc(b.id) + '" aria-label="Talk instead of typing about ' + esc(b.name) + '">' + I('mic') + '<span>Talk</span></button></div>' : '') + (k && k.s === 'completed' ? '<button type="button" class="text met" data-folks="' + esc(b.id) + '">' + I('folk') + (folks(b).length ? esc(folks(b).map(p => p.n).join(', ')) + '. Add or change' : 'Add who you met') + '</button>' : '') + '</div></li>';
    });
    if (t.home) h += '<li><div class="rail"><span class="sign home">' + I('route') + '</span></div><div class="stop home"><div class="stophead"><h3>Back to ' + esc(start.label || 'start') + '</h3>' + (m.next ? '' : '<a class="btn go small" target="_blank" rel="noopener" href="' + esc(E.goLink(S.prefs.app, start)) + '">' + I('nav') + 'Directions</a>') + '</div></div></li>';
    return h + '</ol>';
  }

  let pathFor = '', pathT = null;
  function paintMap(m) {
    const s = space();
    const heat = S.prefs.heat ? heats() : null, off = asleep(); if (!finds.on) findBar(); if (!map) map = new RouteMap($('mapbox'), { center: s.start ? [s.start.lng, s.start.lat] : undefined, mode: S.prefs.air ? 'air' : 'map', onReady: () => paintDay(), onMove: () => paintMapUi(), onPlace: showPlace, onPin: id => { if (!id) return; if (ui.big) return showPlace({ mine: id }); ui.sel = id; paintDay(); const el = $('stop-' + id); if (el) el.scrollIntoView({ block: 'center', behavior: 'smooth' }); else showPlace({ mine: id }); } });
    const { r } = m, start = startOf(r), pins = [], done = marksInOrder(r).filter(id => biz(id) && hasPin(biz(id))), at = done.length ? biz(done[done.length - 1]) : start, ahead = m.stops.filter(b => !r.marks[b.id]), home = backOf(r) && start && m.stops.length && r.ended == null;
    if (start) pins.push({ id: '', lat: start.lat, lng: start.lng, label: 'S', kind: 'start', title: 'Start: ' + (start.label || start.address), gone: done.length > 0 && !home });
    m.stops.forEach((b, i) => { const k = r.marks[b.id]; pins.push({ id: b.id, lat: b.lat, lng: b.lng, label: k ? k.s === 'completed' ? '\u2713' : '\u2013' : String(i + 1), kind: (k ? (k.s === 'completed' ? 'done' : 'skip') + ' past' : b === m.next && ui.date === today() ? 'next' : '') + (heat && !k ? ' ' + heat(b) : '') + (ui.sel === b.id ? ' sel' : ''), title: (i + 1) + '. ' + b.name + (k ? ', ' + k.s : ''), gone: !!k && (!ahead.length || b !== at) }); });
    // The road already driven drops off: the line runs from the last stop checked off through what is left
    const pts = ahead.length || (done.length && home) ? (at ? [at] : []).concat(ahead, home ? [start] : []) : [], straight = pts.map(p => [p.lng, p.lat]), have = pts.length > 1 ? Drive.pathNow(pts) : null, onMap = new Set(m.stops.map(b => b.id));
    const dots = mine('biz').filter(b => hasPin(b) && !onMap.has(b.id) && !off.has(b.id)).map(b => ({ id: b.id, name: b.name, lat: b.lat, lng: b.lng, mood: heat ? noGo(b) ? 'vx' : heat(b) : noGo(b) ? 'no' : moodOf(b) }));
    map.set({ pins, path: have || straight, mine: dots, near: heat ? [] : nearList(), twins: (same(), seenTwins), pets: S.prefs.near !== false, found: finds.pins, stops: ahead.map(b => ({ id: b.id, name: b.name, lat: b.lat, lng: b.lng })) }); paintMapUi();
    if (map.ready && !ui.looked && mine('biz').some(hasPin)) { ui.looked = true; nearby(); }
    const key = straight.join('|');
    if (!have && pts.length > 1 && !ui.busy && key !== pathFor) { pathFor = key; clearTimeout(pathT); pathT = setTimeout(() => Drive.path(pts, () => key !== pathFor || ui.busy).then(c => { if (!c && key === pathFor) pathFor = ''; if (c && key === pathFor && ui.tab === 'day') paintDay(); }), 500); }
  }
  // Our businesses as the map knows them: kept until one of them changes, since this runs on every move of the map
  const MAP = window.Atlas; let seenKey = '', seenTwins = new Set(), seenNear = null;
  const same = () => { const k = mine('biz').map(b => b.id + b.lat + b.lng + b.phone + b.name + b.address).join('|') + JSON.stringify(startAt()) + Near.list().length + (MAP && MAP.ready()); if (k !== seenKey) { seenKey = k; seenNear = null; seenTwins = MAP && MAP.ready() ? MAP.twins(mine('biz').concat(startAt() ? [Object.assign({ name: startAt().label || '', phone: '' }, startAt())] : [])) : new Set(); } };
  const keyed = new Map(), once = (f, v) => { const m = keyed.get(f) || keyed.set(f, new Map()).get(f); let r = m.get(v); if (r === undefined) m.set(v, r = f(v)); return r; };
  const ownOf = g => { const t = E.digits(g.phone), k = g.name && !g.corner && !g.street && !g.town ? E.nameKey(g.name) : '', a = /^\d/.test(g.address || '') ? E.addrKey(g.address) : ''; return mine('biz').find(b => (t && E.digits(b.phone) === t) || (k && once(E.nameKey, b.name) === k && (!hasPin(b) || E.haversine(b, g) < 900)) || (a && once(E.addrKey, b.address) === a && (!g.name || g.pet))); };
  // Pet businesses on the map that aren't on the list yet
  function nearList() {
    if (S.prefs.near === false) return []; same(); if (seenNear) return seenNear; const all = mine('biz'), pins = all.filter(hasPin), tel = new Set(all.map(b => E.digits(b.phone)).filter(Boolean));
    return seenNear = Near.list().filter(n => n.name && !(n.id.startsWith('at') && seenTwins.has(+n.id.slice(2))) && !(n.phone && tel.has(E.digits(n.phone))) && !pins.some(b => { const d = E.haversine(b, n); return d < 45 || (d < 900 && E.nameKey(b.name) === E.nameKey(n.name)); }));
  }
  function nearby(a) {
    if (S.prefs.near === false || DEMO || locked()) return; const P = mine('biz').filter(hasPin); let box = a;
    if (!box) { if (!P.length) return; const mid = v => v.sort((x, y) => x - y)[v.length >> 1], la = mid(P.map(b => b.lat)), ln = mid(P.map(b => b.lng)), Q = P.filter(b => Math.abs(b.lat - la) < 0.35 && Math.abs(b.lng - ln) < 0.4); box = { s: Math.min(...Q.map(b => b.lat)) - 0.03, n: Math.max(...Q.map(b => b.lat)) + 0.03, w: Math.min(...Q.map(b => b.lng)) - 0.03, e: Math.max(...Q.map(b => b.lng)) + 0.03 }; if (!a && Near.has(box)) return; }
    Near.load(box).then(() => { if (ui.tab === 'day') paintDay(); }); paintMapUi();
  }
  function paintMapUi() {
    const a = map && map.area(), p = ui.place, wide = a && a.e - a.w < 0.7 && a.z > 10.5, look = wide && S.prefs.near !== false && !Near.has(a) && !DEMO, on = S.prefs.near !== false, n = on && a && map.ready && a.z >= 11 ? nearList().filter(x => x.lat > a.s && x.lat < a.n && x.lng > a.w && x.lng < a.e).length : 0;
    const heatOn = !!S.prefs.heat && !!map; let h = '<div class="maptools">' + (map && map.live ? '<div class="seg extra" role="group" aria-label="Map style"><button type="button" data-air="0" aria-pressed="' + !S.prefs.air + '">Map</button><button type="button" data-air="1" aria-pressed="' + !!S.prefs.air + '">Aerial</button></div><button type="button" class="mapbtn extra" data-near aria-pressed="' + on + '">' + I('shop') + 'Pet businesses' + (n ? ' <b>' + n + '</b>' : '') + '</button>' : '') + '<button type="button" class="mapbtn extra" data-heat aria-pressed="' + heatOn + '">' + I('past') + 'Last visit</button><button type="button" class="mapbtn bigger" data-big>' + I(ui.big ? 'x' : 'big') + (ui.big ? 'Close map' : 'Bigger map') + '</button></div>';
    if (heatOn) { const H = heats(), off = asleep(), C = {}; for (const b of mine('biz')) if (hasPin(b) && !noGo(b) && !off.has(b.id)) { const c = H(b); C[c] = (C[c] || 0) + 1; } h += '<div class="mapkey' + (p ? ' up' : '') + '" role="group" aria-label="Last visit">' + HEAT.map(x => '<span><i class="' + x[0] + '"></i>' + x[1] + ' <b>' + (C[x[0]] || 0) + '</b></span>').join('') + '</div>'; }
    if (Near.busy) h += '<div class="mapsay" role="status">Finding pet businesses here\u2026</div>'; else if (Near.down && on) h += '<div class="mapsay">Couldn\u2019t load nearby pet businesses. <button type="button" class="text" data-look>Try again</button></div>'; else if (look) h += '<div class="mapsay"><button type="button" class="text" data-look>Find pet businesses in this area</button></div>';
    if (p) { const b = p.mine && biz(p.mine), q = b || p, H = b ? E.hoursOn(b, ui.date) : null, inRound = b && model().stops.some(x => x.id === b.id);
      h += '<div class="placecard"><button class="icon" type="button" data-noplace aria-label="Close">' + I('x') + '</button><strong>' + esc(q.name || 'This spot') + '</strong><span class="muted">' + esc(q.address || (p.wait ? 'Looking up the address\u2026' : q.type || '')) + '</span><div class="row" style="gap:6px">' + (b ? moodTag(b) + (heatOn && !noGo(b) ? '<span class="tag"><i class="key ' + heats()(b) + '"></i>' + (lastVisit(b.id) ? 'Last visit ' + longDate(lastVisit(b.id)) : 'Not visited yet') + '</span>' : '') : q.type ? '<span class="tag">' + esc(q.type) + '</span>' : '') + (b ? H.state === 'unknown' ? '<span class="tag unk">Hours: Unknown</span>' : '<span class="tag">' + (H.state === 'closed' ? esc(H.why) : E.spansText(H.spans)) + '</span>' : q.hours ? '<span class="tag">' + esc(E.hoursText(q.hours)) + '</span>' : '') + (q.phone ? '<a href="tel:' + esc(q.phone.replace(/[^\d+]/g, '')) + '">' + esc(q.phone) + '</a>' : '') + (q.website ? '<a target="_blank" rel="noopener" href="' + esc(web(q.website)) + '">Website</a>' : '') + '</div><div class="row">' + (b ? '<button class="btn main small" type="button" data-pl="open">Open</button>' + (inRound || noGo(b) ? '' : '<button class="btn small" type="button" data-pl="round">Add to this route</button>') : p.street || p.town ? '' : p.corner || !p.name ? '<button class="btn go small" type="button" data-pl="here">' + I('plus') + 'Add a business here</button>' : '<button class="btn go small" type="button" data-pl="add">' + I('plus') + 'Add to businesses</button><button class="btn small" type="button" data-pl="both">Add and visit ' + (ui.date === today() ? 'today' : E.shortDate(ui.date)) + '</button>') + '</div></div>'; }
    put($('mapui'), h);
  }
  const web = u => /^https?:\/\//i.test(u) ? u : 'https://' + String(u).replace(/^\W+/, '');
  function showPlace(x) {
    if (!x) { if (ui.place) { ui.place = null; paintMapUi(); } return; }
    if (x.near) { const n = Near.list().find(y => y.id === x.near); if (!n) return; ui.place = Object.assign({}, n); if (!n.hours || !n.address) fillPlace(ui.place, n.address ? n.name : ''); }
    else if (x.mine) ui.place = { mine: x.mine };
    else if (x.atlas != null || x.item || x.found != null) { const g = x.item || (x.found != null ? finds.pins[x.found] : MAP.item(x.atlas)); if (!g) return; const o = g.id && !String(g.id).startsWith('at') ? g : ownOf(g); ui.place = o ? { mine: o.id } : Object.assign({}, g); if (!o && g.name && !g.corner && !g.street && !g.town && !g.hours) fillPlace(ui.place, g.name); }
    else { ui.place = { name: x.name, type: x.kind ? x.kind[0].toUpperCase() + x.kind.slice(1) : '', lat: x.lat, lng: x.lng, address: '', phone: '', website: '', hours: null }; fillPlace(ui.place, x.name); }
    paintMapUi();
  }
  function fillPlace(p, name) { p.wait = Find.at(p, name).then(g => { const known = !!p.address; for (const k of ['address', 'phone', 'website', 'hours']) if (!p[k] && g[k] && (!known || E.nameKey(g.name) === E.nameKey(p.name))) p[k] = k === 'phone' ? E.fmtPhone(g[k]) : g[k]; }).catch(() => {}).then(() => { p.wait = null; if (ui.place === p) paintMapUi(); }); }
  // ---------- search the map ----------
  const finds = { on: false, q: '', list: [], pins: [], total: 0, max: 12, open: false, busy: false }, startAt = () => (space() || {}).start || null;
  const miles = m => m == null ? '' : m < 0.1 ? 'here' : (m < 10 ? m.toFixed(1) : Math.round(m)) + ' mi', lineOf = g => [g.type, g.address].filter(Boolean).map(esc).join(' \u00b7 ');
  // Names and addresses that fit what was typed: ours first, then everything on the map, closest first
  function lookFor(t, from, max) {
    const r = MAP.search(t, from, max), used = new Set(), list = r.list.map(g => { const o = ownOf(g); if (o && used.has(o.id)) return null; if (o) used.add(o.id); return Object.assign({}, g, { own: o || null, name: o ? o.name : g.name, address: o && o.address || g.address, lat: o && hasPin(o) ? o.lat : g.lat, lng: o && hasPin(o) ? o.lng : g.lng, mi: o && hasPin(o) && from ? E.haversine(o, from) / 1609.34 : g.mi }); }).filter(Boolean);
    const more = mine('biz').filter(b => hasPin(b) && !used.has(b.id)).map(b => [E.match(t, Object.assign({}, b, { notes: '', log: [] }), ''), b]).filter(x => x[0]).sort((a, b) => b[0] - a[0]).slice(0, 4).map(([, b]) => ({ own: b, id: b.id, name: b.name, type: b.type, address: b.address, lat: b.lat, lng: b.lng, mi: from ? E.haversine(b, from) / 1609.34 : null }));
    const extra = Fresh.extra().filter(f => !ownOf(f) && E.match(t, Object.assign({ notes: '', log: [] }, f), '')).map(f => Object.assign({}, f, { own: null, mi: from ? E.haversine(f, from) / 1609.34 : null })); return { list: more.concat(extra, list), total: r.total + more.length + extra.length };
  }
  function findBar() {
    finds.on = true; $('mapfind').innerHTML = '<form class="mapfind" role="search"><label class="sr" for="mq">Search the map</label>' + I('search') + '<input id="mq" type="search" placeholder="Search the map: dog vet, 41st and Yale" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" enterkeyhint="search"><button type="button" class="icon" data-mfx aria-label="Clear the search" hidden>' + I('x') + '</button></form><div class="maphits" id="mqlist" hidden></div>';
    const f = $('mq'); let t = null; const go = () => { finds.q = f.value.trim(); finds.max = 12; finds.open = true; mapFind(); };
    f.oninput = () => { clearTimeout(t); t = setTimeout(go, 110); }; f.onfocus = () => { MAP.all().catch(() => {}); if (!ui.big && innerWidth < 900) { ui.big = true; paint(); } if (finds.q) { finds.open = true; drawFind(); } };
    document.addEventListener('pointerdown', e => { if (finds.open && !$('mapfind').contains(e.target)) { finds.open = false; drawFind(); } });
    f.onkeydown = e => { if (e.key === 'Escape') { finds.open = false; drawFind(); f.blur(); } };
    $('mapfind').querySelector('form').onsubmit = e => { e.preventDefault(); clearTimeout(t); go(); if (finds.list.length === 1) pickFind(0); else if (map && finds.pins.length) { map.spread(finds.pins.slice(0, 12)); if (innerWidth < 900) f.blur(); } };
    $('mapfind').addEventListener('click', e => { const b = e.target.closest('[data-mfx],[data-mpick],[data-mmore],[data-mhide]'); if (!b) return; if ('mhide' in b.dataset) { finds.open = false; drawFind(); f.blur(); if (map) map.spread(finds.pins.length ? finds.pins.slice(0, 12) : finds.list.slice(0, 1)); } else if ('mfx' in b.dataset) { f.value = ''; finds.q = ''; finds.open = false; mapFind(); f.focus(); } else if ('mmore' in b.dataset) { finds.max += 30; mapFind(); } else pickFind(+b.dataset.mpick); });
  }
  async function mapFind() {
    const q = finds.q; if (q.length < 2) { Object.assign(finds, { list: [], pins: [], total: 0 }); drawFind(); if (map && map.ready) paintDay(); return; }
    if (!MAP.ready() || !MAP.numbersReady()) { finds.busy = true; drawFind(); try { await MAP.all(); } catch (e) { finds.busy = false; finds.down = true; return drawFind(); } finds.busy = false; finds.down = false; if (finds.q !== q) return; }
    const s = startAt(), a = map && map.area(), c = a && { lat: (a.s + a.n) / 2, lng: (a.w + a.e) / 2 }, away = c && a.z > 11.4 && MAP.has(c) && (!s || E.haversine(c, s) > 9000); finds.away = !!away;
    const r = lookFor(q, away ? c : s, 260); finds.list = r.list; finds.total = r.total; finds.pins = r.list.filter(g => !g.town && !g.street); drawFind(); if (map) paintDay();
  }
  function drawFind() {
    const box = $('mqlist'), x = $('mapfind').querySelector('[data-mfx]'), L = finds.list, s = startAt(); x.hidden = !$('mq').value; box.hidden = !finds.open || !finds.q; if (box.hidden) return;
    const say = t => '<p class="muted">' + t + '</p>';
    box.innerHTML = finds.busy ? say('Getting the map ready\u2026') : finds.down ? say('The map\u2019s list couldn\u2019t load. Check your connection.') : !L.length ? say('Nothing around here matches \u201c' + esc(finds.q) + '\u201d.') : say(finds.total === 1 ? '1 place' : finds.total + ' places, ' + (finds.away ? 'closest to this part of the map' : 'closest to ' + esc((s && s.label) || 'the start')) + ' first') + L.slice(0, finds.max).map((g, i) => rowFind(g, 'data-mpick="' + i + '"')).join('') + (L.length ? '<div class="mapbar"><button type="button" class="btn go small" data-mhide>' + I('pin') + 'See them on the map</button>' + (L.length > finds.max ? '<button type="button" class="text" data-mmore>Show more</button>' : '') + '</div>' : '');
  }
  const rowFind = (g, at) => '<button type="button" class="hitrow" ' + at + '><span><strong>' + esc(g.name || g.address) + '</strong><span class="muted">' + (g.name ? lineOf(g) : 'Address') + '</span>' + (g.own ? '<span class="tags"><span class="tag ref">' + (noGo(g.own) ? 'On your lists, don\u2019t go' : 'On your lists') + '</span></span>' : '') + '</span><span class="mi">' + miles(g.mi) + '</span></button>';
  function pickFind(i) { const g = finds.list[i]; if (g) goPlace(g); }
  function goPlace(g) { finds.open = false; drawFind(); $('mq').blur(); showPlace(g.own ? { mine: g.own.id } : { item: g }); if (map) map.focus(g.lat, g.lng, g.town ? 12.5 : g.street ? 14.5 : 16); }
  // From anywhere else in the app: open the big map on this search or this place
  function onMap(q, g) { ui.tab = 'day'; ui.big = true; paint(); $('mq').value = finds.q = q; finds.max = 12; mapFind().then(() => { if (g) goPlace(g); else { finds.open = true; drawFind(); if (map) map.spread(finds.pins.slice(0, 12)); } }); scrollTo(0, 0); }
  async function addPlace(round) {
    const p = ui.place; if (!p || p.mine) return; if (p.wait && !p.address) { toast('Getting the address\u2026'); await p.wait; }
    const b = { id: S.uid(), space: space().id, name: p.name || p.address || 'New business', type: p.type || '', address: p.address || '', phone: p.phone || '', website: p.website || '', born: today(), contact: '', notes: '', aka: '', log: [], treats: 1, refers: false, special: null, hours: p.hours || null, hoursSource: p.hours ? 'from OpenStreetMap, confirm before relying on it' : '', hoursChecked: p.hours ? p.checked || '' : '', avoid: false, avoidWhy: '', stay: '', mood: 'new', lat: p.lat, lng: p.lng, geo: 'ok' };
    const undo = S.act(() => { S.put('biz', b, true); if (round) { const n = structuredClone(run()); n.added.push(b.id); if (E.hoursOn(b, n.date).state === 'closed') n.force.push(b.id); save(n, true); } }); ui.place = { mine: b.id }; paintMapUi();
    toast(b.name + (round ? ' added and on this route' : ' added to Businesses'), [['Edit', () => openBiz(b.id)], ['Undo', () => { ui.place = null; undo(); }]]);
  }

  // ---------- businesses ----------
  const MORE = [['open', 'Open today'], ['unk', 'Hours unknown'], ['nopin', 'Needs address'], ['name', 'Needs a name'], ['chg', 'Something changed'], ['ref', 'Refers us'], ['sent', 'Sent us customers'], ['nosent', 'No referrals yet'], ['avoid', 'Don\u2019t go']], VISIT = [['due', 'Not in 30 days'], ['seen', 'In the last 30 days'], ['never', 'Never']];
  const noFilter = () => ({ mood: [], list: [], visit: [], more: [] }), setFilter = more => { ui.bf = Object.assign(noFilter(), { more: more ? [more] : [] }); };
  const onLists = b => [shelf(b) === 'no' ? '' : MOOD[shelf(b)], zoneOf(b), (groups().find(g => g.id === kindOf(b)) || {}).name || ''].concat(homes(b).map(listName)).join(' ');
  function bizRows() {
    const score = new Map(), q = ui.q.trim(), cut = E.addDays(today(), -30), L = lists(), F = ui.bf || (ui.bf = noFilter()), T = today(), R = refCount(), last = new Map(), when = b => { if (!last.has(b.id)) last.set(b.id, lastVisit(b.id)); return last.get(b.id); };
    const more = { open: b => !noGo(b) && !shutNow(b, T) && E.hoursOn(b, T).state === 'open', unk: b => !noGo(b) && !b.hours, nopin: b => !hasPin(b), name: b => E.badName(b), chg: b => !!b.check && !noGo(b) && (b.check.s !== 'today' || b.check.d === T), ref: b => !!b.refers, sent: b => R.has(b.id), nosent: b => !noGo(b) && !R.has(b.id), avoid: noGo }, visit = { due: b => when(b) < cut, seen: b => when(b) >= cut, never: b => !when(b) };
    return mine('biz').filter(b => (!F.mood.length || F.mood.includes(shelf(b))) && F.more.every(k => more[k](b)) && (!F.visit.length || (F.visit.some(k => visit[k](b)) && (!noGo(b) || F.more.includes('avoid')))) && (!F.list.length || (h => F.list.some(id => id === '-' ? !h.length : h.includes(id)))(homes(b, L))) && (!q || (score.set(b.id, E.match(q, b, onLists(b))), score.get(b.id) > 0))).sort((a, b) => (score.get(b.id) || 0) - (score.get(a.id) || 0) || byName(a, b));
  }
  const filterWords = () => { const F = ui.bf; return F.list.map(id => ['list', id, id === '-' ? 'Not on a list' : ((groups().find(g => g.id === (S.get('lists', id) || {}).group) || {}).name || 'Other') + ': ' + listName(id)]).concat(F.visit.map(k => ['visit', k, 'Visited: ' + VISIT.find(x => x[0] === k)[1].toLowerCase()]), F.more.map(k => ['more', k, MORE.find(x => x[0] === k)[1]])); };
  function filterBox() {
    dialog('Show only\u2026', '<div data-f style="display:grid;gap:18px"></div>', '<button class="btn main" type="submit"></button><button class="btn" type="button" data-clear>Clear</button>', ({ d, q, close }) => {
      const chip = (g, k, t, ic) => '<button type="button" class="chip small' + (ic ? ' m-' + k : '') + '" data-g="' + g + '" data-k="' + esc(k) + '" aria-pressed="' + ui.bf[g].includes(k) + '">' + (ic ? I(k) : '') + esc(t) + '</button>', part = (t, h) => h ? '<div class="fld"><span>' + t + '</span><div class="chips" role="group">' + h + '</div></div>' : '';
      const draw = () => { const L = lists(), G = groups(), bad = mine('biz').some(E.badName); q('[data-f]').innerHTML = part('How they feel about us', MOODS.map(m => chip('mood', m[0], m[1], 1)).join('')) + G.map(g => part(esc(g.name), L.filter(l => l.group === g.id).map(l => chip('list', l.id, l.name)).join(''))).join('') + part('Other lists', L.filter(l => !G.some(g => g.id === l.group)).map(l => chip('list', l.id, l.name)).join('') + chip('list', '-', 'Not on a list')) + part('Last visited', VISIT.map(v => chip('visit', v[0], v[1])).join('')) + part('Also', MORE.filter(m => m[0] !== 'name' || bad).map(m => chip('more', m[0], m[1])).join('')); const n = bizRows().length; q('[type=submit]').textContent = 'Show ' + plural(n, 'business', 'businesses'); }; draw();
      d.addEventListener('click', e => { const x = e.target.closest('[data-g],[data-clear]'); if (!x) return; if ('clear' in x.dataset) ui.bf = noFilter(); else { const a = ui.bf[x.dataset.g], i = a.indexOf(x.dataset.k), at = [x.dataset.g, x.dataset.k]; if (i < 0) a.push(at[1]); else a.splice(i, 1); draw(); const f = [...d.querySelectorAll('[data-g]')].find(y => y.dataset.g === at[0] && y.dataset.k === at[1]); if (f) f.focus(); return; } draw(); });
      d._submit = close; d.addEventListener('close', paintBiz);
    });
  }
  function paintBiz() {
    const all = mine('biz'), go = all.filter(b => !noGo(b)), bad = all.filter(E.badName).length;
    const F = ui.bf || (ui.bf = noFilter()), on = F.list.length + F.visit.length + F.more.length, W = filterWords(), count = k => all.filter(b => shelf(b) === k).length;
    put($('v-biz'), '<div class="row"><h1 class="grow">' + plural(go.length, 'business', 'businesses') + '</h1><button class="btn main" data-do="newbiz">' + I('plus') + 'Add business</button><button class="btn" data-do="onmap">' + I('pin') + 'Find on the map</button><button class="btn" data-do="addref">' + I('plus') + 'Add a referral</button><button class="btn" data-do="town">' + I('shop') + 'New in town</button><button class="btn" data-do="import">' + I('up') + 'Import</button>' + newsBtn() + '</div>'
      + (bad ? '<div class="notice red" style="margin:0">' + plural(bad, 'business shows', 'businesses show') + ' an address where the name should be.<button class="text" data-do="names"' + (ui.naming ? ' disabled' : '') + '>' + (ui.naming ? 'Looking them up\u2026' : 'Look up the names') + '</button><button class="text" data-do="import">Load a Dream100 list</button></div>' : '')
      + geoNote()
      + '<div class="bizbar"><label class="sr" for="q">Search businesses</label><input id="q" type="search" placeholder="Search name, street, city, phone or notes" value="' + esc(ui.q) + '" autocomplete="off"><div class="quick" role="group" aria-label="Quick filters">' + MOODS.map(m => '<button type="button" class="chip m-' + m[0] + '" data-qmood="' + m[0] + '" aria-pressed="' + F.mood.includes(m[0]) + '">' + I(m[0]) + m[1] + ' <b>' + count(m[0]) + '</b></button>').join('') + '<button type="button" class="chip filt" data-do="filter" aria-pressed="' + !!on + '">' + I('gear') + 'Filter' + (on ? ' <b>' + on + '</b>' : '') + '</button></div></div>'
      + (W.length || F.mood.length ? '<div class="picked">' + W.map(w => '<button type="button" class="chip small" data-unfilter="' + w[0] + '" data-k="' + esc(w[1]) + '" aria-label="Remove ' + esc(w[2]) + '">' + esc(w[2]) + I('x') + '</button>').join('') + '<button type="button" class="text" data-unfilter="all">Show all</button></div>' : '') + '<p class="muted" id="bizcount">' + bizCount() + '</p><div class="box" id="bizrows">' + rowsHtml(bizRows()) + '</div>');
  }
  const bizCount = () => { const n = bizRows().length, a = mine('biz').length; return n === a ? '' : 'Showing ' + n + ' of ' + a; };
  const rowsHtml = (rows, R = refCount()) => rows.length ? rows.map(b => { const l = lastVisit(b.id), h = homes(b); return '<button type="button" class="biz' + (noGo(b) ? ' avoid' : '') + '" data-biz="' + esc(b.id) + '"><span><strong>' + esc(b.name) + '</strong>' + (b.aka ? ' <span class="muted">(' + esc(b.aka) + ')</span>' : '') + '<br><span class="muted">' + esc(b.address || 'No address') + (b.phone ? '<br>' + esc(b.phone) : '') + '</span><span class="tags">' + moodTag(b) + (noGo(b) && b.avoidWhy ? '<span>' + esc(b.avoidWhy) + '</span>' : '') + (b.check && !noGo(b) && (b.check.s !== 'today' || b.check.d === today()) ? '<span class="tag no">' + WORD[b.check.s] + '</span>' : '') + (E.badName(b) ? '<span class="tag no">Needs a name</span>' : '') + (R.get(b.id) ? '<span class="tag ref">' + plural(R.get(b.id), 'referral') + '</span>' : b.refers ? '<span class="tag ref">Refers us</span>' : '') + h.map(id => '<span class="tag">' + esc(listName(id)) + ((S.get('lists', id) || {}).off ? ', off' : '') + '</span>').join('') + (b.hours ? '' : '<span class="tag unk">Hours: Unknown</span>') + (hasPin(b) ? '' : '<span class="tag no">Needs address</span>') + '</span></span><span class="muted" style="text-align:end">' + (l ? 'Visited<br>' + niceDate(l, { month: 'short', day: 'numeric' }) : 'Not visited<br>yet') + '</span></button>'; }).join('') : '<div class="empty"><p>' + (mine('biz').length ? 'Nothing matches. Clear the search or pick another filter.' : 'No businesses here yet. Import your spreadsheet or add one by hand.') + '</p></div>';
  // Names for businesses that only have an address: match them to what OpenStreetMap knows at that spot or phone number
  async function findNames() {
    const bad = () => mine('biz').filter(E.badName); if (ui.naming || !bad().length) return; ui.naming = true; paint();
    const P = mine('biz').filter(hasPin); if (P.length) { S.prefs.near = true; const mid = v => v.sort((x, y) => x - y)[v.length >> 1], la = mid(P.map(b => b.lat)), ln = mid(P.map(b => b.lng)); await Near.load({ s: la - 0.33, n: la + 0.33, w: ln - 0.38, e: ln + 0.38 }); }
    const N = Near.list().filter(n => n.name), hit = new Map();
    for (const b of bad()) { const tel = E.digits(b.phone), c = N.filter(n => (tel && E.digits(n.phone) === tel) || (hasPin(b) && E.haversine(b, n) < 60)).sort((x, y) => (E.digits(y.phone) === tel) - (E.digits(x.phone) === tel) || (hasPin(b) ? E.haversine(b, x) - E.haversine(b, y) : 0)); if (c.length && (c.length === 1 || E.digits(c[0].phone) === tel || new Set(c.map(x => x.name)).size === 1)) hit.set(b.id, c[0]); }
    ui.naming = false; const undo = S.act(() => { for (const [id, n] of hit) { const b = biz(id); S.put('biz', Object.assign({}, b, { name: n.name, address: b.address || b.name, type: b.type || n.type, phone: b.phone || n.phone, website: b.website || n.website, hours: b.hours || n.hours, hoursSource: b.hours ? b.hoursSource : n.hours ? 'from OpenStreetMap, confirm before relying on it' : '' }), true); } });
    const left = bad().length; if (left) setFilter('name'); paint(); toast(plural(hit.size, 'name') + ' found' + (left ? ', ' + left + ' still missing' : ''), hit.size ? [['Undo', undo]] : []);
  }

  // ---------- lists ----------
  const listOptions = (cur, val, say = l => l.name, only = () => true, first = []) => (F => F.length ? '<optgroup label="Favorites and most used">' + F.map(l => '<option value="' + esc(val(l)) + '">' + esc(say(l)) + '</option>').join('') + '</optgroup>' : '')(first.map(id => S.get('lists', id)).filter(l => l && only(l))) + groups().map(g => { const L = lists().filter(l => l.group === g.id && only(l)); return L.length ? '<optgroup label="' + esc(g.name) + '">' + L.map(l => '<option value="' + esc(val(l)) + '"' + (cur === val(l) ? ' selected' : '') + '>' + esc(say(l)) + '</option>').join('') + '</optgroup>' : ''; }).join('') + (L => L.length ? '<optgroup label="Other lists">' + L.map(l => '<option value="' + esc(val(l)) + '"' + (cur === val(l) ? ' selected' : '') + '>' + esc(say(l)) + '</option>').join('') + '</optgroup>' : '')(lists().filter(l => !groups().some(g => g.id === l.group) && only(l)));
  const wordsIn = (q, t) => String(q).toLowerCase().split(/[\s\/,]+/).filter(Boolean).every(w => t.toLowerCase().includes(w));
  // Does a search fit this list? By its own name, group and towns first, then by a business on it
  const listHit = (q, l, g, B) => !q ? ' ' : wordsIn(q, [l.name, g, (l.towns || []).join(' ')].join(' ')) ? ' ' : B.filter(b => wordsIn(q, b.name + ' ' + (b.aka || ''))).slice(0, 2).map(b => b.name).join(', ');
  const pickField = (id, v) => '<div><label class="sr" for="' + id + '">Search lists</label><input id="' + id + '" type="search" placeholder="Search lists, towns or a business" autocomplete="off" value="' + esc(v || '') + '"></div>';
  // What belongs at the top: pinned for everyone, then this person's favorites, then what gets driven most
  function topLists() {
    const U = usage(), seen = new Set(), put1 = (k, why) => { if (seen.has(k)) return null; seen.add(k); return { k, why, n: (U.get(k) || { days: [] }).days.size || 0 }; };
    const P = pinned().map(k => put1(k, 'pin')).concat(favs().map(k => put1(k, 'fav'))).filter(Boolean);
    const most = [...U].filter(([k, o]) => !seen.has(k) && (!k.includes('+') || o.days.size > 1) && idsIn(k).some(id => stopsOn(id).length)).sort((a, b) => b[1].n - a[1].n || b[1].days.size - a[1].days.size || (a[0] < b[0] ? -1 : 1)).slice(0, P.length ? 3 : 4).map(([k]) => put1(k, 'most')).filter(Boolean);
    // Until lists have been driven there is nothing to count, so the biggest ones with the most fans lead
    const M = roster(), size = id => (M.get(id) || []).reduce((n, b) => n + (noGo(b) ? 0 : moodOf(b) === 'love' ? 2 : 1), 0), big = most.length ? [] : lists().filter(l => !l.off && !seen.has(l.id) && size(l.id) > 2).sort((a, b) => size(b.id) - size(a.id)).slice(0, 3).map(l => ({ k: l.id, why: 'big', n: 0 }));
    return { P, most, U, big, size };
  }
  const groupOf = id => { const l = S.get('lists', id), g = l && groups().find(x => x.id === l.group); return g ? g.name : ''; };
  function pickRows(q, cur) {
    q = String(q || '').trim(); const M = roster(), G = groups(), T = topLists(), nxt = finishNext(), rank = id => (pinned().includes(id) ? 2e6 : 0) + (isFav(id) ? 1e6 : 0) + (T.U.has(id) ? T.U.get(id).n : 0) + T.size(id) / 1e4;
    const L = lists().filter(l => !l.off).map((l, i) => [l, i]).sort((a, b) => rank(b[0].id) - rank(a[0].id) || a[1] - b[1]).map(x => x[0]), live = id => M.get(id).filter(b => !noGo(b));
    const row = (id, name, n, sub, flag) => { const mood = String(id).startsWith('m:'), p = mood ? null : progress(id), many = String(id).includes('+'), on = cur && keyOf(cur) === keyOf(idsIn(id)); return '<li><button type="button" class="pickrow" data-setlist="' + esc(id) + '"' + (on || (!many && cur && cur.includes(id)) ? ' aria-current="true"' : '') + '><span><b>' + esc(name) + (flag || '') + '</b>' + (sub ? '<small>' + esc(sub) + '</small>' : '') + (p && p.seen ? bar(p) + '<small>' + sayDone(p) + (nxt && nxt.l.id === id ? '. <b>Finish this one next</b>' : '') + '</small>' : '') + '</span><b class="n">' + n + '</b></button>' + (cur && cur.length && !mood && !many && !cur.includes(id) ? '<button type="button" class="text" data-addlist="' + esc(id) + '" aria-label="Add ' + esc(name) + ' to this route">Add</button>' : '') + (mood ? '' : starBtn(keyOf(idsIn(id)))) + '</li>'; };
    const count = k => new Set(idsIn(k).flatMap(id => stopsOn(id).map(b => b.id))).size, topRow = x => { const I1 = idsIn(x.k), one = I1.length === 1, name = one ? listName(x.k) : routeWords(x.k), g = one ? groupOf(x.k) : ''; if (q && !wordsIn(q, name + ' ' + g)) return ''; return row(x.k, name, count(x.k), [g, x.n ? 'driven ' + plural(x.n, 'time') : '', x.why === 'big' ? (n => n ? n + ' love us' : '')(stopsOn(x.k).filter(b => moodOf(b) === 'love').length) : ''].filter(Boolean).join(', ').replace(/^d/, 'D'), x.why === 'pin' ? '<span class="tag box2">For everyone</span>' : ''); };
    const fav = T.P.map(topRow).join(''), most = T.most.map(topRow).join(''), big = T.big.map(topRow).join(''), top = (fav ? '<h3>Favorites</h3><ul class="pickrows">' + fav + '</ul>' : '') + (most ? '<h3>Used most</h3><ul class="pickrows">' + most + '</ul>' : '') + (big ? '<h3>Biggest lists</h3><ul class="pickrows">' + big + '</ul>' : '');
    const part = (g, K) => { const rows = K.map(l => { const B = live(l.id), hit = B.length && listHit(q, l, g.name, B); return hit ? row(l.id, l.name, B.length, hit.trim() ? 'Has ' + hit : '') : ''; }).join(''), all = g.id && K.filter(l => live(l.id).length).length > 1 && (!q || wordsIn(q, 'all ' + g.name)) ? row('g:' + g.id, 'All ' + g.name[0].toLowerCase() + g.name.slice(1), new Set(K.flatMap(l => live(l.id).map(b => b.id))).size) : ''; return rows || all ? '<h3>' + esc(g.name) + '</h3><ul class="pickrows">' + rows + all + '</ul>' : ''; };
    const off = asleep(), feel = MOODS.slice(0, 3).filter(m => wordsIn(q, m[1])).map(m => row('m:' + m[0], m[1], mine('biz').filter(b => !noGo(b) && !off.has(b.id) && moodOf(b) === m[0]).length)).join('');
    return (q ? '' : top + (fav ? '' : '<p class="muted hint">' + I('star') + 'Tap a star to keep a list up here.</p>')) + (G.map(g => part(g, L.filter(l => l.group === g.id))).join('') + part({ id: '', name: 'Other lists' }, L.filter(l => !G.some(g => g.id === l.group))) + (feel ? '<h3>How they feel about us</h3><ul class="pickrows">' + feel + '</ul>' : '') || '<p class="muted">No list matches \u201c' + esc(q) + '\u201d.</p>');
  }
  const setList = (id, add) => { edit(r => { if (id.startsWith('m:')) { r.lists = []; r.moods = [id.slice(2)]; } else { r.lists = add ? [...new Set(r.lists.concat(id))] : idsIn(id); if (!add) r.moods = []; } r.cities = []; r.removed = []; if (r.sort === 'manual') r.sort = 'drive'; r.plan = ''; }); ui.lq = ''; if (!id.startsWith('m:')) offerSplit(); };
  function pickList() {
    dialog('Pick a list', pickField('f-lq', '') + '<div data-rows></div>', chosen(run()) ? '<button class="btn" type="button" data-none>Clear the route</button>' : '', ({ q, d, close }) => {
      const cur = run().lists, draw = () => { q('[data-rows]').innerHTML = pickRows(q('#f-lq').value, cur); }; draw(); q('#f-lq').oninput = draw; q('#f-lq').focus();
      d.addEventListener('click', e => { const x = e.target.closest('[data-setlist],[data-addlist],[data-none],[data-fav]'); if (!x) return; if (x.dataset.fav) { star(x.dataset.fav); draw(); const f = [...d.querySelectorAll('[data-fav]')].find(y => y.dataset.fav === x.dataset.fav); if (f) f.focus({ preventScroll: true }); return; } close(); if ('none' in x.dataset) edit(r => { r.lists = []; r.cities = []; r.moods = []; r.added = []; r.plan = ''; }); else setList(x.dataset.setlist || x.dataset.addlist, !!x.dataset.addlist); scrollTo(0, 0); });
      d._submit = () => { const x = q('[data-setlist]'); if (x && q('#f-lq').value.trim()) x.click(); };
    });
  }
  function paintLists() {
    const all = mine('biz'), G = MOODS.concat([['no', 'Don\u2019t go']]), L = lists(), M = roster(), boss = manager(), q = String(ui.lf || '').trim(), pre = l => ((biz, p = l && progress(l.id)) => '<ul class="plainlist">' + (biz.map(b => '<li><button type="button" data-biz="' + esc(b.id) + '">' + esc(b.name) + (noGo(b) ? ' <span class="tag no">Don\u2019t go</span>' : p && p.got.has(b.id) ? ' <span class="tag ref">' + I('check') + 'Seen ' + monthDay(p.got.get(b.id).d) + ', ' + esc(personOf(p.got.get(b.id).w, p.got.get(b.id).by)) + '</span>' : '') + '<br><span class="muted">' + esc(b.address || 'No address') + '</span></button>' + (boss ? '<select data-rehome="' + esc(b.id) + '" data-from="' + esc(l ? l.id : '') + '" aria-label="Move ' + esc(b.name) + ' to another list"><option value="">Move</option>' + listOptions(l && l.id, x => x.id).replace(/<option [^>]* selected>[^<]*<\/option>/, '') + (l ? '<option value="-">Take off this list</option>' : '') + '</select>' : '') + '</li>').join('') || '<li class="muted">Nothing on this list yet.</li>') + '</ul>');
    const line = (l, g, i, n) => { const B = M.get(l.id).slice().sort(byName), go = B.filter(b => !noGo(b)).length, p = progress(l.id), hit = listHit(q, l, g.name, B); if (!hit) return ''; const open = ui.openList === l.id || (q && hit.trim()), show = q && hit.trim() ? B.filter(b => wordsIn(q, b.name + ' ' + (b.aka || ''))) : B;
      return '<article class="panel lst' + (l.off ? ' off' : '') + '"><div class="row"><button type="button" class="lsthead" data-openlist="' + esc(l.id) + '" aria-expanded="' + !!open + '">' + I(open ? 'upp' : 'down') + '<span><b>' + esc(l.name) + (l.top ? '<span class="tag box2">At the top for everyone</span>' : '') + '</b><small>' + plural(go, 'stop') + (l.off ? ', switched off' : '') + '</small></span></button>' + (l.off || !go ? '' : starBtn(l.id)) + (boss ? '<button class="icon shiftit" type="button" data-shift="-1" data-id="' + esc(l.id) + '" aria-label="Move ' + esc(l.name) + ' up"' + (i ? '' : ' disabled') + '>' + I('upp') + '</button><button class="icon shiftit" type="button" data-shift="1" data-id="' + esc(l.id) + '" aria-label="Move ' + esc(l.name) + ' down"' + (i < n - 1 ? '' : ' disabled') + '>' + I('down') + '</button>' : '') + (l.off ? boss ? '<button class="btn small" type="button" data-wake="' + esc(l.id) + '">Turn on</button>' : '' : go ? '<button class="btn go small" type="button" data-planlist="' + esc(l.id) + '">Drive</button>' : '') + '</div>'
        + (!l.off && go ? '<div class="lprog">' + bar(p) + '<div class="fl"><small><b>' + sayDone(p) + '</b>' + (p.start && !p.done ? ' since ' + monthDay(p.start) : '') + '</small></div>' + whoSaw(p) + '</div>' : '')
        + (open ? '<div class="lstbody">' + ((l.towns || []).length ? '<p class="muted">New places in ' + esc(l.towns.join(', ').replace(/, ([^,]*)$/, ' and $1')) + ' land here by themselves.</p>' : '') + (!l.off && p.seen && !p.done ? '<div class="row"><button class="btn go small" type="button" data-left="' + esc(l.id) + '">Drive the ' + p.left.length + ' left</button>' + (boss ? '<button class="btn small" type="button" data-newround="' + esc(l.id) + '">Start a new round</button>' : '') + '</div>' : '') + (boss ? '<div class="row"><button class="btn small" type="button" data-fill="' + esc(l.id) + '">Add or remove places</button><button class="btn small" type="button" data-rename="' + esc(l.id) + '">Edit or delete list</button><span class="shiftin"><button class="btn small" type="button" data-shift="-1" data-id="' + esc(l.id) + '"' + (i ? '' : ' disabled') + '>Move up</button><button class="btn small" type="button" data-shift="1" data-id="' + esc(l.id) + '"' + (i < n - 1 ? '' : ' disabled') + '>Move down</button></span></div>' : '') + pre(l)(show.slice().sort((a, b) => noGo(a) - noGo(b) || (p.done ? 0 : (p.got.has(a.id) ? 1 : 0) - (p.got.has(b.id) ? 1 : 0)))) + '</div>' : '') + '</article>'; };
    const part = (g, i, n) => { const K = L.filter(l => g.id ? l.group === g.id : !groups().some(x => x.id === l.group)).filter(l => boss || !l.off), rows = K.map((l, k) => line(l, g, k, K.length)).join(''); if (!rows && (q || !boss || !g.id)) return '';
      return '<section class="grp"><div class="row"><h2 class="grow">' + esc(g.name) + '</h2>' + (boss && g.id ? '<button class="text" type="button" data-group="' + esc(g.id) + '">Edit group</button>' : '') + '</div>' + (rows || '<p class="muted">No lists in this group yet.</p>') + '</section>'; };
    const none = all.filter(b => !noGo(b) && !homes(b, L).length).sort(byName).filter(b => !q || wordsIn(q, b.name)), areas = L.some(l => (l.towns || []).length);
    const cards = q ? '' : G.map(([k, name]) => {
      const st = all.filter(b => shelf(b) === k).sort((a, b) => cityOf(a) < cityOf(b) ? -1 : cityOf(a) > cityOf(b) ? 1 : byName(a, b)); if (k === 'no' && !st.length) return '';
      const by = new Map(); for (const b of st) for (const id of homes(b, L)) if (!S.get('lists', id).off) by.set(id, (by.get(id) || 0) + 1); const open = ui.shelf === k, stay = k === 'hate' || k === 'no';
      return '<article class="panel shelf s-' + k + '"><div class="row"><h2 class="grow">' + I(k === 'no' ? 'ban' : k) + esc(name).toUpperCase() + '</h2><b class="n">' + st.length + '</b></div><p class="muted">' + { love: 'They refer people, ask for more cards, or light up when you walk in.', like: 'Friendly or fine. Worth keeping on the route.', new: 'No visits yet.', hate: 'Asked us to stop or treated us badly. Never put on a route.', no: 'Closed, moved or not worth it. Never put on a route.' }[k] + '</p>'
        + (by.size && !stay ? '<div class="cities">' + [...by].sort((a, b) => b[1] - a[1]).map(c => '<button type="button" class="chip small" data-plan="' + k + '" data-in="' + esc(c[0]) + '" aria-label="Drive ' + esc(name) + ' on ' + esc(listName(c[0])) + '">' + esc(listName(c[0])) + ' <b>' + c[1] + '</b></button>').join('') + '</div>' : '')
        + '<ul class="plainlist">' + (open ? st : st.slice(0, 6)).map(b => '<li><button type="button" data-biz="' + esc(b.id) + '">' + esc(b.name) + '<br><span class="muted">' + esc(cityOf(b)) + (stay && b.avoidWhy ? '. ' + esc(b.avoidWhy) : lastVisit(b.id) ? ', visited ' + niceDate(lastVisit(b.id), { month: 'short', day: 'numeric', year: 'numeric' }) : '') + '</span></button><select data-move="' + esc(b.id) + '" aria-label="Move ' + esc(b.name) + ' to another list"><option value="">Move</option>' + G.filter(x => x[0] !== k).map(x => '<option value="' + x[0] + '">' + x[1] + '</option>').join('') + '</select></li>').join('') + '</ul>'
        + '<div class="row">' + (st.length > 6 ? '<button class="text" type="button" data-shelf="' + k + '">' + (open ? 'Show fewer' : 'Show all ' + st.length) + '</button>' : '') + (stay || !st.length ? '' : '<button class="btn go small" type="button" data-plan="' + k + '">Drive these today</button>') + '</div></article>'; }).join('');
    put($('v-lists'), '<div class="row"><h1 class="grow">Lists</h1>' + (boss ? '<button class="btn main" data-do="newlist">' + I('plus') + 'New list</button><button class="btn" data-do="newgroup">' + I('plus') + 'New group</button>' : '') + '</div>' + pickField('lf', ui.lf) + nextList(q)
      + (boss && !areas ? '<div class="panel"><h2>Sort everything by area</h2><p>Makes these lists for dog places, police stations and pet friendly places: ' + AREAS.map(a => a[1]).join(', ') + '. Owasso starts switched off.</p><div class="row"><button class="btn go" type="button" data-do="areas">Make the area lists</button></div></div>' : '')
      + '<div class="grps">' + groups().map(part).join('') + part({ id: '', name: 'Other lists' }) + (none.length ? '<section class="grp"><h2>Not on a list</h2><article class="panel">' + pre(null)(none) + '</article></section>' : '') + '</div>'
      + (cards ? '<h2 class="feel">How they feel about us</h2><div class="lists">' + cards + '</div>' : ''));
  }
  // The list to finish next, and the ones kept at the top
  function nextList(q) {
    if (q) return ''; const n = finishNext(), T = topLists(), X = T.P.concat(T.most); return (n ? '<div class="panel nextup"><div class="row"><span class="grow">' + I('flag') + '<span><b>Finish next: ' + esc(fullList(n.l.id)) + '</b><small>' + plural(n.p.left.length, 'place') + ' left: ' + esc(n.p.left.slice(0, 3).map(b => b.name).join(', ')) + (n.p.left.length > 3 ? ' and ' + (n.p.left.length - 3) + ' more' : '') + '</small></span></span><button class="btn go small" type="button" data-left="' + esc(n.l.id) + '">Drive ' + (n.p.left.length === 1 ? 'it' : 'the ' + n.p.left.length + ' left') + '</button></div>' + bar(n.p) + '</div>' : '')
      + (X.length ? '<div class="panel"><h2>Your top lists</h2><ul class="pickrows">' + X.map(x => '<li><button type="button" class="pickrow" data-planlist="' + esc(x.k) + '"><span><b>' + esc(routeWords(x.k)) + '</b><small>' + (x.why === 'pin' ? 'At the top for everyone' : x.why === 'fav' ? 'Favorite' : 'Used most') + (x.n ? ', driven ' + plural(x.n, 'time') : '') + '</small></span><span class="drv">Drive</span></button>' + starBtn(x.k) + '</li>').join('') + '</ul></div>' : '');
  }
  function newRound(id) { const l = S.get('lists', id), p = progress(id); confirmBox('Start a new round of ' + l.name + '?', 'The ' + plural(p.left.length, 'place') + ' still left ' + (p.left.length === 1 ? 'goes' : 'go') + ' unseen this time, and the bar starts over from ' + (p.last === today() ? 'tomorrow' : 'today') + '. Every visit stays saved.', 'Start a new round', () => change('New round of ' + l.name, () => S.put('lists', Object.assign({}, S.get('lists', id), { from: E.addDays(p.last || today(), 1) }), true))); }
  // Which list a business is on: by its address, or placed by hand
  function rehome(id, from, to) {
    const b = biz(id), l = S.get('lists', to), on = homes(b).filter(x => x !== from && x !== to).concat(l ? [to] : []);
    change(b.name + (l ? ' moved to ' + l.name : ' taken off ' + listName(from)), () => S.put('biz', Object.assign({}, b, { on }, l && l.group ? { kind: l.group } : {}), true));
  }
  const areaLists = (gid, from) => AREAS.forEach((a, i) => S.put('lists', { id: space().id + '-' + gid + '-' + a[0], space: space().id, name: a[1], group: gid, towns: a[2], pos: (from || 0) + i, off: !!a[3], stops: [] }, true));
  function shiftList(id, by) {
    const l = S.get('lists', id), K = lists().filter(x => l.group ? x.group === l.group : !groups().some(g => g.id === x.group)), i = K.findIndex(x => x.id === id), j = i + by; if (j < 0 || j >= K.length) return;
    [K[i], K[j]] = [K[j], K[i]]; S.act(() => K.forEach((x, n) => { if (x.pos !== n) S.put('lists', Object.assign({}, x, { pos: n }), true); }));
  }
  function groupBox(id) {
    const G = groups(), i = G.findIndex(g => g.id === id), g = G[i], K = g ? lists().filter(l => l.group === id) : [], saveG = n => S.put('spaces', Object.assign({}, space(), { groups: n }), true);
    dialog(g ? 'Edit group' : 'New group', '<label class="fld">Group name<input id="f-gn" value="' + esc(g ? g.name : '') + '" placeholder="Fire stations"></label>' + (g ? '<div class="row"><button class="btn small" type="button" data-g="-1"' + (i ? '' : ' disabled') + '>Move up</button><button class="btn small" type="button" data-g="1"' + (i < G.length - 1 ? '' : ' disabled') + '>Move down</button></div>' : '<label class="check"><input type="checkbox" id="f-ga" checked>Start it with the area lists (' + AREAS.map(a => a[1]).join(', ') + ')</label>'), '<button class="btn main" type="submit">' + (g ? 'Save' : 'Make group') + '</button>' + (g && G.length > 1 ? '<button class="text bad" type="button" data-del style="margin-inline-start:auto">Delete group</button>' : ''), ({ q, qa, d, close }) => {
      q('#f-gn').focus(); qa('[data-g]').forEach(x => x.onclick = () => { const n = G.slice(), j = i + +x.dataset.g; [n[i], n[j]] = [n[j], n[i]]; close(); change(g.name + ' moved', () => saveG(n)); });
      if (q('[data-del]')) q('[data-del]').onclick = () => { close(); confirmBox('Delete ' + g.name + '?', (K.length ? 'Its ' + plural(K.length, 'list') + ' ' + (K.length === 1 ? 'goes' : 'go') + ' too. ' : '') + 'The businesses stay saved, under Not on a list.', 'Delete group', () => change(g.name + ' deleted', () => { K.forEach(l => S.del('lists', l.id, true)); saveG(G.filter(x => x.id !== id)); })); };
      d._submit = () => { const name = q('#f-gn').value.trim(); if (!name) return toast('Give the group a name'); const a = !g && q('#f-ga').checked; close(); change(g ? 'Saved' : name + ' added', () => { if (g) saveG(G.map(x => x.id === id ? { id, name } : x)); else { const n = { id: S.uid(), name }; saveG(G.concat(n)); if (a) areaLists(n.id); } }); };
    });
  }
  function moveTo(id, k) {
    const b = biz(id), go = why => change(b.name + ' moved to ' + (k === 'no' ? 'Don\u2019t go' : MOOD[k]), () => S.put('biz', Object.assign({}, biz(id), k === 'no' ? { avoid: true, avoidWhy: why, mood: b.mood === 'hate' ? 'like' : b.mood || '' } : { mood: k, moodBy: 'you', avoid: k === 'hate', avoidWhy: k === 'hate' ? why : '' }), true));
    if (k !== 'no' && k !== 'hate') return go('');
    dialog(k === 'hate' ? b.name + ' hates us?' : 'Don\u2019t go to ' + b.name, '<label class="fld">What happened? Everyone sees this as the warning<input id="f-r" placeholder="Asked us not to come back" value="' + esc(b.avoidWhy || '') + '"></label>', '<button class="btn bad" type="submit">Move it</button>', h => { h.q('#f-r').focus(); h.d._submit = () => { const w = h.q('#f-r').value.trim(); h.close(); go(w); }; });
  }

  // ---------- visits ----------
  const later = r => r.ended != null || r.date < today();
  function review(r, line) { const t = Track.of(r.id); return { t, flags: E.audit({ planned: r.planned && r.planned.length ? r.planned : r.order, marks: r.marks, checks: t.checks, pts: t.pts, biz, leg: Drive.leg, stay: stayOf, line, over: later(r) }) }; }
  const FLAG = { skip: 'skipped', missed: 'never reached', order: 'out of order', extra: 'not on the plan', away: 'checked off from elsewhere', gap: 'long gap', off: 'off route' };
  const pastHead = () => '<div class="row pasthead"><h1>Visits</h1><div class="seg" role="group" aria-label="Show">' + [['visits', 'Visits'], ['refs', 'Referrals']].concat(manager() ? [['report', 'Monthly report']] : []).map(x => '<button type="button" data-past="' + x[0] + '" aria-pressed="' + ((ui.past || 'visits') === x[0]) + '">' + x[1] + '</button>').join('') + '</div></div>';
  function refPage() {
    const R = refs(), C = refCount(), V = new Map(); for (const r of mine('runs')) for (const k in r.marks || {}) if (r.marks[k].s === 'completed') V.set(k, (V.get(k) || 0) + 1);
    const nm = id => (biz(id) || {}).name || 'A deleted business', good = [...C].sort((a, b) => b[1] - a[1] || (nm(a[0]) < nm(b[0]) ? -1 : 1)), none = [...V].filter(x => !C.has(x[0]) && biz(x[0]) && !noGo(biz(x[0]))).sort((a, b) => b[1] - a[1] || byName(biz(a[0]), biz(b[0])));
    const row = (id, n, sub) => '<li><button type="button" data-biz="' + esc(id) + '"><b>' + esc(nm(id)) + '</b><br><span class="muted">' + sub + '</span></button><b class="n">' + n + '</b></li>', seen = id => { const l = lastVisit(id); return l ? 'Last visited ' + longDate(l) : 'Not visited yet'; };
    return '<div class="row"><p class="grow">When a new customer says who sent them, add it here.</p><button class="btn main" type="button" data-do="addref">' + I('plus') + 'Add a referral</button></div><div class="lists"><div class="panel"><h2>Bring in dogs</h2>' + (good.length ? '<ul class="plainlist">' + good.map(x => row(x[0], x[1], seen(x[0]) + ', last referral ' + longDate(R.find(r => r.b === x[0]).d))).join('') + '</ul>' : '<p class="muted">No referrals counted yet.</p>') + '</div><div class="panel"><h2>Only take cookies so far</h2>' + (none.length ? '<p class="muted">Checked off as visited, and nobody sent yet. The number is visits.</p><ul class="plainlist">' + none.slice(0, ui.allNone ? 999 : 12).map(x => row(x[0], x[1], esc(biz(x[0]).address || 'No address'))).join('') + '</ul>' + (none.length > 12 && !ui.allNone ? '<button class="text" type="button" data-do="allnone">Show all ' + none.length + '</button>' : '') : '<p class="muted">Places you check off as visited show up here until they send somebody.</p>') + '</div>'
      + (R.length ? '<div class="panel"><h2>Latest</h2><ul class="plainlist">' + R.slice(0, 15).map(r => '<li><span class="grow"><b>' + esc(nm(r.b)) + '</b>' + (r.n ? ' sent ' + esc(r.n) : '') + '<br><span class="muted">' + longDate(r.d) + (r.by ? ', added by ' + esc(r.by) : '') + '</span></span><button class="icon" type="button" data-noref="' + esc(r.id) + '" aria-label="Remove this referral from ' + esc(nm(r.b)) + '">' + I('x') + '</button></li>').join('') + '</ul></div>' : '') + '</div>';
  }
  // ---------- the month on one page ----------
  function monthly(m) {
    const inM = d => String(d || '').slice(0, 7) === m, n = { completed: 0, skipped: 0, closed: 0 }, P = new Map(), L = new Map(), went = new Set(), shut = new Map(), days = [], M = roster();
    for (const r of mine('runs').filter(r => inM(r.date) && Object.keys(r.marks || {}).length).sort((a, b) => a.date < b.date ? -1 : a.date > b.date ? 1 : 0)) {
      const c = { completed: 0, skipped: 0, closed: 0 }; for (const k in r.marks) { const x = r.marks[k]; c[x.s]++; n[x.s]++; if (x.s === 'completed') went.add(k); if (x.why === 'Closed for good' && biz(k)) shut.set(k, [r.date, 'Closed for good']); }
      const by = r.by || nameOf(emailOf(r.who) || '') || 'This device', p = P.get(by) || { days: 0, completed: 0, skipped: 0, closed: 0 }; p.days++; for (const k in c) p[k] += c[k]; P.set(by, p); days.push({ d: r.date, by, list: routeName(Object.assign(emptyRun(r.date), r)) || 'Picked by hand', c });
    }
    for (const l of lists()) { const B = M.get(l.id).filter(b => !noGo(b)), k = B.filter(b => went.has(b.id)).length; if (k) L.set(l.id, [listName(l.id), (groups().find(g => g.id === l.group) || {}).name || '', k, B.length]); }
    for (const b of mine('biz')) { if (b.avoid && inM(b.avoidAt) && /clos/i.test(b.avoidWhy || '')) shut.set(b.id, [b.avoidAt, b.avoidWhy]); else if (b.check && b.check.s === 'closed' && inM(b.check.d) && !shut.has(b.id)) shut.set(b.id, [b.check.d, 'Looks closed for good. ' + (b.check.t || '')]); }
    const born = mine('biz').filter(b => inM(bornOf(b))).sort(byName), R = new Map(); for (const r of refs().filter(r => inM(r.d))) R.set(r.b, (R.get(r.b) || []).concat(r));
    return { n, P, L, went, days, born, shut: [...shut].map(([id, x]) => [biz(id), x[0], x[1]]).sort((a, b) => a[1] < b[1] ? -1 : 1), refs: [...R].sort((a, b) => b[1].length - a[1].length), sent: [...R.values()].reduce((s, x) => s + x.length, 0) };
  }
  const monthName = m => new Date(+m.slice(0, 4), +m.slice(5) - 1, 1).toLocaleDateString('en-US', { month: 'long', year: 'numeric' }), monthNow = () => ui.month || today().slice(0, 7), refName = id => (biz(id) || {}).name || 'A deleted business';
  const table = (H, rows) => '<table><thead><tr>' + H.map((h, i) => '<th' + (i ? ' class="num"' : '') + '>' + h + '</th>').join('') + '</tr></thead><tbody>' + rows.map(r => '<tr>' + r.map((c, i) => '<td' + (typeof c === 'number' ? ' class="num"' : '') + '>' + esc(c) + '</td>').join('') + '</tr>').join('') + '</tbody></table>';
  function reportPage() {
    const m = monthNow(), x = monthly(m), T = today().slice(0, 7), part = (t, k, h, none) => '<section><h2>' + t + (k ? ' <span class="count">' + k + '</span>' : '') + '</h2>' + (k ? h : '<p class="muted">' + none + '</p>') + '</section>', big = (k, t) => '<div><b>' + k + '</b>' + t + '</div>';
    return '<div class="row noprint"><div class="monthbar grow"><button class="icon" type="button" data-month="-1" aria-label="Month before">' + I('left') + '</button><b>' + monthName(m) + '</b><button class="icon" type="button" data-month="1" aria-label="Month after"' + (m >= T ? ' disabled' : '') + '>' + I('right') + '</button></div><button class="btn main" type="button" data-do="print">' + I('print') + 'Print</button><button class="btn" type="button" data-do="sendreport">' + I('send') + 'Send</button></div>'
      + '<article class="panel report"><header><div class="brand">Dream100</div><h1>' + monthName(m) + '</h1><p>' + esc(space().name || '') + (m === T ? ', up to ' + niceDate(today(), { month: 'long', day: 'numeric' }) : '') + '</p></header><div class="sum">' + big(x.n.completed, x.n.completed === 1 ? 'visit completed' : 'visits completed') + big(x.went.size, x.went.size === 1 ? 'place visited' : 'places visited') + big(x.n.skipped, 'skipped') + big(x.n.closed, 'closed when we came') + big(x.born.length, x.born.length === 1 ? 'new place' : 'new places') + big(x.shut.length, 'closed for good') + big(x.sent, x.sent === 1 ? 'referral' : 'referrals') + '</div>'
      + part('Visits', x.days.length, (x.P.size > 1 ? table(['Who', 'Days out', 'Completed', 'Skipped', 'Closed'], [...x.P].sort((a, b) => b[1].completed - a[1].completed).map(([k, p]) => [k, p.days, p.completed, p.skipped, p.closed])) : '') + table(['Day', 'Completed', 'Skipped', 'Closed'], x.days.map(r => [niceDate(r.d, { month: 'short', day: 'numeric' }) + ', ' + r.by + ': ' + r.list, r.c.completed, r.c.skipped, r.c.closed])) + (x.L.size ? table(['List', 'Visited', 'On the list'], [...x.L.values()].map(l => [l[0] + (l[1] ? ', ' + l[1].toLowerCase() : ''), l[2], l[3]])) : ''), 'No stops were checked off this month.').replace(/ <span class="count">[^<]*<\/span>/, '')
      + part('Referrals', x.sent, table(['Business', 'Sent us'], x.refs.map(([id, R]) => [refName(id) + (R.some(r => r.n) ? ': ' + R.map(r => r.n).filter(Boolean).join(', ') : ''), R.length])), 'No referrals were counted this month.')
      + part('New places', x.born.length, '<ul>' + x.born.map(b => '<li>' + esc(b.name) + (b.address && cityOf(b) !== 'No city' ? ', ' + esc(cityOf(b)) : '') + '</li>').join('') + '</ul>', 'No new places were added this month.') + part('Closures', x.shut.length, '<ul>' + x.shut.map(c => '<li><b>' + esc(c[0].name) + '</b>, ' + niceDate(c[1], { month: 'short', day: 'numeric' }) + '. ' + esc(c[2]) + '</li>').join('') + '</ul>', 'Nobody closed for good this month.') + (m <= '2026-12' ? '<p class="muted">New places, closures and referrals are tracked from December 31, 2026 on.</p>' : '') + '</article>';
  }
  function reportText(m) {
    const x = monthly(m), some = (A, f) => A.slice(0, 20).map(y => '- ' + f(y)).join('\n') + (A.length > 20 ? '\n- and ' + (A.length - 20) + ' more' : '');
    return ['Dream100 report, ' + monthName(m) + '\n' + (space().name || ''), 'Visits: ' + x.n.completed + ' completed at ' + plural(x.went.size, 'place') + ', ' + x.n.skipped + ' skipped, ' + x.n.closed + ' closed when we came' + (x.P.size ? '\n' + [...x.P].map(([k, p]) => '- ' + k + ': ' + plural(p.days, 'day') + ' out, ' + p.completed + ' completed').join('\n') : ''), 'Referrals: ' + x.sent + (x.sent ? '\n' + some(x.refs, ([id, R]) => refName(id) + ': ' + R.length) : ''), 'New places: ' + x.born.length + (x.born.length ? '\n' + some(x.born, b => b.name) : ''), 'Closed for good: ' + x.shut.length + (x.shut.length ? '\n' + some(x.shut, c => c[0].name) : '')].join('\n\n');
  }
  function sendReport() {
    const m = monthNow(), title = 'Dream100 report, ' + monthName(m), text = reportText(m), copy = () => (navigator.clipboard ? navigator.clipboard.writeText(text) : Promise.reject());
    if (navigator.share && matchMedia('(pointer:coarse)').matches) return navigator.share({ title, text }).catch(() => {});
    dialog('Send the report', '<textarea rows="12" readonly aria-label="Report">' + esc(text) + '</textarea><p class="muted">For a file, press Print and choose Save as PDF.</p>', '<button class="btn main" type="submit">' + I('copy') + 'Copy</button><a class="btn" href="mailto:?subject=' + encodeURIComponent(title) + '&body=' + encodeURIComponent(text) + '">Email it</a>', ({ d, q }) => { d._submit = () => copy().then(() => toast('Report copied'), () => q('textarea').select()); });
  }
  function paintPast() {
    const boss = manager(), me = who(), R = mine('runs').filter(r => (Object.keys(r.marks).length || r.began != null) && (boss || r.who === me)).sort((a, b) => a.date < b.date ? 1 : a.date > b.date ? -1 : 0), n = { completed: 0, skipped: 0, closed: 0 }, cut = E.addDays(today(), -30);
    for (const r of R) if (r.date >= cut) for (const k in r.marks) n[r.marks[k].s]++;
    if (ui.past === 'refs') return put($('v-past'), pastHead() + refPage()); if (ui.past === 'report' && boss) return put($('v-past'), pastHead() + reportPage());
    put($('v-past'), pastHead() + (R.length ? '<div class="panel"><h2>Last 30 days</h2><div class="sum"><div><b>' + n.completed + '</b>completed</div><div><b>' + n.skipped + '</b>skipped</div><div><b>' + n.closed + '</b>closed</div></div></div>'
      + (boss ? '<p class="muted">' + (S.cloud && S.cloud.user ? 'Only managers see the routes and alerts below. Workers see their own visits and nothing else.' : 'Routes and alerts will be for managers only once shared sign-in is on. Right now this is just your device.') + '</p>' : '')
      + '<div class="lists">' + R.slice(0, ui.allRuns ? 999 : 30).map(r => {
        r = Object.assign(emptyRun(r.date), r); const c = k => Object.values(r.marks).filter(x => x.s === k).length, f = boss ? review(r).flags : [], by = {}; for (const x of f) by[x.k] = (by[x.k] || 0) + 1;
        return '<article class="panel visit"><div class="row"><h2 class="grow">' + niceDate(r.date, { weekday: 'short', month: 'short', day: 'numeric' }) + '</h2>' + (r.by ? '<span>' + esc(r.by) + '</span>' : '') + '</div><p class="muted">' + esc(routeName(r) || 'Picked by hand') + '</p><div class="sum"><div><b>' + c('completed') + '</b>completed</div><div><b>' + c('skipped') + '</b>skipped</div><div><b>' + c('closed') + '</b>closed</div></div>'
          + (boss ? f.length ? '<div class="row" style="gap:6px">' + Object.entries(by).map(x => '<span class="tag no">' + x[1] + ' ' + FLAG[x[0]] + '</span>').join('') + '</div>' : '<p><span class="tag ref">Followed the plan</span></p>' : '')
          + '<div class="row">' + (boss ? '<button class="btn main small" type="button" data-route="' + esc(r.id) + '">See the route driven</button>' : '') + (r.who === me ? '<button class="text" data-goto="' + r.date + '">Open that day</button>' : '') + '</div></article>'; }).join('') + '</div>' + (R.length > 30 && !ui.allRuns ? '<button class="btn" type="button" data-do="allruns">Show all ' + R.length + '</button>' : '') : '<div class="panel empty"><p>Check off a stop as completed, skipped or closed and it shows up here.</p></div>'));
  }
  // Manager's view of one round: planned line, driven line, and everything that didn't go to plan
  function routeBox(id) {
    const r = Object.assign(emptyRun(today()), S.get('runs', id)); if (!manager()) return; const { t } = review(r), planned = (r.planned && r.planned.length ? r.planned : r.order).map(biz).filter(b => b && hasPin(b)), went = marksInOrder(r).filter(i => biz(i)), start = startOf(r), home = backOf(r) && start;
    const at = m => m == null ? '' : E.clock(m), rank = new Map((r.planned || []).map((x, i) => [x, i + 1]));
    dialog((r.by ? r.by + ', ' : '') + niceDate(r.date, { weekday: 'long', month: 'short', day: 'numeric' }), '<div class="pickmap tall"></div><div class="key routekey"><span class="pl">Planned</span><span class="dr">Driven</span></div><p class="muted" data-how></p><div data-flags></div><div><h3>Stop by stop</h3><table><thead><tr><th>Stop</th><th class="n">Plan</th><th class="n">Checked off</th></tr></thead><tbody>'
      + went.map((i, k) => { const m = r.marks[i], b = biz(i), c = t.checks.find(x => x.id === i), d = c && c.lat != null && hasPin(b) ? E.haversine(c, b) : null; return '<tr><td><strong>' + (k + 1) + '. ' + esc(b.name) + '</strong><br><span class="tag' + (m.s === 'completed' ? ' ref' : ' no') + '">' + m.s[0].toUpperCase() + m.s.slice(1) + (m.why ? ': ' + esc(m.why) : '') + '</span>' + (m.note ? '<br>' + esc(m.note) : '') + '</td><td class="n">' + (rank.has(i) ? rank.get(i) : 'Added') + '</td><td class="n">' + at(m.at) + (d == null ? '' : '<br><span class="muted">' + (d < 250 ? 'at the stop' : E.miles(d) + ' away') + '</span>') + '</td></tr>'; }).join('') + '</tbody></table></div>', '', h => {
        const spots = went.map(i => ({ i, c: t.checks.find(x => x.id === i) })), trail = t.pts.map(p => ({ lat: p[0], lng: p[1], t: p[2] })).concat(t.checks.filter(c => c.lat != null).map(c => ({ lat: c.lat, lng: c.lng, t: c.t }))).sort((a, b) => a.t - b.t), rough = trail.length < 2, drove = rough ? (start ? [start] : []).concat(went.filter(i => r.marks[i].s !== 'skipped').map(biz).filter(hasPin)) : trail.filter((p, i, a) => !i || i === a.length - 1 || E.haversine(p, a[i - 1]) > 30);
        h.q('[data-how]').textContent = rough ? 'No location was saved for this round, so the driven line joins the stops in the order they were checked off.' : 'Location was saved at each check-off and while Dream100 was open. In between, the line follows the most likely roads.';
        const M = h.d._map = new RouteMap(h.q('.pickmap'), { center: start ? [start.lng, start.lat] : undefined }), pins = spots.map((x, k) => { const b = biz(x.i), m = r.marks[x.i]; return { id: x.i, lat: b.lat, lng: b.lng, label: String(k + 1), kind: m.s === 'completed' ? 'done' : 'skip', title: (k + 1) + '. ' + b.name + ', ' + m.s }; }).filter(p => p.lat).concat(planned.filter(b => !r.marks[b.id]).map(b => ({ id: b.id, lat: b.lat, lng: b.lng, label: '!', kind: 'avoid', title: 'Never reached: ' + b.name })));
        const P = (start ? [start] : []).concat(planned, home && planned.length ? [start] : []), line = a => a.map(p => [p.lng, p.lat]); let plan = line(P), drive = line(drove);
        const draw = () => M.set({ pins, path: drive, plan }), flags = l => { const f = review(r, l).flags; h.q('[data-flags]').innerHTML = f.length ? '<h3>Didn\u2019t go to plan</h3><ul class="flags">' + f.map(x => '<li><span>' + at(x.at) + '</span>' + esc(x.text) + '</li>').join('') + '</ul>' : '<p><span class="tag ref">Followed the plan</span></p>'; }; draw(); flags(null);
        const thin = a => { while (a.length > 80) a = a.filter((_, i) => i % 2 === 0 || i === a.length - 1); return a; };
        Drive.path(P).then(c => { if (c && h.d.open) { plan = c; draw(); flags(c); } }); Drive.path(thin(drove)).then(c => { if (c && h.d.open) { drive = c; draw(); } });
      });
  }

  // ---------- ideas ----------
  const newBiz = o => Object.assign({ id: S.uid(), space: space().id, name: '', type: '', address: '', phone: '', website: '', born: today(), contact: '', notes: '', aka: '', log: [], treats: 1, refers: false, special: null, hours: null, hoursSource: '', hoursChecked: '', avoid: false, avoidWhy: '', stay: '', mood: 'new', geo: 'ok' }, o);
  const ideas = () => mine('ideas').sort((a, b) => (a.from === b.from ? 0 : a.from ? 1 : -1) || (a.n || 0) - (b.n || 0) || (a.at < b.at ? 1 : a.at > b.at ? -1 : 0));
  function paintIdeas() {
    const boss = manager(), I_ = ideas(), draft = ui.draft || (ui.draft = { t: '', k: 'site' }), team = I_.filter(x => !x.from && x.s === 'new'), site = I_.filter(x => x.from && x.k === 'site' && x.s === 'new'), look = I_.filter(x => x.from && x.k === 'look' && x.s === 'new'), spots = I_.filter(x => x.k === 'spot' && x.s === 'new'), yes = I_.filter(x => x.s === 'yes'), live = I_.filter(x => x.s === 'live');
    const V = [['team', 'Team ideas', team.length], ['site', 'Claude\u2019s website ideas', site.length], ['spots', 'Claude\u2019s places', spots.length + look.length]], v = ui.ideas || 'team', b = (a, x, t, c) => '<button class="' + (c || 'btn small') + '" type="button" data-idea="' + a + '" data-id="' + esc(x.id) + '">' + t + '</button>';
    const by = x => [x.from ? 'Claude' : x.by, x.at ? niceDate(x.at.slice(0, 10), { month: 'short', day: 'numeric' }) : ''].filter(Boolean).join(', ');
    const card = x => '<article class="panel idea"><p class="idt">' + esc(x.t) + '</p>' + (x.d ? '<p>' + esc(x.d) + '</p>' : '') + '<p class="muted">' + (x.from ? '' : (x.k === 'place' ? 'A place to visit' : 'For the website') + '. ') + esc(by(x)) + '</p>' + (x.q ? '<div class="row"><button class="btn small" type="button" data-onmap="' + esc(x.q) + '">' + I('pin') + 'Show them on the map</button></div>' : '') + (boss ? '<div class="row">' + b('real', x, x.k === 'place' ? 'Make it a stop' : x.k === 'look' ? 'Go find these' : 'Make it real', 'btn go small') + b('edit', x, 'Edit') + b('drop', x, 'Delete', 'text bad') + '</div>' : '') + '</article>';
    // Newest round on top, the ones from before kept under it
    const rounds = X => { const D = [...new Set(X.map(x => (x.at || '').slice(0, 10)))].sort().reverse(), box = Y => '<div class="lists">' + Y.map(card).join('') + '</div>'; return D.length < 2 ? box(X) : D.map((k, i) => '<h3 class="round">' + (i ? 'From ' : 'New round, ') + (k ? niceDate(k, { month: 'long', day: 'numeric' }) : 'before') + '</h3>' + box(X.filter(x => (x.at || '').slice(0, 10) === k))).join(''); };
    let h = '<div class="row"><h1 class="grow">Ideas</h1></div><div class="panel"><label class="fld" for="idea-t">Share an idea<textarea id="idea-t" rows="2" maxlength="1000" placeholder="' + (draft.k === 'place' ? 'The new brewery on Main lets dogs on the patio' : 'It would help if Dream100 could\u2026') + '">' + esc(draft.t) + '</textarea></label><div class="row"><div class="seg" role="group" aria-label="What is it about?"><button type="button" data-ideakind="site" aria-pressed="' + (draft.k === 'site') + '">For the website</button><button type="button" data-ideakind="place" aria-pressed="' + (draft.k === 'place') + '">A place to visit</button></div><button class="btn main" type="button" data-do="addidea">Add idea</button></div><p class="muted">Everyone on the team sees it. Managers can edit, delete or approve it.</p></div>';
    if (yes.length) h += '<section class="panel approved"><div class="row"><h2 class="grow">Approved, being made real</h2><b class="n">' + yes.length + '</b></div><ul class="plainlist">' + yes.map(x => '<li><span class="grow"><b>' + esc(x.t) + '</b>' + (x.d ? '<br><span class="muted">' + esc(x.d) + '</span>' : '') + '</span>' + (boss ? '<span class="row">' + b('live', x, 'It\u2019s done') + b('back', x, 'Undo', 'text') + '</span>' : '') + '</li>').join('') + '</ul>' + (boss ? '<div class="row"><button class="btn go small" type="button" data-do="copyideas">' + I('copy') + 'Copy for Claude</button></div><p class="muted">Paste them to Claude and they get built. Then mark each one done.</p>' : '') + '</section>';
    h += '<div class="chips" role="group" aria-label="Which ideas">' + V.map(x => '<button type="button" class="chip" data-ideaview="' + x[0] + '" aria-pressed="' + (v === x[0]) + '">' + x[1] + ' <b>' + x[2] + '</b></button>').join('') + '</div>';
    if (v === 'team') h += team.length ? '<div class="lists">' + team.map(card).join('') + '</div>' : '<div class="panel empty"><p>No team ideas waiting. Type one above.</p></div>';
    else if (v === 'site') h += site.length ? rounds(site) : '<div class="panel empty"><p>No website ideas waiting. Ask Claude for more any time.</p></div>';
    else {
      const L = lists(), G = groups(), box = new Map(); for (const x of spots) { const p = x.p || {}, id = homes(Object.assign({ stops: [] }, p), L)[0] || 'none:' + (p.kind || 'dogs'); box.set(id, (box.get(id) || []).concat(x)); }
      const order = [...box].map(([id, X]) => { const l = S.get('lists', id), g = G.findIndex(y => y.id === (l ? l.group : id.slice(5))); return { id, X, l, g, name: (G[g] ? G[g].name : 'Other') + ': ' + (l ? l.name + (l.off ? ' (switched off)' : '') : 'no list for this town') }; }).sort((a, c) => a.g - c.g || (a.l ? L.indexOf(a.l) : 99) - (c.l ? L.indexOf(c.l) : 99));
      h += (spots.length ? '<h2 class="feel">Found near you, not on your lists yet</h2><div class="grps">' + order.map(o => '<details class="panel spots" data-spots="' + esc(o.id) + '"' + (ui.spots === o.id ? ' open' : '') + '><summary><b>' + esc(o.name) + '</b><b class="n">' + o.X.length + '</b></summary>' + (boss ? '<div class="row"><button class="btn go small" type="button" data-spotall="' + esc(o.id) + '">' + (o.X.length === 1 ? 'Add it' : 'Add all ' + o.X.length) + '</button></div>' : '') + '<ul class="plainlist">' + o.X.sort((a, c) => a.p.name.localeCompare(c.p.name)).map(x => '<li><span class="grow"><b>' + esc(x.p.name) + '</b><br><span class="muted">' + esc([x.p.type, x.p.address].filter(Boolean).join('. ')) + '</span>' + (x.d ? '<br><span class="muted">' + esc(x.d) + '</span>' : '') + '</span>' + (boss ? '<span class="row">' + b('real', x, 'Add') + '<button class="icon" type="button" data-idea="drop" data-id="' + esc(x.id) + '" aria-label="Remove ' + esc(x.p.name) + '">' + I('x') + '</button></span>' : '') + '</li>').join('') + '</ul></details>').join('') + '</div>' : '')
        + (look.length ? '<h2 class="feel">More kinds of places to look for</h2>' + rounds(look) : '') + (spots.length || look.length ? '' : '<div class="panel empty"><p>No places waiting. Ask Claude to look for more.</p></div>');
    }
    if (live.length) h += '<details class="panel"' + (ui.liveOpen ? ' open' : '') + ' data-live><summary><b>Done</b><b class="n">' + live.length + '</b></summary><ul class="plainlist">' + live.map(x => '<li><span class="grow">' + esc(x.t) + '</span>' + (boss ? b('drop', x, 'Delete', 'text bad') : '') + '</li>').join('') + '</ul></details>';
    put($('v-ideas'), h);
  }
  function addIdea() {
    const d = ui.draft || {}, t = String(d.t || '').trim(); if (!t) { $('idea-t').focus(); return toast('Type the idea first'); }
    S.put('ideas', { id: S.uid(), space: space().id, k: d.k || 'site', t, by: S.cloud && S.cloud.user ? S.cloud.user.name : '', who: who(), at: new Date().toISOString(), s: 'new' }, true); ui.draft = { t: '', k: d.k }; ui.ideas = 'team'; paint(); toast('Idea added. The whole team can see it');
  }
  // Suggested places become real businesses on their own list
  function addSpots(X) {
    const all = mine('biz'), tel = new Set(all.map(b => E.digits(b.phone)).filter(Boolean)); let n = 0, had = 0;
    const undo = S.act(() => { for (const x of X) { const p = x.p, dup = (p.phone && tel.has(E.digits(p.phone)) && all.some(b => E.digits(b.phone) === E.digits(p.phone) && hasPin(b) && E.haversine(b, p) < 400)) || all.some(b => hasPin(b) && E.haversine(b, p) < 60 && E.nameKey(b.name) === E.nameKey(p.name)); if (dup) had++; else { n++; S.put('biz', newBiz(Object.assign({}, p, { id: S.uid() })), true); } S.del('ideas', x.id, true); } });
    toast((n === 1 ? X.find(x => x.p).p.name + ' added' : plural(n, 'place') + ' added') + (had ? ', ' + had + ' already here' : ''), [['Undo', undo]]); plan();
  }
  function onIdea(a, id) {
    const x = S.get('ideas', id); if (!x || !manager()) return; const set = o => S.put('ideas', Object.assign({}, x, o), true);
    if (a === 'real') { if (x.k === 'spot') return addSpots([x]); if (x.k === 'place') { const [name, ...more] = x.t.split('\n'); return openBiz(null, { name: name.length > 60 ? '' : name, notes: name.length > 60 ? x.t : more.join('\n').trim(), idea: id }); } return change('Approved', () => set({ s: 'yes', ok: who() })); }
    if (a === 'live') return change('Marked done', () => set({ s: 'live' })); if (a === 'back') return change('Back to ideas', () => set({ s: 'new' }));
    if (a === 'drop') return change('Deleted', () => S.del('ideas', id, true));
    dialog('Edit idea', '<label class="fld">Idea<textarea id="f-it" rows="3" maxlength="1000">' + esc(x.t) + '</textarea></label><label class="fld">Details<textarea id="f-id" rows="4" maxlength="2000">' + esc(x.d || '') + '</textarea></label>', '<button class="btn main" type="submit">Save</button>', ({ q, d, close }) => { q('#f-it').focus(); d._submit = () => { const t = q('#f-it').value.trim(); if (!t) return toast('Type the idea first'); close(); change('Saved', () => set({ t, d: q('#f-id').value.trim() })); }; });
  }
  async function copyIdeas() {
    const t = 'Please build these approved Dream100 ideas:\n' + ideas().filter(x => x.s === 'yes').map((x, i) => (i + 1) + '. ' + x.t + (x.d ? ' (' + x.d + ')' : '')).join('\n');
    try { await navigator.clipboard.writeText(t); toast('Copied. Paste it to Claude'); } catch (e) { dialog('Copy for Claude', '<textarea rows="10" readonly>' + esc(t) + '</textarea>', '', ({ q }) => q('textarea').select()); }
  }
  // A sealed batch of places and ideas, opened with its key (#load=key) by a manager
  let packed = false;
  async function loadPack() {
    const k = (location.hash.match(/^#load=([\w-]+)$/) || [])[1]; if (!k || packed || locked() || !space() || coming() || !mine('biz').length || !manager()) return; packed = true; let x;
    try {
      const raw = new Uint8Array(await (await fetch('pack.bin', { cache: 'no-store' })).arrayBuffer()), key = await crypto.subtle.importKey('raw', Uint8Array.from(atob(k.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0)), 'AES-GCM', false, ['decrypt']);
      x = JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: raw.slice(0, 12) }, key, raw.slice(12))));
    } catch (e) { return toast('That batch couldn\u2019t be opened'); }
    const sp = space().id, B = x.biz.filter(b => !S.get('biz', b.id)), Q = x.ideas.filter(i => !S.get('ideas', i.id));
    confirmBox('Load this batch?', plural(B.length, 'place') + ' go on your lists and ' + plural(Q.length, 'idea') + ' go on the Ideas page.', 'Load', () => { S.act(() => { for (const b of B) S.put('biz', newBiz(b.on ? Object.assign({}, b, { on: b.on.map(i => sp + '-' + i) }) : b), true); for (const i of Q) S.put('ideas', Object.assign({ space: sp, who: who(), by: '', from: 'claude', at: x.at, s: 'new' }, i, i.p && i.p.on ? { p: Object.assign({}, i.p, { on: i.p.on.map(y => sp + '-' + y) }) } : {}), true); }); toast(B.length + ' places and ' + Q.length + ' ideas loaded'); });
  }

  // ---------- settings ----------
  function paintSet() {
    const s = space(), c = S.cloud;
    put($('v-set'), '<h1>Settings</h1><div class="lists"><div class="panel"><h2>' + esc(s.name) + '</h2><p><strong>Start from:</strong> ' + (s.start ? esc((s.start.label ? s.start.label + ', ' : '') + s.start.address) : 'Not set') + '</p><p>Leave at ' + E.clock(E.toMin(s.leave)) + ', ' + s.stay + ' min per stop, ' + (s.back === false ? 'finish at the last stop' : 'return to start') + '</p><div class="row"><button class="btn small" data-do="editspace">Edit location</button><button class="btn small" data-do="newspace">' + I('plus') + 'Add location</button></div><p class="muted">Each location keeps its own businesses, lists and visits.</p></div>'
      + '<div class="panel"><h2>Business check</h2><p>' + (s.checked ? 'Last checked ' + longDate(s.checked.d) + ': ' + s.checked.n + ' looked up, ' + (found().length ? plural(found().length, 'change') + ' to look at on the Route page.' : 'no open changes.') : 'Not run yet.') + '</p><p class="muted">Looks up whether each business is still open and at the same address. Closed ones come off the route by themselves. It only runs on Dream100 days, once you send Claude the dates.</p><div class="row"><button class="btn small go" type="button" data-do="schedule">Schedule Dream100</button><button class="btn small" type="button" data-do="check">Enter check results</button></div></div>'
      + (manager() ? '<div class="panel"><h2>Route recording</h2><label class="check"><input type="checkbox" id="trackon"' + (s.track === false ? '' : ' checked') + '>Record the route during a round</label><p class="muted">Runs only between Start round and End round, and whoever is driving sees a notice the whole time. Managers see the result under Visits. A phone only shares its location while Dream100 is on screen, so check-offs always save the place and time too.</p></div>' : '')
      + '<div class="panel"><h2>Directions open in</h2><div>' + seg() + '</div><p class="muted">Switch any time. Both show live traffic once you\u2019re driving; times in Dream100 are normal driving times without traffic.</p></div>'
      + '<div class="panel"><h2>Your data</h2><div class="row"><button class="btn small" data-do="import">Import or load a list</button><button class="btn small" data-do="csv">Export spreadsheet</button><button class="btn small" data-do="backup">Save backup</button><button class="btn small" data-do="restore">Restore backup</button></div></div>'
      + '<div class="panel"><h2>Phone, computer and team</h2>' + (c ? c.panel(esc) : '<p>Everything is saved in this browser on this device only. ' + (DEMO ? 'The website version will share between devices once sign-in is set up.' : 'Use a backup to copy it to another device until shared sign-in is switched on.') + '</p>') + '</div></div><p class="muted" style="font-size:14px">Map: OpenFreeMap, OpenMapTiles. Aerial photos: US Geological Survey. Roads, places and drive times: OpenStreetMap contributors and FOSSGIS. Addresses: US Department of Transportation and US Census Bureau. Businesses on the map: Overture Maps Foundation, December 2026.</p>');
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
    const from = startAt(), here = !!MAP && (!from || MAP.has(from)); let seq = 0, t = null;
    // Every answer, a few at a time. Picking one fills in the form
    const list = (got, total, max) => {
      const L = got.slice(0, max); box.innerHTML = '<p class="muted" style="font-weight:400">' + (total > 1 ? total + ' matches' + (from ? ', closest to ' + esc(from.label || 'the start') + ' first' : '') : '1 match') + '</p><div class="founds">' + L.map((g, i) => { const o = opt.name && ownOf(g); return '<button class="found" type="button" data-pick="' + i + '"><span class="fl"><strong>' + esc(g.name || g.address) + '</strong><span class="mi">' + miles(g.mi) + '</span></span>' + (g.name ? '<span style="font-weight:400">' + esc(g.address) + '</span>' : '') + (g.type || o ? '<span class="muted" style="font-weight:400">' + [esc(g.type || ''), o ? '<b>Already in your businesses</b>' : ''].filter(Boolean).join(' \u00b7 ') + '</span>' : '') + (g.hours && opt.hours ? '<span class="muted" style="font-weight:400">Hours listed on OpenStreetMap: ' + esc(E.hoursText(g.hours)) + '</span>' : '') + '</button>'; }).join('') + '</div>' + (got.length > max ? '<button type="button" class="text" data-moref>Show more</button>' : '');
      box.querySelectorAll('[data-pick]').forEach(b => b.onclick = () => { seq++; clearTimeout(t); box.replaceChildren(); const g = got[+b.dataset.pick]; opt.pick(g.corner || g.street ? Object.assign({}, g, { address: g.name + ', ' + g.address, name: '' }) : g.town ? Object.assign({}, g, { name: '' }) : g, opt.name && ownOf(g)); }); const m = box.querySelector('[data-moref]'); if (m) m.onclick = () => list(got, total, max + 20);
    };
    const local = (name, text) => { let got = [], total = 0; for (const s of [text, name && text && !/^\d/.test(text) ? name + ' ' + text : name].filter(Boolean)) { const r = MAP.search(s, from, 80); got = got.concat(r.list); total += r.total; } const n = got.length; got = got.filter((x, i) => got.findIndex(y => E.haversine(x, y) < 25 && (y.name || '') === (x.name || '')) === i); return [got, total - (n - got.length)]; };
    btn.onclick = async () => {
      const text = q('#f-address').value.trim(), name = opt.name ? opt.name().trim() : ''; if (!text && !name) return say('Type an address, a street corner, a business name, or a word like vet.');
      const my = ++seq; clearTimeout(t); btn.disabled = true; say('Looking\u2026'); let got = [], total = 0, down = 0;
      if (here) try { await MAP.all(); [got, total] = local(name, text); } catch (e) {}
      if (!got.length) {
        if (text) try { const a = await Find.address(text, from); if (a) got.push(Object.assign({ name: '' }, a)); } catch (e) { down++; }
        if (name || !got.length) try { got = got.concat(await Find.search([name, text].filter(Boolean).join(', '), from)); } catch (e) { down++; }
        got = got.filter((x, i) => got.findIndex(y => E.haversine(x, y) < 25 && (y.name || '') === (x.name || '')) === i); total = got.length;
      }
      btn.disabled = false; if (my !== seq) return;
      if (!got.length) return say(down ? 'The address service didn\u2019t answer. Check your connection and try again.' : 'Nothing found around here. Try fewer words, or drop the pin on the map below.');
      list(got, total, 8);
    };
    const live = s => { const my = ++seq; clearTimeout(t); if (!here || s.length < 3) { if (here) box.replaceChildren(); return; } t = setTimeout(async () => { try { await MAP.all(); } catch (e) { return; } if (my !== seq) return; const [got, total] = local('', s); if (got.length) list(got, total, 8); else box.replaceChildren(); }, 160); };
    if (here) MAP.all().catch(() => {}); q('#f-address').addEventListener('input', () => live(q('#f-address').value.trim())); if (opt.live) opt.live.addEventListener('input', () => { if (!q('#f-address').value.trim()) live(opt.live.value.trim()); });
    for (const f of [q('#f-address'), opt.live].filter(Boolean)) f.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); btn.click(); } });
  }
  function pinMap(h, st) {
    const box = h.q('.pickmap'), label = h.q('[data-pin]'), say = () => { label.textContent = st.lat == null ? 'No pin yet. Use Find, or tap the map.' : 'Drag the pin or tap the map if it\u2019s off.'; };
    const at = (space() || {}).start, c = st.lat != null ? [st.lng, st.lat] : at ? [at.lng, at.lat] : undefined;
    const m = h.d._map = new RouteMap(box, { center: c, zoom: 12, onPick: (a, b) => { st.lat = a; st.lng = b; show(); } });
    const show = () => { say(); m.set({ pins: st.lat == null ? [] : [{ id: 'x', lat: st.lat, lng: st.lng, label: '', title: 'Pin', drag: true }], path: null }); }; show(); return show;
  }

  function openBiz(id, preset) {
    const old = id ? biz(id) : null, b = Object.assign({ id: S.uid(), space: space().id, name: '', type: '', address: '', phone: '', website: '', contact: '', notes: '', aka: '', log: [], treats: 1, refers: false, special: null, hours: null, hoursSource: '', hoursChecked: '', avoid: false, avoidWhy: '', stay: '', mood: 'new', on: null }, old ? structuredClone(old) : preset || {}), st = { lat: b.lat == null ? null : b.lat, lng: b.lng == null ? null : b.lng };
    const H = b.hours || {}; let mood = moodOf(b); const dayRow = (i, at) => { const k = E.DAYS[i], v = H[k], mode = v == null ? 'u' : v.length ? 'o' : 'c', a = v && v[0], z = v && v[v.length - 1]; return '<div data-dayrow="' + k + '"><span>' + E.DAY_NAMES[i].slice(0, 3) + '</span><select id="h-' + k + '" aria-label="' + E.DAY_NAMES[i] + '"><option value="u"' + (mode === 'u' ? ' selected' : '') + '>Unknown</option><option value="o"' + (mode === 'o' ? ' selected' : '') + '>Open</option><option value="c"' + (mode === 'c' ? ' selected' : '') + '>Closed</option></select><div class="t"' + (mode === 'o' ? '' : ' hidden') + '><input type="time" id="a-' + k + '" aria-label="' + E.DAY_NAMES[i] + ' opens" value="' + (a ? E.toHHMM(a[0]) : '') + '"><span>to</span><input type="time" id="z-' + k + '" aria-label="' + E.DAY_NAMES[i] + ' closes" value="' + (z ? E.toHHMM(z[1] % 1440) : '') + '"></div>' + (at ? '<button class="copyday" type="button" data-prev="' + k + '" aria-label="Copy previous day to ' + E.DAY_NAMES[i] + '">' + I('copy') + 'Copy previous</button>' : '') + '</div>'; };
    const past = old ? diary(old) : [];
    const ck = old && old.check && !noGo(old) && (old.check.s !== 'today' || old.check.d === today()) ? old.check : null, act = (a, t, c) => '<button class="btn small ' + (c || '') + '" type="button" data-settle="' + a + '">' + t + '</button>';
    dialog(old ? old.name : 'New business',
      (ck ? '<div class="notice red" style="margin:0"><strong>' + esc(chText(ck)) + '</strong><div class="row">' + (ck.s === 'closed' ? act('gone', 'Mark don\u2019t go') : '') + (ck.s === 'moved' && ck.a ? act('addr', 'Use the new address') : '') + act('no', ck.s === 'moved' ? 'It hasn\u2019t moved' : ck.s === 'today' ? 'It\u2019s open today' : 'It\u2019s open') + '</div></div>' : '') + '<label class="fld">Business name<input id="f-name" value="' + esc(old && E.badName(b) ? '' : b.name) + '" autocomplete="off"' + (old && E.badName(b) ? ' placeholder="Type the real name, or press Find"' : '') + '></label>' + addressField(b.address, 'Address') + '<div><div class="pickmap"></div><p class="muted" data-pin style="font-size:14px;margin-top:5px"></p></div>'
      + '<label class="fld">Main note<small>Shown on the route: what to bring or remember</small><textarea id="f-main" maxlength="160" rows="2">' + esc(old ? mainOf(b) : b.main || '') + '</textarea></label>' + (old ? '<div class="fld"><span>Pictures</span>' + picStrip(old) + '</div>' : '')
      + '<label class="fld">List<select id="f-list">' + (b.on && (b.on.length !== 1 || !manager()) ? '<option value="keep" selected>' + (esc(homes(b).map(listName).join(', ')) || 'Not on a list') + '</option>' : '') + groups().map(g => '<option value="g:' + esc(g.id) + '"' + (!b.on && kindOf(b) === g.id ? ' selected' : '') + '>' + esc(g.name) + ', sorted by address</option>').join('') + (manager() ? listOptions(b.on && b.on.length === 1 ? 'l:' + b.on[0] : '', x => 'l:' + x.id) : '') + '</select></label>'
      + '<div class="fld"><span>How do they feel about us?</span><div class="moods" role="group">' + MOODS.map(m => '<button type="button" class="chip m-' + m[0] + '" data-mood="' + m[0] + '" aria-pressed="' + (mood === m[0]) + '">' + I(m[0]) + m[1] + '</button>').join('') + '</div></div>'
      + '<div class="fld"><span>Should we go here?</span><div class="seg" role="group"><button type="button" data-av="0" aria-pressed="' + !b.avoid + '">Yes, visit</button><button type="button" data-av="1" aria-pressed="' + !!b.avoid + '">Don\u2019t go</button></div><input id="f-why" placeholder="Why not? Shown as the warning" value="' + esc(b.avoidWhy) + '"' + (b.avoid ? '' : ' hidden') + ' aria-label="Why not to go"></div>'
      + '<div class="fld"><span>People there</span>' + folkForm(b) + '</div>' + (old ? '<div class="refline"><span class="grow" data-refs></span><button class="btn small" type="button" data-addref>' + I('plus') + 'Referral from them</button></div>' : '')
      + '<fieldset style="border:0;padding:0;margin:0" class="hrs"><legend style="font-weight:600;padding:0;margin-bottom:6px">Opening hours <span class="muted" style="font-weight:400" data-src></span></legend>' + [1, 2, 3, 4, 5, 6, 0].map(dayRow).join('') + '</fieldset>'
      + '<div class="two"><label class="fld">Type<input id="f-type" list="types" value="' + esc(b.type) + '" placeholder="Vet, groomer, pet store"></label><label class="fld">Minutes at this stop<input id="f-stay" type="number" min="1" max="600" inputmode="numeric" value="' + esc(b.stay) + '" placeholder="' + esc(space().stay) + '"></label><label class="fld">Treat boxes to bring<input id="f-treats" type="number" min="0" max="50" inputmode="numeric" value="' + esc(boxes(b)) + '"></label><label class="fld">Phone<input id="f-phone" type="tel" value="' + esc(b.phone) + '"></label></div><div class="fld"><label for="f-website">Website</label><div class="row" style="flex-wrap:nowrap"><input id="f-website" inputmode="url" value="' + esc(b.website) + '">' + (b.website ? '<a class="btn" target="_blank" rel="noopener" href="' + esc(web(b.website)) + '">Open</a>' : '') + '</div></div><label class="fld">More details<small>Shown when you tap the name on a route</small><textarea id="f-notes">' + esc(b.notes) + '</textarea></label><label class="fld">Other names<input id="f-aka" value="' + esc(b.aka) + '" placeholder="Old name, so search still finds it"></label><label class="check"><input type="checkbox" id="f-refers"' + (b.refers ? ' checked' : '') + '>They refer people to us</label>'
      + '<datalist id="types">' + [...new Set(mine('biz').map(x => x.type).filter(Boolean))].map(t => '<option value="' + esc(t) + '">').join('') + '</datalist>'
      + (past.length ? '<div><h3>Visits and notes</h3><ul class="diary">' + past.map(x => '<li><b>' + (x.d ? longDate(x.d) : esc(x.l)) + '</b>' + (x.s ? ' <span class="tag">' + x.s[0].toUpperCase() + x.s.slice(1) + '</span>' : '') + (x.by ? ' <span class="muted">' + esc(x.by) + '</span>' : '') + (x.t ? '<br>' + esc(x.t) : '') + '</li>').join('') + '</ul></div>' : ''),
      '<button class="btn main" type="submit">' + (old ? 'Save' : 'Add business') + '</button>' + (old && b.phone ? '<a class="btn" href="tel:' + esc(b.phone.replace(/[^\d+]/g, '')) + '">' + I('phone') + 'Call</a>' : '') + (old ? '<button class="text bad" type="button" data-del style="margin-inline-start:auto">Delete</button>' : ''),
      h => {
        const { d, q, qa, close } = h; let touched = false; Pics.fill(d); qa('[data-settle]').forEach(x => x.onclick = () => { close(); fix(id, x.dataset.settle); }); qa('[data-seepic]').forEach(x => x.onclick = () => { close(); seePics(id); }); qa('[data-addpic]').forEach(x => x.onclick = () => { close(); addPic(id); }); const src = () => { q('[data-src]').textContent = b.hoursSource && b.hours ? '(' + b.hoursSource + (b.hoursChecked ? ', ' + b.hoursChecked : '') + ')' : ''; }; src();
        wireFolks(d); if (old) { const say = () => { const R = refs().filter(r => r.b === id); q('[data-refs]').textContent = R.length ? 'Sent us ' + plural(R.length, 'customer') + ', last ' + longDate(R[0].d) : 'No referrals counted yet'; }; say(); q('[data-addref]').onclick = () => { addRef(id); say(); }; }
        const show = pinMap(h, st);
        finder(h, { name: () => old ? '' : q('#f-name').value, live: old ? null : q('#f-name'), hours: true, pick: (g, have) => {
          if (!old && have) toast(have.name + ' is already in your businesses', [['Open it', () => { close(); openBiz(have.id); }]]);
          if (!old && g.name && !E.looksAddress(g.name)) q('#f-name').value = g.name;
          st.lat = g.lat; st.lng = g.lng; if (g.address) q('#f-address').value = g.address; if (!q('#f-name').value && g.name && !E.looksAddress(g.name)) q('#f-name').value = g.name;
          if (g.phone && !q('#f-phone').value) q('#f-phone').value = g.phone; if (g.website && !q('#f-website').value) q('#f-website').value = g.website; const ty = g.type || g.kind; if (ty && g.name && !q('#f-type').value) q('#f-type').value = ty[0].toUpperCase() + ty.slice(1); if (!/^(Address|Corner|Street|Town)$/.test(ty || '')) h.moved = false;
          if (g.hours && !readHours(qa)) { b.hoursSource = 'from OpenStreetMap, confirm before relying on it'; b.hoursChecked = g.hoursChecked; fillHours(q, g.hours); b.hours = g.hours; touched = false; src(); } show();
        } });
        q('#f-address').addEventListener('input', () => { h.moved = true; });
        const go = no => { b.avoid = no; qa('[data-av]').forEach(y => y.setAttribute('aria-pressed', (y.dataset.av === '1') === no)); q('#f-why').hidden = !no; if (no) q('#f-why').focus(); };
        qa('[data-av]').forEach(x => x.onclick = () => go(x.dataset.av === '1'));
        let picked = false; qa('[data-mood]').forEach(x => x.onclick = () => { const was = mood; mood = x.dataset.mood; picked = true; qa('[data-mood]').forEach(y => y.setAttribute('aria-pressed', y === x)); if (mood === 'hate') go(true); else if (was === 'hate') go(false); });
        q('.hrs').addEventListener('change', e => { touched = true; const r = e.target.closest('[data-dayrow]'); if (r && e.target.tagName === 'SELECT') r.querySelector('.t').hidden = e.target.value !== 'o'; });
        const order = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'];
        qa('[data-prev]').forEach(x => x.onclick = () => { touched = true; const k = x.dataset.prev, y = order[order.indexOf(k) - 1]; for (const f of ['h', 'a', 'z']) q('#' + f + '-' + k).value = q('#' + f + '-' + y).value; q('[data-dayrow=' + k + '] .t').hidden = q('#h-' + k).value !== 'o'; });
        if (q('[data-del]')) q('[data-del]').onclick = () => { close(); change(old.name + ' deleted', () => { S.del('biz', old.id, true); }); };
        d._submit = () => {
          const v = x => q('#f-' + x).value.trim(), name = v('name') || v('address'); if (!name) { q('#f-name').focus(); return toast('Give it a name first'); }
          const hrs = readHours(qa); if (hrs === false) return toast('Check the hours: each open day needs an opening and closing time');
          const n = Object.assign(b, { name, address: v('address'), type: v('type'), stay: v('stay'), phone: v('phone'), website: v('website'), notes: q('#f-notes').value.trim(), main: q('#f-main').value.trim(), aka: v('aka'), treats: Math.max(0, +v('treats') || 0), refers: q('#f-refers').checked, mood, avoidWhy: b.avoid ? v('why') : '', lat: st.lat, lng: st.lng }); delete n.addTo; delete n.idea; delete n.closedDates; const at = q('#f-list').value; if (at.startsWith('g:')) { n.kind = at.slice(2); n.on = null; } else if (at.startsWith('l:')) { n.on = [at.slice(2)]; n.kind = (S.get('lists', n.on[0]) || {}).group || kindOf(n); } Object.assign(n, withFolks(readFolks(d, b))); if (!old && !n.born) n.born = today(); if (picked) n.moodBy = 'you'; if (n.phone) n.phone = E.fmtPhone(n.phone);
          if (touched) { // keep lunch breaks on days that were not changed
            const keep = old && old.hours; n.hours = hrs; if (hrs && keep) for (const k of E.DAYS) if (keep[k] && keep[k].length > 1 && hrs[k] && hrs[k].length && hrs[k][0][0] === keep[k][0][0] && hrs[k][0][1] === keep[k][keep[k].length - 1][1]) hrs[k] = keep[k];
            n.hoursSource = hrs ? 'entered by you' : ''; n.hoursChecked = hrs ? niceDate(today(), { month: 'short', day: 'numeric', year: 'numeric' }) : '';
          }
          const kept = id && biz(id); if (kept) { n.pics = kept.pics || n.pics; } if (old && old.check && old.address !== n.address) n.check = null;
          if (h.moved && old && old.address !== n.address && old.lat === n.lat && old.lng === n.lng) { n.lat = n.lng = null; n.geo = ''; } // new address, old pin: look it up again
          const addTo = preset && preset.addTo, idea = preset && preset.idea; close();
          S.act(() => { S.put('biz', n, true); if (idea) S.del('ideas', idea, true); if (addTo) { const r = structuredClone(run()); r.added.push(n.id); save(r, true); } });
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
    const r = run(), s = sort(r), inRound = new Set(s.go.map(b => b.id)), tl = model(); let q = '', perm = false;
    const extra = b => { // roughly what the detour costs, before asking the road service
      if (!hasPin(b)) return null; const st = startOf(r), seq = (st ? [st] : []).concat(tl.stops, backOf(r) && st ? [st] : []); if (seq.length < 2) return seq[0] ? Drive.leg(seq[0], b)[0] : null;
      let low = Infinity; for (let i = 0; i < seq.length - 1; i++) low = Math.min(low, Drive.leg(seq[i], b)[0] + Drive.leg(b, seq[i + 1])[0] - Drive.leg(seq[i], seq[i + 1])[0]); if (!(backOf(r) && st)) low = Math.min(low, Drive.leg(seq[seq.length - 1], b)[0]); return Math.max(0, low);
    };
    const cost = new Map(mine('biz').map(b => [b.id, extra(b)]));
    const home = manager() && r.lists.length === 1 && S.get('lists', r.lists[0]);
    dialog('Add a stop', (home ? '<div class="fld"><span>How long for?</span><div class="seg" role="group"><button type="button" data-p="0" aria-pressed="true">This route only</button><button type="button" data-p="1" aria-pressed="false">Every time</button></div><small data-hint></small></div>' : '') + '<div><label class="sr" for="f-q">Search</label><input id="f-q" type="search" placeholder="Search your businesses" autocomplete="off"></div><div class="box" data-rows style="border:1px solid var(--line)"></div>', '<button class="btn" type="button" data-new>' + I('plus') + 'It\u2019s a new business</button>', ({ q: $q, qa, close }) => {
      const rows = () => {
        if (home) $q('[data-hint]').textContent = perm ? 'It goes on the ' + home.name + ' list too.' : 'It comes off again after this day.';
        const c = mine('biz').filter(b => !inRound.has(b.id) && (!q || E.match(q, b, onLists(b)))).sort((a, b) => (q ? E.match(q, b, '') - E.match(q, a, '') : 0) || (noGo(a) ? 1 : 0) - (noGo(b) ? 1 : 0) || (cost.get(a.id) ?? 1e9) - (cost.get(b.id) ?? 1e9) || byName(a, b)).slice(0, 60);
        $q('[data-rows]').innerHTML = c.map(b => { const h = E.hoursOn(b, r.date); return '<button type="button" class="biz' + (noGo(b) ? ' avoid' : '') + '" data-pick="' + esc(b.id) + '"' + (noGo(b) ? ' disabled' : '') + '><span><strong>' + esc(b.name) + '</strong><br><span class="muted">' + esc(b.address) + '</span><span class="tags">' + moodTag(b) + (noGo(b) ? '' : h.state === 'closed' ? '<span class="tag no">' + esc(h.why) + '</span>' : h.state === 'unknown' ? '<span class="tag unk">Hours: Unknown</span>' : '') + '</span></span><span class="muted">' + (noGo(b) || cost.get(b.id) == null ? '' : 'about +' + Math.max(1, Math.round(cost.get(b.id) / 60)) + ' min') + '</span></button>'; }).join('') || '<div class="empty"><p>' + (q ? 'No match. Add it as a new business.' : 'Every business is already on this route.') + '</p></div>';
        qa('[data-pick]').forEach(x => x.onclick = () => { const b = biz(x.dataset.pick), closed = E.hoursOn(b, r.date).state === 'closed'; close(); change(b.name + (perm ? ' added to ' + home.name : ' added to this route'), () => { if (perm) S.put('biz', Object.assign({}, b, { on: [...new Set(homes(b).concat(home.id))] }), true); const n = structuredClone(run()); n.removed = n.removed.filter(i => i !== b.id); if (!n.added.includes(b.id)) n.added.push(b.id); if (closed && !n.force.includes(b.id)) n.force.push(b.id); save(n, true); }); });
      }; rows();
      $q('#f-q').oninput = e => { q = e.target.value.trim().toLowerCase(); rows(); };
      qa('[data-p]').forEach(x => x.onclick = () => { perm = x.dataset.p === '1'; qa('[data-p]').forEach(y => y.setAttribute('aria-pressed', y === x)); rows(); });
      $q('[data-new]').onclick = () => { const name = $q('#f-q').value.trim(); close(); openBiz(null, Object.assign({ name, addTo: true }, perm ? { on: [home.id] } : {})); };
    });
  }

  function moreFor(id) {
    const m = model(), b = biz(id), i = m.stops.findIndex(x => x.id === id);
    const x = m.t.rows.find(y => y.b === b), hr = E.hoursOn(b, ui.date), f = x && x.at != null && !x.m ? E.fit(hr, x.at) : { ok: true }, tel = b.phone ? '<a class="btn grow" href="tel:' + esc(b.phone.replace(/[^\d+]/g, '')) + '">' + I('phone') + esc(b.phone) + '</a>' : '';
    const info = '<p>' + esc(b.address || 'No address yet') + '</p><p>' + (hr.state === 'unknown' ? 'Hours: Unknown' : hr.state === 'closed' ? 'Closed ' + (ui.date === today() ? 'today' : 'that day') : 'Open ' + E.spansText(hr.spans)) + (x && x.at != null && !x.m ? ', planned for ' + E.clock(x.at) : '') + '</p>' + (f.ok ? '' : '<p class="warn">' + esc(f.text) + '</p>') + '<div class="row">' + tel + (b.website ? '<a class="btn grow" target="_blank" rel="noopener" href="' + esc(web(b.website)) + '">Website</a>' : '') + '</div>' + (b.notes ? '<p class="know">' + esc(b.notes) + '</p>' : '') + lastTime(b) + folks(b).map(p => '<p>' + folkText(p) + '</p>').join('') + '<div class="row"><button class="btn grow" type="button" data-t="folks">' + I('folk') + 'People here</button><button class="btn grow" type="button" data-t="ref">' + I('plus') + 'Referral from them</button></div><button class="btn main" type="button" data-t="open">Edit business</button>';
    if (i < 0) return openBiz(id);
    dialog(b.name, info + '<h3>This route</h3><div class="row"><button class="btn grow" type="button" data-mv="-1"' + (i ? '' : ' disabled') + '>Move earlier</button><button class="btn grow" type="button" data-mv="1"' + (i < m.stops.length - 1 ? '' : ' disabled') + '>Move later</button></div>'
      + '<button class="btn" type="button" data-t="once">Take off this route only</button><button class="btn bad" type="button" data-t="avoid">' + I('ban') + 'Take off for good</button>', '', ({ qa, close }) => {
        qa('[data-mv]').forEach(x => x.onclick = () => { close(); const o = m.stops.map(s => s.id), j = i + +x.dataset.mv; [o[i], o[j]] = [o[j], o[i]]; const go = m.s.go; change('Moved', () => { const n = structuredClone(run()); n.order = o; n.sort = 'manual'; n.plan = planKey(n, go); save(n, true); }); });
        qa('[data-t]').forEach(x => x.onclick = () => {
          const t = x.dataset.t; close(); if (t === 'open') return openBiz(id); if (t === 'folks') return folkBox(id); if (t === 'ref') return addRef(id); if (t === 'avoid') return moveTo(id, 'no');
          change(b.name + ' taken off this route', () => { const n = structuredClone(run()); if (m.s.from[id]) n.removed.push(id); n.added = n.added.filter(y => y !== id); delete n.marks[id]; save(n, true); });
        });
      });
  }

  // ---------- a round from start to finish ----------
  const setOut = (n, stops) => { n.began = nowMin(); n.ended = null; if (!n.planned || !n.planned.length) n.planned = stops; };
  function begin() {
    const stops = model().stops.map(b => b.id), go = rec => { edit(r => setOut(r, stops)); if (rec) Track.begin(run()); paint(); };
    if (space().track === false || !navigator.geolocation) return go(false); if (S.prefs.trackOk) return go(true);
    dialog('Start round', '<p><strong>Your route gets recorded while you\u2019re out.</strong> ' + (S.cloud && S.cloud.user ? 'Your manager sees where and when each stop was checked off, and your path while Dream100 is open.' : 'It saves where and when each stop was checked off, and your path while Dream100 is open.') + '</p><p>It starts now and stops when you press End round. Your phone will ask to share your location. Keep Dream100 on screen for the fullest route.</p>', '<button class="btn go" type="submit">Start and record</button><button class="btn" type="button" data-plain>Start without location</button>', h => { h.d._submit = () => { S.setPref('trackOk', true); h.close(); go(true); }; h.q('[data-plain]').onclick = () => { h.close(); go(false); }; });
  }
  function endRound() { const m = model(), left = m.stops.filter(b => !m.r.marks[b.id]).length, fin = () => { Track.end(); edit(r => { r.ended = nowMin(); }); toast('Round ended'); }; if (!left) return fin(); confirmBox('End the round?', plural(left, 'stop') + (left === 1 ? ' isn\u2019t' : ' aren\u2019t') + ' checked off yet. ' + (left === 1 ? 'It' : 'They') + ' will show as never reached.', 'End round', fin); }

  function mark(id, s, on) {
    const n = structuredClone(run()), was = (n.marks[id] || {}); if (ui.date === today() && n.began == null) setOut(n, model().stops.map(x => x.id));
    if (on) n.marks[id] = { note: was.note || '', s, at: ui.date === today() ? nowMin() : null, n: Math.max(0, ...Object.values(n.marks).map(x => x.n || 0)) + 1 }; else delete n.marks[id];
    // a stop checked out of turn moves up behind the other checked ones, so the rest still reads top to bottom
    const o = model().stops.map(x => x.id), done = marksInOrder(n).filter(x => o.includes(x)); n.order = done.concat(o.filter(x => !n.marks[x]));
    if (o.join() === n.order.join() || n.sort === 'manual') n.plan = planKey(n, sort(n).go); else n.plan = '';
    save(n);
    if (ui.date === today()) Track.check(id, on ? s : null);
    if (on && s === 'closed') closedBox(id);
  }
  // Why was it closed? Quick picks first, details if there are any
  function closedBox(id) {
    const b = biz(id), day = E.DAY_NAMES[E.dow(ui.date)], hol = E.holiday(ui.date), m = run().marks[id] || {}; let why = m.why || (hol ? 'Holiday' : '');
    dialog('Why was ' + b.name + ' closed?', '<div class="chips" role="group" aria-label="Reason">' + REASONS.map(x => '<button type="button" class="chip" data-why="' + esc(x) + '" aria-pressed="' + (why === x) + '">' + esc(x === 'Closed this day every week' ? 'Closed every ' + day : x) + '</button>').join('') + '</div><p class="muted" data-then></p><label class="fld">What did you see?<textarea id="f-closed" placeholder="Sign on the door, new opening date, who you talked to">' + esc(m.note || '') + '</textarea></label><div class="talk side">' + micBtn + '<p class="muted" role="status" data-heard></p></div>', '<button class="btn main" type="submit">Save</button><button class="btn" type="button" data-skip>Skip</button>', h => {
      const { q, qa, d, close } = h, say = () => { q('[data-then]').textContent = { 'Closed this day every week': b.name + ' will be marked closed on ' + day + 's, so it stays off ' + day + ' routes.', 'Closed for good': b.name + ' will move to Don\u2019t go.', Moved: 'After you save, you can type the new address.' }[why] || (why ? 'One-off. It stays on future routes.' : ''); }; say();
      qa('[data-why]').forEach(x => x.onclick = () => { why = why === x.dataset.why ? '' : x.dataset.why; qa('[data-why]').forEach(y => y.setAttribute('aria-pressed', y.dataset.why === why)); say(); });
      q('[data-skip]').onclick = close; micOn(q('[data-mic]'), q('#f-closed'), t => { q('[data-heard]').textContent = t; }); d.addEventListener('close', () => Talk.stop());
      d._submit = () => {
        const note = q('#f-closed').value.trim(); Talk.stop(); close();
        change(why ? 'Saved: ' + why.toLowerCase() : 'Saved', () => {
          const n = structuredClone(run()); if (n.marks[id]) Object.assign(n.marks[id], { why, note }); save(n, true); const x = biz(id);
          if (why === 'Closed this day every week') { const hrs = Object.assign(Object.fromEntries(E.DAYS.map(y => [y, null])), x.hours || {}); hrs[E.DAYS[E.dow(ui.date)]] = []; S.put('biz', Object.assign({}, x, { hours: hrs, hoursSource: x.hoursSource || 'entered by you' }), true); }
          if (why === 'Closed for good') S.put('biz', Object.assign({}, x, { avoid: true, avoidWhy: 'Closed for good, seen ' + longDate(ui.date) + (note ? '. ' + note : '') }), true);
        });
        if (why === 'Moved') openBiz(id);
      };
    });
  }

  function wholeRoute() {
    const m = model(), left = m.stops.filter(b => !m.r.marks[b.id]), touch = matchMedia('(pointer:coarse)').matches, st = startOf(m.r), any = m.stops.some(b => m.r.marks[b.id]);
    if (!left.length) return toast('Every stop is already checked off');
    const body = () => { const app = S.prefs.app, links = E.routeLinks(app, any ? null : st, left, backOf(m.r) ? st : null), l = links[0], n = Math.min(l.to, left.length), name = app === 'apple' ? 'Apple Maps' : 'Google Maps';
      return '<p>' + (any ? plural(left.length, 'stop') + ' left, in order' : 'All ' + plural(left.length, 'stop') + ', in order') + (links.length > 1 ? '.</p><p>' + name + ' only holds ' + n + ' at a time. Check stops off here as you go. When those ' + n + ' are done, tap this again and it loads the next ones, all the way to the last stop.' : ', then back to ' + esc((st && st.label) || 'the last stop') + '.') + '</p><div>' + seg() + '</div><a class="btn go" target="_blank" rel="noopener" href="' + esc(l.url) + '">' + I('nav') + 'Open entire route</a>' + (app === 'google' && touch && left.length > 3 ? '<p class="muted">Needs the Google Maps app. A phone browser only keeps the first 3 in-between stops.</p>' : '') + (app === 'apple' ? '<p class="muted">Opening a whole route needs iOS 18.4, macOS 15.4 or later. The Go button on each stop works either way.</p>' : ''); };
    dialog('Entire route', '<div data-b style="display:grid;gap:14px">' + body() + '</div>', '', ({ q }) => { q('[data-b]').addEventListener('click', e => { const a = e.target.closest('[data-app]'); if (a) { e.stopPropagation(); S.setPref('app', a.dataset.app); q('[data-b]').innerHTML = body(); paint(); } }); });
  }

  function startBox(forSpace, s, title) { // edits the location's defaults, or this round only
    const r = run(), cur = forSpace ? s : null, st = Object.assign({ label: '', address: '', lat: null, lng: null }, (forSpace ? s.start : startOf(r)) || {}), lv = forSpace ? s.leave : r.leave || space().leave, bk = forSpace ? s.back !== false : backOf(r);
    dialog(title || 'Start of this round', (cur ? '<label class="fld">Location name<input id="f-sname" value="' + esc(s.name) + '"></label>' : '') + '<label class="fld">Call the starting point<input id="f-label" value="' + esc(st.label) + '" placeholder="Office"></label>' + addressField(st.address, 'Starting address') + (!DEMO && navigator.geolocation ? '<button class="text" type="button" data-here>Use where I am now</button>' : '') + '<div><div class="pickmap"></div><p class="muted" data-pin style="font-size:14px;margin-top:5px"></p></div><div class="two"><label class="fld">Leave at<input type="time" id="f-leave" value="' + esc(lv) + '"></label>' + (cur ? '<label class="fld">Usual minutes per stop<input type="number" id="f-mins" min="1" max="600" inputmode="numeric" value="' + esc(s.stay) + '"></label>' : '') + '</div><label class="check"><input type="checkbox" id="f-back"' + (bk ? ' checked' : '') + '>Return to the start at the end</label>' + (cur ? '' : '<label class="check"><input type="checkbox" id="f-always"' + (space().start ? '' : ' checked') + '>Use this for every round</label>'),
      '<button class="btn main" type="submit">Save</button>' + (cur && S.data.spaces.length > 1 && S.get('spaces', s.id) ? '<button class="text bad" type="button" data-delspace style="margin-inline-start:auto">Delete location</button>' : ''), h => {
        const { q, close, d } = h, show = pinMap(h, st); finder(h, { pick: g => { st.lat = g.lat; st.lng = g.lng; q('#f-address').value = g.address; show(); } });
        if (q('[data-here]')) q('[data-here]').onclick = () => navigator.geolocation.getCurrentPosition(p => { st.lat = p.coords.latitude; st.lng = p.coords.longitude; q('#f-address').value = ''; if (!q('#f-label').value) q('#f-label').value = 'Where I was'; show(); }, () => toast('Your location isn\u2019t available. Check the permission for this site.'), { enableHighAccuracy: true, timeout: 12000 });
        if (q('[data-delspace]')) q('[data-delspace]').onclick = () => { close(); confirmBox('Delete ' + s.name + '?', 'This removes its businesses, lists and visits.', 'Delete location', () => change(s.name + ' deleted', () => { for (const c of ['biz', 'lists', 'runs', 'tracks', 'ideas', 'plans', 'refs', 'people']) for (const x of S.data[c].filter(y => y.space === s.id)) S.del(c, x.id, true); S.del('spaces', s.id, true); })); };
        d._submit = async () => {
          const typed = q('#f-address').value.trim();
          if (typed && st.lat == null) { toast('Finding that address\u2026'); try { const g = await Find.address(typed, startAt()); if (g) { st.lat = g.lat; st.lng = g.lng; } } catch (e) {} if (st.lat == null) return toast('Couldn\u2019t find that address. Press Find or tap the map.'); }
          const start = st.lat == null ? null : { label: q('#f-label').value.trim(), address: typed, lat: st.lat, lng: st.lng }, leave = q('#f-leave').value || '09:00', back = q('#f-back').checked, always = cur || q('#f-always').checked; let id = null;
          if (always) { const n = Object.assign({}, cur ? s : space(), { start, leave, back }); if (cur) { n.name = q('#f-sname').value.trim() || s.name || 'Location'; n.stay = Math.max(1, +q('#f-mins').value || 10); } S.put('spaces', n, true); id = n.id; }
          if (cur) S.setPref('space', id); else { const n = structuredClone(run()); Object.assign(n, always ? { from: null, leave: null, back: null } : { from: start, leave, back }); save(n, true); }
          close(); S.emit();
        };
      });
  }

  function listBox(id) {
    const l = id ? S.get('lists', id) : null, B = l ? roster().get(id) : [], G = groups();
    dialog(l ? 'Edit list' : 'New list', '<label class="fld">List name<input id="f-ln" value="' + esc(l ? l.name : '') + '" placeholder="Claremore"></label><label class="fld">Group<select id="f-lg">' + G.map(g => '<option value="' + esc(g.id) + '"' + ((l ? l.group : G[0].id) === g.id ? ' selected' : '') + '>' + esc(g.name) + '</option>').join('') + '<option value=""' + (l && !G.some(g => g.id === l.group) ? ' selected' : '') + '>Other lists</option></select></label><label class="fld">Towns it covers<small>Places with an address in these towns land on this list by themselves. Leave it empty to fill the list by hand. West Tulsa means west of the river.</small><input id="f-lt" value="' + esc(l ? (l.towns || []).join(', ') : '') + '" placeholder="Claremore, Collinsville" autocomplete="off"></label><div class="fld"><span>Can the team drive it?</span><div class="seg" role="group"><button type="button" data-on="1" aria-pressed="' + !(l && l.off) + '">On</button><button type="button" data-on="0" aria-pressed="' + !!(l && l.off) + '">Off for now</button></div></div><label class="check"><input type="checkbox" id="f-top"' + (l && l.top ? ' checked' : '') + '>Keep it at the top for everyone</label>', '<button class="btn main" type="submit">' + (l ? 'Save' : 'Make list') + '</button>' + (l ? '<button class="text bad" type="button" data-del style="margin-inline-start:auto">Delete list</button>' : ''), ({ q, qa, d, close }) => {
      let off = !!(l && l.off); q('#f-ln').focus(); qa('[data-on]').forEach(x => x.onclick = () => { off = x.dataset.on === '0'; qa('[data-on]').forEach(y => y.setAttribute('aria-pressed', y === x)); });
      if (l) q('[data-del]').onclick = () => { close(); dropList(l, B); };
      d._submit = () => {
        const name = q('#f-ln').value.trim(), group = q('#f-lg').value, towns = [...new Set(q('#f-lt').value.split(/[,;\n]+/).map(t => t.trim()).filter(Boolean))]; if (!name) return toast('Give the list a name'); close();
        const n = Object.assign({ id: S.uid(), space: space().id, stops: [], pos: 1 + Math.max(-1, ...lists().filter(x => x.group === group).map(x => x.pos == null ? 0 : x.pos)) }, l, { name, group, towns, off, top: q('#f-top').checked }); if (l && l.group !== group) n.pos = 999;
        const took = lists().filter(x => x.id !== n.id && x.group === group && (x.towns || []).some(t => towns.some(y => norm(y) === norm(t))) && !(l && l.group === group && (l.towns || []).join() === towns.join()));
        change(l ? 'Saved' : name + ' added' + (took.length ? '. Towns moved over from ' + took.map(x => x.name).join(', ') : ''), () => { S.put('lists', n, true); for (const x of took) S.put('lists', Object.assign({}, x, { towns: x.towns.filter(t => !towns.some(y => norm(y) === norm(t))) }), true); if (l && l.group !== group && group) for (const b of B) S.put('biz', Object.assign({}, b, { kind: group, on: homes(b) }), true); });
        if (!l) { ui.openList = n.id; paint(); if (!towns.length && mine('biz').length) fillBox(n.id); }
      };
    });
  }
  function dropList(l, B) {
    dialog('Delete ' + l.name + '?', B.length ? '<label class="fld">Where should its ' + plural(B.length, 'place') + ' go?<select id="f-to">' + listOptions('', x => x.id).replace(new RegExp('<option value="' + l.id.replace(/[^\w-]/g, '.') + '">[^<]*</option>'), '') + '<option value="">Nowhere. Keep them saved, off every list</option></select></label>' : '<p>Nothing is on it.</p>', '<button class="btn bad" type="submit">Delete list</button><button class="btn" type="button" data-no>Cancel</button>', ({ q, d, close }) => {
      const to = q('#f-to'), near = to && lists().find(x => x.group === l.group && x.id !== l.id); if (to) to.value = near ? near.id : ''; q('[data-no]').onclick = close;
      d._submit = () => { const t = to && S.get('lists', to.value); close(); change(l.name + ' deleted' + (t ? ', places moved to ' + t.name : ''), () => { for (const b of B) S.put('biz', Object.assign({}, b, { on: homes(b).filter(x => x !== l.id && !(t && x === t.id)).concat(t ? [t.id] : []) }, t && t.group ? { kind: t.group } : {}), true); if (t && t.group === l.group && (l.towns || []).length) S.put('lists', Object.assign({}, t, { towns: [...new Set((t.towns || []).concat(l.towns))] }), true); S.del('lists', l.id, true); }); };
    });
  }
  function fillBox(lid) {
    const l = S.get('lists', lid), had = new Set(roster().get(lid).map(b => b.id)), pick = new Set(had), all = mine('biz').filter(b => !noGo(b) || pick.has(b.id)).sort(byName);
    dialog('Places on ' + l.name, '<div><label class="sr" for="f-q">Search</label><input id="f-q" type="search" placeholder="Search by name, town, list or type" autocomplete="off"></div><div data-rows></div>', '<button class="btn main" type="submit">Save list</button>', ({ q, d, close }) => {
      const rows = () => { const t = q('#f-q').value.trim().toLowerCase(); q('[data-rows]').innerHTML = all.filter(b => !t || E.match(t, b, onLists(b))).sort((a, b) => had.has(b.id) - had.has(a.id)).map(b => '<label class="check" style="padding:4px 0;border-top:1px solid var(--line)"><input type="checkbox" data-c="' + esc(b.id) + '"' + (pick.has(b.id) ? ' checked' : '') + '><span>' + esc(b.name) + '<br><span class="muted" style="font-weight:400">' + esc(b.address) + '</span></span></label>').join('') || '<p class="muted">No businesses to add yet.</p>'; }; rows();
      q('#f-q').oninput = rows; q('[data-rows]').onchange = e => { const i = e.target.dataset.c; if (e.target.checked) pick.add(i); else pick.delete(i); };
      d._submit = () => { close(); change(l.name + ' saved with ' + plural(pick.size, 'stop'), () => { for (const b of all) if (pick.has(b.id) !== had.has(b.id)) S.put('biz', Object.assign({}, b, { on: homes(b).filter(x => x !== lid).concat(pick.has(b.id) ? [lid] : []) }), true); }); };
    });
  }

  // ---------- spreadsheet ----------
  function loadScript(src) { return new Promise((ok, no) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = () => no(new Error(src)); document.head.append(s); }); }
  function importBox() {
    dialog('Import spreadsheet', '<label class="fld">Excel, CSV or Dream100 file<input type="file" id="f-file" accept=".xlsx,.csv,.tsv,.txt,.json,application/json"></label><label class="fld">Or copy the rows, headings included, and paste them here<textarea id="f-paste"></textarea></label><div data-tabs></div><div data-map></div>', '<button class="btn main" type="submit" disabled>Import</button>', h => {
      const { q, qa, d, close } = h, go = q('[type=submit]'); let rows = null, map = {};
      const show = () => {
        const head = rows[0].map((x, i) => String(x || '').trim() || 'Column ' + (i + 1)); map = E.sniff(rows.slice(1), E.guessColumns(rows[0]));
        q('[data-map]').innerHTML = '<div style="display:grid;gap:14px"><h3>Match your columns</h3><div class="two">' + E.FIELDS.map(f => '<label class="fld">' + f[1] + '<select data-f="' + f[0] + '"><option value="">Not in my sheet</option>' + head.map((x, i) => '<option value="' + i + '"' + (map[f[0]] === i ? ' selected' : '') + '>' + esc(x) + '</option>').join('') + '</select></label>').join('') + '</div><div data-pre></div></div>'; pre();
        qa('[data-f]').forEach(s => s.onchange = () => { map[s.dataset.f] = s.value === '' ? null : +s.value; pre(); });
      };
      const pre = () => { const out = E.rowsToBusinesses(rows, map), ok = out.length > 0 && (map.name != null || map.address != null), odd = out.filter(E.badName).length; go.disabled = !ok; go.textContent = ok ? 'Import ' + plural(out.length, 'business', 'businesses') : 'Import';
        q('[data-pre]').innerHTML = ok ? '<h3>First rows</h3><div class="box" style="border:1px solid var(--line);margin-top:8px">' + out.slice(0, 3).map(b => '<div class="biz' + (b.avoid ? ' avoid' : '') + '" style="cursor:default"><span><strong>' + esc(b.name) + '</strong><br><span class="muted">' + esc(b.address || 'No address') + '</span><br>Hours: ' + esc(E.hoursText(b.hours)) + '</span><span>' + (b.avoid ? '<span class="tag no">Don\u2019t go</span>' : esc(b.area)) + '</span></div>').join('') + '</div><p class="muted" style="margin-top:8px">' + out.filter(b => b.avoid).length + ' marked don\u2019t go, ' + out.filter(b => !b.hours).length + ' with hours unknown.</p>' + (odd > out.length / 4 ? '<p class="warn">' + odd + ' of these names look like addresses or phone numbers. Check which column holds the business name.</p>' : '') : '<p class="warn">Pick which column holds the business name.</p>'; };
      const use = r => { rows = r.filter(x => x.some(c => String(c == null ? '' : c).trim())); if (rows.length < 2) { rows = null; q('[data-map]').innerHTML = '<p class="warn">That has no rows under the headings.</p>'; go.disabled = true; } else { const at = E.findHead(rows), g = E.guessColumns(rows[at]); if (Object.keys(g).length < 2 && rows[0].some(c => E.phoneLike(c) || E.looksAddress(c))) rows = [rows[0].map((_, i) => 'Column ' + (i + 1))].concat(rows); else rows = rows.slice(at); show(); } };
      // A workbook with several tabs can be read in one go
      const joined = tabs => { const head = [], rowsOut = []; for (const t of tabs) { const at = t.rows[0].map(x => { const n = String(x == null ? '' : x).trim(); let i = head.findIndex(y => y.toLowerCase() === n.toLowerCase()); if (i < 0) i = head.push(n) - 1; return i; }); for (const r of t.rows.slice(1)) { const o = []; r.forEach((c, i) => { if (at[i] != null) o[at[i]] = c; }); o.tab = t.name; rowsOut.push(o); } } const col = head.push('Tab name') - 1; rowsOut.forEach(o => { o[col] = o.tab; for (let i = 0; i < col; i++) if (o[i] === undefined) o[i] = null; }); return [head].concat(rowsOut); };
      const sheets = tabs => {
        tabs.forEach(t => { t.rows = t.rows.slice(E.findHead(t.rows)); }); const same = tabs.length > 1 && new Set(tabs.map(t => t.rows[0].map(x => String(x || '').toLowerCase().trim()).slice(0, 2).join())).size === 1; q('[data-tabs]').innerHTML = tabs.length < 2 ? '' : '<label class="fld">Which tab?<select id="f-tab"><option value="all">All ' + tabs.length + ' tabs together</option>' + tabs.map((t, i) => '<option value="' + i + '"' + (!same && !i ? ' selected' : '') + '>' + esc(t.name) + ' (' + plural(t.rows.length - 1, 'row') + ')</option>').join('') + '</select></label>';
        const pick = v => { use(v === 'all' ? joined(tabs) : (tabs[v] || { rows: [] }).rows);  };
        if (tabs.length > 1) { q('#f-tab').onchange = e => pick(e.target.value); pick(q('#f-tab').value); } else pick(0);
      };
      q('#f-file').onchange = async e => { const f = e.target.files[0]; if (!f) return; q('[data-map]').innerHTML = '<p>Reading\u2026</p>';
        try { if (/\.json$/i.test(f.name) || f.type === 'application/json') { const x = JSON.parse(await f.text()); close(); return loadList(x); } if (/\.xlsx$/i.test(f.name)) { if (!window.readXlsxFile) await loadScript('vendor/read-excel-file.min.js'); const tabs = (await window.readXlsxFile(f)).map(t => ({ name: t.sheet, rows: t.data.map(r => r.map(c => c instanceof Date ? c.toISOString().slice(0, 10) : c)).filter(r => r.some(c => String(c == null ? '' : c).trim())) })).filter(t => t.rows.length > 1); sheets(tabs); } else use(E.parseDelimited(await f.text())); }
        catch (err) { q('[data-map]').innerHTML = '<p class="warn">That file couldn\u2019t be read. Save it as .xlsx or CSV and try again, or paste the rows.</p>'; } };
      q('#f-paste').oninput = e => { if (e.target.value.trim()) use(E.parseDelimited(e.target.value)); };
      d._submit = () => { if (!rows || go.disabled) return; const out = E.rowsToBusinesses(rows, map); close(); bring(out); };
    });
  }
  const norm = s => String(s || '').toLowerCase().replace(/[^a-z0-9]/g, '');
  function bring(out) {
    let added = 0, same = 0; const have = new Map(mine('biz').map(b => [norm(b.name) + '|' + norm(b.address), b]));
    const undo = S.act(() => {
      const L = new Map(lists().map(l => [norm(l.name), l]).reverse());
      for (const x of out) {
        const key = norm(x.name) + '|' + norm(x.address), area = String(x.area || '').trim(); let b = have.get(key); delete x.area;
        const feel = MOODS.find(m => norm(m[1]) === norm(area) || m[0] === norm(area)); if (feel) { x.mood = feel[0]; if (feel[0] === 'hate') x.avoid = true; }
        if (b) { same++; const n = Object.assign({}, b); for (const f of ['type', 'phone', 'contact', 'website', 'notes']) if (!n[f] && x[f]) n[f] = x[f]; if (x.log && x.log.length && !(n.log || []).length) n.log = x.log; if (!n.hours && x.hours) { n.hours = x.hours; n.hoursSource = x.hoursSource; } S.put('biz', n, true); }
        else { added++; b = Object.assign({ id: S.uid(), space: space().id, avoidWhy: '', stay: '', hoursChecked: '', lat: null, lng: null, born: today() }, x); have.set(key, b); S.put('biz', b, true); }
        // Cities already group themselves, so only a real list column makes a list
        if (area && !feel && !/^(list|sheet) ?\d*$/i.test(area) && !E.looksAddress(area) && !E.CITIES.some(c => norm(c) === norm(area)) && norm(area) !== norm(cityOf(b))) { const k = norm(area); if (!L.has(k) && manager()) { const l = { id: S.uid(), space: space().id, name: area, group: 'dogs', towns: [], stops: [], pos: 100 + L.size }; L.set(k, l); S.put('lists', l, true); } const l = L.get(k), now = l && homes(b); if (l && !now.includes(l.id)) S.put('biz', Object.assign({}, S.get('biz', b.id), { on: now.filter(i => !(l.towns || []).length || !(S.get('lists', i).towns || []).length).concat(l.id) }, l.group ? { kind: l.group } : {}), true); }
      }
    });
    ui.tab = 'biz'; paint(); toast(plural(added, 'business', 'businesses') + ' imported' + (same ? ', ' + same + ' already here' : ''), [['Undo', undo]]); Geo.run();
  }
  // A Dream100 list goes into the location that is open: names and blanks get filled in, anything typed by hand stays
  function loadList(x) {
    if (!x || x.app !== 'dream100' || !['spaces', 'biz', 'lists', 'runs'].every(c => Array.isArray(x[c]))) return toast('That isn\u2019t a Dream100 file');
    const real = S.data.spaces.filter(s => s.id !== 'sample'), cur = space(), f = x.spaces[0] || {}, to = real.find(s => s.id === f.id) || real.find(s => norm(s.name) === norm(f.name)) || (cur && cur.id !== 'sample' ? cur : real[0]);
    if (!to || x.spaces.length > 1) return loadSaved(x); let n; const undo = S.act(() => { n = Repair.merge(S, x, to); });
    S.setPref('space', to.id); ui.tab = 'biz'; ui.bf = noFilter(); paint(); plan(); Geo.run(); scrollTo(0, 0);
    toast([n.fixed && plural(n.fixed, 'name') + ' fixed', n.filled && n.filled + ' filled in', n.added && n.added + ' added', n.dropped && plural(n.dropped, 'leftover') + ' removed'].filter(Boolean).join(', ') || 'Everything was already up to date', [['Undo', undo]]);
  }
  // Finds a pin for every business that has an address but no place on the map
  const Geo = {
    on: false, left: 0, total: 0, down: false,
    async run() {
      if (Geo.on || DEMO || locked()) return; Geo.on = true; Geo.down = false; let fails = 0; const todo = () => mine('biz').filter(b => !hasPin(b) && b.address && b.geo !== 'none'); Geo.total = todo().length;
      for (let b; (b = todo()[0]);) {
        Geo.left = todo().length; if (ui.tab === 'biz') paintBiz(); let g = null;
        try { g = await Find.address(b.address, startAt()); fails = 0; } catch (e) { if (++fails > 1) { Geo.down = true; break; } continue; }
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
    if (!x || x.app !== 'dream100' || !['spaces', 'biz', 'lists', 'runs'].every(c => Array.isArray(x[c]))) return toast('That isn\u2019t a Dream100 file');
    const undo = S.act(() => { const mineEmpty = !mine('biz').length && !mine('lists').length ? space() : null; for (const c of S.COLS) for (const o of x[c] || []) if (o && typeof o.id === 'string') S.put(c, o, true); if (x.spaces[0]) S.setPref('space', x.spaces[0].id); if (mineEmpty && x.spaces[0] && mineEmpty.id !== x.spaces[0].id) S.del('spaces', mineEmpty.id, true); });
    ui.tab = 'day'; paint(); plan(); Geo.run(); scrollTo(0, 0); toast(plural(x.biz.length, 'business', 'businesses') + ' loaded', [['Undo', undo]]);
  }
  function restoreBox() {
    dialog('Restore backup', '<label class="fld">Backup file<input type="file" id="f-file" accept=".json"></label><p>Businesses, lists and visits in the backup are added. Anything here with the same record is replaced.</p>', '<button class="btn main" type="submit">Restore</button>', ({ q, d, close }) => {
      d._submit = async () => { const f = q('#f-file').files[0]; if (!f) return toast('Pick the backup file first');
        try { const x = JSON.parse(await f.text()); close(); loadSaved(x); } catch (e) { toast('That isn\u2019t a Dream100 file'); } };
    });
  }

  function searchBox() {
    const r = run(), inRound = new Set(sort(r).go.map(b => b.id));
    dialog('Search', '<div><label class="sr" for="f-find">Search</label><input id="f-find" type="search" placeholder="Your businesses, or anything on the map" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="search"></div><div data-hits></div>', '', ({ q, d, close }) => {
      const field = q('#f-find'), hits = q('[data-hits]'); let first = null, out = [];
      const onmap = (t, got) => { out = []; if (!MAP || t.length < 3 || (startAt() && !MAP.has(startAt()))) return ''; if (!MAP.numbersReady() || !MAP.ready()) { MAP.all().then(() => { if (d.open) draw(); }).catch(() => {}); return ''; } const r = MAP.search(t, startAt(), 40), ids = new Set(got.map(b => b.id)); out = r.list.filter(g => { const o = ownOf(g); return !o || !ids.has(o.id); }).slice(0, 6); return out.length ? '<h3 class="maphead">On the map</h3>' + out.map((g, i) => rowFind(Object.assign({}, g, { own: ownOf(g) }), 'data-far="' + i + '"')).join('') + (r.total > out.length ? '<button type="button" class="btn small" data-allmap>' + I('pin') + 'See all ' + r.total + ' on the map</button>' : '') : ''; };
      const draw = () => {
        const t = field.value.trim(), all = mine('biz'), got = t ? all.map(b => [E.match(t, b, onLists(b)), b]).filter(x => x[0]).sort((x, y) => y[0] - x[0] || (noGo(x[1]) ? 1 : 0) - (noGo(y[1]) ? 1 : 0) || byName(x[1], y[1])).slice(0, 30).map(x => x[1]) : all.filter(b => !noGo(b)).sort((x, y) => { const p = lastVisit(x.id), z = lastVisit(y.id); return p < z ? 1 : p > z ? -1 : byName(x, y); }).slice(0, 8);
        first = t ? got[0] : null;
        hits.innerHTML = (t ? '' : '<p class="muted" style="margin-bottom:8px">Seen most recently</p>') + (got.map(b => {
          const h = E.hoursOn(b, ui.date), n = t && E.match(t, Object.assign({}, b, { notes: '', log: [] }), onLists(b)) === 0 ? diary(b).concat({ d: '', l: 'Good to know', t: b.notes }).find(x => E.match(t, { name: x.t }) > 0) : null;
          return '<div class="hit' + (noGo(b) ? ' avoid' : '') + '"><button type="button" class="hitname" data-open="' + esc(b.id) + '"><strong>' + esc(b.name) + '</strong>' + (b.aka ? ' <span class="muted">(' + esc(b.aka) + ')</span>' : '') + '<br><span class="muted">' + esc(b.address || 'No address') + '</span></button><div class="row" style="gap:6px">' + (noGo(b) ? moodTag(b) + '<span>' + esc(b.avoidWhy) + '</span>' : moodTag(b) + '<span class="tag">' + esc(cityOf(b)) + '</span>' + (h.state === 'unknown' ? '<span class="tag unk">Hours: Unknown</span>' : '<span class="tag">' + (h.state === 'closed' ? h.why : E.spansText(h.spans)) + '</span>')) + '</div>' + (n ? '<p class="last"><b>' + (n.d ? longDate(n.d) : esc(n.l)) + ':</b> ' + esc(n.t) + '</p>' : '')
            + (noGo(b) ? '' : '<div class="row"><a class="btn go small" target="_blank" rel="noopener" href="' + esc(E.goLink(S.prefs.app, b)) + '">' + I('nav') + 'Go</a>' + (b.phone ? '<a class="btn small" href="tel:' + esc(b.phone.replace(/[^\d+]/g, '')) + '">' + I('phone') + esc(b.phone) + '</a>' : '') + (inRound.has(b.id) ? '<span class="muted">On this round</span>' : '<button type="button" class="btn small" data-addone="' + esc(b.id) + '">' + I('plus') + 'Add to ' + (ui.date === today() ? 'today' : E.shortDate(ui.date)) + '</button>') + '</div>') + '</div>';
        }).join('') || (MAP && MAP.numbersReady() && onmap(t, got) && '<p class="muted">Not in your businesses.</p>') || '<div class="empty"><p>Nothing matches \u201c' + esc(t) + '\u201d.</p><button type="button" class="btn" data-newone>' + I('plus') + 'Add it as a new business</button></div>') + (t ? onmap(t, got) : '');
      };
      field.oninput = draw; draw(); field.focus();
      hits.addEventListener('click', e => { const o = e.target.closest('[data-open]'), a = e.target.closest('[data-addone]'), n = e.target.closest('[data-newone]'), y = e.target.closest('[data-far]'), z = e.target.closest('[data-allmap]'); if (y) { const g = out[+y.dataset.far], t = field.value.trim(); close(); onMap(t, Object.assign({}, g, { own: ownOf(g) })); } else if (z) { const t = field.value.trim(); close(); onMap(t); } else if (o) { close(); openBiz(o.dataset.open); } else if (a) { close(); oneOff(a.dataset.addone); } else if (n) { const t = field.value.trim(); close(); openBiz(null, { name: t }); } });
      d._submit = () => { if (first) { close(); openBiz(first.id); } else if (out.length) { const t = field.value.trim(); close(); onMap(t); } };
    });
  }
  function oneOff(id) {
    const b = biz(id), closed = E.hoursOn(b, ui.date).state === 'closed'; ui.tab = 'day'; ui.sel = id;
    change(b.name + ' added to ' + (ui.date === today() ? 'today' : E.shortDate(ui.date)) + (closed ? '. It\u2019s closed that day' : ''), () => { const n = structuredClone(run()); n.removed = n.removed.filter(i => i !== id); if (!n.added.includes(id)) n.added.push(id); if (closed) n.force.push(id); save(n, true); });
  }

  const DO = {
    town: townBox, towndone: () => setOwn('sawtown', Fresh.data.release), leaveseen: () => { const L = seenBefore(run()); change(plural(L.length, 'place') + ' left out', () => edit(r => { r.removed = [...new Set(r.removed.concat(L))]; r.plan = ''; })); plan(); }, loading: loadingBox, split: splitBox, offersplit: offerSplit, unsplit, useplan: () => { const P = plannedFor(ui.date); edit(r => { r.lists = P; r.moods = []; r.cities = []; r.removed = []; r.plan = ''; }); offerSplit(); }, addref: refBox, print: () => print(), sendreport: sendReport, allnone: () => { ui.allNone = true; paint(); },
    search: searchBox,
    reload: () => location.reload(), check: () => checkBox(), schedule: scheduleBox, newbiz: () => openBiz(), import: importBox, sample: () => { ui.date = window.D100_SAMPLE.load(S) || ui.date; paint(); plan(); scrollTo(0, 0); }, addstop: addStop, whole: wholeRoute, start: () => startBox(false), newlist: () => listBox(), newgroup: () => groupBox(), areas: () => change('Area lists made', () => groups().forEach(g => areaLists(g.id))), picklist: pickList, changes: newsBox, filter: filterBox, addidea: addIdea, copyideas: copyIdeas, names: findNames, onmap: () => { ui.tab = 'day'; ui.big = true; S.setPref('near', true); paint(); nearby(); scrollTo(0, 0); }, begin, endround: endRound, resume: () => { Track.begin(run()); paint(); }, allruns: () => { ui.allRuns = true; paint(); }, retry: () => { Drive.retry(); pathFor = ''; plan(true); }, geo: () => Geo.run(),
    editspace: () => startBox(true, space(), 'Edit location'), newspace: () => startBox(true, { id: S.uid(), name: '', start: null, stay: 10, leave: '09:00', back: true }, 'New location'), restore: restoreBox,
    backup: () => saveFile('dream100-backup-' + today() + '.json', JSON.stringify(Object.assign({ app: 'dream100' }, S.data)), 'application/json'),
    csv: () => saveFile('dream100-businesses.csv', '\ufeff' + E.toCsv([['Business name', 'Address', 'City', 'List', 'Type', 'Phone', 'Contact', 'Website', 'Hours', 'Hours source', 'Treat boxes', 'Refers us', "Don't go", 'Why', 'Last visit', 'Good to know', 'Latest note', 'Route', 'People', 'Referrals']].concat(mine('biz').sort(byName).map(b => [b.name, b.address, cityOf(b), shelf(b) === 'no' ? "Don't go" : MOOD[shelf(b)], b.type, b.phone, b.contact, b.website, E.hoursText(b.hours), b.hoursSource, boxes(b), b.refers ? 'yes' : '', b.avoid ? 'yes' : '', b.avoidWhy, lastVisit(b.id), b.notes, (diary(b).find(x => x.t) || {}).t || '', homes(b).map(listName).join(', '), folks(b).map(p => [p.n, p.r, p.l].filter(Boolean).join(', ')).join('; '), refCount().get(b.id) || 0]))), 'text/csv')
  };
  document.addEventListener('click', e => {
    const x = e.target.closest('[data-tab],[data-day],[data-fav],[data-talk],[data-heat],[data-left],[data-newround],[data-past],[data-month],[data-noref],[data-folks],[data-setlist],[data-addlist],[data-openlist],[data-shift],[data-wake],[data-group],[data-idea],[data-ideaview],[data-ideakind],[data-spotall],[data-do],[data-app],[data-sort],[data-force],[data-back],[data-biz],[data-more],[data-filter],[data-qmood],[data-unfilter],[data-planlist],[data-fill],[data-rename],[data-goto],[data-cloud],[data-air],[data-near],[data-big],[data-look],[data-noplace],[data-onmap],[data-pl],[data-plan],[data-shelf],[data-route],[data-main],[data-addpic],[data-seepic],summary'); if (!x || !x.isConnected || x.closest('dialog')) return; const a = x.dataset;
    if (a.tab) { ui.big = false; ui.place = null; clearTimeout(toastT); toastEl.replaceChildren(); ui.tab = a.tab; try { history.replaceState(null, '', '#' + a.tab); } catch (err) {} paint(); if (a.tab === 'day') plan(); $('main').scrollTop = 0; scrollTo(0, 0); }
    else if (a.day) { ui.date = E.addDays(ui.date, +a.day); ui.sel = null; paint(); plan(); }
    else if (a.fav) star(a.fav); else if (a.talk) talkBox(a.talk); else if ('heat' in a) { S.setPref('heat', !S.prefs.heat); paintDay(); } else if (a.left) driveLeft(a.left); else if (a.newround) newRound(a.newround);
    else if (a.past) { ui.past = a.past; paintPast(); scrollTo(0, 0); } else if (a.month) { const m = monthNow(), z = new Date(+m.slice(0, 4), +m.slice(5) - 1 + +a.month, 1); ui.month = E.isoDate(z).slice(0, 7); paintPast(); }
    else if (a.noref) change('Referral removed', () => S.del('refs', a.noref, true)); else if (a.folks) folkBox(a.folks);
    else if (a.setlist) { setList(a.setlist); scrollTo(0, 0); } else if (a.addlist) setList(a.addlist, true);
    else if (a.openlist) { ui.openList = ui.openList === a.openlist ? '' : a.openlist; paintLists(); } else if (a.shift) shiftList(a.id, +a.shift); else if (a.group) groupBox(a.group); else if (a.wake) { const l = S.get('lists', a.wake); change(l.name + ' is on', () => S.put('lists', Object.assign({}, l, { off: false }), true)); }
    else if (a.idea) onIdea(a.idea, a.id); else if (a.ideaview) { ui.ideas = a.ideaview; paintIdeas(); } else if (a.ideakind) { ui.draft = Object.assign({ t: '' }, ui.draft, { k: a.ideakind }); paintIdeas(); }
    else if (a.spotall) { const L = lists(); addSpots(mine('ideas').filter(x => x.k === 'spot' && x.s === 'new' && (homes(Object.assign({ stops: [] }, x.p), L)[0] || 'none:' + (x.p.kind || 'dogs')) === a.spotall)); }
    else if (a.air) { S.setPref('air', a.air === '1'); map.setMode(a.air === '1' ? 'air' : 'map'); paintMapUi(); } else if ('near' in a) { S.setPref('near', S.prefs.near === false); nearby(); paintDay(); }
    else if ('big' in a) { ui.big = !ui.big; if (!ui.big) ui.place = null; paint(); } else if ('look' in a) { const v = map.area(), P = 0.01; if (v) nearby({ s: v.s - P, w: v.w - P, n: v.n + P, e: v.e + P }); }
    else if (a.onmap) onMap(a.onmap); else if ('noplace' in a) showPlace(null); else if (a.pl) { if (a.pl === 'here') { const p = ui.place; openBiz(null, { address: p.corner ? p.name + ', ' + p.address : p.address, lat: p.lat, lng: p.lng, geo: 'ok' }); } else if (a.pl === 'open') openBiz(ui.place.mine); else if (a.pl === 'round') { const id = ui.place.mine, big = ui.big; oneOff(id); ui.big = big; paint(); } else addPlace(a.pl === 'both'); }
    else if (a.plan) { ui.tab = 'day'; ui.date = today(); ui.big = false; edit(r => { r.moods = [a.plan]; r.lists = a.in ? [a.in] : []; r.cities = []; r.plan = ''; }); paint(); plan(); scrollTo(0, 0); }
    else if (a.shelf) { ui.shelf = ui.shelf === a.shelf ? '' : a.shelf; paintLists(); } else if (a.route) routeBox(a.route); else if (x.tagName === 'SUMMARY') { const d = x.parentNode.dataset; if (d.spots) ui.spots = x.parentNode.open ? '' : d.spots; else if ('live' in d) ui.liveOpen = !x.parentNode.open; else ui.trayOpen = !x.parentNode.open; }
    else if (a.do) DO[a.do] && DO[a.do](); else if (a.app) { S.setPref('app', a.app); paint(); }
    else if (a.sort) edit(r => { r.sort = a.sort; r.plan = ''; });
    else if (a.force) edit(r => { r.force.push(a.force); }); else if (a.back) edit(r => { r.removed = r.removed.filter(i => i !== a.back); });
    else if (a.main) mainBox(a.main); else if (a.addpic) addPic(a.addpic); else if (a.seepic) seePics(a.seepic); 
    else if (a.more) moreFor(a.more); else if (a.filter) { setFilter(a.filter); paintBiz(); } else if (a.qmood) { const m = ui.bf.mood, i = m.indexOf(a.qmood); if (i < 0) m.push(a.qmood); else m.splice(i, 1); paintBiz(); } else if (a.unfilter) { if (a.unfilter === 'all') { ui.bf = noFilter(); } else ui.bf[a.unfilter] = ui.bf[a.unfilter].filter(k => k !== a.k); paintBiz(); }
    else if (a.planlist) { ui.tab = 'day'; ui.date = today(); ui.big = false; setList(a.planlist); paint(); plan(); scrollTo(0, 0); }
    else if (a.fill) fillBox(a.fill); else if (a.rename) listBox(a.rename); else if (a.goto) { ui.tab = 'day'; ui.date = a.goto; paint(); plan(); }
    else if (a.cloud) S.cloud && S.cloud.act(a.cloud, { toast, dialog, esc, space, confirmBox, merge: x => Repair.merge(S, x, space()) }); else if (a.biz) openBiz(a.biz);
  });
  document.addEventListener('change', e => {
    const t = e.target; if (t.closest('dialog')) return;
    if (t.dataset.mark) mark(t.dataset.id, t.dataset.mark, t.checked);
    else if (t.dataset.note) { const n = structuredClone(run()), k = n.marks[t.dataset.note]; if (k) { k.note = t.value.trim(); save(n); } }
    else if (t.id === 'date' && t.value) { ui.date = t.value; ui.sel = null; paint(); plan(); }
    else if (t.id === 'who') edit(r => { r.moods = t.value ? [t.value] : []; r.plan = ''; });
    else if (t.dataset.rehome) { const v = t.value; if (v) rehome(t.dataset.rehome, t.dataset.from, v === '-' ? '' : v); }
    else if (t.dataset.move) { const id = t.dataset.move, k = t.value; t.value = ''; if (k) moveTo(id, k); }
    else if (t.id === 'trackon') { S.put('spaces', Object.assign({}, space(), { track: t.checked })); if (!t.checked) Track.end(); }
    else if (t.id === 'space') { if (t.value === '+') { paint(); DO.newspace(); } else { S.setPref('space', t.value); ui.sel = null; paint(); plan(); Geo.run(); } }
  });
  document.addEventListener('input', e => { const t = e.target; if (t.id === 'q') { ui.q = t.value; put($('bizrows'), rowsHtml(bizRows())); $('bizcount').textContent = bizCount(); } else if (t.id === 'lq') { ui.lq = t.value; put($('pickrows'), pickRows(t.value)); } else if (t.id === 'lf') { ui.lf = t.value; paintLists(); } else if (t.classList.contains('how')) { t.style.height = 'auto'; t.style.height = t.scrollHeight + 'px'; } else if (t.id === 'idea-t') ui.draft = Object.assign({ k: 'site' }, ui.draft, { t: t.value }); });
  document.addEventListener('keydown', e => { if (document.body.classList.contains('locked') || document.querySelector('dialog[open]')) return; const typing = /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName); if ((e.key === '/' && !typing) || ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k')) { e.preventDefault(); searchBox(); } });
  addEventListener('hashchange', () => { const t = location.hash.slice(1); if (TABS.some(x => x[0] === t) && t !== ui.tab) { ui.tab = t; paint(); plan(); } });
  addEventListener('online', () => { Drive.retry(); plan(); Geo.run(); });
  // A phone left open overnight should wake up on the new day
  let seenDay = today(); document.addEventListener('visibilitychange', () => { if (!document.hidden && today() !== seenDay) { if (ui.date === seenDay) ui.date = today(); seenDay = today(); paint(); plan(); } });

  // A page left open picks up a new version when it is looked at again, unless something is being typed or a window is open
  let looked = Date.now(); const stamp = t => (String(t).match(/app\.js\?v=(\w+)/) || [])[1];
  document.addEventListener('visibilitychange', async () => {
    if (document.hidden || DEMO || !/^https/.test(location.protocol) || Date.now() - looked < 6e5) return; looked = Date.now();
    try { const now = stamp(await (await fetch('index.html', { cache: 'no-store' })).text()), here = stamp(document.documentElement.innerHTML); if (now && here && now !== here && !document.querySelector('dialog[open]') && !/^(INPUT|TEXTAREA)$/.test((document.activeElement || {}).tagName)) location.reload(); } catch (e) {}
  });
  S.on(() => { hello(); paint(); plan(); runCheck(); loadPack(); tellNews(); });
  window.App = { ui, plan, Geo, toast, model, run, nearList, finds, map: () => map };
  // Once things settle, keep the area's own map data on the device so search is instant and works with no signal
  if (MAP && !DEMO) setTimeout(function early() { if (locked() || !space()) return setTimeout(early, 4000); if (startAt() && !MAP.has(startAt())) return; MAP.all().then(() => { if (ui.tab === 'day') paintDay(); }).catch(() => {}); }, 3500);
  if (!DEMO && /^https?:/.test(location.protocol)) { const look = () => { if (locked() || !space()) return setTimeout(look, 4000); if (startAt() && MAP && !MAP.has(startAt())) return; Fresh.load().then(d => { if (d && ui.tab === 'day') paintDay(); }); }; setTimeout(look, 2500); document.addEventListener('visibilitychange', () => { if (!document.hidden) look(); }); }
  if (window.D100_BOOT) window.D100_BOOT(S, ui);
  // Clean up after older versions and rough imports, on this device's own copy
  if (!S.cloud && !DEMO) { const n = S.data.biz.length || S.data.spaces.length ? Repair.tidy(S) : 0; if (n) S.saveLocal(); }
  paint(); plan(); Geo.run();
  { const r = !locked() && space() && run(today()); if (r && r.began != null && r.ended == null && space().track !== false && S.prefs.trackOk && navigator.permissions) navigator.permissions.query({ name: 'geolocation' }).then(p => { if (p.state === 'granted') { Track.begin(r); paint(); } }).catch(() => {}); }
  if (window.Cloud) window.Cloud.start({ toast });
  if ('serviceWorker' in navigator && location.protocol === 'https:' && !DEMO) navigator.serviceWorker.register('sw.js').catch(() => {});
})();
