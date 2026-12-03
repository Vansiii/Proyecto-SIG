# MEMORY.md — Memoria del proyecto

Lo que un agente o compañero necesita saber y **no** se deduce del código ni de la documentación. Se actualiza al cerrar cada tarea (paso 7 de ODD). Una línea por hecho; lo obsoleto se borra, no se tacha.

## Estado actual

- **Fecha:** 2026-12-02
- **Fase PUDS:** fin de Elaboración → inicio de Construcción.
- **Hecho:** documentación PUDS completa; contexto para agentes (AGENTS, SOUL, STEERING, MEMORY, BACKLOG, DESIGN_SYSTEM, ODD, 9 skills); 35 tareas definidas en `odd/tasks/`.
- **Hecho en Construcción:** T-001 (repo), T-002 (scaffold `web/`), T-003 (BD en Docker, con smoke test), T-004 (scaffold `api/` + imagen GDAL), T-005 parcial (herramientas de carga), T-006 (router, cliente API, Query), T-007 (sistema de diseño en código), T-020 (auth JWT en la API), T-021 (login web), T-008 (portada y shell), T-014 (recorrido guiado), T-033 (clasificación de ambientes, `clasificacion_confirmada`), T-031 (digitalizar con leaflet-draw, `PUT /organos/:id/geometria`), T-032 (atributos y foto del órgano), T-030 (CRUD de órganos en admin, baja lógica), T-011 y T-012 (buscar y ficha del órgano; `/api/organos`, `horario.js`), T-034 (shell y tablero admin, `/api/admin/resumen`), T-010 (`/api/capas`, capas, leyenda, A1/A2, M2/M3, etiquetas desde zoom 17; capas con datos de T-005 pendientes), T-040 (red de senderos y puntos de seguridad: API con topología transaccional y editor `/admin/senderos`), T-050 (tabla de infraestructura `/admin/infraestructura` y `GET /api/reportes/infraestructura`, con impresión), T-051 (`?formato=pdf|xlsx` con pdfkit/exceljs y botones Exportar con toast y Reintentar), T-013 («¿Qué hay aquí?»: `fn_organo_en_direccion` + `GET /api/organos/cercano`, control del mapa y acción de la ficha, M9/M10; falta la prueba en dos celulares reales (equipo)), T-070 (analizar archivos de ArcMap: migración 004 `capa_externa`/`entidad_externa`, `POST /api/interop/analizar` con 7za + ogrinfo), T-072 y T-073 (`GET /api/capas-externas`, bbox, PUT completo y DELETE; leyenda «Otros grupos (ArcMap)», ficha de elemento y página de gestión), T-041 (ruta a pie: `fn_ruta_corta` migración 005, `GET /api/rutas` y `/rutas/entradas`, panel `/ruta?hasta=&desde=` con selector de origen, M7 y pasos), T-071 (importar capas de ArcMap: `POST /api/interop/importar` con ogr2ogr y transacción por capa, mínimo de `/api/capas-externas` (GeoJSON y publicar) y página `/admin/capas-arcmap` con Dropzone, revisión y resumen).
- **Siguiente:** T-074 (exportar ArcMap), luego T-060, T-065, T-061/T-062. El equipo digitaliza la red con `/admin/senderos` (T-005 S3) y prueba T-013 en Android e iOS por HTTPS.

## Decisiones (ADR ligeros)

