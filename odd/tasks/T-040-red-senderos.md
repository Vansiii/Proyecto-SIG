# T-040 · Red de senderos y puntos de seguridad

- **CU:** CU-11 · **Iteración:** 3 · **Depende de:** T-034, T-005
- **Clase:** Grande · **Riesgo:** 🔴 alto (topología de la red: si se rompe, se rompen las rutas)
- **Rama:** `feat/T-040-red-senderos` · **Pronóstico:** ~700 líneas
- **Skills:** `leaflet-map`, `postgis-sql`, `api-endpoint`, `ui-design-system`
- **Estado:** ✅ Hecha y verificada (lote 2026-12-02)

## Specs
- **S1** — "El sistema muestra el mapa con los senderos coloreados por tipo de vía, los extintores y centros médicos del campus, y las herramientas de dibujo de líneas y puntos." (paso 2)
  - Aceptación: `EditorSenderos` sobre satélite, con estilos de vía de DESIGN_SYSTEM §2.4 y los nodos de la red visibles como puntos pequeños (aislados en rojo).
- **S2** — "El actor dibuja un sendero nuevo o mueve los vértices de uno existente, e indica su nombre y tipo de vía (peatonal, vehicular, escalera o rampa). El actor marca un extintor o un centro médico y escribe su nombre o referencia." (pasos 3–4)
  - Aceptación: *snapping* a los nodos existentes a ≤ 1 m al dibujar (en el cliente, con resaltado del nodo de destino).
- **S3** — "El sistema valida que las geometrías estén dentro del campus y que cada sendero toque la red en sus extremos. El sistema guarda los cambios en PostGIS y calcula automáticamente la longitud de cada sendero." (pasos 6–7)
- **S4** — "El sistema reconstruye la topología de la red con pgRouting para que las rutas (CU-09) usen los cambios." (paso 8)
  - Aceptación: CRUD 🔒 `/api/senderos` y `/api/puntos`; cada escritura de sendero reconstruye la topología **en la misma transacción** (método decidido en T-003).
  - Verificación: test → agregar un tramo que une dos subredes hace que `pgr_dijkstra` encuentre un camino que antes no existía.
- **S5** — "**A1.** Sendero aislado: si en el paso 6 un extremo del sendero está a más de 1 m de la red, el sistema lo resalta y avisa que no podrá usarse en las rutas; el actor lo corrige o lo guarda así."
  - Aceptación: respuesta `200` con `advertencias: [{codigo:"SENDERO_AISLADO", idSendero}]` y la UI lo resalta en aviso.
- **S6** — "**A2.** Eliminar: … el sistema pide confirmación, lo borra y continúa en el paso 8." · "**A3.** Fuera del campus: … el sistema la rechaza y vuelve al paso 3." (`422 FUERA_DEL_CAMPUS`)
- **S7** — Panel de salud de la red: total en km, número de componentes conexos (`pgr_connectedComponents`) y lista de tramos aislados con "Ir al tramo".

