#!/usr/bin/env bash
# Genera _site/index.html para GitHub Pages a partir de index.html (formato artifact).
# El visor de artifacts añade por su cuenta doctype, charset y viewport; aquí se añaden
# a mano para que la página funcione en cualquier web.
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
HEAD
  cat index.html
  cat <<'TAIL'
</html>
TAIL
} > _site/index.html
cp talents.json talent-icons.webp _site/
touch _site/.nojekyll
grep -q '<meta charset="utf-8">' _site/index.html  # comprobación mínima del resultado
echo "OK: _site/index.html ($(wc -c < _site/index.html) bytes)"
