# OperatorlZ

Web para administrar sesiones de D&D (5e, reglas 2024 y expansiones) como DM y como jugador: combate, personajes, PNJ, mapas, compendio, manuales con OCR y campañas compartidas. La usa Lau, que es DM de una campaña y también juega con un druida (Ojos de Arroyo).

## Idioma y tono
- Toda la interfaz y los textos van en **español rioplatense** (voseo: "tocá", "podés", "elegí").
- Los mensajes de commit también van en español y describen el cambio para una persona, no para un programador.
- Hablale a Lau en español y sin jerga técnica innecesaria.

## Cómo está armado
- **No hay frameworks ni bundler.** Es JavaScript y CSS planos que `build.sh` concatena en `index.html`.
- `src/*.js` se concatenan **en el orden de `build.sh`**, todos en el mismo ámbito global. El orden importa: muchos archivos posteriores **envuelven funciones anteriores** (por ejemplo `vFicha=function(){…}` en `sheet-views.js`, u `OCR.run` envuelto en `libid.js` y `wikiimp.js`). Antes de cambiar una función, buscá con grep si otro archivo la reemplaza o la envuelve.
- Si agregás un archivo nuevo en `src/`, sumalo a `build.sh` en el lugar correcto. Los `.css` también se listan ahí: `style.css`, `fx.css`, `studio.css`, `ux.css`, `grimorio.css`, `pulido.css`, `taller.css`, `notas.css` y `recursos.css`, en ese orden.
- `index.html` es **generado**: no lo edites a mano. Después de tocar `src/`, ejecutá `./build.sh` y commiteá también el `index.html` regenerado.
- `worker.js` es el servidor de Cloudflare Workers. Sirve los archivos estáticos y responde `/api/*` con un Durable Object SQLite (`OzDB`): cuentas, sesiones, sincronización, archivos (blobs y PDF por partes), campañas y fichas compartidas. La configuración está en `wrangler.jsonc`.
- `vendor/` tiene pdf.js, Tesseract (OCR en español e inglés) y html2canvas + jsPDF (descarga de la hoja en PDF), servidos localmente.
- `.assetsignore` excluye del sitio publicado lo que no es la app (`src/`, `worker.js`, etc.).

