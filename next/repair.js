/* Puts right what a rough import leaves behind, and folds a second copy of the list into the first without losing anything typed by hand. */
(function () {
  'use strict';
  const E = window.Engine, HOME = 'Tip Top K9', real = s => s.id !== 'sample', placeholder = s => /^my location$/i.test(String(s.name || '').trim());
  const JUNK = /\bbox(es)? of treats\b|\bdrops? at locations?\b|\bdouble cookies\b|=\s*blow up\b|^\d+\s+\d+\s*mi\b/i;
  function rename(S, space, was, now) { // point visits and lists at the record that stays
    for (const r of S.data.runs.filter(x => x.space === space && JSON.stringify(x).includes('"' + was + '"'))) { const m = structuredClone(r); if (m.marks[was]) { if (!m.marks[now]) m.marks[now] = m.marks[was]; delete m.marks[was]; } for (const k of ['added', 'removed', 'force', 'order', 'planned', 'picks']) if (Array.isArray(m[k])) m[k] = [...new Set(m[k].map(i => i === was ? now : i))]; S.put('runs', m, true); }
    for (const l of S.data.lists.filter(x => x.space === space && x.stops.includes(was))) S.put('lists', Object.assign({}, l, { stops: [...new Set(l.stops.map(i => i === was ? now : i))] }), true);
  }
  const Repair = {
    HOME,
    // One home for everything: the untouched "My location" is emptied into the named one and removed
    tidy(S) {
      let did = 0; const spaces = () => S.data.spaces.filter(real);
      for (const s of spaces().filter(placeholder)) {
        const rest = spaces().filter(x => x.id !== s.id), to = rest.find(x => /tip\s*-?top/i.test(x.name)) || rest[0];
        if (!to) { S.put('spaces', Object.assign({}, s, { name: HOME }), true); did++; continue; }
        const t = Object.assign({}, S.get('spaces', to.id)); if (!t.start && s.start) Object.assign(t, { start: s.start, leave: s.leave, stay: s.stay, back: s.back }); S.put('spaces', t, true);
        const pairs = E.pairUp(S.data.biz.filter(b => b.space === s.id), S.data.biz.filter(b => b.space === t.id)), swap = new Map(pairs.map(([a, b]) => [a.id, b.id]));
        for (const [a, b] of pairs) S.put('biz', E.mergeBiz(b, a), true);
        for (const b of S.data.biz.filter(x => x.space === s.id)) if (swap.has(b.id)) S.del('biz', b.id, true); else S.put('biz', Object.assign({}, b, { space: t.id }), true);
        const id = i => swap.get(i) || i;
        for (const l of S.data.lists.filter(x => x.space === s.id)) S.put('lists', Object.assign({}, l, { space: t.id, stops: [...new Set(l.stops.map(id))] }), true);
        for (const r of S.data.runs.filter(x => x.space === s.id)) {
          const n = structuredClone(r); n.id = t.id + '_' + r.date + '_' + r.who; n.space = t.id; n.marks = Object.fromEntries(Object.entries(r.marks || {}).map(([k, v]) => [id(k), v])); for (const k of ['added', 'removed', 'force', 'order', 'planned', 'picks']) if (Array.isArray(n[k])) n[k] = n[k].map(id);
          const have = S.get('runs', n.id); S.del('runs', r.id, true); S.put('runs', have ? Object.assign(n, have, { marks: Object.assign(n.marks, have.marks), lists: [...new Set(have.lists.concat(n.lists))] }) : n, true);
        }
        for (const k of S.data.tracks.filter(x => x.space === s.id)) S.put('tracks', Object.assign({}, k, { space: t.id, run: t.id + '_' + k.date + '_' + k.who }), true);
        S.del('spaces', s.id, true); if (S.prefs.space === s.id) S.setPref('space', t.id); did++;
      }
      for (const b of S.data.biz.slice()) { // a phone number is not a name
        if (E.phoneLike(b.name)) { S.put('biz', Object.assign({}, b, { phone: b.phone || E.fmtPhone(b.name), name: b.address || '' }), true); did++; }
        else if (b.phone && E.digits(b.phone).length === 10 && b.phone !== E.fmtPhone(b.phone)) S.put('biz', Object.assign({}, b, { phone: E.fmtPhone(b.phone) }), true);
      }
      for (const l of S.data.lists.slice()) {
        const st = l.stops.map(i => S.get('biz', i)).filter(Boolean), city = E.CITIES.find(c => c.toLowerCase() === String(l.name).trim().toLowerCase());
        if (E.phoneLike(l.name)) { if (st.length === 1 && !st[0].phone) S.put('biz', Object.assign({}, st[0], { phone: E.fmtPhone(l.name) }), true); S.del('lists', l.id, true); did++; }
        else if (real({ id: l.space }) && ((city && st.every(b => [city, ''].includes(E.cityOf(b.address)))) || E.looksAddress(l.name) || /^(main list|backup( list| \d+)?|sheet ?\d+|list ?\d+)$/i.test(l.name))) { S.del('lists', l.id, true); did++; } // cities are on the route page now
      }
      return did;
    },
    // Fold a Dream100 file into a location
    merge(S, x, to) {
      const inc = x.biz.filter(b => b && b.name), loc = S.data.biz.filter(b => b.space === to.id), pairs = E.pairUp(inc, loc), swap = new Map(), taken = new Set(), n = { fixed: 0, filled: 0, added: 0, dropped: 0 };
      for (const [a, b] of pairs) { swap.set(a.id, b.id); taken.add(b.id); const m = E.mergeBiz(b, a); if (JSON.stringify(m) !== JSON.stringify(b)) { E.badName(b) ? n.fixed++ : n.filled++; S.put('biz', m, true); } }
      for (const a of inc) if (!swap.has(a.id)) { const id = S.get('biz', a.id) ? S.uid() : a.id; swap.set(a.id, id); n.added++; S.put('biz', Object.assign({}, a, { id, space: to.id }), true); }
      // The same place imported more than once: fold the copies into the one that was kept, visits included
      for (let round = 0; round < 4; round++) {
        const more = E.pairUp(inc.filter(a => swap.has(a.id)), S.data.biz.filter(b => b.space === to.id && !taken.has(b.id) && !inc.some(a => swap.get(a.id) === b.id))); if (!more.length) break;
        for (const [a, b] of more) { const keep = S.get('biz', swap.get(a.id)); taken.add(b.id); S.put('biz', E.badName(b) ? keep : E.mergeBiz(keep, b), true); rename(S, to.id, b.id, keep.id); S.del('biz', b.id, true); n.dropped++; }
      }
      const used = new Set(S.data.runs.flatMap(r => Object.keys(r.marks || {}))), keys = new Set(inc.flatMap(a => [E.addrKey(a.address), E.addrKey(a.was)]).filter(Boolean)), phones = new Set(inc.map(a => E.digits(a.phone)).filter(Boolean));
      for (const b of loc) if (S.get('biz', b.id) && !taken.has(b.id) && !used.has(b.id) && ((E.badName(b) && (keys.has(E.addrKey(b.address || b.name)) || (b.phone && phones.has(E.digits(b.phone))))) || (JUNK.test(b.name + ' ' + (b.address || '')) && !b.phone))) { S.del('biz', b.id, true); n.dropped++; }
      const have = i => !!S.get('biz', i);
      for (const l of x.lists || []) { const stops = l.stops.map(i => swap.get(i) || i).filter(have), old = S.data.lists.find(y => y.space === to.id && (y.id === l.id || y.name === l.name)); S.put('lists', old ? Object.assign({}, old, { stops: [...new Set(old.stops.concat(stops))] }) : Object.assign({}, l, { space: to.id, stops }), true); }
      for (const l of S.data.lists.filter(y => y.space === to.id)) if (!l.stops.every(have)) S.put('lists', Object.assign({}, l, { stops: l.stops.filter(have) }), true);
      for (const r of x.runs || []) { const m = structuredClone(r); m.space = to.id; m.id = to.id + '_' + r.date + '_' + r.who; if (S.get('runs', m.id)) continue; m.marks = Object.fromEntries(Object.entries(r.marks || {}).map(([k, v]) => [swap.get(k) || k, v])); for (const k of ['added', 'removed', 'force', 'order', 'planned', 'picks']) if (Array.isArray(m[k])) m[k] = m[k].map(i => swap.get(i) || i); S.put('runs', m, true); }
      const f = (x.spaces || [])[0]; if (f && !to.start && f.start) S.put('spaces', Object.assign({}, to, { start: f.start, leave: f.leave, stay: f.stay, back: f.back }), true);
      return n;
    }
  };
  window.Repair = Repair;
})();