| # | Fecha | Decisión | Motivo |
|---|---|---|---|
| D1 | 2026-11-30 | Monorepo `web/` + `api/` + `db/` | El documento exige API Express y PostGIS; un solo repo mantiene trazabilidad y un solo `docker-compose`. |
| D2 | 2026-11-30 | Cliente React + Vite + **Tailwind** (no está en el documento) | Pedido del equipo. Actualizar §4.1 del documento si el docente lo requiere. |
| D3 | 2026-11-30 | JavaScript (no TypeScript) | Coherente con el documento (§4.1.1). JSDoc en `shared/`. |
| D4 | 2026-11-30 | TanStack Query para datos del servidor; Context solo para auth | Reintento y caché sin código propio; invalidar capas tras guardar en admin (CU-02 paso 7). |
| D5 | 2026-11-30 | `leaflet-draw` con hook propio, sin `react-leaflet-draw` | El wrapper no tiene mantenimiento. |
| D6 | 2026-11-30 | Tabla `limite_campus` (Polygon 4326) y validación con `ST_Within` en BD | Recomendación §6 del documento; reemplaza la "extensión fija" del controlador. |
| D7 | 2026-11-30 | Entrada **del campus** = `punto_interes.tipo='entrada' AND id_organo IS NULL`; entrada **del órgano** = mismo tipo con `id_organo` | El esquema no las distingue de otra forma; CU-09 A1 necesita las del campus. |
| D8 | 2026-11-30 | Destino de la ruta = entrada del órgano más cercana al origen; si no tiene, `organo_especial.ubicacion` | CU-09 dice "la entrada del órgano". |
| D9 | 2026-11-30 | Velocidad a pie 1,2 m/s para `tiempoMin` | El documento no la fija. |
| D10 | 2026-11-30 | JWT en `sessionStorage`, expira 8 h | Simplicidad; el documento solo dice "lo guarda en el navegador". |
| D11 | 2026-11-30 | **6 órganos especiales**: los 4 del documento + Tribunal de Justicia Universitaria (`tribunal_justicia`) y Contraloría Universitaria (`contraloria`). Se amplía el `CHECK` de `organo_especial.tipo` y el `tipo_ambiente` admite `otro` para ellos | Decisión del equipo: los datos existentes (KML/JSON) tienen los 6. Actualizar el documento PUDS en T-064 |
| D12 | 2026-11-30 | Dependencias de UI: `motion`, `lucide-react`, Radix UI, `vaul`, `sonner`, `cmdk`, fuentes Fontsource | El equipo pidió una UI extraordinaria y animada; son primitivos accesibles que evitan reescribir foco, ARIA y gestos |
| D13 | 2026-11-30 | GDAL ≥ 3.8 + p7zip dentro del contenedor `api` (imagen base `ghcr.io/osgeo/gdal:ubuntu-small-3.x` con Node 20); se llama con `execFile` | Única vía robusta para leer File GDB, Shapefile, MPK/LPK y escribir formatos ArcMap. `ogrinfo -json` requiere GDAL ≥ 3.7 (Debian bookworm trae 3.6) |
| D14 | 2026-11-30 | **Leaflet 2D** confirmado; no se usa MapLibre 3D aunque la referencia lo use | Decisión del equipo: se mantiene el documento PUDS. El impacto visual sale del estilo, el vidrio y el movimiento |
| D15 | 2026-11-30 | Capas de otros grupos en tablas genéricas `capa_externa` + `entidad_externa` (geometría + JSONB), separadas de las tablas propias | Los esquemas de otros grupos son heterogéneos. Así se cargan sin migraciones y se borran limpio |
| D16 | 2026-11-30 | Paleta de la referencia `inmuebles.datahuba.com`: azul `#1D327B`, rojo `#D20A18`, celeste `#398CCB`; títulos en Fraunces (serif) y UI en Plus Jakarta Sans; app pública en oscuro por defecto | Referencia visual del equipo, coherente con los colores oficiales rojo y azul |
| D17 | 2026-11-30 | Nuevos casos de uso **CU-12 Importar capas desde ArcMap** y **CU-13 Exportar capas para ArcMap** (paquete nuevo "Interoperabilidad") | Pedido del equipo: compatibilidad con los archivos de los otros grupos. Documentarlos en el PUDS en T-064 |
| D18 | 2026-11-30 | **React 19 + react-leaflet 5** (no React 18 + 4 del anexo 8.1); ESLint fijado en 9 | Default razonable al hacer el scaffold; Vite instala React 19 y react-leaflet 5 es la pareja correcta. `eslint-plugin-jsx-a11y` aún no soporta ESLint 10. Confirmar con el docente si exige React 18 |
| D19 | 2026-11-30 | Imagen `pgrouting/pgrouting:16-3.4-3.6.1` fijada; topología con `pgr_createTopology` (deprecada en ≥ 3.8) | Es lo que dice el script del PUDS y evita reescribirlo. **Antes de subir de versión de pgRouting hay que migrar a `pgr_extractVertices`** (T-040 centraliza la reconstrucción) |
| D20 | 2026-11-30 | Los 6 órganos quedan **sin `ambiente`** hasta digitalizarlos (CU-03/T-031); no se usa el módulo cercano | Ningún órgano cae dentro de un módulo (a 102–373 m); usar el cercano cargaría superficies ajenas en CU-10. Decisión del equipo; sustituye el "o el más cercano" de T-005 S2 |
| D21 | 2026-11-30 | La hoja inferior móvil se implementa con `motion` (drag + anclajes 96 px/50 %/92 %), **no con vaul**; mapa base OSM (y filtro CSS para noche) en vez de CARTO | vaul monta un Radix Dialog siempre modal: oculta el mapa y el buscador a lectores de pantalla y atrapa el foco, incompatible con una hoja persistente. CARTO responde "API KEY REQUIRED" sin clave |
| D22 | 2026-12-02 | **Sendero aislado** (CU-11 A1) = tramo fuera del componente conexo principal (el de mayor longitud, `fn_componentes_red`), no «algún extremo a > 1 m» | Es lo que de verdad «no podrá usarse en las rutas»: un ramal sin salida hacia una puerta no se marca, y una unión que solo *parece* tocar la red sí. Mismo criterio en el aviso y en el panel de salud (S7) |
| D23 | 2026-12-02 | **Unión en T**: al guardar, si un extremo cae a ≤ 1 m del interior de otro tramo, ese tramo se parte ahí (`fn_conectar_sendero`) y el extremo se pega al corte | `pgr_createTopology` solo une extremo con extremo; sin esto un sendero visualmente conectado queda fuera de la red. Solo mira los extremos del tramo escrito |
| D24 | 2026-12-02 | **Snapping** del editor de senderos: atrae dentro de 12 px de pantalla (o ≤ 1 m) y deja el vértice **exactamente** sobre el nodo | 1 m son ~3 px a zoom 19, imposible de acertar con el mouse; con el vértice sobre el nodo la distancia es 0 m y la topología lo une. Constante `RADIO_PX` en `features/senderos/snap.js` |
| D25 | 2026-12-02 | En CU-10 un órgano **sin ambientes** se informa como superficie `null` («sin dato»), no 0 m² | La vista del PUDS hace `COALESCE(SUM, 0)`; un 0 parecería una medición real. Se resuelve en `reportes.repository.js` con `NULLIF`; un ambiente real nunca mide 0 |
| D26 | 2026-12-02 | Exportar la tabla (T-051): `pdfkit@0.21.0`, `exceljs@4.4.0` y `@fontsource/plus-jakarta-sans@5.3.0` (exactas, `--before` 7 días); formato desconocido → 422; nombre con la fecha de `America/La_Paz` | El PUDS pide pdfkit/exceljs y tildes con fuente embebida; la WOFF de Fontsource es la misma fuente de la UI. `npm audit`: 2 moderadas por `uuid` dentro de exceljs (v3/v5/v6 con `buf`, no se usa así); revisar al subir exceljs. Logo del PDF provisional hasta el escudo oficial (equipo). |
| D27 | 2026-12-02 | «¿Qué hay aquí?» (CU-08 A1): radio 150 m, cono ±30° (constante `CERCANO` en `organos.routes.js`); a **≤ 10 m** del órgano cuenta en cualquier dirección; **sin rumbo** (sin brújula o permiso negado) → el más cercano, avisándolo; azimut sobre `geography` | Parado junto al edificio el azimut no tiene sentido y el GPS tiembla ~5–10 m; ST_Azimuth en grados planos se tuerce ~3° a 17° S. La consulta vive en `fn_organo_en_direccion` (migración 003) para probarla en SQL |
| D28 | 2026-12-02 | 7z vía **`7zip-bin@5.2.0`** (trae 7za para Windows/Linux/macOS) y `multer@2.5.0` (exactas, `--before` 7 días); en el contenedor `USE_SYSTEM_7ZA=true` usa el p7zip de la distro (D13). GDAL local por `GDAL_BIN_DIR` (en Windows, el `bin` de QGIS 3.34); vacío = PATH | Nadie del equipo instala 7-Zip para correr los tests (decisión del usuario). El 7za de Linux del paquete es p7zip viejo: por eso en el contenedor va el de apt. `npm audit` sin vulnerabilidades nuevas |
| D29 | 2026-12-02 | Análisis CU-12 (T-070): la carga vive en `<tmp>/sig-interop/<idCarga>/` con `carga.json` (lista blanca nombre visible → dataset + capa de origen, para T-071); reanalizar con otra codificación (A3) = volver a subir con `encoding`; extensión devuelta en 4326 calculada en PostGIS (`[minLng, minLat, maxLng, maxLat]`, null sin SRID); 413 también para zip bomb (> 500 MB o > 10 000 archivos); comprimido dañado o con contraseña → 422 `ARCHIVO_DANADO`; sin capas con geometría → 422 `SIN_CAPAS` | El contrato fija `{idCarga, formato, capas, omitidas}` pero no esto. Una capa repetida en dos datasets del mismo paquete se muestra como `<dataset> · <capa>` |
| D30 | 2026-12-02 | Importación CU-12 (T-071): `POST /interop/importar` valida todo antes de convertir (422 y nada importado); `idCarga` no UUID → 422, sin `carga.json` → 410 `CARGA_VENCIDA`; `201` con, por capa y en orden, `CapaExterna` o `{nombreOrigen, error}`; todas fallan → 422 `IMPORTACION_FALLIDA`; la carga se borra solo si no falló ninguna (reintento con el mismo `idCarga`). `tipo_geometria` = el tipo más frecuente tras `ST_MakeValid`; color = cantidad de capas % 6 de la paleta §2.4. T-071 adelanta de T-072/T-073 solo `GET /capas-externas/:id/geojson` (sin sesión, solo publicadas) y `PUT /capas-externas/:id {visiblePublico}`: esas tareas lo amplían. Mini-mapa de la revisión con la extensión 4326 de PostGIS (D29), sin reproyectar en el cliente | El contrato fija `201 [CapaExterna]` pero no el fallo parcial (S3). S4 pide «Ver en el mapa» y «Publicar» antes de T-072/T-073 (usuario: adelantar lo mínimo). Regla 7: el cliente no reproyecta |
| D31 | 2026-12-02 | Revisión del lote (CU-12): un **CSV** con columnas lon/lat se toma como **EPSG:4326** (análisis y `-s_srs` al importar); `formato_origen` **por capa** según su dataset (en `carga.json`), no el del primero del comprimido; nombres repetidos `<archivo> · <capa> (n)`; `archivo_origen`, `capa_origen` y `campo_etiqueta` en **TEXT** (004 aún no estaba en `develop`); binario de GDAL/7z ausente → 500 `HERRAMIENTA_NO_DISPONIBLE`. El pie de la tabla de infraestructura con filtro **suma en el cliente** las superficies que ya calculó PostGIS | GDAL no da SRS a un CSV y el 32720 por defecto mandaba los puntos al ecuador. Sumar cifras de PostGIS no es un cálculo espacial (regla 7): pedir otro total al servidor por cada filtro no aporta |
| D32 | 2026-12-02 | Ruta (CU-09, T-041): Dijkstra no dirigido sobre `costo`; la línea empieza y termina en los puntos reales (tramo de acceso recto, con aviso si > 50 m); origen fuera del campus → entrada del campus más cercana con aviso (422 `SIN_ENTRADAS` si no hay); sin camino → 404 `SIN_CAMINO`; seguridad = extintores/centros médicos del campus a ≤ 30 m; `tiempoMin` = round(m/1,2/60) mínimo 1 | El contrato no fija estos bordes. Cálculo de ruta, longitud y proximidad en PostGIS (regla 7); solo el giro de las indicaciones se calcula en `pasos.js` |
| D33 | 2026-12-02 | Capas externas: `GET /capas-externas` sin sesión = solo publicadas, con sesión = todas; `bbox=minLng,minLat,maxLng,maxLat` (422 si inválido); `PUT` parcial valida `campoEtiqueta` contra `campos` y fusiona `estilo` (`||`); capas > 2000 elementos → canvas + bbox con debounce 300 ms; apagadas por defecto en la leyenda | El contrato no fija estos bordes (T-072/T-073) |

