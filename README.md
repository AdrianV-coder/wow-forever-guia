# Guía de WoW Forever

Guía en español de *World of Warcraft: Forever*, publicada como Artifact:
https://claude.ai/artifact/UgGHFCmNTKBcu3ci7c3G7s

- `index.html`: la página entera (HTML + CSS + JS en línea, sin dependencias salvo Google Fonts).
- Para actualizarla: editar `index.html` y volver a publicar el mismo archivo.

## Web pública (GitHub Pages)

URL: https://adrianv-coder.github.io/wow-forever-guia/

- `index.html` es la única fuente: sirve tanto para el artifact como para la web.
- En cada push a `main`, `.github/workflows/pages.yml` ejecuta `scripts/build-pages.sh`, que genera `_site/index.html` añadiendo doctype, charset, viewport y la librería de diagramas (Mermaid), y lo publica.
- Probar en local: `./scripts/build-pages.sh` y abrir `_site/index.html`.
- Requisitos (una vez): repositorio público y Settings → Pages → Source: **GitHub Actions**.

## Pendiente (respecto al plan inicial)

| # | Qué falta | Dónde va | Estado |
|---|-----------|----------|--------|
| 1 | Rangos de profesión (75/150/225/300), requisitos de Artesano, puntos Legacy y certificación con título a 300, estrategia de subida 1–300 | Sección Profesiones | Hecho |
| 2 | Cadena de acceso (attunement) a la Guarida de Onyxia para Alianza y Horda | Sección Bandas | Hecho |
| 3 | Misiones de clase importantes por clase | Sección nueva «Misiones de clase» | Hecho |
| 4 | Prioridad de estadísticas por clase | Sección Estadísticas y equipo | Hecho |
| 5 | Viajes: barcos, zepelines, puntos de vuelo, cómo llegar a las zonas nuevas | Sección nueva «Viajes y transporte» | Hecho |
| 6 | Consejos de supervivencia para Hardcore | Sección Reglas de juego | Hecho |
| 7 | Corregir rangos de Shen'dralas (las fuentes dan 38–45 y 45–53) y notas de acceso a Riverglades y Monte Hyjal | Ruta del 1 al 60 | Hecho |
| 8 | Bug: el buscador ocultaba filas sueltas en tablas con `rowspan` (tabla de talentos) y desalineaba columnas | Script de búsqueda | Hecho |
| 9 | Hito de attunement en la lista de hitos | Lista de hitos | Hecho |
| 10 | Fuentes nuevas | Pie de página | Hecho |

## Fase 2: aprender a jugar

Objetivo: que alguien que nunca ha jugado pueda aprender a jugar a Forever solo con esta página.

| # | Qué falta | Dónde va | Estado |
|---|-----------|----------|--------|
| 11 | Primeros pasos: instalar, crear personaje y la primera hora de juego (símbolos de misión, instructores, vender, bolsas, posada) | Sección nueva «Primeros pasos» | Hecho |
| 12 | Controles y teclas por defecto, soporte de mando, ritmo de juego (sin multiplicador de XP) | Sección nueva «Controles e interfaz» | Hecho |
| 13 | Combate básico: recursos de cada clase, amenaza, colores de nivel de enemigo, élites, comer y beber, muerte y resurrección | Sección nueva «Combate básico» | Hecho |
| 14 | Grupos, botín y hermandades: cómo buscar grupo (no hay buscador automático), reparto de botín, etiqueta, comandos de chat | Sección nueva «Grupos y comunidad» | Hecho |
| 15 | Qué hacer a nivel 60: rutina de mazmorras, accesos, reputaciones, profesiones, Legacy, PvP y personajes secundarios | Sección nueva «Nivel 60» | Hecho |
| 16 | Fuentes de esta fase | Pie de página | Hecho |

## Fase 3: más ayuda para aprender

| # | Mejora | Dónde va | Estado |
|---|--------|----------|--------|
| 17 | Cómo jugar cada rol: tanque, sanador y daño, con errores típicos | Sección nueva «Roles» | Hecho |
| 18 | Capitales de cada facción y qué servicios hay (banco, subasta, buzón, instructores) | Sección nueva «Ciudades» | Hecho |
| 19 | Lista de preparación antes de entrar a una mazmorra o banda | Sección Mazmorras | Hecho |
| 20 | Consejos de PvP para nuevos (mundo abierto y campos de batalla) | Sección PvP | Hecho |
| 21 | Glosario ampliado con la jerga del chat (mob, add, pat, CD, buff, proc, DoT, kite, LoS…) | Sección Glosario | Hecho |
| 22 | Botón «volver arriba» y fecha de última actualización visible | Toda la página | Hecho |

## Fase 4: aprender más rápido y jugar seguro

