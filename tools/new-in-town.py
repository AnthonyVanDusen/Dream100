"""Compares two monthly releases of the open map (Overture Maps, places) inside the 45 minutes around Tulsa.
Writes new-in-town.json for the website and tools/known.json, the list of everything already seen."""
import datetime, json, os, re, sys, traceback, urllib.request
import xml.etree.ElementTree as ET

BOX = dict(s=35.55, n=36.80, w=-96.62, e=-95.12)
KINDS = {'veterinarian': 'Vet', 'veterinary_care': 'Vet', 'animal_hospital': 'Vet', 'emergency_pet_hospital': 'Vet',
         'pet_groomer': 'Groomer', 'pet_grooming': 'Groomer', 'pet_store': 'Pet store', 'pet_boarding': 'Boarding', 'pet_daycare': 'Boarding'}
HOST = 'https://overturemaps-us-west-2.s3.us-west-2.amazonaws.com'
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT, KNOWN, LOG = (os.path.join(ROOT, p) for p in ('new-in-town.json', 'tools/known.json', 'tools/last-run.txt'))
lines = []


def say(*a):
    t = ' '.join(str(x) for x in a); print(t, flush=True); lines.append(t[:1500])


def load(p, d):
    try:
        with open(p, encoding='utf8') as f: return json.load(f)
    except (OSError, ValueError): return d


def dump(p, o):
    with open(p, 'w', encoding='utf8') as f: json.dump(o, f, ensure_ascii=False, separators=(',', ':'))


def releases():
    x = ET.fromstring(urllib.request.urlopen(HOST + '/?list-type=2&prefix=release/&delimiter=/', timeout=60).read())
    return sorted(m for m in (re.match(r'release/(\d{4}-\d\d-\d\d\.\d+)/', e.text or '') and e.text.split('/')[1] for e in x.iter() if e.tag.endswith('Prefix')) if m)


def read(rel):
    import duckdb
    db = duckdb.connect(); db.execute("install httpfs; load httpfs; set s3_region='us-west-2';")
    src = "read_parquet('s3://overturemaps-us-west-2/release/%s/theme=places/type=place/*', hive_partitioning=1)" % rel
    cols = {r[0]: r[1] for r in db.execute('describe select * from ' + src).fetchall()}
    say(rel, 'columns', list(cols))
    kind = [c for c in ("taxonomy.primary" if 'primary' in cols.get('taxonomy', '') else '', "categories.primary" if 'primary' in cols.get('categories', '') else '', 'basic_category' if 'basic_category' in cols else '') if c]
    also = [c for c in ("taxonomy.alternates" if 'alternates' in cols.get('taxonomy', '') else '', "categories.alternate" if 'alternate' in cols.get('categories', '') else '') if c]
    K = ','.join("'%s'" % k for k in KINDS)
    want = ' or '.join(['%s in (%s)' % (c, K) for c in kind] + ['list_has_any(%s, [%s])' % (c, K) for c in also])
    q = """select id, names.primary, %s, %s, confidence, %s, addresses, phones, websites, bbox.ymin, bbox.xmin from %s
      where bbox.xmin > %f and bbox.xmin < %f and bbox.ymin > %f and bbox.ymin < %f and (%s)""" % (
        '[' + ','.join('cast(%s as varchar)' % c for c in kind) + ']', ('list_concat(' + ','.join("coalesce(cast(%s as varchar[]), [])" % c for c in also) + ')') if len(also) == 2 else ("coalesce(cast(%s as varchar[]), [])" % also[0] if also else '[]'),
        'cast(operating_status as varchar)' if 'operating_status' in cols else "''", src, BOX['w'], BOX['e'], BOX['s'], BOX['n'], want)
    out = []
    for i, n, k, alt, conf, status, ad, ph, web, y, x in db.execute(q).fetchall():
        a = (ad or [{}])[0] or {}
        t = next((KINDS[c] for c in k if c in KINDS), None)
        sure = t is not None
        t = t or next((KINDS[c] for c in alt or [] if c in KINDS), None)
        if n and t: out.append(dict(id=i, n=n.strip(), t=t, sure=sure, c=round(conf or 0, 2), st=status or '', a=(a.get('freeform') or '').strip(), l=(a.get('locality') or '').strip(), z=(a.get('postcode') or '')[:5], p=re.sub(r'\D', '', (ph or [''])[0] or '')[-10:], w=(web or [''])[0] or '', lat=round(y, 5), lng=round(x, 5)))
    say(rel, 'pet places', len(out)); return out