## Trampas conocidas

- **Migración 005 (`fn_ruta_corta`)**: aplicar a mano a la BD local (`docker compose exec -T db psql -U sig -d sig_uagrm -v ON_ERROR_STOP=1 < db/migrations/005_ruta_corta.sql`); `db/tests/rutas.sql` la prueba. Con `sendero` vacío la ruta responde 404 SIN_CAMINO.
- **La base del entorno del harness no recibe las migraciones nuevas**: `entorno.py` la crea una vez; si una tarea agrega `db/migrations/NNN_*.sql`, aplicarla a mano a `sig_h_*` (`docker compose exec -T db psql -U sig -d sig_h_… -v ON_ERROR_STOP=1 < db/migrations/NNN.sql`) o la API da 500 «relation does not exist». Tras reiniciar la PC: Docker Desktop (`D:\Docker\Docker Desktop.exe`), `docker compose up -d --wait db` y recién `entorno.py reiniciar`.
- **Mapas Leaflet dentro de tarjetas o formularios** tapan barras `sticky` (sus paneles traen z-index 200–700): envolver el mapa en un contenedor con `isolate`.
- **Leaflet rehace el `className` del elemento de un divIcon** al volver a agregar la capa (StrictMode en dev): clases o estilos puestos a mano sobre `marker.getElement()` se pierden. Estado visual variable → en el contenedor del mapa (`map.getContainer()`), heredado por CSS. jsdom no lo muestra.
- **Chrome también tiene `DeviceOrientationEvent.requestPermission`** (no solo iOS) y sin gesto de confianza o sin el permiso `sensors` responde `denied`: llamarlo siempre dentro del clic, antes del primer `await`. Un ángulo en `rotate` con transición necesita giro acumulado (`girarHacia`) o da la vuelta larga en 359°→0°.

