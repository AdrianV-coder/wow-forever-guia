#!/usr/bin/env python3
"""Genera talents.json (compacto) desde el export de talentsforever.com (CC BY 4.0).

Uso: python3 scripts/update-talents.py data.json
     (data.json se descarga de https://talentsforever.com/data.json)
Antes, ejecuta build-icons.py con el mismo data.json para tener los iconos.
Nombres en español: scripts/talent-names-es.json (traducción propia de la guía).
Descripciones en español: scripts/talent-desc-es.json. Las claves son las frases en inglés con
los números cambiados por {0}, {1}…; cada rango se rellena con sus propios números.
"""
import json, re, sys, os

CLASES = {'Warrior':'Guerrero','Paladin':'Paladín','Hunter':'Cazador','Rogue':'Pícaro','Priest':'Sacerdote',
          'Shaman':'Chamán','Mage':'Mago','Warlock':'Brujo','Druid':'Druida'}
here = os.path.dirname(os.path.abspath(__file__))
ES = json.load(open(os.path.join(here, 'talent-names-es.json'), encoding='utf-8'))
TREES = ES.pop('_trees')
ICONMAP = json.load(open(os.path.join(here, 'talent-icons.json')))
ICONS = ICONMAP['icons']
DESC = json.load(open(os.path.join(here, 'talent-desc-es.json'), encoding='utf-8'))
NUM = re.compile(r'\d+(?:\.\d+)?')
missing_desc = set()

def desc_es(text):
    nums = NUM.findall(text)
    i = iter(range(99))
    key = NUM.sub(lambda m: '{%d}' % next(i), text)
    if key not in DESC:
        missing_desc.add(key)
        return text
    # decimales con coma, como se escriben en español
    return norm(DESC[key].format(*[n.replace('.', ',') for n in nums]))

def norm(s):
    # la fuente corta líneas a mitad de frase: se juntan, pero se respetan párrafos y listas numeradas
    s = re.sub(r'\n\s*\n+', '\0', s)
    s = re.sub(r' *\n(?! ?\d) *', ' ', s)
    return re.sub(r' *\n +', '\n', s.replace('\0', '\n\n')).strip()

src = json.load(open(sys.argv[1], encoding='utf-8'))
out = {'attribution': src['attribution'], 'license': src['license'], 'generated': src['generated'], 'iconCols': ICONMAP['cols'], 'classes': []}
missing = set()
for en, es in CLASES.items():
    c = src['talents'][en]
    trees = []
    for tr in c['trees']:
        names = {t['name'] for t in tr['talents']}
        tal = []
        for t in tr['talents']:
            assert 1 <= t['row'] <= 7 and 1 <= t['col'] <= 4 and len(t['desc']) == t['max'], (en, t['name'])
            assert t.get('req') in (None, *names), (en, t['name'], t.get('req'))
            if t['name'] not in ES:
                missing.add(t['name'])
            x = {'n': ES.get(t['name'], t['name']), 'en': t['name'], 'm': t['max'], 'r': t['row'], 'c': t['col'], 'd': [desc_es(d) for d in t['desc']], 'i': ICONS.get(t['icon'], -1), '_den': [norm(d) for d in t['desc']]}
            if t.get('req'):
                x['q'] = ES.get(t['req'], t['req'])
                x['_qen'] = t['req']
            tal.append(x)
        trees.append({'name': TREES.get(tr['name'], tr['name']), 'i': ICONS.get(tr['icon'], -1), 'talents': tal, '_en': tr['name']})
    out['classes'].append({'id': en.lower(), 'name': es, 'source': c.get('source', ''), 'trees': trees, '_en': en})

def check_build(c, pts, limit=51, exact=True):
    """Reglas del juego: rango máximo, 5 puntos por fila, flechas al máximo y 51 puntos."""
    n = sum(map(sum, pts))
    assert n == limit if exact else n <= limit, '%d puntos (límite %d)' % (n, limit)
    for tr, p in zip(c['trees'], pts):
        for j, t in enumerate(tr['talents']):
            if not p[j]:
                continue
            assert p[j] <= t['m'], 'rango > máximo en ' + t['en']
            above = sum(p[k] for k, u in enumerate(tr['talents']) if u['r'] < t['r'])
            assert above >= (t['r'] - 1) * 5, 'fila sin puntos suficientes: ' + t['en']
            if t.get('q'):
                k = [u['n'] for u in tr['talents']].index(t['q'])
                assert p[k] == tr['talents'][k]['m'], 'flecha incompleta: ' + t['en']

