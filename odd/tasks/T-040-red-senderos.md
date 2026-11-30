# T-040 · Red de senderos y puntos de seguridad

- **CU:** CU-11 · **Iteración:** 3 · **Depende de:** T-034, T-005
- **Clase:** Grande · **Riesgo:** 🔴 alto (topología de la red: si se rompe, se rompen las rutas)
- **Rama:** `feat/T-040-red-senderos` · **Pronóstico:** ~700 líneas
- **Skills:** `leaflet-map`, `postgis-sql`, `api-endpoint`, `ui-design-system`
- **Estado:** ⬜ Pendiente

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
- [ ] **1.1** (S3, S4, S6) Endpoints de senderos y puntos con topología transaccional + tests · evidencia: — · commit: —
- [ ] **1.2** (S5, S7) Detección de aislados y componentes + endpoint de salud · evidencia: — · commit: —
- [ ] **1.3** (S1, S2) `EditorSenderos` con snapping y tipos de vía · evidencia: — · commit: —
- [ ] **1.4** (S2) Edición de puntos de seguridad · evidencia: — · commit: —
- [ ] **1.5** (S5, S6, S7) Avisos, eliminación y panel de salud · evidencia: — · commit: —

## Log
- **L1** — Definida en planificación (2026-11-30).