- **`TRUNCATE usuario CASCADE` borra también `organo_especial`** (FK `actualizado_por`) y lo que cuelga de él. Para limpiar usuarios de prueba usa `DELETE FROM usuario` (la FK es `ON DELETE SET NULL`). Re-sembrar: `psql < db/init/002_seed_organos.sql`.
- **No uses `key` para reiniciar una animación en un formulario**: remonta los inputs (pierde valor y foco). Usa `useAnimate`.
- **Código pesado en `features/*/index.js`**: exportar componentes con `lazy()` si traen motion/Radix y la ruta no es de la portada, o entran al bundle público.
- **Rate limit del login por IP:** tras Nginx hay que configurar `app.set("trust proxy", …)` o todos comparten la IP del proxy (T-061).
- **Tailwind v4 solo emite las variables `@theme` que se usan**: `@theme static` es necesario si se leen con `var()` desde JS/inline (paleta de `/diseno`).
- **Radix Dialog sin `Trigger`** no devuelve el foco; `ui/Dialog.jsx` ya lo resuelve.
- **Contraste:** `text-exito`/`text-aviso` fallan AA en claro; usar `exito-fg`/`aviso-fg` para texto.
- **`pg.Pool` sin `pool.on("error")` tumba el proceso** si la BD se corta; ya está manejado en `api/src/db/pool.js`.
- **Puerto 5432 bloqueado en este Windows** (rango reservado): `.env` local usa `DB_PORT=5433`. Docker Desktop debe estar abierto antes de `docker compose`.