| # | Mejora | Dónde va | Estado |
|---|--------|----------|--------|
| 23 | «Empieza aquí»: orden de lectura recomendado para quien nunca ha jugado | Cabecera | Hecho |
| 24 | Selector «Mi clase»: un clic abre la guía de tu clase y la recuerda | Sección Clases | Hecho |
| 25 | Diagrama del camino del jugador (1 → 60 → bandas) | Sección Qué es | Hecho |
| 26 | Errores comunes de jugadores nuevos | Sección Consejos | Hecho |
| 27 | Seguridad de la cuenta y estafas típicas, con cómo ignorar y denunciar | Sección nueva «Seguridad» | Hecho |
| 28 | Profesiones recomendadas por clase | Sección Profesiones | Hecho |

## Fase 5: herramientas interactivas

| # | Mejora | Dónde va | Estado |
|---|--------|----------|--------|
| 29 | «Mi nivel»: escribe tu nivel y se resaltan las zonas y mazmorras que te tocan | Subir del 1 al 60 y Mazmorras | Hecho |
| 30 | Calculadora de oro: cuánto te falta para los gastos del nivel 40 y 60 | Sección Oro y economía | Hecho |
| 31 | Rutina de nivel 60 como lista marcable que se guarda | Sección Qué hacer a nivel 60 | Hecho |
| 32 | Botón para copiar el enlace directo a cada sección | Títulos de sección | Hecho |
| 33 | Enlace «Saltar al contenido» para teclado y lectores de pantalla | Inicio de la página | Hecho |

## Fase 6: datos más fiables y al día

| # | Mejora | Dónde va | Estado |
|---|--------|----------|--------|
| 34 | Clases de Skyborne confirmadas con el artículo oficial de Blizzard («Meet the New Skyborne») | Razas | Hecho |
| 35 | Onyxia: 40 jugadores según la hoja de ruta | Bandas | Hecho |
| 36 | Montura del 40: 100 o en casi todas las guías; paladín y brujo no la pagan; duda sobre si la primera montura va incluida | Oro y economía | Hecho |
| 37 | Sección «Últimos parches» con los hotfixes de noviembre (10–11, 13, 16–20 y 23) | Sección nueva, después de Bandas | Hecho |
| 38 | Nerf de Wrack (−30 %) en la ficha del brujo | Clases | Hecho |
| 39 | «Historial de la guía» para lectores: qué cambió en cada versión | Pie de página | Hecho |

## Fase 7: ideas del TikTok de @mishuko.wow (guiahunterbm.com)

Ideas vistas en el vídeo y adaptadas a una guía general de Forever.

| # | Idea | Dónde va | Estado |
|---|------|----------|--------|
| 40 | Biblioteca de macros por clase, con botón de copiar e interruptor de cliente en español o inglés | Sección nueva «Macros» | Hecho |
| 41 | «Rotación en vivo»: botón que recorre la rotación de cada clase paso a paso, al ritmo del tiempo global de reutilización (1,5 s) | Fichas de clase | Hecho |
| 42 | Mascotas del cazador: domesticar, familias, cómo aprenden habilidades y enlace a la guía especializada | Ficha del cazador | Hecho |
| 43 | Instructor: qué rangos de hechizo comprar y cuáles saltarse para ahorrar oro | Oro y economía | Hecho |

Descartado del vídeo:
- Pantalla «Elige tu versión»: la guía es solo de Forever.

## Fase 8: las ideas del vídeo que faltaban

| # | Mejora | Dónde va | Estado |
|---|--------|----------|--------|
| 44 | Calculadora de talentos de las 9 clases (27 árboles): reglas de filas y flechas, 51 puntos, nivel requerido, quitar con clic derecho o «Modo quitar», copiar la build, se guarda por clase | Sección nueva «Calculadora de talentos» | Hecho |
| 45 | Mejores mascotas del cazador con coordenadas, las 18 familias con su habilidad propia y cómo enseñar habilidades | Sección nueva «Mascotas del cazador» | Hecho |

Datos de talentos: `talents.json`, generado con `scripts/update-talents.py` desde https://talentsforever.com/data.json (CC BY 4.0, hay que citar la fuente). Para actualizarlo: descargar ese JSON y ejecutar `python3 scripts/update-talents.py data.json`.
Datos de mascotas: guiahunterbm.com (citado en la página).
El artifact se publica con `talents.json` como archivo adjunto; GitHub Pages lo copia en `scripts/build-pages.sh`.

## Fuera de alcance

- Rutas receta a receta del 1 al 300 por profesión: cambian con cada parche y ya existen calculadoras (enlazadas en la guía).
- Equipo BiS pieza a pieza: no hay listas fiables de Forever todavía.
- Traducción oficial de los talentos nuevos: no publicada; se dejan en inglés.

## Alcance

Solo WoW Forever: nada de comparaciones con otras versiones del juego.

## Fiabilidad de los datos

La mayoría de las fuentes son guías de fans y de servicios de boosting de noviembre de 2026.
En la página: `Sin confirmar` = las fuentes no coinciden o son de la beta; `Original` = contenido del mundo base de Forever sin guía específica todavía.