## Mapa de `src/`
| Archivo | Qué hay |
|---|---|
| `data.js`, `spells.js`, `items.js`, `catalog.js`, `spellext.js` | Datos de referencia (SRD 5.1/5.2, resúmenes propios en español), libros y conjuros de expansiones |
| `core.js` | Utilidades (`$`, `$$`, `esc`, `uid`, `lsGet`/`lsSet`, `toast`, `modal`), `Store` (datos locales) e `IDB`; tiradas con `data-roll` |
| `tasks.js` | `Tasks.set(id,{label,sub,done,total,pct,paused,pause,resume})` / `Tasks.end(id)`: barra de tareas en segundo plano (abajo a la izquierda) |
| `cloud.js` | `Auth`, `Sync`, `Blobs` (subida y descarga de archivos por partes, con pausa) |
| `shell.js` | Navegación, rutas y fichas de entradas (`data-entry`) |
| `keep.js`, `views2.js` | Bestiario y lista de personajes |
| `manuals.js`, `libid.js`, `wikiimp.js` | Manuales: PDF, OCR en segundo plano (`OCR`), identificación, zip de la biblioteca e importación a la wiki |
| `maps.js`, `mapfx.js`, `studio*.js` | Mapas y Estudio de mapas (motor, texturas, objetos, generadores, interfaz) |
| `players.js` | Campañas, sección de jugadores, `charMenu`, subir de nivel (`levelUp`), `SKILLS`, `COINS` |
| `campaign.js` | Material de campaña (`CampShare`): PNJ, mapas, PDF, archivos, enlaces y notas que el DM comparte y decide si los jugadores ven |
| `rules.js`, `autospells.js`, `sheet.js`, `sheet-views.js` | Ficha de personaje: reglas (`charRules`, `applyDerived`), editor y las vistas **Editar / Jugar / Hoja**. `autospells.js` calcula los conjuros siempre preparados (`R.auto`) |
| `backgrounds.js` | Trasfondos de 5e (2014 y expansiones) sumados a `BACKGROUNDS`: habilidades, herramientas, idiomas y rasgo de su libro; características y dote de origen a elección. Los que dejan elegir habilidades usan `pick` y guardan en `ch.bgSk` |
| `fx.js` | Rueda de mando y daño arrastrando la barra de PG (los efectos visuales que tenía quedan apagados por `grimorio.js`) |
| `ux.js` | Modos **DM / Jugador** (`getMode()`), menú, cuenta y ajustes |
| `grimorio.js`, `grimorio.css` | Diseño "Grimorio de papel": apaga los efectos, pone el logo y los destacados de turno y 0 PG; estilos finales de todas las secciones |
| `guia.js` | Guía de especies y clases (`GUIA`): al crear el personaje, botón «Guía de…» en Editar y «Cómo se juega» en Jugar/Hoja. Detalladas para las del grupo; el resto se arma con los datos de la app. También pone el nombre en inglés en los selectores |
| `pulido.js`, `pulido.css` | «Al combate» lleva a la pestaña Combate (solo en modo DM), botón de dados que se esconde al bajar en celular, y ajustes de celular (combate compacto, casillas de Jugar, buscador) |
| `machete.js` | Sección **Machete** (`#machete`, en el Compendio): cada característica con su salvación y sus habilidades como en la hoja, «¿Qué tiro?» por situación, CD y conceptos básicos. Con un personaje elegido muestra sus números y se tiran tocándolos |
| `taller.js`, `taller-editor.js`, `taller-datos.js`, `taller-tema.js`, `taller.css` | Sección **Taller** (`#taller`): documentos con la sintaxis de Homebrewery. `taller.js`: biblioteca, vista de páginas (`TlFrame`), compartir y lectura (`#leer/CÓDIGO`); `taller-editor.js`: editor y vista previa en vivo de los formularios (`tlLive`, envuelve `editMonster`, `editNPC` y `hbEditor`); `taller-datos.js`: datos de la app → texto (`tlMonster`, `tlNpc`, `tlPC`, `tlHb`…), plantillas y menú de fragmentos; `taller-tema.js`: CSS de las páginas |
| `notas-datos.js`, `notas-bases.js`, `notas-editor.js`, `notas-vistas.js`, `notas.js`, `notas.css` | Sección **Notas** (`#notas`), bóveda de notas enlazadas al estilo de Obsidian. `notas-datos.js`: motor (enlaces, índice, búsqueda `ntQuery`, Markdown `ntMd`, plantillas); `notas-bases.js`: tablas `.base` y su intérprete de fórmulas; `notas-editor.js`: editor con vista previa en vivo, sugerencias, tablas y versiones; `notas-vistas.js`: gráfico, lienzos (JSON Canvas) y presentación; `notas.js`: pantalla, pestañas, paneles, comandos (`NT.cmds`), importar y exportar |
| `bestias.js` | 257 criaturas del SRD 5.1 (CC-BY) en español, sumadas a `SRD_MONSTERS`. Los nombres y rasgos son traducción propia |
| `recursos.js`, `recursos.css` | Recursos de clase y especie (`charRes`, `ch.resU`), dados de golpe (`ch.hdU`) y Forma salvaje (`ch.wild`, `ch.wforms`), en Jugar y Hoja. `recursos.css` lleva también los estilos de combate, Encuentros e Improvisar |
| `combate.js` | Deshacer (`undoCombat`, Ctrl+Z), daño a varios con salvaciones (`areaDialog`) y panel de acciones del turno (`cbTurn`): recargas, acciones y resistencias legendarias |
| `encuentros.js` | Sección **Encuentros** (`#encuentros`, solo DM, colección `encounters`): dificultad según el presupuesto 2024, generador al azar (`enGen`) y «Al combate» |
| `improvisar.js` | Sección **Improvisar** (`#improvisar`, solo DM): tablas propias (`IM`, `IMPROV`) y botín (`imLoot`) |
| `conexiones.js` | Cierre del combate (`endCombat`: PX, botín y resumen en la bitácora) y notas a partir de una sesión o un PNJ (`cxNote`) |
| `pantalla.js` | **Pantalla para la mesa** (`SCR`, segunda ventana con iniciativa, imagen o texto) y **tiempo de campaña** en Sesión (`settings.clock`: hora, avisos y contadores) |
| `mudanza.js` | Pantalla obligatoria en la compu para quien todavía tiene PDF en la nube: baja todo en un zip, comprueba las copias y recién ahí los saca (`pdfGate`) |
| `init.js` | Arranque y registro de `sw.js` |

