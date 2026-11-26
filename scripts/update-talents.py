#!/usr/bin/env python3
"""Genera talents.json (compacto) desde el export de talentsforever.com (CC BY 4.0).

Uso: python3 scripts/update-talents.py data.json
     (data.json se descarga de https://talentsforever.com/data.json)
"""
import json, sys, os

CLASES = {'Warrior':'Guerrero','Paladin':'Paladín','Hunter':'Cazador','Rogue':'Pícaro','Priest':'Sacerdote',
          'Shaman':'Chamán','Mage':'Mago','Warlock':'Brujo','Druid':'Druida'}

src = json.load(open(sys.argv[1], encoding='utf-8'))
out = {'attribution': src['attribution'], 'license': src['license'], 'generated': src['generated'], 'classes': []}
for en, es in CLASES.items():
    c = src['talents'][en]
    trees = []
    for tr in c['trees']:
        names = {t['name'] for t in tr['talents']}
        tal = []
        for t in tr['talents']:
            assert 1 <= t['row'] <= 7 and 1 <= t['col'] <= 4 and len(t['desc']) == t['max'], (en, t['name'])
            assert t.get('req') in (None, *names), (en, t['name'], t.get('req'))
            x = {'n': t['name'], 'm': t['max'], 'r': t['row'], 'c': t['col'], 'd': t['desc']}
            if t.get('req'): x['q'] = t['req']
            tal.append(x)
        trees.append({'name': tr['name'], 'talents': tal})
    out['classes'].append({'id': en.lower(), 'name': es, 'source': c.get('source', ''), 'trees': trees})

dst = os.path.join(os.path.dirname(__file__), '..', 'talents.json')
json.dump(out, open(dst, 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
print('OK', sum(len(t['talents']) for c in out['classes'] for t in c['trees']), 'talentos,', os.path.getsize(dst), 'bytes')
