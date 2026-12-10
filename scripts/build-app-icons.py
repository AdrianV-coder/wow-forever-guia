#!/usr/bin/env python3
"""Genera icon-192.png e icon-512.png (escudo del logo en dorado sobre azul noche) para instalar la web."""
import os
from PIL import Image, ImageDraw

root = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
for size in (192, 512):
    img = Image.new('RGB', (size, size), (10, 16, 22))
    d = ImageDraw.Draw(img)
    s = size / 220  # el escudo del logo está dibujado en una caja de 200x220
    off = (size - 200 * s) / 2
    P = lambda pts: [(off + x * s, y * s) for x, y in pts]
    shield = P([(100, 14), (180, 44), (180, 102), (166, 150), (100, 206), (34, 150), (20, 102), (20, 44)])
    w = max(4, int(14 * s))
    d.line(shield + [shield[0]], fill=(232, 184, 90), width=w, joint='curve')
    d.line(P([(62, 70), (100, 162), (138, 70)]), fill=(232, 184, 90), width=w, joint='curve')
    img.save(os.path.join(root, 'icon-%d.png' % size), optimize=True)
print('OK')
