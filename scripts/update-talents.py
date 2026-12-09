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
    s = DESC[key].format(*[n.replace('.', ',') for n in nums])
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
            x = {'n': ES.get(t['name'], t['name']), 'en': t['name'], 'm': t['max'], 'r': t['row'], 'c': t['col'], 'd': [desc_es(d) for d in t['desc']], 'i': ICONS.get(t['icon'], -1)}
            if t.get('req'):
                x['q'] = ES.get(t['req'], t['req'])
            tal.append(x)
        trees.append({'name': TREES.get(tr['name'], tr['name']), 'i': ICONS.get(tr['icon'], -1), 'talents': tal})
    out['classes'].append({'id': en.lower(), 'name': es, 'source': c.get('source', ''), 'trees': trees})

if missing:
    raise SystemExit('Faltan traducciones en talent-names-es.json: ' + ', '.join(sorted(missing)))
if missing_desc:
    raise SystemExit('Faltan descripciones en talent-desc-es.json:\n' + '\n'.join(sorted(missing_desc)))
# los requisitos (q) se resuelven por nombre: dos talentos de un mismo árbol no pueden compartir traducción
for c in out['classes']:
    for tr in c['trees']:
        ns = [t['n'] for t in tr['talents']]
        assert len(ns) == len(set(ns)), (c['id'], tr['name'], 'nombres repetidos')
dst = os.path.join(here, '..', 'talents.json')
json.dump(out, open(dst, 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
sin_icono = sum(1 for c in out['classes'] for tr in c['trees'] for t in tr['talents'] if t['i'] < 0)
print('OK', sum(len(t['talents']) for c in out['classes'] for t in c['trees']), 'talentos,', sin_icono, 'sin icono,', os.path.getsize(dst), 'bytes')
