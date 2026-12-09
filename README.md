# Guía de WoW Forever

Guía en español de *World of Warcraft: Forever* para aprender a jugar: primeros pasos, clases, calculadora de talentos, ruta del 1 al 60, mazmorras, bandas, profesiones, oro, PvP, macros y más.

- Web: https://adrianv-coder.github.io/wow-forever-guia/
- Artifact de Claude: https://claude.ai/artifact/UgGHFCmNTKBcu3ci7c3G7s

## Estructura

| Archivo | Qué es |
|---------|--------|
| `index.html` | La guía entera (HTML, CSS y JS en línea). Única fuente de la página. Portada y 7 vistas por hash (`#empezar`, `#personaje`, `#mundo`, `#contenido`, `#economia`, `#jcj`, `#comunidad`); el hash de una sección (`#calculadora`) abre su vista. |
| `talents.json` | Talentos de las 9 clases para la calculadora (nombres en español, original en inglés e icono). |
| `talent-icons.webp` | Iconos de los talentos en una sola imagen. |
| `scripts/build-pages.sh` | Genera `_site/` para GitHub Pages (añade doctype, charset y viewport). |
| `scripts/update-talents.py` | Regenera `talents.json` desde talentsforever.com. |
| `scripts/build-icons.py` | Descarga los iconos de wow.zamimg.com y genera `talent-icons.webp` y `scripts/talent-icons.json`. |
| `scripts/talent-names-es.json` | Traducción propia de los nombres de talentos y árboles (inglés → español). |
| `scripts/talent-desc-es.json` | Traducción propia de las descripciones: frase en inglés con huecos `{0}`, `{1}`… → frase en español con los mismos huecos. |
| `.github/workflows/pages.yml` | Publica la web en GitHub Pages en cada push a `main`. |

## Cómo trabajar

1. Edita `index.html`.
2. Prueba en local: `./scripts/build-pages.sh` y sirve la carpeta (`cd _site && python3 -m http.server`). La calculadora necesita servidor: no carga abriendo el archivo directamente.
3. Haz push a `main`: la web se publica sola.
4. Vuelve a publicar el artifact de Claude con `index.html`, y `talents.json` y `talent-icons.webp` como archivos adjuntos.

Actualizar talentos: descarga https://talentsforever.com/data.json, ejecuta `python3 scripts/build-icons.py data.json` (necesita acceso a wow.zamimg.com) y después `python3 scripts/update-talents.py data.json`. Si un talento o una descripción nuevos no tienen traducción, el script se para y dice cuál: añádelo a `scripts/talent-names-es.json` o `scripts/talent-desc-es.json`.

## Mejoras

| # | Mejora | Dónde | Estado |
|---|--------|-------|--------|
| 1 | Explorador de bandas: ficha de Barrow Deeps, Hyjal Summit y Onyxia, con jefes marcables y barra de progreso | Bandas (`#contenido`) | Hecho |
| 2 | Hotfixes del 1, 4 y 8 de diciembre, con notas en el cazador y sus mascotas | Últimos parches, Clases, Mascotas | Hecho |
| 3 | «Mi personaje»: clase, facción y nivel se aplican a toda la guía y muestran lo que te toca ahora | Portada | Hecho |
| 4 | Interruptor de tema claro/oscuro (solo en la web; el visor de artifacts tiene el suyo) | Barra superior | Hecho |
| 5 | Datos revisados a 9 de diciembre e historial de la guía | Portada y pie | Hecho |
| 6 | Mapa de niveles: 41 zonas por continente, filtro por facción, resaltado según tu nivel y zonas completadas | Subir del 1 al 60 (`#mundo`) | Hecho |
| 7 | Código de build para compartir: «Copiar código» y «Cargar build» en la calculadora | Calculadora | Hecho |
| 8 | Atajos de teclado: `/` abre el buscador, `Esc` lo vacía | Toda la página | Hecho |
| 9 | Nombres de talentos y árboles en español (traducción propia; el inglés sale al consultar cada talento) | Calculadora | Hecho |
| 10 | Iconos del juego en cada talento y árbol | Calculadora | Hecho |
| 11 | Descripciones de los talentos en español (traducción propia por plantillas: cada rango se rellena con sus números) | Calculadora | Hecho |
| 12 | Copia de seguridad del progreso: exportar e importar todas las marcas y preferencias para usarlas en otro dispositivo | Portada («Tu progreso») | Hecho |

## Datos y fuentes

- Talentos: [talentsforever.com](https://talentsforever.com) (CC BY 4.0; hay que citar la fuente, ya citada en la página). Iconos © Blizzard Entertainment, descargados de wow.zamimg.com.
- Mascotas del cazador: [guiahunterbm.com](https://guiahunterbm.com) (citado en la página).
- Resto: guías de la comunidad y noticias de Blizzard, enlazadas al pie de la página.

En la página, `Sin confirmar` marca datos en los que las fuentes no coinciden o que vienen de la beta, y `Original` marca contenido del mundo base de Forever sin guía específica todavía.

Guía no oficial, sin relación con Blizzard Entertainment.
