/* The map's own index of the 45 minutes around Tulsa: every business, every street corner and every street address, searched on the device.
   Places: Overture Maps Foundation. Addresses: US DOT National Address Database. Streets: OpenStreetMap contributors. */
(function () {
  'use strict';
  const E = window.Engine, V = '2026-12-16f', BOX = { s: 35.55, n: 36.8, w: -96.62, e: -95.12 }, MI = 1609.34;
  const has = p => !!p && p.lat > BOX.s && p.lat < BOX.n && p.lng > BOX.w && p.lng < BOX.e, far = (a, b, c, d) => { const y = (a - c) * 111195, x = (b - d) * 89800; return Math.sqrt(y * y + x * x); };
  let P = null, A = null, C = null; const got = {};
  const file = n => fetch('atlas/' + n + '.json?v=' + V).then(r => { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); });
  const once = (k, f) => got[k] || (got[k] = f().catch(e => { got[k] = null; throw e; }));
  const sums = s => { const v = s.split(' '), o = new Int32Array(v.length); let t = 0; for (let i = 0; i < v.length; i++) o[i] = t += +v[i]; return o; };

  // ---------- kinds of places ----------
  const PETS = { veterinarian: 'Vet', veterinary_care: 'Vet', animal_hospital: 'Vet', emergency_pet_hospital: 'Vet', pet_hospice: 'Vet', pet_groomer: 'Groomer', pet_store: 'Pet store', aquatic_pet_store: 'Pet store', livestock_feed_and_supply_store: 'Feed store', pet_boarding: 'Boarding', pet_sitting: 'Pet sitting', animal_shelter: 'Rescue', animal_rescue_service: 'Rescue', pet_adoption: 'Rescue', dog_trainer: 'Training', pet_training: 'Training', dog_park: 'Dog park', pet_breeder: 'Breeder', animal_or_pet_service: 'Pet service', pet_cemetery_and_crematorium_service: 'Pet service', horse_boarding: 'Horse boarding', horse_trainer: 'Horse trainer' };
  const LOOK = [ // words in the category, the picture on the map, its color, and how soon it shows
    [/^(vet|animal_hosp|animal_or|animal_sh|animal_res|emergency_pet|pet_|dog_|aquatic_pet|livestock_feed)/, 'veterinary', 'pet', 2], [/hospital|urgent_care/, 'hospital', 'health', 1], [/police/, 'police', 'civic', 1], [/fire_station/, 'fire_station', 'civic', 1], [/college_uni/, 'college', 'civic', 1], [/school|preschool|education/, 'school', 'civic', 2], [/library/, 'library', 'civic', 2], [/town_hall|courthouse|government|community_center|department_of_motor/, 'town_hall', 'civic', 3], [/post_office/, 'post', 'civic', 3],
    [/airport/, 'airport', 'civic', 1], [/park$|^park|garden|campground|rv_park|lake|playground/, 'park', 'green', 2], [/golf/, 'golf', 'green', 2], [/stadium|arena|race_track|football|baseball|soccer/, 'stadium', 'green', 2], [/zoo|aquarium|amusement/, 'zoo', 'green', 1], [/museum/, 'museum', 'green', 2], [/theater|theatre|cinema/, 'cinema', 'green', 3], [/casino/, 'star', 'green', 1],
    [/worship|church|religious/, 'religious_christian', 'quiet', 4], [/grocery|warehouse_club|supermarket/, 'grocery', 'shop', 2], [/shopping_mall|department_store|discount_store|home_improvement/, 'shop', 'shop', 2], [/gas_station|fueling|convenience/, 'fuel', 'shop', 3], [/hotel|motel|lodging|bed_and_breakfast|resort/, 'lodging', 'stay', 3], [/pharmacy|drugstore/, 'pharmacy', 'health', 3],
    [/fast_food|burger|sandwich|taco|chicken|pizza|food_truck/, 'fast_food', 'food', 3], [/coffee|cafe|donut|bakery|ice_cream|dessert|smoothie/, 'cafe', 'food', 3], [/restaurant|steakhouse|diner|delicatessen|barbecue/, 'restaurant', 'food', 3], [/^bar$|_bar$|brewery|pub$|lounge/, 'bar', 'food', 4], [/bank|credit_union/, 'bank', 'quiet', 3], [/cemetery/, 'cemetery', 'green', 3],
    [/dentist|dental|orthodon/, 'dentist', 'health', 4], [/doctor|clinic|health|medic|chiropr|therapy|optom|surgery|nursing|family_practice/, 'doctors', 'health', 4], [/auto|car_|tire|oil_change|truck|motorcycle/, 'car', 'shop', 4], [/hair|beauty|nail|barber|spa$|salon/, 'hairdresser', 'shop', 4], [/liquor/, 'alcohol_shop', 'shop', 4], [/_store|_shop|shopping|florist|furniture|dispensary/, 'shop', 'shop', 4], [/farm|nursery/, 'garden', 'green', 4]];
  const HIDE = /^(atm|money_transfer_service|package_locker|rental_kiosk|kiosk|check_cashing|telecommunications_service|parking|garbage|social_or_community_service|professional_service|real_estate|insurance|contractor|forestry|installment|bail_bonds|advertising|b2b|trusts)/;
  const say = c => { const s = c.replace(/_/g, ' ').replace(/^christian place of worship|^baptist place of worship|place of worship$/, 'church').replace(/\bor\b/g, 'or'); return s ? s[0].toUpperCase() + s.slice(1) : ''; };

  // ---------- words people type ----------
  const CON = [
    { w: ['vet', 'vets', 'veterinary', 'veterinarian', 'veterinarians', 'veterinary', 'vetinary', 'vetrinary', 'veternary', 'veterinarian'], c: /^(veterinarian|veterinary_care|animal_hospital|emergency_pet_hospital)$/, n: /\b(vets?|veterinar\w*|animal (hospital|clinic|medical))\b/ },
    { w: ['groomer', 'groomers', 'grooming', 'groom'], c: /^pet_groomer$/, n: /\b(pet|dog|paw|k9|pooch|mutt)\w*\b.*\bgroom|\bgroom\w*\b.*\b(pet|dog|paw)|\bgroomer/ },
    { w: ['boarding', 'kennel', 'kennels', 'daycare'], c: /^(pet_boarding|horse_boarding)$/, n: /\b(kennels?|boarding|pet (resort|lodge|hotel)|(dog\w*|pet) day ?care)\b/ },
    { w: ['rescue', 'shelter', 'shelters', 'humane', 'spca', 'adoption', 'pound'], c: /^(animal_shelter|animal_rescue_service|pet_adoption)$/, n: /\b(rescue|shelter|humane|spca|animal (control|welfare|services))\b/ },
    { w: ['trainer', 'trainers', 'training', 'obedience'], c: /^(dog_trainer|pet_training)$/, n: /\b(dog|k9|canine|puppy)\b.*\b(train|obedience|academy)|\btrain\w*\b.*\b(dog|k9|canine)/ },
    { w: ['petstore', 'petstores'], c: /^(pet_store|aquatic_pet_store)$/, n: /\b(petsmart|petco|petland|pet (store|shop|suppl\w*|supermarket|food)|southern agriculture|(dog|cat|pet) \w* ?(bakery|boutique))\b/ },
    { w: ['dog', 'dogs', 'doggy', 'doggie', 'puppy', 'puppies', 'pup', 'pet', 'pets', 'animal', 'animals', 'cat', 'cats', 'k9', 'canine'], c: k => !!PETS[k], n: /\b(dogs?|dogg\w+|pupp\w+|pups?|pets?|k9|canine|paws?|pooch\w*|mutts?|animals?|kennels?)\b/, not: /restaurant|food|sandwich|bar$|brewery|shop$/, any: true },
    { w: ['police', 'cop', 'cops', 'sheriff', 'pd'], c: /^police_station$/, n: /\b(police|sheriff\w*|highway patrol|marshal)\b/, not: /software|credit|bank|fraternal|organization|security|store|insurance|legal|lawyer/ },
    { w: ['fire', 'firehouse', 'firefighters', 'fd'], c: /^fire_station$/, n: /\bfire (dept|department|station|district|protection district|rescue)\b|\bvfd\b/ },
    { w: ['church', 'churches'], c: /worship|religious/, n: /\b(church|chapel|ministr\w+|cathedral)\b/ }, { w: ['gas', 'fuel'], c: /gas_station|fueling/, n: /\b(quiktrip|gas|fuel)\b/ }, { w: ['coffee', 'cafe'], c: /coffee|^cafe$/, n: /\b(coffee|cafe|espresso)\b/ }, { w: ['food', 'restaurant', 'restaurants', 'eat', 'lunch'], c: /restaurant|sandwich|diner|steakhouse|delicatessen|food_truck/, n: /\b(grill|restaurant|diner|kitchen)\b/ },
    { w: ['grocery', 'groceries', 'supermarket'], c: /grocery|warehouse_club/, n: /\b(grocery|supermarket|market)\b/ }, { w: ['doctor', 'doctors'], c: /doctors|family_practice|pediatric|internal_medicine/, n: /\b(md|physicians?|doctors?)\b/ }, { w: ['dentist', 'dentists', 'dental'], c: /dent/, n: /\bdent\w+/ }, { w: ['hotel', 'hotels', 'motel', 'motels'], c: /hotel|motel|lodging/, n: /\b(hotel|motel|inn|suites)\b/ },
    { w: ['hospital', 'hospitals'], c: /^hospital$|medical_center|emergency_room|general_hospital/, n: /\bhospital\b/ }, { w: ['school', 'schools'], c: /school/, n: /\b(school|academy|elementary)\b/ }, { w: ['gym', 'gyms', 'fitness'], c: /gym|fitness/, n: /\b(gym|fitness|crossfit)\b/ }, { w: ['feed'], c: /livestock_feed/, n: /\b(feed|farm supply|atwoods|tractor supply|southern ag\w*)\b/ }, { w: ['apartment', 'apartments'], c: /apartment|condominium|property_management/, n: /\b(apartments?|apts?|villas|lofts)\b/ }];
  const WORD = new Map(); CON.forEach(c => c.w.forEach(w => WORD.set(w, c)));
  const LOOSE = new Set('the a an of and in on at to by for near me nearby around closest nearest place places business businesses department dept station stations office offices store stores shop shops clinic clinics center location locations ok oklahoma open now hour hours 24 find show all any'.split(' '));
  const norm = s => String(s).toLowerCase().replace(/['\u2019]/g, '').replace(/&/g, ' and ').replace(/[^a-z0-9]+/g, ' ').trim();

  // ---------- streets ----------
  const ABB = { street: 'st', avenue: 'ave', av: 'ave', road: 'rd', drive: 'dr', boulevard: 'blvd', place: 'pl', court: 'ct', lane: 'ln', circle: 'cir', terrace: 'ter', trail: 'trl', parkway: 'pkwy', highway: 'hwy', expressway: 'expy', expwy: 'expy', turnpike: 'tpke', square: 'sq', north: 'n', south: 's', east: 'e', west: 'w' }, DIR = /^[nsew]$/, KIND = new Set(['st', 'ave', 'rd', 'dr', 'blvd', 'pl', 'ct', 'ln', 'cir', 'ter', 'trl', 'pkwy', 'hwy', 'expy', 'tpke', 'sq', 'way', 'loop', 'xing']);
  const cut = s => String(s).toLowerCase().replace(/['\u2019.]/g, '').replace(/[,#]/g, ' ').trim().split(/\s+/).filter(Boolean).map(x => ABB[x] || x.replace(/^(\d+)(s|n|r|t|st|nd|rd|th)$/, '$1'));
  const core = w => ({ k: w.filter(x => !DIR.test(x)).join(' '), d: w.filter(x => DIR.test(x)) });
  const sameWay = (a, b) => a.every(x => b.includes(x)) || b.every(x => a.includes(x));
  // Tulsa style: "S 94th E Ave", "E 41st St"
  const tidy = s => s.replace(/^([NS]) (\d+\w\w) East (Ave|Pl|Ct|Cir)$/, '$1 $2 E $3').replace(/^([NS]) (\d+\w\w) West (Ave|Pl|Ct|Cir)$/, '$1 $2 W $3').replace(/^([NS]) (\d+\w\w) (Ave|Pl|Ct|Cir) ([EW])$/, '$1 $2 $4 $3').replace(/^([EW]) (.+) S$/, '$1 $2').replace(/^([NSEW]) ([^\d].*) [NSEW]$/, '$1 $2').replace(/^(\d+\w\w St) S$/, '$1');

  const WORDS = { street: 'St', avenue: 'Ave', av: 'Ave', road: 'Rd', drive: 'Dr', boulevard: 'Blvd', place: 'Pl', court: 'Ct', lane: 'Ln', circle: 'Cir', terrace: 'Ter', trail: 'Trl', parkway: 'Pkwy', highway: 'Hwy', expressway: 'Expy', turnpike: 'Tpke' };
  // One way of writing every address: "8126 East 126th Street S Ste 4" becomes "8126 E 126th St Ste 4"
  const neat = a => { const m = /^(\d+[A-Z]?) (.+?)( (?:Ste|Suite|Unit|Apt|Bldg|#).*)?$/i.exec(a.replace(/\s*[,(].*$/, '').replace(/\.(?= |$)/g, '')); if (!m) return a.replace(/,.*$/, ''); let w = m[2].split(' '); w = w.map((x, i) => { const l = x.toLowerCase(); return i && WORDS[l] ? WORDS[l] : i === 0 && w.length > 2 && /^(north|south|east|west)$/.test(l) ? x[0].toUpperCase() : i && i === w.length - 1 && w.length > 2 && /^(north|south|east|west)$/.test(l) ? x[0].toUpperCase() : x.replace(/^(\d+)(St|Nd|Rd|Th)$/, (_, n, o) => n + o.toLowerCase()); }); return m[1] + ' ' + tidy(w.join(' ')) + (m[3] || '').replace(/^( Ste \S+)\1$/, '$1'); };

  const Atlas = {
    BOX, has, neat, ready: () => !!P, numbersReady: () => !!A,
    places: () => once('p', async () => {
      const d = await file('places'), n = d.n.split('\n'), c = d.c.split(' '), K = d.cats.map(k => { const l = LOOK.find(x => x[0].test(k)) || [0, '', 'quiet', HIDE.test(k) ? 9 : k ? 5 : 6]; return { k, t: say(k), pet: PETS[k] || '', icon: l[1], g: PETS[k] ? 'pet' : l[2], r: HIDE.test(k) ? 9 : l[3] }; });
      P = { n, a: d.a.split('\n'), p: d.p.split('\n'), w: d.w.split('\n'), q: d.q, y: sums(d.y), x: sums(d.x), c: Uint16Array.from(c), l: Uint16Array.from(d.l.split(' ')), z: Uint16Array.from(d.z.split(' ')), cats: K, cit: d.cit.map(s => s === s.toUpperCase() ? s.toLowerCase().replace(/\b[a-z]/g, m => m.toUpperCase()) : s), zip: d.zip, size: n.length, low: null };
      P.home = new Map(); for (let i = 0; i < P.size; i++) { const z = P.zip[P.z[i]], t = P.cit[P.l[i]]; if (!z || !t) continue; let m = P.home.get(z); if (!m) P.home.set(z, m = new Map()); m.set(t, (m.get(t) || 0) + 1); } for (const [z, m] of P.home) P.home.set(z, [...m].sort((a, b) => b[1] - a[1])[0][0]);
      return true;
    }),
    corners: () => once('c', async () => {
      const d = await file('cross'), s = d.s.split('\n'), K = s.map(x => core(cut(x))), at = s.map(() => []), L = []; d.r.split('\n').forEach((r, a) => { if (!r) return; let b = 0, y = 3610000, x = -9590000; for (const t of r.split(' ')) { const v = t.split(','); b += parseInt(v[0], 36); y += parseInt(v[1], 36); x += parseInt(v[2], 36); const i = L.push([a, b, y / 1e5, x / 1e5]) - 1; at[a].push(i); at[b].push(i); } });
      C = { s: s.map(tidy), K, at, L }; return true;
    }),
    numbers: () => once('a', async () => {
      const d = await file('addr'), H = d.s.split('\n'), r = d.r, len = r.length, N = (r.match(/ /g) || []).length + H.length, num = new Int32Array(N), y = new Int32Array(N), x = new Int32Array(N), st = new Uint16Array(N), from = new Int32Array(H.length + 1);
      let i = 0, s = 0, f = 0, v = 0, neg = false, n = 0, a = 3610000, b = -9590000; const put = () => { const q = neg ? -v : v; if (f === 0) n += q; else if (f === 1) a += q; else { b += q; num[i] = n; y[i] = a; x[i] = b; st[i] = s; i++; } v = 0; neg = false; };
      for (let k = 0; k <= len; k++) { const ch = k < len ? r.charCodeAt(k) : 10; if (ch === 44) { put(); f++; } else if (ch === 32) { put(); f = 0; } else if (ch === 10) { put(); f = 0; s++; from[s] = i; n = 0; a = 3610000; b = -9590000; } else if (ch === 45) neg = true; else v = v * 36 + (ch < 58 ? ch - 48 : ch - 87); }
      const by = new Map(), S = H.map((h, j) => { const p = h.split('|'), o = core(cut(p[0])), e = { s: tidy(p[0]), d: o.d, c: d.cit[parseInt(p[1], 36)], z: d.zip[parseInt(p[2], 36)], j }; let g = by.get(o.k); if (!g) by.set(o.k, g = []); g.push(e); return e; });
      A = { num, y, x, st, from, S, by, size: i }; return true;
    }),
    async all() { await Atlas.places(); await Promise.all([Atlas.corners(), Atlas.numbers()]); },

    // ---------- reading ----------
    item(i, near) { const k = P.cats[P.c[i]], t = P.cit[P.l[i]], z = P.zip[P.z[i]], lat = P.y[i] / 1e5, lng = P.x[i] / 1e5, a = neat(P.a[i]); return { id: 'at' + i, name: P.n[i], type: k.pet || k.t, pet: !!k.pet, address: a ? [a, t, ['OK', z].filter(Boolean).join(' ')].filter(Boolean).join(', ') : t ? t + ', OK' : '', lat, lng, phone: P.p[i].length === 10 ? E.fmtPhone(P.p[i]) : '', website: P.w[i], hours: null, mi: near ? far(lat, lng, near.lat, near.lng) / MI : null }; },
    pets() { if (!P) return []; if (!P.pets) { P.pets = []; for (let i = 0; i < P.size; i++) { const k = P.cats[P.c[i]]; if (k.pet && +P.q[i] >= 6) P.pets.push(Atlas.item(i)); } } return P.pets; },
    // Every place as map points: k = icon, g = color, r = how soon it shows
    points() { const F = []; for (let i = 0; i < P.size; i++) { const k = P.cats[P.c[i]], q = +P.q[i]; if (k.r > 8 || q < 5) continue; F.push({ type: 'Feature', id: i, properties: { i, n: P.n[i], k: k.icon || 'circle', g: k.g, r: Math.min(6, k.r + (q < 7 ? 1 : 0)), s: k.r * 10 - q }, geometry: { type: 'Point', coordinates: [P.x[i] / 1e5, P.y[i] / 1e5] } }); } return { type: 'FeatureCollection', features: F }; },
    icons() { const o = new Set(['circle|quiet', 'circle|shop', 'circle|food', 'circle|health', 'circle|civic', 'circle|green', 'circle|stay']); for (const k of P.cats) if (k.r < 9) o.add((k.icon || 'circle') + '|' + k.g); return [...o].map(x => x.split('|')); },
    // Listings that are the same place as one of ours
    twins(list) { const o = new Set(), key = b => E.nameKey(b.name); if (!P) return o; if (!P.nk) P.nk = P.n.map(s => E.nameKey(s)); const L = list.filter(b => b.lat != null).map(b => [b, key(b), E.digits(b.phone), (/^\d+ /.exec(b.address || '') || [''])[0]]); for (let i = 0; i < P.size; i++) { const y = P.y[i] / 1e5, x = P.x[i] / 1e5; for (const [b, k, t, a] of L) { if (Math.abs(y - b.lat) > 0.009 || Math.abs(x - b.lng) > 0.011) continue; if ((k && P.nk[i] === k) || (t && P.p[i] === t) || (a && P.a[i].startsWith(a) && P.cats[P.c[i]].pet && far(y, x, b.lat, b.lng) < 120)) o.add(i); } } return o; },
    houses(b) { if (!A) return []; const s = b.s * 1e5, n = b.n * 1e5, w = b.w * 1e5, e = b.e * 1e5, R = []; for (let i = 0; i < A.size && R.length < 2500; i++) { const y = A.y[i], x = A.x[i]; if (y >= s && y <= n && x >= w && x <= e) R.push({ n: A.num[i], lat: y / 1e5, lng: x / 1e5 }); } return R; },
    town: z => (P && P.home.get(z)) || '',
    say(st, n) { return [(n ? n + ' ' : '') + st.s, st.c || Atlas.town(st.z), ['OK', st.z].filter(Boolean).join(' ')].filter(Boolean).join(', '); },
    // The street address closest to a spot
    at(p, max) { if (!A) return null; const y = Math.round(p.lat * 1e5), x = Math.round(p.lng * 1e5); let low = Infinity, j = -1; for (let i = 0; i < A.size; i++) { const a = A.y[i] - y, b = (A.x[i] - x) * 0.8076, d = a * a + b * b; if (d < low) { low = d; j = i; } } const m = Math.sqrt(low) * 1.112; return j < 0 || m > (max || 90) ? null : { address: Atlas.say(A.S[A.st[j]], A.num[j]), lat: A.y[j] / 1e5, lng: A.x[j] / 1e5, m }; },

    // ---------- searching ----------
    streetHits(words, d) { // streets whose name starts with these words
      const k = words.join(' '), O = []; if (!k) return O; for (const [c, L] of A.by) if (c === k || c.startsWith(k + ' ') || (!/\d$/.test(k) && c.startsWith(k))) for (const e of L) if (sameWay(d, e.d)) O.push([c === k ? 2 : 1, e]); return O;
    },
    address(text, near, max) {
      if (!A) return []; const part = String(text).split(','), m = /^\s*(\d+)\s+(.+)$/.exec(part[0].replace(/\b(ste|suite|unit|apt|bldg|lot|rm)\b.*$|#.*$/i, '')); if (!m) return []; const n = +m[1], rest = part.slice(1).join(' ');
      let w = cut(m[2]), zip = ((rest + ' ' + m[2]).match(/\b7[34]\d{3}\b/) || [])[0] || '', tail = norm(rest).replace(/\b(ok|oklahoma|usa|7[34]\d{3})\b/g, '').trim(); w = w.filter(x => !/^7[34]\d{3}$/.test(x) && x !== 'ok' && x !== 'oklahoma');
      let hit = []; for (let t = w.length; t > 0 && !hit.length; t--) { const o = core(w.slice(0, t)); if (!o.k) break; const extra = w.slice(t).join(' '); if (t < w.length && !/[a-z]/.test(extra)) break; hit = Atlas.streetHits(o.k.split(' '), o.d).map(h => h.concat(extra)); }
      const R = [], ref = near || { lat: 36.1, lng: -95.9 };
      for (const [s, e, extra] of hit) {
        const a = A.from[e.j], z = A.from[e.j + 1]; let i = a, lo = -1, hi = -1; for (; i < z && A.num[i] < n; i++) if ((A.num[i] - n) % 2 === 0) lo = i; if (i < z && A.num[i] === n) lo = hi = i; else for (; i < z; i++) if ((A.num[i] - n) % 2 === 0) { hi = i; break; }
        const sure = lo === hi && lo >= 0; if (!sure && !(lo >= 0 && hi >= 0 && A.num[hi] - A.num[lo] <= 120)) continue; const f = sure ? 0 : (n - A.num[lo]) / (A.num[hi] - A.num[lo]), lat = (A.y[lo] + (A.y[hi] - A.y[lo]) * f) / 1e5, lng = (A.x[lo] + (A.x[hi] - A.x[lo]) * f) / 1e5, town = norm(e.c || Atlas.town(e.z)), want = (tail + ' ' + extra).trim();
        const d = far(lat, lng, ref.lat, ref.lng) / MI; R.push({ name: '', type: 'Address', address: Atlas.say(e, n), lat, lng, phone: '', website: '', hours: null, sure, mi: d, o: (sure ? 0 : 1000) + (zip && e.z !== zip ? 120 : 0) + (want && town && !town.startsWith(want) && !want.startsWith(town) ? 200 : 0) + (s === 2 ? 0 : 20) + d });
      }
      R.sort((a, b) => a.o - b.o); const seen = [], any = R.some(r => r.sure); return R.filter(r => (r.sure || !any) && !seen.some(s => far(s.lat, s.lng, r.lat, r.lng) < 60) && seen.push(r)).slice(0, max || 6);
    },
    cross(text, near) {
      const p = String(text).split(/\s*(?:&|\/|@|\+|\band\b|\bat\b|\bx\b)\s*/i).filter(Boolean); if (!C || p.length !== 2) return [];
      const side = t => { const w = cut(t.replace(/,.*$/, '')), road = /^(?:i|interstate|us|hwy|highway|ok|sh|state|route|rt)?[\s-]*(?:hwy|highway)?[\s-]*(\d+)$/i.exec(t.trim()), o = core(w), M = new Map(); if (!o.k) return M; C.K.forEach((s, i) => { let v = 0; if (s.k === o.k) v = 3; else if (s.k.startsWith(o.k + ' ') || (!/\d$/.test(o.k) && s.k.startsWith(o.k))) v = 2.5; else if (!/^\d+$/.test(o.k) && (' ' + s.k + ' ').includes(' ' + o.k + ' ')) v = 1; if (road && new RegExp('^(i|us|ok)-' + road[1] + '$').test(s.k)) v = Math.max(v, 2.4); if (v && sameWay(o.d, s.d)) M.set(i, v); }); return M; };
      const a = side(p[0]), b = side(p[1]), R = [], ref = near || { lat: 36.1, lng: -95.9 }; if (!a.size || !b.size) return []; const seen = new Set();
      for (const [i, v] of a) for (const k of C.at[i]) { const [s, t, lat, lng] = C.L[k], o = s === i ? t : s; if (!b.has(o) || seen.has(k)) continue; seen.add(k); R.push({ lat, lng, n: C.s[i] + ' & ' + C.s[o], v: v + b.get(o), mi: far(lat, lng, ref.lat, ref.lng) / MI }); }
      R.sort((x, y) => y.v - x.v || x.mi - y.mi); const out = []; for (const r of R) if (!out.some(o => far(o.lat, o.lng, r.lat, r.lng) < 160)) out.push(r); const best = out.length ? out[0].v : 0; return out.filter(r => r.v > best - 1.2).slice(0, 8).map(r => ({ name: r.n, type: 'Corner', corner: true, address: Atlas.near(r), lat: r.lat, lng: r.lng, phone: '', website: '', hours: null, mi: r.mi }));
    },
    near(p) { if (!P) return 'OK'; let low = Infinity, j = -1; for (let i = 0; i < P.size; i++) { if (!P.zip[P.z[i]]) continue; const d = Math.abs(P.y[i] / 1e5 - p.lat) + Math.abs(P.x[i] / 1e5 - p.lng) * 0.81; if (d < low) { low = d; j = i; } } return j < 0 ? 'OK' : [Atlas.town(P.zip[P.z[j]]) || P.cit[P.l[j]], 'OK ' + P.zip[P.z[j]]].filter(Boolean).join(', '); },
    // Nearest known word for anything misspelled
    spell(W) {
      if (!P.words) { const m = new Map(); for (const s of P.low) for (const w of s.trim().split(' ')) if (w.length > 3) m.set(w, (m.get(w) || 0) + 1); CON.forEach(c => c.w.forEach(w => m.set(w, (m.get(w) || 0) + 500))); P.words = m; }
      const gap = (a, b, top) => { let p = Array.from({ length: b.length + 1 }, (_, i) => i), o = p; for (let i = 1; i <= a.length; i++) { const c = [i]; let low = i; for (let j = 1; j <= b.length; j++) { c[j] = Math.min(p[j] + 1, c[j - 1] + 1, p[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) c[j] = Math.min(c[j], o[j - 2] + 1); if (c[j] < low) low = c[j]; } if (low > top) return 9; o = p; p = c; } return p[b.length]; };
      let hit = false; const out = W.map(w => { if (w.length < 4 || /\d/.test(w) || WORD.has(w) || (P.words.get(w) || 0) > 2) return w; const top = w.length > 6 ? 2 : 1; let best = null, low = -1; for (const [v, n] of P.words) { if (n < 2 || v[0] !== w[0] || Math.abs(v.length - w.length) > top) continue; const d = gap(w, v, top); if (d > top) continue; const s = 100 - d * 40 + Math.min(30, Math.log2(n) * 4); if (s > low) { low = s; best = v; } } if (!best || best === w) return w; hit = true; return best; }); return hit ? out.join(' ') : '';
    },
    find(text, near, max, again) {
      if (!P) return { list: [], total: 0 }; const q = norm(text); if (q.length < 2) return { list: [], total: 0 };
      if (!P.low) P.low = P.n.map(s => ' ' + norm(s) + ' '); if (!P.ct) P.ct = P.cats.map(k => ' ' + k.k.replace(/_/g, ' ') + ' '); if (!P.tt) P.tt = P.cit.map(s => ' ' + norm(s) + ' ');
      let W = q.replace(/\bwal mart\b/g, 'walmart').replace(/\b(quick|quik|quic|quick) ?trip\b/g, 'quiktrip').replace(/\bsams club\b/g, 'sams').replace(/\b(pet|dog|cat|animal)s? (stores?|shops?|suppl(y|ies)|food)\b/g, 'petstore').split(' ').filter((w, i, a) => a.indexOf(w) === i); const loose = W.filter(w => !LOOSE.has(w)); if (loose.length) W = loose; const ref = near || { lat: 36.1, lng: -95.9 }, last = W.length - 1, tel = /^\d{7,10}$/.test(E.digits(text)) && !/[a-z]/i.test(text) ? E.digits(text) : '';
      const T = W.map((w, i) => { let c = WORD.get(w); if (!c && i === last && w.length > 2) c = CON.find(x => x.w.some(y => y.startsWith(w))) || null; const stem = w.length > 4 ? w.replace(/(ies|es|s)$/, '') : w; return { w, c, head: ' ' + w, stem: ' ' + stem, cat: c ? P.cats.map(k => typeof c.c === 'function' ? c.c(k.k) : c.c.test(k.k)) : P.ct.map(s => w.length > 2 && s.includes(' ' + stem)), bad: c && c.not ? P.cats.map(k => c.not.test(k.k)) : null }; });
      const kinds = T.every(t => t.c), phrase = ' ' + q, tight = phrase + ' ', R = [];
      const scan = miss => { for (let i = 0; i < P.size; i++) {
        const name = P.low[i], c = P.c[i]; let s = 0, lost = 0;
        if (tel) { if (!P.p[i].includes(tel)) continue; s = 50; }
        else for (const t of T) { let v = 0; if (t.c) { if (t.cat[c]) v = 10; else if (t.c.n.test(name) && !(t.bad && t.bad[c])) v = 7; else if (!t.c.any && name.includes(t.head + ' ')) v = 3; } else if (name.includes(t.head)) v = name.includes(t.head + ' ') ? 12 : 9; else if (t.cat[c]) v = 8; else if (P.tt[P.l[i]].includes(t.head)) v = 4; else if (t.w.length > 2 && (' ' + P.a[i].toLowerCase()).includes(t.head)) v = 3; if (!v && ++lost > miss) break; s += v; }
        if (lost > miss || (miss && !s)) continue; if (+P.q[i] < 6) s -= 4; if (!P.a[i]) s -= 5; if (/ dvm /.test(name)) s -= 4; const mi = far(P.y[i] / 1e5, P.x[i] / 1e5, ref.lat, ref.lng) / MI; if (!kinds) { if (name === tight) s += 30; else if (name.startsWith(phrase)) s += 14; } else s = s > 6 * T.length ? 0 : -3; R.push([s - mi * (kinds ? 1 : 0.35) - lost * 25, i, mi]); } };
      scan(0); if (!R.length && !again) { const f = Atlas.spell(W); if (f) return Atlas.find(f, near, max, true); } if (!R.length && T.length > 1) scan(1);
      R.sort((a, b) => b[0] - a[0]); const out = [], seen = new Set(), door = new Set(); let total = 0; for (const [, i] of R) { if (/ dvm /.test(P.low[i]) && door.has(norm(P.a[i]))) continue; door.add(norm(P.a[i])); const k = P.p[i] && P.a[i] ? P.p[i] + P.a[i].slice(0, 6).toLowerCase() : P.low[i] + P.a[i].toLowerCase(); if (seen.has(k)) continue; seen.add(k); total++; if (out.length < (max || 40)) out.push(Atlas.item(i, ref)); } return { list: out, total };
    },
    // A town or a whole street by name
    area(text, near) {
      const q = norm(text).replace(/\b(ok|oklahoma)\b/g, '').trim(), R = [], ref = near || { lat: 36.1, lng: -95.9 }; if (q.length < 3) return R;
      if (P) { if (!P.tt) P.tt = P.cit.map(s => ' ' + norm(s) + ' '); const t = P.tt.indexOf(' ' + q + ' '); if (t >= 0) { const y = [], x = []; for (let i = 0; i < P.size; i++) if (P.l[i] === t) { y.push(P.y[i]); x.push(P.x[i]); } if (y.length > 5) { const m = v => v.sort((a, b) => a - b)[v.length >> 1] / 1e5, p = { lat: m(y), lng: m(x) }; R.push({ name: P.cit[t], type: 'Town', town: true, address: P.cit[t] + ', OK', lat: p.lat, lng: p.lng, phone: '', website: '', hours: null, mi: far(p.lat, p.lng, ref.lat, ref.lng) / MI }); } } }
      const w = cut(text), o = core(w), kind = w.some(x => KIND.has(x)) || /^\d+(st|nd|rd|th)\b/i.test(q.replace(/^(north|south|east|west|[nsew]) /, '')) || /^(i|us|ok)-\d+$/.test(o.k);
      if (C && o.k && !R.length && !q.split(' ').some(x => WORD.has(x))) { const H = []; C.K.forEach((s, i) => { if (!C.at[i].length || !(s.k === o.k || (s.k.startsWith(o.k + ' ') && KIND.has(s.k.slice(o.k.length + 1)))) || !sameWay(o.d, s.d)) return; let low = Infinity, g = null; for (const k of C.at[i]) { const L = C.L[k], d = far(L[2], L[3], ref.lat, ref.lng); if (d < low) { low = d; g = L; } } H.push([low, i, g]); });
        const seen = new Set(); for (const [d, i, g] of H.sort((a, b) => a[0] - b[0])) { if (R.length > 2) break; const at = Atlas.near({ lat: g[2], lng: g[3] }), t = at.replace(/ \d+$/, ''); if (seen.has(C.s[i] + t)) continue; seen.add(C.s[i] + t); R.push({ name: C.s[i], type: 'Street', street: true, weak: !kind, address: at, lat: g[2], lng: g[3], phone: '', website: '', hours: null, mi: d / MI }); } }
      return R;
    },
    // Everything at once, the way a map's search box works
    search(text, near, max) {
      const t = String(text).trim(), corner = Atlas.cross(t, near), num = /^\d+\s+\S/.test(t) && !corner.length ? Atlas.address(t, near, 6) : [], f = corner.length && corner[0].name ? { list: [], total: 0 } : Atlas.find(num.length && num[0].sure && /\b\d{5}\b|,/.test(t) ? '' : t, near, max);
      const some = num.some(n => n.sure) || !f.list.length ? num : [], area = corner.length || num.length ? [] : Atlas.area(t, near); return { list: corner.concat(some, area.filter(x => !x.weak), f.list.slice(0, 4), area.filter(x => x.weak), f.list.slice(4)), total: corner.length + some.length + area.length + f.total };
    },
    // Where this address really is: the exact door, and whether a listed place at the same address agrees
    exact(b) {
      if (!A || !b.address) return null; const hit = Atlas.address(b.address, b.lat == null ? null : b, 1)[0]; if (!hit || !hit.sure) return null; const m = /^(\d+)\s/.exec(b.address), nm = E.nameKey ? E.nameKey(b.name) : norm(b.name); let low = Infinity;
      for (let i = 0; i < P.size; i++) { if (Math.abs(P.y[i] / 1e5 - hit.lat) > 0.01 || Math.abs(P.x[i] / 1e5 - hit.lng) > 0.01 || !P.a[i].startsWith(m[1] + ' ')) continue; const d = far(P.y[i] / 1e5, P.x[i] / 1e5, hit.lat, hit.lng), same = (E.nameKey ? E.nameKey(P.n[i]) : norm(P.n[i])) === nm || (b.phone && P.p[i] === E.digits(b.phone)); if (same ? d < low : d < 60 && d < low) low = d; }
      return { lat: hit.lat, lng: hit.lng, address: hit.address, agree: low < 90 };
    }
  };
  window.Atlas = Atlas;
})();
