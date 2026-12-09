# Guía de WoW Forever

Guía en español de *World of Warcraft: Forever* para aprender a jugar: primeros pasos, clases, calculadora de talentos, ruta del 1 al 60, mazmorras, bandas, profesiones, oro, PvP, macros y más.

- Web: https://adrianv-coder.github.io/wow-forever-guia/
- Artifact de Claude: https://claude.ai/artifact/UgGHFCmNTKBcu3ci7c3G7s

## Estructura

| Archivo | Qué es |
|---------|--------|
| `index.html` | La guía entera (HTML, CSS y JS en línea). Única fuente de la página. Portada y 7 vistas por hash (`#empezar`, `#personaje`, `#mundo`, `#contenido`, `#economia`, `#jcj`, `#comunidad`); el hash de una sección (`#calculadora`) abre su vista. |
| `talents.json` | Talentos de las 9 clases para la calculadora. |
| `scripts/build-pages.sh` | Genera `_site/` para GitHub Pages (añade doctype, charset y viewport). |
| `scripts/update-talents.py` | Regenera `talents.json` desde talentsforever.com. |
| `.github/workflows/pages.yml` | Publica la web en GitHub Pages en cada push a `main`. |

## Cómo trabajar

1. Edita `index.html`.
2. Prueba en local: `./scripts/build-pages.sh` y sirve la carpeta (`cd _site && python3 -m http.server`). La calculadora necesita servidor: no carga abriendo el archivo directamente.
3. Haz push a `main`: la web se publica sola.
4. Vuelve a publicar el artifact de Claude con `index.html` y `talents.json` como archivo adjunto.

Actualizar talentos: descarga https://talentsforever.com/data.json y ejecuta `python3 scripts/update-talents.py data.json`.

## Datos y fuentes

- Talentos: [talentsforever.com](https://talentsforever.com) (CC BY 4.0; hay que citar la fuente, ya citada en la página).
- Mascotas del cazador: [guiahunterbm.com](https://guiahunterbm.com) (citado en la página).
- Resto: guías de la comunidad y noticias de Blizzard, enlazadas al pie de la página.

En la página, `Sin confirmar` marca datos en los que las fuentes no coinciden o que vienen de la beta, y `Original` marca contenido del mundo base de Forever sin guía específica todavía.

Guía no oficial, sin relación con Blizzard Entertainment.
