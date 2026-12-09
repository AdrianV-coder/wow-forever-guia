#!/usr/bin/env python3
"""Genera talent-icons.webp (todos los iconos de talentos en una sola imagen) y
scripts/talent-icons.json (icono -> posición) desde el export de talentsforever.com.

Uso: python3 scripts/build-icons.py data.json
Necesita Pillow y acceso a wow.zamimg.com. Después, ejecuta update-talents.py.
"""
import io, json, os, sys, urllib.request
from PIL import Image

SIZE, COLS = 36, 20
URL = 'https://wow.zamimg.com/images/wow/icons/medium/%s.jpg'
here = os.path.dirname(os.path.abspath(__file__))

src = json.load(open(sys.argv[1], encoding='utf-8'))
names = []
for c in src['talents'].values():
    for tr in c['trees']:
        for icon in [tr['icon']] + [t['icon'] for t in tr['talents']]:
            if icon not in names:
                names.append(icon)

rows = -(-len(names) // COLS)
sheet = Image.new('RGB', (COLS * SIZE, rows * SIZE), (20, 28, 36))
index = {}
for i, name in enumerate(names):
    req = urllib.request.Request(URL % name.lower(), headers={'User-Agent': 'Mozilla/5.0'})
    try:
        img = Image.open(io.BytesIO(urllib.request.urlopen(req, timeout=30).read())).convert('RGB')
    except Exception as e:  # un icono que falte no debe tirar el resto: queda una casilla vacía
        print('AVISO: sin icono', name, e)
        continue
    sheet.paste(img.resize((SIZE, SIZE)), ((i % COLS) * SIZE, (i // COLS) * SIZE))
    index[name] = i

sheet.save(os.path.join(here, '..', 'talent-icons.webp'), 'WEBP', quality=82, method=6)
json.dump({'size': SIZE, 'cols': COLS, 'icons': index}, open(os.path.join(here, 'talent-icons.json'), 'w'), indent=0)
print('OK', len(index), 'de', len(names), 'iconos,', os.path.getsize(os.path.join(here, '..', 'talent-icons.webp')), 'bytes')