key = lambda s: re.sub(r'[^a-z0-9]', '', re.sub(r'\b(the|and|of|inc|llc|hospital|clinic|animal|veterinary|vet|pet|grooming|tulsa|ok)\b', '', s.lower().replace("'", '')))
door = lambda a: (re.match(r'(\d+)\s', a) or ['', ''])[1]
near = lambda a, b, d: abs(a['lat'] - b['lat']) * 111 < d and abs(a['lng'] - b['lng']) * 90 < d


LIKE = {'Vet': r"vet|animal|\bpet|dvm|clinic|hospital|equine|paw|\bcat|\bdog", 'Pet store': r"\bpet|paw|\bdog|\bcats?\b|feed|suppl|aqua|fish|reef|axolotl|wag|animal|tractor|critter|bird|reptile"}
BREED = r"kennel|shepherd|pupp(y|ies)|doodle|golden|dachshund|aussie|gun dog|retriever|bulldog|\branch$|equestrian|horses?\b|jersey|k-?9|train"


def doubt(r):  # the map sometimes files breeders and farms under vets and pet stores; the website lists those apart
    n = r['n'].lower()
    return r['t'] in LIKE and (not re.search(LIKE[r['t']], n) or (r['t'] == 'Pet store' and bool(re.search(BREED, n))))


def fresh(now, known):
    ids = {k['id'] for k in known}; tel = {k['p'] for k in known if k['p']}; got = []
    for r in now:
        if r['id'] in ids or (r['p'] and r['p'] in tel) or not r['sure'] or r['c'] < 0.55 or 'closed' in r['st'] or not r['a']: continue
        if any(near(r, k, 1.2) and (key(r['n']) == key(k['n']) or (key(r['n']) and key(k['n']) and (key(r['n']) in key(k['n']) or key(k['n']) in key(r['n'])))) for k in known): continue
        if any(near(r, k, .15) and door(r['a']) and door(r['a']) == door(k['a']) and r['t'] == k['t'] for k in known): continue
        if any(g['n'].lower() == r['n'].lower() and near(r, g, 1.2) for g in got): continue
        got.append(r)
    return got


def main():
    today = datetime.date.today().isoformat(); R = releases(); say('releases', R)
    site, known = load(OUT, {'batches': []}), load(KNOWN, [])
    new = R[-1]; old = site.get('release') or (R[-2] if len(R) > 1 else '')
    if site.get('release') == new:
        say('nothing newer than', new); site['checked'] = today; dump(OUT, site); return
    if not known and old: known = read(old)
    now = read(new); got = fresh(now, known); say('new since', old, ':', len(got))
    for g in got: say('  ', '?' if doubt(g) else ' ', g['t'], '|', g['n'], '|', g['a'], '|', g['l'], '|', g['c'])
    have = {k['id'] for k in known}; known += [r for r in now if r['id'] not in have]
    site['batches'] = [dict(release=new, before=old, at=today, list=[{k: g[k] for k in ('id', 'n', 't', 'a', 'l', 'z', 'p', 'w', 'lat', 'lng')} | ({'q': 1} if doubt(g) else {}) for g in got])] + site['batches'][:5]
    site.update(release=new, checked=today); dump(OUT, site); dump(KNOWN, [{k: r[k] for k in ('id', 'n', 't', 'p', 'a', 'lat', 'lng')} for r in known])


try: main()
except Exception:
    say(traceback.format_exc()); code = 1
else: code = 0
with open(LOG, 'w', encoding='utf8') as f: f.write('\n'.join(lines) + '\n')
if code and os.environ.get('GITHUB_EVENT_NAME') == 'push': code = 0  # keep the log so it can be read
sys.exit(code)