## Decisiones ya tomadas
- **Modo jugador:** la ficha abre en la vista **Hoja**, que sigue la plantilla clásica de una página de D&D 5e (clases `tp-*` en `sheet-views.js` y `ux.css`). Respetá esa disposición. Es interactiva: PG, descansos, salvaciones de muerte, inspiración y espacios de conjuro.
- **Celular primero:** todo tiene que verse y usarse bien a 390 px de ancho, sin scroll horizontal y con áreas táctiles de al menos 34 px. En celular hay una barra de pestañas fija abajo y el botón de dados (`.fab`) abajo a la derecha: no taparlos.
- Las tareas largas (OCR, subidas, descargas, zip, PDF) se informan en la barra de `Tasks` y, si se puede, son pausables.
- **OCR:** procesa varias páginas en paralelo (hasta 4 workers, según núcleos y memoria). Mientras Lau usa la app baja a un solo worker y renderiza las páginas cuando el navegador está libre. Durante el OCR guarda solo en local y sube a la nube al terminar cada manual, para no trabar la app.
- Tocar un personaje en las listas abre un menú (`charMenu` en `players.js`) con editar personaje (o ver ficha si no es tuyo), subir de nivel, agregar a una campaña o quitarlo y eliminar. Click derecho, o mantener apretado en el celular, abre la ficha directo.
- Una campaña puede tener **grupos** (tablas `cgroups`/`mgroups` en `worker.js`, `Camp.groups`/`Camp.charGroup` en `cloud.js`): cada jugador ve solo a los de su grupo, y el material y las fichas que prepara el DM pueden ser para un grupo. El servidor filtra lo que manda a cada jugador.
- En **modo jugador** no se muestran monstruos ni las secciones del DM (bloque al final de `ux.js` e `init.js`).
- El DM ve las fichas de sus jugadores pero no las edita; solo puede subirlas de nivel. El servidor (`worker.js`, `DM_FIELDS`) también lo hace cumplir.
- **Diseño "Grimorio de papel":** paleta cerrada en `:root` (`--papel`, `--papel-oscuro`, `--tinta`, `--tinta-suave`, `--rojo`, `--dorado`; el dorado nunca como texto). Títulos en Spectral, texto en Alegreya Sans. Radio máximo `--radio` (3px). Prohibido: degradados, sombras, `backdrop-filter`, emojis, grillas de tarjetas iguales, animaciones decorativas. Versalitas en etiquetas y encabezados de bloque, números tabulares en tablas y combate, regla roja (`--regla-roja`) bajo los títulos. Solo se anima (≤200 ms y respetando `prefers-reduced-motion`) el cambio de turno y llegar a 0 PG. Las listas son filas densas, no tarjetas.
- Ya no hay Tema ni planos: `applyPlane` queda fijo y la app abre en **Sesión** (`vMesa`: grupo, bitácora y combate en curso). Las fuentes decorativas (Cinzel, etc.) existen solo como opción de texto en los mapas.
- La vista Hoja tiene **Descargar PDF** (`sheetPdf` en `sheet-views.js`): arma un A4 por página a partir del diseño de escritorio, aunque se descargue desde el celular.
- **Borrar fichas:** solo el dueño puede borrar una ficha. El DM solo puede sacarla de la campaña (`/chars/unlink` en `worker.js`, `dmUnlinkAsk` en `players.js`); el servidor rechaza el borrado del DM.
- **Conjuros siempre preparados** (clase, subclase, especie, linaje, Iniciado en la magia): salen de las tablas de `autospells.js`, se marcan con su origen, no cuentan para el límite de preparados y no se pueden quitar. Para sumar una subclase o especie nueva, agregala a esas tablas.
- **Dotes generales:** en cada nivel de Mejora de característica la ficha deja elegir una dote general o un don épico (`ch.gfeats`, `asiLevels` en `rules.js`).
- **Inventario:** el equipo inicial se agrega una sola vez (`kitDone`), cada objeto y arma tiene un id único (`fixInvIds`) y la sincronización toma como base lo que de verdad se mandó (`snap` en `Sync.push`). `tests/inventario.js` es la prueba (instrucciones adentro).
- Sin cuenta, todo se guarda en el navegador (localStorage e IndexedDB). Con cuenta, se sincroniza.
- **Al combate:** cualquier botón «Al combate» o «Llevar al combate» suma y después cierra la ventana y va a Combate (`pulido.js`). En modo jugador no navega.
- **Taller:** los documentos son la colección `brews`. El motor (`vendor/taller/taller.min.js`: CodeMirror + marked-hbfm) se carga recién al usarlo; su fuente está en `vendor/taller/fuente` (`npm i && npm run build`). Las páginas van en un iframe con `sandbox` **sin scripts**: no agregarle `allow-scripts`, porque se abren documentos ajenos. Los temas usan los nombres de clase de Homebrewery, pero el dibujo es propio: no copiar los fondos, marcos ni tipografías de los manuales de D&D. `tlMonster` y `hbwParse` tienen que seguir siendo ida y vuelta. Los enlaces compartidos viven en la tabla `brews` de `worker.js`: leer es público con el código, escribir solo su dueño.
- **Notas:** colección `notes`. No va en localStorage: `lsGet`/`lsSet('oz:notes')` pasan por `BigDB` (`core.js`, IndexedDB `operatorlz-datos`), que `init.js` carga antes de `Store.init()`. `ntPut` deja además un respaldo de lo último en `oz:nt:pend`. Las imágenes van en el almacén `maps` con la clave `nt-ID`. Las opciones están en `settings.nt` y se sincronizan. Todo el HTML de una nota pasa por DOMPurify en `ntMd`, y las fórmulas de las bases se interpretan: nunca usar `eval`. Lo que se comparte con jugadores sale de `ntPublic`, que quita propiedades, comentarios y recuadros `secreto` y `dm`. Las bibliotecas nuevas están en `vendor/taller/taller.min.js`; los diagramas, en `vendor/notas/mermaid.min.js`, que se carga recién al usarlos.
- **Aspecto de Notas:** toma la distribución de Obsidian (paneles a los costados, pestañas, encabezado fino, signos ocultos fuera de la línea que se edita), pero **tiene que sentirse parte de Operator**: mismo menú, mismo encabezado, paleta "Grimorio de papel" y sus tipografías. Se probó una versión oscura a pantalla completa y Lau la descartó: no darle tema propio ni esconder el menú de la app.
- **Forjado:** el +1 a la CA de Protección integrada se suma solo en `charRules`.
- **Conexión:** si la página se abre como archivo (`file://`), `API_BASE` en `cloud.js` apunta al servidor publicado.
- **PDF de los manuales:** se guardan solo en el dispositivo (almacén `pdfs`, `Blobs.loc`); a la cuenta van el texto, la ficha y la tapa. A la nube sube únicamente el que se comparte con una campaña (`Blobs.share`) y se saca al dejar de compartirlo. Como es la única copia, `wipeLocal` no los borra al cambiar de cuenta, y `dropCloud` (`DELETE /blob?drop=1`) no deja marca de borrado para que otros dispositivos no pierdan la suya. `mudanza.js` obliga a bajar los que quedaron en la nube.
- **Plan gratuito de Cloudflare:** toda la base entra en 1 GB. Límites en `worker.js`: 100 MB por archivo (`MAX_BLOB`), 300 MB por cuenta (`QUOTA`) y 800 MB entre todas (`TOTAL`). Borrar o mover cientos de MB de una vez hace fallar al servidor: usá `purge`, que borra de a poco.
- **Pantalla para la mesa:** nunca muestra PG ni CA de las criaturas, y no da pistas de las escondidas (`x.hid`).
- **Sin conexión:** `sw.js` prueba primero la red y usa la última copia guardada si no responde. No lo cambies a "primero la copia": dejaría versiones viejas. Nunca guarda `/api`. `manifest.webmanifest` permite instalar la app y `_headers` define las cabeceras de seguridad.
- **Fichas ajenas:** todo lo que llega de otra persona pasa por `Sync.safe` (`cloud.js`) antes de guardarse, y el servidor rechaza claves con signos de HTML. No lo saltees.
- No uses logos ni arte con marca registrada (por ejemplo, el logo de D&D).

## Probar
- `tests/recorrido.js` recorre todas las secciones en computadora y celular, como DM y como jugador, y avisa de errores, desbordes y botones chicos o sin nombre (instrucciones adentro). Correlo antes de publicar.
- Con un servidor estático (`python3 -m http.server`) anda casi todo menos `/api`. Para probar con cuentas y sincronización, usá `npx wrangler dev`.
- Revisá los cambios visuales en celular (390×844) y en escritorio (1280 px) antes de dar algo por terminado.
- Para verificar que no haya errores de sintaxis después de compilar:
  `node -e "const h=require('fs').readFileSync('index.html','utf8');new Function(h.match(/<script>([\s\S]*)<\/script><\/body>/)[1])"`

## Publicar
- La web está en https://operatorlz.lautilopez2006.workers.dev (Cloudflare Workers). El repo es `lautilopez2006-cyber/OperatorlZ`.
- Hacé commit y push solo cuando Lau lo pida o lo confirme.