# Builds recomendadas (scripts/builds.json): reparto por nombre en inglés -> código por posición
BUILDS = json.load(open(os.path.join(here, 'builds.json'), encoding='utf-8'))
for c in out['classes']:
    c['builds'] = []
    for b in BUILDS['classes'].get(c['id'], []):
        pts = [[b['talents'].get(t['en'], 0) for t in tr['talents']] for tr in c['trees']]
        unknown = set(b['talents']) - {t['en'] for tr in c['trees'] for t in tr['talents']}
        if unknown:
            raise SystemExit('Build «%s» (%s): talentos que ya no existen: %s' % (b['name'], c['id'], ', '.join(sorted(unknown))))
        try:
            check_build(c, pts)
        except AssertionError as e:
            raise SystemExit('Build «%s» (%s) no cumple las reglas: %s' % (b['name'], c['id'], e))
        code = '-'.join(''.join(map(str, p)) for p in pts)
        x = {'n': b['name'], 't': b['type'], 'url': b['url'], 'code': code, '_nen': b['name_en']}
        if b.get('steps'):
            # orden por nivel: cada paso cumple las reglas con, como mucho, nivel - 9 puntos
            for lvl, sc in b['steps']:
                sp = [[int(d) for d in part] for part in sc.split('-')]
                if [len(p) for p in sp] != [len(tr['talents']) for tr in c['trees']]:
                    raise SystemExit('Build «%s» (%s): el paso de nivel %d no encaja con los talentos actuales' % (b['name'], c['id'], lvl))
                try:
                    check_build(c, sp, lvl - 9, exact=False)
                except AssertionError as e:
                    raise SystemExit('Build «%s» (%s), nivel %d: %s' % (b['name'], c['id'], lvl, e))
            if b['steps'][-1][1] != code:
                raise SystemExit('Build «%s» (%s): el último paso no es la build final' % (b['name'], c['id']))
            x['s'] = b['steps']
        c['builds'].append(x)
out['buildsSource'] = BUILDS['source']

if missing:
    raise SystemExit('Faltan traducciones en talent-names-es.json: ' + ', '.join(sorted(missing)))
if missing_desc:
    raise SystemExit('Faltan descripciones en talent-desc-es.json:\n' + '\n'.join(sorted(missing_desc)))
# los requisitos (q) se resuelven por nombre: dos talentos de un mismo árbol no pueden compartir traducción
for c in out['classes']:
    for tr in c['trees']:
        ns = [t['n'] for t in tr['talents']]
        assert len(ns) == len(set(ns)), (c['id'], tr['name'], 'nombres repetidos')
# Versión inglesa (talents.en.json) para la página en inglés: nombres y textos originales de la fuente
import copy
en = copy.deepcopy(out)
for c in en['classes']:
    c['name'] = c['_en']
    for tr in c['trees']:
        tr['name'] = tr['_en']
        for t in tr['talents']:
            t['n'], t['d'] = t['en'], t['_den']
            if 'q' in t:
                t['q'] = t['_qen']
    for b in c['builds']:
        b['n'] = b['_nen']
def strip(o):
    if isinstance(o, dict):
        return {k: strip(v) for k, v in o.items() if not k.startswith('_')}
    return [strip(v) for v in o] if isinstance(o, list) else o
for data, name in [(out, 'talents.json'), (en, 'talents.en.json')]:
    json.dump(strip(data), open(os.path.join(here, '..', name), 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
dst = os.path.join(here, '..', 'talents.json')
sin_icono = sum(1 for c in out['classes'] for tr in c['trees'] for t in tr['talents'] if t['i'] < 0)
print('OK', sum(len(t['talents']) for c in out['classes'] for t in c['trees']), 'talentos,', sin_icono, 'sin icono,', os.path.getsize(dst), 'bytes')
