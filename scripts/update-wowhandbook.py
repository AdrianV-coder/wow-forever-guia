#!/usr/bin/env python3
"""Genera gear.json (equipo pre-banda de nivel 60), professions.json (rutas 1-300) y consumables.json
(consumibles de banda por rol) desde wowhandbook.com.

Uso: python3 scripts/update-wowhandbook.py      (necesita acceso a wowhandbook.com)
Datos: wowhandbook.com, citado en la página.
"""
import json, os, re, urllib.request

CLASSES = ['warrior', 'paladin', 'hunter', 'rogue', 'priest', 'shaman', 'mage', 'warlock', 'druid']
PROFS = ['alchemy', 'blacksmithing', 'enchanting', 'engineering', 'leatherworking', 'tailoring']
root = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')

def get(path):
    req = urllib.request.Request('https://wowhandbook.com' + path, headers={'User-Agent': 'Mozilla/5.0'})
    return urllib.request.urlopen(req, timeout=60).read().decode('utf-8', 'replace')

def script_json(h, sid):
    return json.loads(re.search(r'<script type="application/json" id="%s"[^>]*>(.*?)</script>' % sid, h, re.S).group(1))

# Equipo: listas «sin profesiones» de la sección «Level 60 Pre-Raid BiS (PvE)», por especialización y facción
gear = {}
for c in CLASSES:
    h = get('/bis/%s/' % c)
    db = script_json(h, 'item-data')
    a = h.find('Level 60 Pre-Raid BiS (PvE)</h2>')
    assert a > 0, c
    seg = h[a:h.find('<h2', a + 10)]
    specs = {}
    for m in re.finditer(r'<div class="bis-faction-block" data-for-faction="([a-z]+)" data-for-spec="([a-z-]+)" data-for-prof="none">.*?<script type="application/json" data-gear>(.*?)</script>', seg, re.S):
        fac, spec, g = m.groups()
        g = json.loads(g)
        specs.setdefault(spec, {})[fac] = [[label, db[str(iid)]['name'], db[str(iid)].get('quality', ''), g['i'][str(iid)][2], g['i'][str(iid)][3]]
                                           for _, iid, label in g['c'] if iid]
    assert specs, c
    gear[c] = specs

# Profesiones: ruta fija 1-300 con recetas y materiales
profs = {}
for p in PROFS:
    h = get('/professions/%s/' % p)
    d = script_json(h, 'lr-data')
    names = {k: v['name'] for k, v in script_json(h, 'item-data').items()}
    R = {r['id']: r for r in d['recipes']}
    steps = [[s['from'], s['to'], s['crafts'], R[s['recipe']]['name'], [[names[str(i)], q] for i, q in R[s['recipe']]['reagents']]] for s in d['fixed']]
    assert steps[0][0] == 1 and steps[-1][1] == 300, p
    assert all(a[1] == b[0] for a, b in zip(steps, steps[1:])), p + ': la ruta tiene huecos'
    profs[p] = steps

def parse_items(js):
    """Lista de consumibles del planificador (literal JS con claves sin comillas y cadenas `...`) a Python."""
    a = js.index('t=[{') + 2
    b = js.index('];function n(', a) + 1
    src, out, i = js[a:b], [], 0
    while i < len(src):
        if src[i] == '`':
            j = src.index('`', i + 1)
            out.append(json.dumps(src[i + 1:j])); i = j + 1
        else:
            j = src.find('`', i); j = len(src) if j < 0 else j
            out.append(re.sub(r'([{,])([A-Za-z_]\w*):', r'\1"\2":', src[i:j]).replace('!0', 'true').replace('!1', 'false')); i = j
    return json.loads(''.join(out))
# Consumibles: datos del planificador de bandas (su script lleva la lista y las reglas de cantidad)
h = get('/raids/consumables/')
names = {k: v['name'] for k, v in script_json(h, 'rcp-data')['items'].items()}
js = get(re.search(r'src="(/_astro/RaidConsumablesPlanner[^"]+\.js)"', h).group(1))
ES = json.load(open(os.path.join(root, 'scripts', 'consumables-es.json'), encoding='utf-8'))
lack = [t[k] for t in parse_items(js) for k in ('effectEn', 'noteEn') if t.get(k) and t[k] not in ES]
assert not lack, 'Faltan en scripts/consumables-es.json: %s' % lack
cons = [{'n': names[str(t['id'])], 'c': t['category'], 'd': t['durationMin'], 'r': t['roles'], 't': t['tier'], 'raids': t.get('raids'),
         'ph': t.get('perHour'), 'mq': t.get('minQty'), 'new': t['isNew'],
         'fx': [ES[t['effectEn']], t['effectEn']], 'nt': [ES[t['noteEn']], t['noteEn']] if t.get('noteEn') else None} for t in parse_items(js)]

for name, data in [('gear.json', gear), ('professions.json', profs), ('consumables.json', cons)]:
    json.dump(data, open(os.path.join(root, name), 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
print('OK', sum(len(f) for c in gear.values() for s in c.values() for f in s.values()), 'piezas,',
      sum(len(v) for v in profs.values()), 'pasos de profesión,', len(cons), 'consumibles')
