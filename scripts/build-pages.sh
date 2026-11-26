#!/usr/bin/env bash
# Genera _site/index.html para GitHub Pages a partir de index.html (formato artifact).
# El visor de artifacts añade por su cuenta doctype, charset, viewport y el render de
# diagramas Mermaid; aquí se añaden a mano para que la página funcione en cualquier web.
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
<script type="module">
import mermaid from 'https://cdn.jsdelivr.net/npm/mermaid@10.9.1/dist/mermaid.esm.min.mjs';
mermaid.initialize({startOnLoad:true,theme:matchMedia('(prefers-color-scheme: dark)').matches?'dark':'default'});
</script>
</html>
TAIL
} > _site/index.html
cp talents.json _site/
touch _site/.nojekyll
grep -q '<meta charset="utf-8">' _site/index.html  # comprobación mínima del resultado
echo "OK: _site/index.html ($(wc -c < _site/index.html) bytes)"