- **`ogrinfo -json` no trae filas** aunque se le pase `-limit`: hace falta `-features` (y `-geom=NO` para no volcar geometrías). `-oo ENCODING` solo vale para shapefile; en una .gdb solo da un aviso.
- **Orden de coordenadas:** GeoJSON/PostGIS = `[lng, lat]`; Leaflet = `[lat, lng]`. Error clásico: el mapa aparece en el océano Índico (lat/lng invertidos).
- **`pgr_createTopology` está deprecada** en pgRouting reciente (≥ 3.8) y se elimina en 4.x. El script del documento la usa. Fijar la imagen en pgRouting 3.6 **o** migrar a `pgr_extractVertices` + update de `source/target`. Decidir en T-003.
- **Trigger de superficie (CU-05 A2):** resuelto en T-033: `clasificacion_confirmada` (migración `db/migrations/001_...`). Sin confirmar, cambiar el polígono recalcula la clase; confirmada se conserva y la UI avisa. **El SQL y `db/tests/clasificacion.sql` no se han ejecutado aún.**
- **`ST_Area`/`ST_Length`/`ST_DWithin` en metros solo sobre `::geography`.** Sobre `geometry` 4326 devuelven grados.
- **Brújula en iOS:** requiere `DeviceOrientationEvent.requestPermission()` desde un gesto del usuario y usa `webkitCompassHeading`; Android usa `deviceorientationabsolute`. Todo exige HTTPS.
- **Teselas OSM:** su política de uso prohíbe tráfico intensivo; para producción usar proveedor o caché (§6 del documento). En desarrollo está bien.
- **Leaflet + Vite:** los íconos por defecto de los marcadores no cargan (rutas de imagen). Usar `L.divIcon`/íconos propios o reimportar las imágenes.
- **`MapContainer` es inmutable tras montar:** `center`/`zoom` como props no mueven el mapa; usar `useMap()` → `map.flyTo()`.

