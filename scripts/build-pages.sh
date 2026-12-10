#!/usr/bin/env bash
# Genera _site/index.html para GitHub Pages a partir de index.html (formato artifact).
# El visor de artifacts añade por su cuenta doctype, charset y viewport; aquí se añaden
# a mano para que la página funcione en cualquier web, junto con el manifiesto de la app
# instalable (solo en la web: en el artifact esos archivos no existen).
set -euo pipefail
cd "$(dirname "$0")/.."
mkdir -p _site
{
  cat <<'HEAD'
<!doctype html>
<html lang="es">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<style>[hidden]{display:none!important}img{max-width:100%}</style>
<link rel="manifest" href="manifest.webmanifest">
<meta name="theme-color" content="#0a1016">
<link rel="apple-touch-icon" href="icon-192.png">
HEAD
  cat index.html
  cat <<'TAIL'
</html>
TAIL
} > _site/index.html
cp talents.json talent-icons.webp manifest.webmanifest sw.js icon-192.png icon-512.png _site/
touch _site/.nojekyll
grep -q '<meta charset="utf-8">' _site/index.html  # comprobación mínima del resultado
echo "OK: _site/index.html ($(wc -c < _site/index.html) bytes)"