## Tasks
- [x] **1.1** (S3, S4, S6) Endpoints de senderos y puntos con topología transaccional + tests · evidencia: `db/tests/red_senderos.sql` (S4: sin camino entre subredes → 264,57 m tras unirlas; falla con umbral roto), 11 tests en `senderos.test.js`, `.harness/evidencias/T-040/api-peticiones.txt` (24 peticiones reales) · commit: 6f411a3
- [x] **1.2** (S5, S7) Detección de aislados y componentes + endpoint de salud · evidencia: `GET /api/senderos/salud` 2 componentes con aislado [3] → 1 tras unir; `SENDERO_AISLADO` en POST y PUT (`api-peticiones.txt`) · commit: 6f411a3
- [x] **1.3** (S1, S2) `EditorSenderos` con snapping y tipos de vía · evidencia: `snap.test.js` (4), `senderos.test.jsx`, `flujo-1-snap-resaltado.png` (anillo sobre el nodo destino), 6 capturas §16 en `revisadas.md` · commit: c649a3b, 2db99cc
- [x] **1.4** (S2) Edición de puntos de seguridad · evidencia: test «paso 4» (PUT `/api/puntos/3` con [lng, lat]); flujo real: punto sin nombre frenado por `required`, extintor guardado (`flujo-6-punto-guardado.png`) · commit: 2db99cc
- [x] **1.5** (S5, S6, S7) Avisos, eliminación y panel de salud · evidencia: tests A1/A2/A3/S7; flujo real 1 → 2 componentes con tramo suelto (2 nodos rojos, toast) → «Ir al tramo» → eliminar con confirmación → 1 componente (`flujo-3`, `flujo-4`) · commit: 2db99cc
- [x] **1.6** Parte 3 de la tarea: «falla sin el cambio» 15/15, seguridad, teclado, movimiento reducido, contraste ≥ 6:1 · evidencia: `.harness/evidencias/T-040/verificaciones.md`, `mutaciones.txt` · commit: acda67f
- [x] Verificación final del lote: verificar.py --cambiados --todo en verde (lint, vitest web/api, build, pantallas 12, sql, escritorio 3e 10) y --dependencias en verde, 2026-12-02 · evidencia: `.harness/evidencias/T-040/verificaciones.md` · commit: f4717e5

## Log
- **L1** — Definida en planificación (2026-11-30).
- **L2** — 2026-12-02 · Parte 1 (BD + API). Rama apilada sobre `feat/T-010-visualizar-mapa` (lote sin subir; evita choques en MEMORY). Migración `002_red_senderos.sql`: `fn_conectar_sendero`, `fn_reconstruir_red`, `fn_componentes_red`. Decisiones D22 y D23 en MEMORY.
- **L3** — Contrato: `GET /api/senderos` (FC con `aislado`), `GET /api/senderos/salud` → `{totalKm, componentes, aislados:[{idSendero,nombre,longitudM}], nodos: FC(idNodo, aislado)}`, `POST/PUT` → Feature + `advertencias`, `DELETE` 204. `/api/puntos` solo maneja extintores y centros médicos **sin órgano** (CU-11 «generales del campus»); las entradas del campus (D7) siguen viniendo de la carga de T-005.
- **L5** — 2026-12-02 · Parte 2 (web) en la misma sesión y el mismo entorno (pedido del usuario: una tarea, una sesión). Snapping a 12 px de pantalla con el vértice exacto sobre el nodo (D24). Al mover vértices de un sendero existente no hay anillo; los extremos movidos se pegan al guardar. Se agregó `limite` a `GET /api/senderos/salud` para el contorno punteado. Un `<select>` lista senderos y puntos para elegirlos con teclado (los trazos de Leaflet no reciben foco).
- **L7** — 2026-12-02 · Parte 3 en la misma sesión (pedido del usuario). Encontró y arregló 4 fallos: XSS en el tooltip (nombre como HTML), selector que volvía a «— Elige —» (teclado), Esc del diálogo que cerraba el formulario (foco a BODY), encuadre animado con movimiento reducido. Commit acda67f.
- **L6** — Arreglo colateral: la regla móvil de 108 px de `.leaflet-bottom` (hoja inferior pública) era global y subía la atribución en los editores admin; ahora solo aplica a `.mapa-vineta`. El mapa público mantiene sus 108 px (medido).
- **L4** — `nombre` del sendero es opcional (los senderos de la carga inicial no lo traen); en puntos es obligatorio («escribe su nombre o referencia»). Una línea que se cruza a sí misma es válida en OGC: `GEOMETRIA_INVALIDA` solo atrapa la de largo 0.
- **L8** — 2026-12-02 (`/partes lote`). Parte 3 del lote, `/code-review` sobre los 42 commits (9 hallazgos corregidos con prueba que falla sin el arreglo, D31), segunda pasada de escritorio de T-071 y corrida total en verde. La tarea pasa a ✅. EditorSenderos ya no pierde la capa en edición cuando un refetch trae datos nuevos (c51ac1f).