- **ArcMap `.mxd` y `.lyr` no contienen datos.** Hay que pedir `.mpk`/`.lpk` (File → Share As) o la `.gdb` comprimida. `.mdb` (Personal GDB) no se lee en Linux.
- **Shapefile:** nombres de campo de ≤ 10 caracteres, un solo tipo de geometría por archivo, codificación según `.cpg` (sin `.cpg`, ArcMap en español usa CP1252).
- **Leaflet ocupa z-index 200–1000:** toda UI flotante va en ≥ 1100 (DESIGN_SYSTEM §5.1). Los portales de Radix necesitan `z-[1400]`.
- **`backdrop-filter`** cuesta en celulares de gama baja: un solo panel de vidrio grande a la vez y nunca vidrio animado.
- **`ST_IsValid` de una LineString que se cruza a sí misma es `true`** (OGC): no sirve para rechazar senderos raros; solo atrapa largo 0.
- **`pgr_createTopology` reescribe `source/target` y recrea `sendero_vertices_pgr` en cada llamada** (`clean := true`): los ids de nodo cambian; nunca guardarlos fuera de la red.
- **`bindTooltip`/`bindPopup` de Leaflet con un string lo insertan como HTML**: con datos escritos por usuarios (nombres) pasar `document.createTextNode(...)`.
- **Reglas CSS sobre `.leaflet-*` en `index.css` afectan a todos los mapas** (público y editores admin): acotarlas con la clase del contenedor (`.mapa-vineta` = mapa público).
- **vaul no sirve para hojas persistentes:** `modal={false}` no llega al Dialog de Radix (aria-hidden sobre el resto + focus trap). Ver D21.
- **Teselas CARTO:** exigen API key (marca de agua "API KEY REQUIRED"); usar OSM/Esri.
- **No llames `flushSync`/`createRoot` durante un render** (p. ej. al generar `divIcon`): hazlo al cargar el módulo (`features/mapa/iconos.jsx`). Tampoco uses `react-dom/server` en el cliente: pesa ~65 kB gzip.
- **leaflet-draw + Vite:** importar `features/digitalizacion/leafletDraw.js` antes de `leaflet-draw` (fija `window.L` y `window.type`); sin eso falla con `L is not defined` / `type is not defined` al calcular el área.
- **Geometría sin límite de campus:** mientras `limite_campus` esté vacío, el PUT de geometría no valida «dentro del campus». Cargar el límite (T-005 S3) lo activa solo.
- **Fotos de órganos:** `sharp` las convierte a WebP en `UPLOADS_DIR` (`/uploads/organo-<id>.webp?v=`). En Docker (T-061) montar un volumen en esa ruta y hacer proxy de `/uploads` en Nginx; en dev, Vite ya lo proxea.
- **Órgano nuevo sin `ubicacion`** no aparece en `/api/capas` (filtra `ubicacion IS NOT NULL`) hasta digitalizarlo (T-031); sí aparece en la lista de admin y en la búsqueda.
- **Horarios:** `horario.js` solo interpreta «Lun-Vie HH:MM-HH:MM [y HH:MM-HH:MM]». Sin días (Guardería) no hay badge; no se adivina. Si el equipo completa los días en BD, el badge aparece solo.
- **`userEvent.click` + hoja móvil (motion `drag`)** no dispara en jsdom: usar `fireEvent.click`.
- **`.dark` en un subárbol** solo funciona porque `.dark` vuelve a declarar los `--color-*` semánticos: los de `@theme` se resuelven en `:root` y redefinir `--glass` más abajo no los cambia. Un token semántico nuevo se agrega en los dos lugares.
- **react-leaflet `icon` nuevo en cada render = `setIcon` = elemento nuevo**: se pierden clases y se repiten animaciones CSS. Los íconos se memorizan (`iconos.jsx`) y el estado visual va por clase sobre `getElement()`.
- **`Tooltip permanent`** solo se lee al crearlo: para cambiarlo con el zoom se recrea con `key`. Las etiquetas fijas van en `shadowPane` (debajo de los marcadores) para no tapar pines vecinos.
- **cmdk en jsdom** necesita `Element.prototype.scrollIntoView` (polyfill en `test/setup.js`).
- **Botón dentro de un toast de sonner en jsdom**: `userEvent.click` falla con `setPointerCapture is not a function`; usar `fireEvent.click`. Y `new Response(new Blob(...))` en jsdom rompe (`object.stream`): cuerpo en texto.
- **Etiqueta corta con `sr-only` dentro de `Button`**: el `gap` del botón separa nodos hermanos (doble espacio a la vista) y un espacio dentro del span `sr-only` se pierde en el nombre accesible de jsdom. Envolver en un solo `<span>` y dejar el espacio fuera: `<span><span className="sr-only lg:not-sr-only">Exportar</span> PDF</span>`.
- **`res.attachment(nombre)` de Express ya pone el Content-Type** por la extensión: no hace falta `res.type`.
- **Shapefile sin `.cpg` (LDID 0) en ArcMap 10.8** se lee con la codificación por defecto de ArcMap, no CP1252: «Pabellón» sale «Pabellen». La API asume CP1252 (bien para los datos de prueba), y A3 permite cambiarla. Todo shapefile que exportemos (T-072/T-073) lleva `.cpg`.

