/* Shared copy for phone, computer and teammates: Google sign-in plus a Firebase database.
   Does nothing until config.js holds the project's settings. Works offline and catches up when signal returns. */
(function () {
  'use strict';
  const S = window.Store, add = src => new Promise((ok, no) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = () => no(new Error('offline')); document.head.append(s); });
  let auth, db, stop = [], toast = () => {};
  const Cloud = {
    user: null, state: 'loading',
    async start(o) {
      toast = o.toast; const cfg = window.D100_CLOUD; if (!cfg) return;
      S.cloud = Cloud.idle;
      try {
        if (!window.firebase) for (const f of ['app', 'auth', 'firestore']) await add('vendor/firebase/firebase-' + f + '-compat.js');
        firebase.initializeApp(cfg); auth = firebase.auth(); db = firebase.firestore();
        await db.enablePersistence({ synchronizeTabs: true }).catch(() => {});
        auth.onAuthStateChanged(u => u ? Cloud.open(u) : Cloud.shut());
      } catch (e) { Cloud.state = 'offline'; Cloud.shut(); }
    },
    idle: { user: null, panel: () => Cloud.panel(), act: (a, h) => Cloud.act(a, h), write() { S.cloud = null; S.saveLocal(); S.cloud = Cloud.idle; }, remove() { Cloud.idle.write(); } },
    shut() { stop.forEach(f => f()); stop = []; if (Cloud.user) { Cloud.user = null; S.data = S.localCopy(); } if (Cloud.state !== 'offline') Cloud.state = 'out'; S.cloud = Cloud.idle; S.emit(); },
    open(u) {
      Cloud.user = { uid: u.uid, name: u.displayName || u.email, email: String(u.email).toLowerCase() }; Cloud.state = 'in';
      const live = new Map(); S.data = { spaces: [], biz: [], lists: [], runs: [] }; S.cloud = Cloud;
      const fail = e => { Cloud.state = e && e.code === 'permission-denied' ? 'denied' : 'offline'; S.emit(); };
      stop.push(db.collection('spaces').where('emails', 'array-contains', Cloud.user.email).onSnapshot(q => {
        const now = q.docs.map(d => Object.assign({}, d.data(), { id: d.id })), ids = new Set(now.map(s => s.id)); S.data.spaces = now; Cloud.state = 'in';
        for (const [id, off] of live) if (!ids.has(id)) { off(); live.delete(id); for (const c of ['biz', 'lists', 'runs']) S.data[c] = S.data[c].filter(x => x.space !== id); }
        for (const id of ids) if (!live.has(id)) {
          const offs = ['biz', 'lists', 'runs'].map(c => db.collection('spaces').doc(id).collection(c).onSnapshot(s => { S.data[c] = S.data[c].filter(x => x.space !== id).concat(s.docs.map(d => Object.assign({}, d.data(), { id: d.id, space: id }))); S.emit(); }, fail));
          live.set(id, () => offs.forEach(f => f()));
        }
        Cloud.ready = true; S.emit();
      }, fail)); stop.push(() => live.forEach(f => f()));
    },
    ref: (col, o) => col === 'spaces' ? db.collection('spaces').doc(o.id) : db.collection('spaces').doc(o.space).collection(col).doc(o.id),
    write(col, o) {
      if (col === 'spaces' && !o.emails) { o.emails = [Cloud.user.email]; o.owners = [Cloud.user.email]; }
      Cloud.ref(col, o).set(JSON.parse(JSON.stringify(o))).catch(() => toast('That change didn\u2019t save. You may not have access to this location.'));
    },
    remove(col, o) { Cloud.ref(col, o).delete().catch(() => toast('That couldn\u2019t be deleted.')); },
    panel(esc) {
      const b = (a, t, c) => '<button class="btn small ' + (c || '') + '" type="button" data-cloud="' + a + '">' + t + '</button>';
      if (!Cloud.user) return '<p>' + ({ loading: 'Connecting\u2026', offline: 'The shared copy can\u2019t be reached right now. This device keeps working on its own copy.', out: 'Sign in to see the same businesses on your phone, your computer and your teammates\u2019 phones.' }[Cloud.state] || '') + '</p>' + (Cloud.state === 'out' ? b('in', 'Sign in with Google', 'go') : '');
      const s = S.get('spaces', S.prefs.space) || S.data.spaces[0] || { emails: [], owners: [] }, own = (s.owners || []).includes(Cloud.user.email), loc = S.localCopy().biz.length;
      return '<p>Signed in as ' + esc(Cloud.user.email) + '.' + (Cloud.state === 'offline' ? ' Offline: changes will sync later.' : Cloud.state === 'denied' ? ' This account isn\u2019t allowed in yet.' : '') + '</p>' + (loc ? '<p>' + loc + ' businesses are saved only on this device.</p>' + b('up', 'Move them to the shared copy', 'go') : '') + '<h3>Who can see ' + esc(s.name || 'this location') + '</h3><ul class="plainlist">' + (s.emails || []).map(e => '<li><span class="grow">' + esc(e) + ((s.owners || []).includes(e) ? ' <span class="tag">Owner</span>' : '') + '</span>' + (own && e !== Cloud.user.email ? '<button class="text bad" type="button" data-cloud="rm:' + esc(e) + '">Remove</button>' : '') + '</li>').join('') + '</ul><div class="row">' + (own ? b('add', 'Add teammate') : '') + b('out', 'Sign out') + '</div>';
    },
    act(a, h) {
      if (a === 'in') auth.signInWithPopup(new firebase.auth.GoogleAuthProvider()).catch(e => h.toast(e.code === 'auth/popup-blocked' ? 'Allow pop-ups for this site, then try again.' : 'Sign-in didn\u2019t finish. Try again.'));
      else if (a === 'out') auth.signOut();
      else if (a === 'add') h.dialog('Add teammate', '<label class="fld">Their Google email<input id="f-em" type="email" autocomplete="off"></label><p>They\u2019ll see and edit everything in ' + h.esc(h.space().name) + ' once they sign in with that address.</p>', '<button class="btn main" type="submit">Add</button>', ({ q, d, close }) => { q('#f-em').focus(); d._submit = () => { const e = q('#f-em').value.trim().toLowerCase(); if (!/^\S+@\S+\.\S+$/.test(e)) return h.toast('Type a full email address'); const s = h.space(); close(); if (!s.emails.includes(e)) S.put('spaces', Object.assign({}, s, { emails: s.emails.concat(e) })); h.toast(e + ' can now sign in'); }; });
      else if (a.startsWith('rm:')) { const s = h.space(), e = a.slice(3); h.confirmBox('Remove ' + e + '?', 'They lose access to ' + s.name + ' right away.', 'Remove', () => S.put('spaces', Object.assign({}, s, { emails: s.emails.filter(x => x !== e), owners: s.owners.filter(x => x !== e) }))); }
      else if (a === 'up') { const L = S.localCopy(); for (const s of L.spaces) if (s.id !== 'sample' && (L.biz.some(b => b.space === s.id))) S.put('spaces', s, true); for (const c of ['biz', 'lists', 'runs']) for (const o of L[c]) if (o.space !== 'sample') S.put(c, c === 'runs' ? Object.assign({}, o, { id: o.space + '_' + o.date + '_' + Cloud.user.uid, who: Cloud.user.uid, by: Cloud.user.name }) : o, true); try { localStorage.setItem('dream100.moved', localStorage.getItem('dream100.v1')); localStorage.removeItem('dream100.v1'); } catch (e) {} S.emit(); h.toast('Moved to the shared copy'); }
    }
  };
  window.Cloud = Cloud;
})();
