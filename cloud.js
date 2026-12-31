/* Shared copy for phone, computer and teammates: Google sign-in plus a Firebase database.
   Does nothing until config.js holds the project's settings. Works offline and catches up when signal returns. */
(function () {
  'use strict';
  const S = window.Store, add = src => new Promise((ok, no) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = () => no(new Error('offline')); document.head.append(s); });
  let auth, db, stop = [], toast = () => {};
  // The database can't hold a list inside a list (opening hours are one), so inner lists travel wrapped
  const pack = (x, inList) => Array.isArray(x) ? (inList ? { _l: x.map(y => pack(y, true)) } : x.map(y => pack(y, true))) : x && typeof x === 'object' ? Object.fromEntries(Object.entries(x).filter(e => e[1] !== undefined).map(([k, v]) => [k, pack(v)])) : x;
  const unpack = x => Array.isArray(x) ? x.map(unpack) : x && typeof x === 'object' ? (Array.isArray(x._l) ? x._l.map(unpack) : Object.fromEntries(Object.entries(x).map(([k, v]) => [k, unpack(v)]))) : x;
  const Cloud = {
    user: null, state: 'loading', here: new Set(), // locations whose businesses have arrived
    async start(o) {
      toast = o.toast; const cfg = window.D100_CLOUD; if (!cfg) return;
      S.cloud = Cloud.idle;
      try {
        if (!window.firebase) for (const f of ['app', 'auth', 'firestore']) await add('vendor/firebase/firebase-' + f + '-compat.js');
        firebase.initializeApp(cfg); auth = firebase.auth(); db = firebase.firestore();
        await db.enablePersistence({ synchronizeTabs: true }).catch(() => {});
        auth.onAuthStateChanged(u => !u ? Cloud.shut() : u.emailVerified ? Cloud.open(u) : (Cloud.state = 'verify', S.emit()));
      } catch (e) { Cloud.state = 'offline'; Cloud.shut(); }
    },
    idle: { user: null, panel: () => Cloud.panel(), act: (a, h) => Cloud.act(a, h), write() { S.cloud = null; S.saveLocal(); S.cloud = Cloud.idle; }, remove() { Cloud.idle.write(); } },
    shut() { stop.forEach(f => f()); stop = []; if (Cloud.user) { Cloud.user = null; S.data = S.localCopy(); } Cloud.ready = false; if (Cloud.state !== 'offline') Cloud.state = 'out'; S.cloud = Cloud.idle; S.emit(); },
    open(u) {
      Cloud.user = { uid: u.uid, name: u.displayName || u.email, email: String(u.email).toLowerCase() }; Cloud.state = 'in'; Cloud.here.clear();
      const live = new Map(); S.data = { spaces: [], biz: [], lists: [], runs: [], tracks: [] }; S.cloud = Cloud;
      const fail = e => { Cloud.state = e && e.code === 'permission-denied' ? 'denied' : 'offline'; S.emit(); };
      stop.push(db.collection('spaces').where('emails', 'array-contains', Cloud.user.email).onSnapshot(q => {
        const now = q.docs.map(d => Object.assign(unpack(d.data()), { id: d.id })), ids = new Set(now.map(s => s.id)); S.data.spaces = now; Cloud.state = 'in';
        const boss = id => ((now.find(s => s.id === id) || {}).owners || []).includes(Cloud.user.email);
        for (const [id, off] of live) if (!ids.has(id) || off.boss !== boss(id)) { off(); live.delete(id); for (const c of ['biz', 'lists', 'runs', 'tracks']) S.data[c] = S.data[c].filter(x => x.space !== id); }
        for (const id of ids) if (!live.has(id)) {
          const offs = {}; let on = true;
          // A location created a moment ago may not have reached the server yet, so a refusal is retried before it counts
          const listen = (c, n) => { offs[c] = db.collection('spaces').doc(id).collection(c).onSnapshot(s => { if (c === 'biz') Cloud.here.add(id); S.data[c] = S.data[c].filter(x => x.space !== id).concat(s.docs.map(d => Object.assign(unpack(d.data()), { id: d.id, space: id }))); S.emit(); }, e => { if (on && n < 6 && e && e.code === 'permission-denied') setTimeout(() => on && listen(c, n + 1), 400 * 2 ** n); else if (on) fail(e); }); };
          const off = () => { on = false; Object.values(offs).forEach(f => f()); }; off.boss = boss(id); live.set(id, off);
          // Driven routes are for managers; the database refuses them to anyone else
          ['biz', 'lists', 'runs'].concat(off.boss ? 'tracks' : []).forEach(c => listen(c, 0));
        }
        Cloud.ready = true; S.emit();
      }, fail)); stop.push(() => live.forEach(f => f()));
    },
    // Businesses still only on this device, from before signing in
    waiting: () => S.localCopy().biz.filter(b => b.space !== 'sample').length,
    google() { const p = new firebase.auth.GoogleAuthProvider(); if (p.setCustomParameters) p.setCustomParameters({ prompt: 'select_account' }); return p; },
    pic: (space, id) => db.collection('spaces').doc(space).collection('pics').doc(id),
    savePic(p) { Cloud.pic(p.space, p.id).set(p).catch(() => toast('That picture didn\u2019t upload. Try it again.')); },
    getPic: (space, id) => Cloud.pic(space, id).get({ source: 'cache' }).catch(() => null).then(d => d && d.exists ? d : Cloud.pic(space, id).get()).then(d => d.exists ? d.data().img : ''),
    dropPic(space, id) { Cloud.pic(space, id).delete().catch(() => {}); },
    ref: (col, o) => col === 'spaces' ? db.collection('spaces').doc(o.id) : db.collection('spaces').doc(o.space).collection(col).doc(o.id),
    write(col, o) {
      if (col === 'spaces' && !o.emails) { o.emails = [Cloud.user.email]; o.owners = [Cloud.user.email]; }
      const no = () => toast('That change didn\u2019t save. You may not have access to this location.');
      try { Cloud.ref(col, o).set(pack(JSON.parse(JSON.stringify(o)))).catch(no); } catch (e) { no(); }
    },
    remove(col, o) { Cloud.ref(col, o).delete().catch(() => toast('That couldn\u2019t be deleted.')); },
    panel(esc) {
      const b = (a, t, c) => '<button class="btn small ' + (c || '') + '" type="button" data-cloud="' + a + '">' + t + '</button>';
      if (!Cloud.user) return '<p>' + ({ loading: 'Connecting\u2026', verify: 'Check your email for a link from Dream100, tap it, then press the button.', offline: 'The shared copy can\u2019t be reached right now. This device keeps working on its own copy.', out: 'Sign in to see the same businesses on your phone, your computer and your teammates\u2019 phones.' }[Cloud.state] || '') + '</p>' + (Cloud.state === 'out' ? '<div class="row">' + b('in', 'Sign in with Google', 'go') + (window.D100_CLOUD.mail ? b('mail', 'Use email and password') : '') + '</div>' : Cloud.state === 'verify' ? '<div class="row">' + b('verified', 'I tapped the link', 'go') + b('out', 'Start over') + '</div>' : '');
      const s = S.get('spaces', S.prefs.space) || S.data.spaces[0] || { emails: [], owners: [] }, own = (s.owners || []).includes(Cloud.user.email), loc = Cloud.waiting();
      return '<p>Signed in as ' + esc(Cloud.user.email) + '.' + (Cloud.state === 'offline' ? ' Offline: changes will sync later.' : Cloud.state === 'denied' ? ' This account isn\u2019t allowed in yet.' : '') + '</p>' + (loc ? '<p>' + (loc === 1 ? '1 business is' : loc + ' businesses are') + ' saved only on this device.</p>' + b('up', 'Move them to the shared copy', 'go') : '') + '<h3>Who can see ' + esc(s.name || 'this location') + '</h3><ul class="plainlist team">' + (s.emails || []).map(e => '<li><span class="grow">' + esc(e) + ((s.owners || []).includes(e) ? ' <span class="tag">Manager</span>' : '') + '</span>' + (own && e !== Cloud.user.email ? '<button class="text" type="button" data-cloud="role:' + esc(e) + '">' + ((s.owners || []).includes(e) ? 'Make worker' : 'Make manager') + '</button><button class="text bad" type="button" data-cloud="rm:' + esc(e) + '">Remove</button>' : '') + '</li>').join('') + '</ul><div class="row">' + (own ? b('add', 'Add teammate') : '') + b('out', 'Sign out') + '</div>';
    },
    act(a, h) {
      if (a === 'in') auth.signInWithPopup(Cloud.google()).catch(e => h.toast(e.code === 'auth/popup-blocked' ? 'Allow pop-ups for this site, then try again.' : 'Sign-in didn\u2019t finish. Try again.'));
      else if (a === 'mail') Cloud.mail(h);
      else if (a === 'verified') auth.currentUser.reload().then(() => auth.currentUser.getIdToken(true)).then(() => auth.currentUser.emailVerified ? Cloud.open(auth.currentUser) : h.toast('That email isn\u2019t confirmed yet. Tap the link in it first.')).catch(() => h.toast('No connection. Try again.'));
      else if (a === 'out') Cloud.leave(h);
      else if (a === 'add') h.dialog('Add teammate', '<label class="fld">Their work email<input id="f-em" type="email" autocomplete="off" placeholder="name@' + h.esc(Cloud.user.email.split('@')[1]) + '"></label><p>They\u2019ll see and edit everything in ' + h.esc(h.space().name) + ' once they sign in with that address. Workers don\u2019t see the routes people drove.</p><label class="check"><input type="checkbox" id="f-boss">Manager: also sees routes and can add people</label>', '<button class="btn main" type="submit">Add</button>', ({ q, d, close }) => { q('#f-em').focus(); d._submit = () => { const e = q('#f-em').value.trim().toLowerCase(); if (!/^\S+@\S+\.\S+$/.test(e)) return h.toast('Type a full email address'); const dom = Cloud.user.email.split('@')[1]; if (!e.endsWith('@' + dom)) return h.toast('Only @' + dom + ' emails can be added'); const s = h.space(), boss = q('#f-boss').checked; close(); S.put('spaces', Object.assign({}, s, { emails: [...new Set(s.emails.concat(e))], owners: [...new Set(s.owners.concat(boss ? e : []))] })); h.toast(e + ' can now sign in'); }; });
      else if (a.startsWith('role:')) { const s = h.space(), e = a.slice(5), was = s.owners.includes(e); S.put('spaces', Object.assign({}, s, { owners: was ? s.owners.filter(x => x !== e) : s.owners.concat(e) })); h.toast(e + (was ? ' is now a worker' : ' is now a manager')); }
      else if (a.startsWith('rm:')) { const s = h.space(), e = a.slice(3); h.confirmBox('Remove ' + e + '?', 'They lose access to ' + s.name + ' right away.', 'Remove', () => S.put('spaces', Object.assign({}, s, { emails: s.emails.filter(x => x !== e), owners: s.owners.filter(x => x !== e) }))); }
      else if (a === 'up') Cloud.up(h);
    },
    async up(h) {
      if (Cloud.moving) return; Cloud.moving = true;
      try {
        const L = S.localCopy(), join = S.data.spaces.length > 0 && h.merge, mineNow = o => Object.assign({}, o, { id: o.space + '_' + o.date + '_' + Cloud.user.uid, who: Cloud.user.uid, by: Cloud.user.name });
        if (join) for (const s of L.spaces.filter(x => x.id !== 'sample')) h.merge({ spaces: [s], biz: L.biz.filter(b => b.space === s.id), lists: L.lists.filter(b => b.space === s.id), runs: L.runs.filter(b => b.space === s.id).map(mineNow) });
        else {
          // The location has to be accepted before anything on this device is let go
          const go = L.spaces.filter(s => s.id !== 'sample' && L.biz.some(b => b.space === s.id)).map(s => Object.assign({}, s, { emails: [Cloud.user.email], owners: [Cloud.user.email] }));
          try { await Promise.race([Promise.all(go.map(s => Cloud.ref('spaces', s).set(pack(JSON.parse(JSON.stringify(s)))))), new Promise((ok, no) => setTimeout(() => no({}), 12000))]); }
          catch (e) { return h.toast(e.code === 'permission-denied' ? 'This account can\u2019t start a shared list. Ask your manager to add you. Nothing was moved.' : 'No connection. Nothing was moved, so try again.'); }
          for (const s of go) if (!S.get('spaces', s.id)) S.data.spaces.push(s); for (const c of ['biz', 'lists', 'runs']) for (const o of L[c]) if (o.space !== 'sample') S.put(c, c === 'runs' ? mineNow(o) : o, true); }
        try { localStorage.setItem('dream100.moved', localStorage.getItem('dream100.v1')); localStorage.removeItem('dream100.v1'); } catch (e) {} S.emit(); h.toast('Moved to the shared copy');
      } finally { Cloud.moving = false; }
    }
  };
  // Email and password: works inside a home-screen app, where Google's pop-up sometimes can't report back
  Cloud.mail = h => h.dialog('Email and password', '<label class="fld">Email<input id="f-em" type="email" autocomplete="username" inputmode="email" autocapitalize="off"></label><label class="fld">Password<input id="f-pw" type="password" autocomplete="current-password" minlength="8"></label><p class="warn" data-err hidden></p>', '<button class="btn main" type="submit">Sign in</button><button class="btn" type="button" data-new>First time: create it</button><button class="text" type="button" data-reset>Forgot password</button>', ({ q, d, close }) => {
    const say = t => { q('[data-err]').hidden = false; q('[data-err]').textContent = t; }, em = () => q('#f-em').value.trim().toLowerCase(), pw = () => q('#f-pw').value;
    const why = e => say(({ 'auth/invalid-credential': 'That email and password don\u2019t match. First time here? Press \u201cCreate it\u201d.', 'auth/email-already-in-use': 'That email already has a sign-in. Use Google, or press \u201cForgot password\u201d to set one.', 'auth/weak-password': 'Use at least 8 characters.', 'auth/invalid-email': 'Check the email address.', 'auth/too-many-requests': 'Too many tries. Wait a few minutes.', 'auth/network-request-failed': 'No connection. Try again.' })[e.code] || 'That didn\u2019t work. Try again.');
    q('#f-em').focus(); d._submit = () => auth.signInWithEmailAndPassword(em(), pw()).then(close).catch(why);
    q('[data-new]').onclick = () => pw().length < 8 ? say('Pick a password with at least 8 characters.') : auth.createUserWithEmailAndPassword(em(), pw()).then(c => c.user.sendEmailVerification()).then(() => { close(); h.toast('Check your email for the link'); }).catch(why);
    q('[data-reset]').onclick = () => auth.sendPasswordResetEmail(em()).then(() => say('Sent. Open the email to set a password, then sign in here.')).catch(why);
  });
  // Signing out waits for unsent changes, then wipes the copy kept on this device
  Cloud.leave = async h => {
    if (Cloud.user && db.waitForPendingWrites && await Promise.race([db.waitForPendingWrites().then(() => false), new Promise(r => setTimeout(() => r(true), 4000))])) return h.toast('Some changes haven\u2019t synced yet. Get a connection, then sign out.');
    await auth.signOut(); try { localStorage.removeItem('dream100.moved'); } catch (e) {} if (db.terminate) { await db.terminate().then(() => db.clearPersistence()).catch(() => {}); location.reload(); }
  };
  window.Cloud = Cloud; Cloud.pack = pack; Cloud.unpack = unpack;
})();
