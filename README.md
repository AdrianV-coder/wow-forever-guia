# Guía de WoW Forever

Guía en español de *World of Warcraft: Forever* para aprender a jugar: primeros pasos, clases, calculadora de talentos, ruta del 1 al 60, mazmorras, bandas, profesiones, oro, PvP, macros y más.

- Web: https://adrianv-coder.github.io/wow-forever-guia/
- In English: https://adrianv-coder.github.io/wow-forever-guia/en.html
- Artifact de Claude: https://claude.ai/artifact/UgGHFCmNTKBcu3ci7c3G7s

## Estructura

| Archivo | Qué es |
|---------|--------|
| `index.html` | La guía entera (HTML, CSS y JS en línea). Única fuente de la página. Portada y 7 vistas por hash (`#empezar`, `#personaje`, `#mundo`, `#contenido`, `#economia`, `#jcj`, `#comunidad`); el hash de una sección (`#calculadora`) abre su vista. |
| `talents.json` | Talentos de las 9 clases para la calculadora (nombres en español, original en inglés e icono) y builds recomendadas. Se descarga solo al abrir la vista de clases o al buscar. |
| `talents.en.json` | Los mismos datos con nombres y descripciones en inglés, para la página inglesa. Lo genera `update-talents.py`. |
| `gear.json` | Equipo pre-banda de nivel 60 por clase, especialización y facción (hueco, objeto, calidad y cómo se consigue). Se descarga al abrir la vista de clases. |
| `professions.json` | Ruta 1–300 de 6 profesiones de fabricación: tramos, receta, veces y materiales. Se descarga al abrir la vista de economía. |
| `consumables.json` | Consumibles de banda del planificador de wowhandbook.com: rol, banda, duración, reglas de cantidad y efecto en español e inglés. Se descarga al abrir la vista de mazmorras y bandas. |
| `scripts/update-wowhandbook.py` | Regenera `gear.json`, `professions.json` y `consumables.json` desde wowhandbook.com (necesita acceso a ese dominio). Si un consumible trae un efecto nuevo sin traducir, se para: añádelo a `scripts/consumables-es.json`. |
| `scripts/build-en.py`, `scripts/en.json` | Generan `en.html` (página en inglés) desde `index.html` con un diccionario español → inglés. Lo ejecuta `build-pages.sh`; si falta una traducción, se para. |
| `talent-icons.webp` | Iconos de los talentos en una sola imagen. |
| `scripts/build-pages.sh` | Genera `_site/` para GitHub Pages (añade doctype, charset y viewport) con `index.html` y `en.html`. |
| `scripts/update-talents.py` | Regenera `talents.json` desde talentsforever.com. |
| `scripts/build-icons.py` | Descarga los iconos de wow.zamimg.com y genera `talent-icons.webp` y `scripts/talent-icons.json`. |
| `scripts/talent-names-es.json` | Traducción propia de los nombres de talentos y árboles (inglés → español). |
| `scripts/builds.json` | Builds recomendadas (de wowhandbook.com): reparto por nombre de talento en inglés y, en las de subir, los pasos por nivel (`steps`). `update-talents.py` comprueba que la build y cada paso cumplan las reglas. |
| `tests/guia.test.js` | Pruebas de la web con Playwright (navegación, buscador, calculadora, builds y orden por nivel, herramientas, copia de seguridad, impresión) y accesibilidad con axe-core en las 8 vistas, en escritorio oscuro y móvil claro. |
| `package.json` | Solo para las pruebas: Playwright 1.63.0 y axe-core 4.14.1. |
| `scripts/talent-desc-es.json` | Traducción propia de las descripciones: frase en inglés con huecos `{0}`, `{1}`… → frase en español con los mismos huecos. |
| `manifest.webmanifest`, `sw.js`, `icon-192.png`, `icon-512.png` | App instalable y sin conexión, solo en la web (los iconos se generan con `scripts/build-app-icons.py`). Al publicar cambios importantes, sube la versión de `CACHE` en `sw.js`. |
| `.github/workflows/pages.yml` | En cada push a `main` ejecuta las pruebas y, si pasan, publica la web en GitHub Pages. |

## Cómo trabajar

