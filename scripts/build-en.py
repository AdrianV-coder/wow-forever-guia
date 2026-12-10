#!/usr/bin/env python3
"""Genera la página en inglés a partir de index.html y scripts/en.json (español -> inglés).

Uso: python3 scripts/build-en.py SALIDA.html      escribe la página inglesa (formato artifact, sin doctype)
     python3 scripts/build-en.py --missing         lista en JSON, una por línea, las frases sin traducir
Traduce: texto visible, atributos legibles y cadenas entre comillas simples del script.
No traduce: <pre> (macros del cliente en español), <style> y el resto del código.
"""
import json, os, re, sys

here = os.path.dirname(os.path.abspath(__file__))
SRC = open(os.path.join(here, '..', 'index.html'), encoding='utf-8').read()
path = os.path.join(here, 'en.json')
EN = json.load(open(path, encoding='utf-8')) if os.path.exists(path) else {}
ATTRS = ('placeholder', 'aria-label', 'title', 'data-title', 'label', 'data-label', 'alt')
WORD = re.compile(r'[A-Za-zÁÉÍÓÚÑáéíóúñ]{2}')
missing = []

def tr(text):
    """Traduce el texto sin espacios de los bordes; conserva esos espacios."""
    core = text.strip()
    if not WORD.search(core) and core not in ('o', 'y'):  # «o» e «y» sueltas entre negritas
        return text
    if core not in EN:
        missing.append(core)
        return text
    i = text.index(core)
    return text[:i] + EN[core] + text[i + len(core):]

def js_esc(s):
    return re.sub(r"(?<!\\)'", "\\\\'", s)  # el inglés lleva apóstrofos (don't): escaparlos dentro de '...'

def js_literals(code):
    # cadenas '...' con texto para personas (no selectores, claves ni código); las que llevan HTML se traducen como HTML
    def sub(m):
        v = m.group(1)
        if re.search(r'</?[a-z][^>]*>', v):
            return "'" + js_esc(html_tr(v)) + "'"
        human = (' ' in v and re.search(r'[a-záéíóúñ]{3}', v, re.I)) or re.search(r'[áéíóúñ¿¡]', v) or v in EN
        if not human or re.search(r'[#.\[\]_=">*~+]', v) and re.match(r'^[#.\[\]a-z0-9_:\-=" ()>*,~+]+$', v):
            return m.group(0)
        return "'" + js_esc(tr(v)) + "'"
    return re.sub(r"'((?:[^'\\\n]|\\.)*)'", sub, code)

def attr(m):
    name, q, val = m.group(1), m.group(2), m.group(3)
    return '%s=%s%s%s' % (name, q, tr(val) if name in ATTRS else val, q)

def html_tr(src):
    out, pos, skip = [], 0, None
    tags = re.compile(r'<(/?)([a-zA-Z0-9]+)([^>]*)>')
    while True:
        m = tags.search(src, pos)
        if not m:
            break
        text = src[pos:m.start()]
        out.append(text if skip or not text.strip() else tr(text))
        close, tag = m.group(1), m.group(2).lower()
        tagtext = m.group(0)
        if not close:
            tagtext = re.sub(r'([a-zA-Z-]+)=(["\'])(.*?)\2', attr, tagtext)
        out.append(tagtext)
        pos = m.end()
        if not close and tag == 'script':
            # el código entero de una vez: sus cadenas llevan etiquetas HTML que no deben cortarlo
            end = src.index('</script>', pos)
            out.append(js_literals(src[pos:end]))
            pos = end
        elif not close and tag in ('style', 'pre'):
            skip = tag
        elif close and tag == skip:
            skip = None
    out.append(src[pos:] if skip else tr(src[pos:]) if src[pos:].strip() else src[pos:])
    return ''.join(out)

html = html_tr(SRC)

# Enlace de idioma y datos de la calculadora en inglés
lang_es = '<a class="langl" href="en.html" hreflang="en" lang="en" aria-label="English" title="English">EN</a>'
assert html.count(lang_es) == 1, 'falta el enlace EN en index.html'
html = html.replace(lang_es, '<a class="langl" href="./" hreflang="es" lang="es" aria-label="Español" title="Español">ES</a>')
html = html.replace("fetch('talents.json')", "fetch('talents.en.json')")
html = html.replace("'es-ES'", "'en-GB'").replace("' o · '", "' g · '").replace("+' o'", "+' g'")
html = html.replace('<html lang="es">', '<html lang="en">')
# en inglés el nombre del talento ya es el del cliente: sin repetirlo entre paréntesis
old = """ <span style="color:var(--muted)">('+esc(t.en)+')</span>"""
assert html.count(old) == 1, 'cambió el detalle de talento en index.html'
html = html.replace(old, '')

if sys.argv[1:] == ['--missing']:
    seen = []
    for x in missing:
        if x not in seen:
            seen.append(x)
    print('\n'.join(json.dumps(x, ensure_ascii=False) for x in seen))
    sys.exit(0)
if missing:
    raise SystemExit('Faltan %d traducciones en scripts/en.json (python3 scripts/build-en.py --missing)' % len(set(missing)))
open(sys.argv[1], 'w', encoding='utf-8').write(html)
print('OK', sys.argv[1], len(html), 'bytes')
