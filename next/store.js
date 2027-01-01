/* Where everything is kept. Local by default; cloud.js can take over saving so phone, computer and teammates share one copy. */
(function () {
  'use strict';
  const KEY = 'dream100.v1', PREF = 'dream100.prefs', COLS = ['spaces', 'biz', 'lists', 'runs', 'tracks', 'ideas', 'plans', 'refs', 'people'];
  const read = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) || d; } catch (e) { return d; } };
  const write = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } };
  const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
  const blank = () => ({ spaces: [], biz: [], lists: [], runs: [], tracks: [], ideas: [], plans: [], refs: [], people: [] });
  const subs = []; let timer = null;

  const S = {
    data: Object.assign(blank(), read(KEY, {})), prefs: Object.assign({ app: 'google' }, read(PREF, {})), cloud: null, saveFailed: false, uid, COLS,
    on(f) { subs.push(f); }, emit() { subs.forEach(f => f()); },
    setPref(k, v) { S.prefs[k] = v; write(PREF, S.prefs); },
    localCopy: () => Object.assign(blank(), read(KEY, {})),
    saveLocal() { clearTimeout(timer); timer = null; if (!S.cloud) S.saveFailed = !write(KEY, S.data); },
    get: (col, id) => S.data[col].find(x => x.id === id),
    put(col, obj, quiet) {
      const a = S.data[col], i = a.findIndex(x => x.id === obj.id);
      if (i < 0) a.push(obj); else a[i] = obj;
      if (S.cloud) S.cloud.write(col, obj); else if (!timer) timer = setTimeout(S.saveLocal, 60);
      if (!quiet) S.emit();
    },
    del(col, id, quiet) {
      const o = S.get(col, id); if (!o) return;
      S.data[col] = S.data[col].filter(x => x.id !== id);
      if (S.cloud) S.cloud.remove(col, o); else if (!timer) timer = setTimeout(S.saveLocal, 60);
      if (!quiet) S.emit();
    },
    // Run a change and hand back a function that undoes exactly it
    act(fn) {
      const before = {}; for (const c of COLS) before[c] = new Map(S.data[c].map(x => [x.id, JSON.stringify(x)]));
      fn(); S.emit();
      const undo = [];
      for (const c of COLS) {
        const now = new Map(S.data[c].map(x => [x.id, JSON.stringify(x)]));
        for (const [id, s] of before[c]) if (now.get(id) !== s) undo.push(() => S.put(c, JSON.parse(s), true));
        for (const id of now.keys()) if (!before[c].has(id)) undo.push(() => S.del(c, id, true));
      }
      return () => { undo.forEach(f => f()); S.emit(); };
    },
    replaceAll(d) { S.data = Object.assign(blank(), d); S.saveLocal(); S.emit(); }
  };
  addEventListener('pagehide', () => S.saveLocal());
  // A second tab of the same browser changed something
  addEventListener('storage', e => { if (e.key === KEY && !S.cloud) { S.data = Object.assign(blank(), read(KEY, {})); S.emit(); } });
  window.Store = S;
})();