1. Edita `index.html`. Si cambias o añades texto, ejecuta `python3 scripts/build-en.py --missing` y añade a `scripts/en.json` la traducción de cada frase que salga.
2. Prueba en local: `npm install`, `npx playwright install chromium` (solo la primera vez) y `npm test`. Para mirarla a mano: `./scripts/build-pages.sh` y sirve la carpeta (`cd _site && python3 -m http.server`); la calculadora necesita servidor.
3. Haz push a `main`: GitHub ejecuta las pruebas y, si pasan, publica la web. Si alguna falla, la web no cambia; míralo en la pestaña Actions.
4. Vuelve a publicar el artifact de Claude con `index.html`, y `talents.json`, `talent-icons.webp`, `gear.json`, `professions.json`, `consumables.json`, `en.html` y `talents.en.json` como archivos adjuntos (`en.html` sale de `_site/`).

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
| 13 | Pruebas automáticas en el repositorio (`npm test`) y en GitHub antes de publicar | `tests/`, workflow | Hecho |
| 14 | 44 builds recomendadas de las 9 clases (subir y nivel 60), validadas contra las reglas de los talentos | Calculadora | Hecho |
| 15 | Datos al día: hotfix del 3 de diciembre (aguante y sanación de consumibles) y talentos del 8 de diciembre | Últimos parches | Hecho |
| 16 | Carga más ligera: la portada ya no descarga `talents.json` (213 KB) ni los iconos (214 KB) | Calculadora | Hecho |
| 17 | Orden de talentos por nivel en las 19 builds de subir (6 recuperadas): barra de nivel y lista de pasos, con reinicios marcados | Calculadora | Hecho |
| 18 | Bandas tras la apertura: orden visto en los registros, Hyjal de orden libre, primeras victorias y hotfix del 9 de diciembre | Bandas, Últimos parches, portada | Hecho |
| 19 | Accesibilidad: contrastes, nombres accesibles, tablas desplazables con teclado; axe-core sin fallos graves en las pruebas | Toda la página | Hecho |
| 20 | Vista para imprimir: solo la vista activa, sin controles, con desplegables abiertos y URLs de los enlaces; botón «Imprimir» en la web | Toda la página | Hecho |
| 21 | Instalable en el móvil y usable sin conexión (manifiesto + service worker, red primero), solo en la web | Web de GitHub | Hecho |
| 22 | Tácticas de Bandalar, Khalith y Onyxia en el explorador de bandas, con fuente; del resto aún no hay tácticas fiables | Bandas | Hecho |
| 23 | Reinicio semanal por región (Europa/Américas) con cuenta atrás, respetando el horario de verano; las marcas de jefes se vacían solas tras cada reinicio | Bandas y portada | Hecho |
| 24 | Comparar dos builds (o tu build actual) y ver solo los talentos que cambian | Calculadora | Hecho |
| 25 | Equipo pre-banda: lista BiS por clase, especialización y facción, con cómo se consigue cada pieza y marcas de «lo tengo» | Clases (`#equipo`) | Hecho |
| 26 | Ruta de profesiones 1–300 con materiales: pasos y materiales que faltan según tu habilidad actual | Profesiones | Hecho |
| 27 | Seguimiento de reputación: rango y puntos de 7 facciones, con lo que falta para el siguiente rango y para Exaltado | Reputaciones | Hecho |
| 28 | Versión en inglés (`en.html`) generada desde la española, con enlace «English» / «Español» en la barra superior | Toda la página | Hecho |
| 29 | Ruta de mazmorras para tu equipo: las piezas que te faltan, agrupadas por mazmorra, zona o profesión, primero donde más hay | Equipo pre-banda | Hecho |
| 30 | Enlace para compartir builds: abre la calculadora con la build cargada, sin pisar la build guardada de quien lo abre | Calculadora | Hecho |
| 31 | Varios personajes: nombre, clase, facción, nivel y profesión de cada uno; la guía se adapta al que elijas | Portada («Mi personaje») | Hecho |
| 32 | Consumibles de banda por rol, banda y duración (2–4 h), con lista completa o básica y las cantidades de la fuente | Mazmorras y bandas (`#consumibles`) | Hecho |
| 33 | Progreso por personaje: las marcas de equipo pre-banda y de jefes de banda se guardan para cada personaje (los jefes de otra semana se vacían) | Equipo pre-banda y Bandas | Hecho |
| 34 | Listas para la subasta: copiar los materiales de profesión y los consumibles como lista de la compra o para importar en Auctionator | Profesiones y Consumibles | Hecho |
| 35 | Planificador de Legacy: los 65 desafíos para marcar, puntos por categoría, siguiente recompensa y puntos que puede gastar un personaje | Sistema Legacy | Hecho |
| 36 | Calculadora de golpe: tope por especialización y nivel del enemigo (+0 a +3), golpe de talentos y lo que falta en el equipo | Estadísticas y equipo | Hecho |
| 37 | Planificador de ventajas Legacy: los 3 árboles con las reglas del juego (16 puntos, filas de 5 y 10, requisitos), guardado por personaje y enlace para compartir | Sistema Legacy | Hecho |
| 38 | Calculadora de defensa de tanque: cuánta Defensa falta para 440 y el crítico que aún te hace un jefe de banda | Estadísticas y equipo | Hecho |
| 39 | Resumen de tus personajes: clase, nivel, profesión, piezas de equipo, jefes de la semana y puntos Legacy, y cambiar de personaje con un clic | Portada («Mi personaje») | Hecho |
| 40 | Reinicio semanal en tu calendario: archivo .ics que se repite cada semana en la hora de Europa o de Américas | Bandas (reinicio semanal) | Hecho |

## Datos y fuentes

- Talentos: [talentsforever.com](https://talentsforever.com) (CC BY 4.0; hay que citar la fuente, ya citada en la página). Iconos © Blizzard Entertainment, descargados de wow.zamimg.com.
- Builds recomendadas, equipo pre-banda, rutas de profesiones, consumibles de banda, desafíos y ventajas Legacy, y topes de golpe y defensa: [wowhandbook.com](https://wowhandbook.com) (citado en la página). Los datos de Legacy, golpe y defensa están escritos a mano en `index.html`.
- Reputación de The Watchers: [bald.gg](https://bald.gg) (citado en la página).
- Mascotas del cazador: [guiahunterbm.com](https://guiahunterbm.com) (citado en la página).
- Resto: guías de la comunidad y noticias de Blizzard, enlazadas al pie de la página.

En la página, `Sin confirmar` marca datos en los que las fuentes no coinciden o que vienen de la beta, y `Original` marca contenido del mundo base de Forever sin guía específica todavía.

Guía no oficial, sin relación con Blizzard Entertainment.