## Datos y supuestos

- **Ya existen datos SIG** en `Proyecto SIG/` (carpeta de trabajo de ArcMap; no mover, el `.mxd` usa rutas fijas):
  - `uagrm_mymaps.kml` (Google My Maps, EPSG:4326): 38 polígonos de módulos, 6 puntos de órganos especiales, 1 línea de indicaciones. **Fuente primaria.**
  - `UAGRM.gdb` (File GDB, **EPSG:32720 UTM 20S**, metros): `Campus/Modulo` (38 polígonos), `Campus/OrganoEspecial` (6 puntos), tabla `Facultad`. Generada por `construir_uagrm_gdb.py` (arcpy, Python 2.7 de ArcMap). Estructura y consultas en `Proyecto SIG/CONSULTAS.md`.
  - `organos_datos.json`: atributos de los 6 órganos (responsable, teléfono, horario, oficina, lat/lon). Texto con problemas de codificación (tildes rotas) → reparar al importar.
- **Faltan:** polígonos propios de cada órgano (hoy son puntos; se puede usar el módulo que los contiene), entradas, extintores, centros médicos, red de senderos y límite del campus.
- Centro aproximado del campus según los 6 órganos: `lat -17.7775, lng -63.1925`.
- Campo vacío en la fuente → `"(sin dato)"`; nunca inventar responsables, teléfonos u horarios.
- Herramienta SIG de escritorio real del equipo: **ArcMap 10.8** (el documento dice QGIS). `ogr2ogr` lee KML y File GDB (driver OpenFileGDB) para cargar a PostGIS.

## Preguntas abiertas


- ¿El docente exige despliegue en un servidor real o basta Docker local para la defensa?
- ¿Quién hace el levantamiento de campo (entradas, extintores, centros médicos) y cuándo?
- ¿Confirma el docente React 19 / react-leaflet 5 (D18) frente al React 18 del anexo 8.1?
