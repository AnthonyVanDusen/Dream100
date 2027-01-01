/* Pictures of a business. Shrunk on the phone before they are sent (which also drops the hidden GPS data in the file),
   kept one per record so a route only loads the ones it shows. */
(function () {
  'use strict';
  const S = window.Store, seen = new Map(), asked = new Map(), KEY = 'dream100.pics';
  const local = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } };
  const shared = () => S.cloud && S.cloud.user && window.Cloud;
  async function shrink(file) {
    const url = URL.createObjectURL(file), img = new Image();
    try {
      await new Promise((ok, no) => { img.onload = ok; img.onerror = () => no(new Error('unreadable')); img.src = url; });
      let side = 1280, q = 0.78, out = '';
      for (let i = 0; i < 7; i++) { // one record holds about a megabyte, so stay well under it
        const k = Math.min(1, side / Math.max(img.naturalWidth, img.naturalHeight)), c = document.createElement('canvas'); c.width = Math.max(1, Math.round(img.naturalWidth * k)); c.height = Math.max(1, Math.round(img.naturalHeight * k));
        const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(img, 0, 0, c.width, c.height); out = c.toDataURL('image/jpeg', q); if (out.length < 420000) return { img: out, w: c.width, h: c.height };
        side = Math.round(side * 0.82); q = Math.max(0.55, q - 0.06);
      }
      return { img: out, w: 0, h: 0 };
    } finally { URL.revokeObjectURL(url); }
  }
  const Pics = {
    MAX: 10, busy: new Set(), of: b => (b && b.pics) || [], src: id => seen.get(id) || '',
    async add(bizId, files) {
      let done = 0, bad = 0; Pics.busy.add(bizId); S.emit();
      try {
        for (const f of files) {
          const b = S.get('biz', bizId); if (!b || Pics.of(b).length >= Pics.MAX) break;
          let p; try { p = await shrink(f); } catch (e) { bad++; continue; }
          const id = S.uid(), at = new Date().toISOString(), by = shared() ? S.cloud.user.name : '', rec = { id, biz: bizId, space: b.space, img: p.img, at, by }; seen.set(id, p.img);
          if (shared()) Cloud.savePic(rec); else { const L = local(); L[id] = p.img; try { localStorage.setItem(KEY, JSON.stringify(L)); } catch (e) { bad++; continue; } }
          const now = S.get('biz', bizId); S.put('biz', Object.assign({}, now, { pics: Pics.of(now).concat({ id, at, by, w: p.w, h: p.h }) }), true); done++;
        }
      } finally { Pics.busy.delete(bizId); S.emit(); }
      return { done, bad };
    },
    remove(bizId, id) {
      const b = S.get('biz', bizId); S.put('biz', Object.assign({}, b, { pics: Pics.of(b).filter(p => p.id !== id) }));
      if (shared()) Cloud.dropPic(b.space, id); else { const L = local(); delete L[id]; try { localStorage.setItem(KEY, JSON.stringify(L)); } catch (e) {} }
    },
    load(space, id) {
      if (seen.has(id)) return Promise.resolve(seen.get(id));
      if (!asked.has(id)) asked.set(id, Promise.resolve(shared() ? Cloud.getPic(space, id) : local()[id]).then(x => { if (x) seen.set(id, x); else asked.delete(id); return x || ''; }).catch(() => { asked.delete(id); return ''; }));
      return asked.get(id);
    },
    // Fills in pictures as they come into view
    fill(root) {
      const go = el => { const id = el.dataset.pic; Pics.load(el.dataset.space, id).then(x => { if (x) el.src = x; else el.closest('.pic').classList.add('nopic'); }); };
      const eye = 'IntersectionObserver' in window ? new IntersectionObserver((es, o) => es.forEach(e => { if (e.isIntersecting) { o.unobserve(e.target); go(e.target); } }), { rootMargin: '500px' }) : null;
      root.querySelectorAll('img[data-pic]:not([src])').forEach(el => eye ? eye.observe(el) : go(el));
    }
  };
  window.Pics = Pics;
})();
