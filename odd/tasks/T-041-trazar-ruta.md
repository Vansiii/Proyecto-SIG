# T-041 · Trazar ruta al órgano especial

- **CU:** CU-09 · **Prototipo:** P-03 · **Iteración:** 3 · **Depende de:** T-040, T-012
- **Clase:** Grande · **Riesgo:** 🔴 alto (cálculo de rutas, GPS)
- **Rama:** `feat/T-041-trazar-ruta` · **Pronóstico:** ~750 líneas
- **Skills:** `postgis-sql`, `api-endpoint`, `geo-mobile`, `leaflet-map`, `ui-design-system`, `ux-patterns`
- **Estado:** ✅ Hecha

## Objetivo
La experiencia estrella: elegir "Cómo llegar" y ver la ruta dibujarse sola por los senderos, con los puntos de seguridad latiendo a lo largo del camino.

## Specs
- **S1** — "Desde la ficha del órgano (CU-08) o desde el mapa, el actor elige \"Cómo llegar\". El sistema ofrece como punto de inicio la ubicación actual (GPS) o un punto elegido en el mapa, por ejemplo una entrada del campus." (pasos 1–2)
  - Aceptación: selector de origen con tres opciones: "Mi ubicación", "Elegir en el mapa" (modo clic con cursor de mira) y una lista de entradas del campus.
- **S2** — "La API ubica los nodos más cercanos de la red de senderos y calcula la ruta más corta con pgRouting (algoritmo de Dijkstra)." (paso 5)
  - Aceptación: `GET /api/rutas?origen=lng,lat&destino=<idOrgano>` → `{ruta: Feature<LineString>, distanciaM, tiempoMin, seguridad: FC, pasos: [...]}`. Destino = la entrada del órgano más cercana al origen o su `ubicacion` (D8); tiempo con 1,2 m/s (D9).
  - Verificación: test con la red de seed y una ruta esperada conocida (distancia ± 1 m).
- **S3** — "La API busca los extintores y centros médicos que están a menos de 30 m de la ruta (función ST_DWithin)." (paso 6)
- **S4** — "El sistema dibuja la ruta, muestra la distancia y el tiempo estimado a pie y marca los extintores y centros médicos del trayecto." (paso 7)
  - Aceptación: animación **M7** (trazo + punto que recorre + ping de seguridad), RouteSummary con métricas M8 y chips de seguridad, StepList (pasos con giro calculado a partir del cambio de rumbo entre tramos; nombre del sendero si existe), `aria-live` "Ruta lista: N metros, M minutos", vibración corta y URL `/ruta?hasta=&desde=`.
- **S5** — "**A1.** Inicio fuera del campus: si en el paso 3 el punto está fuera de la Ciudad Universitaria, el sistema traza la ruta desde la entrada más cercana." (D7, con aviso)
- **S6** — "**A2.** Sin conexión en la red: si en el paso 5 no existe un camino entre los nodos, el sistema avisa al actor." → `404 SIN_CAMINO` y el texto de `ux-patterns`.
- **S7** — "**A3.** GPS no disponible: si en el paso 2 no se obtiene la ubicación, el sistema pide elegir el punto de inicio en el mapa."

## Tasks
- [x] **1.1** (S2, S3, S5, S6) Módulo `rutas` (nodo más cercano, Dijkstra, unión de geometría, seguridad, fuera del campus) + tests · evidencia: `db/migrations/005_ruta_corta.sql` (`fn_ruta_corta`) + `db/tests/rutas.sql` OK (106,0 m ±1, orden de seguridad, aislado/vacío sin filas); `api/src/modules/rutas` + `rutas.test.js` (19 tests con pasos); probado contra PostGIS real con supertest · commit: b3767ae
- [x] **1.2** (S4) Generación de `pasos` (rumbo entre tramos → "gira a la izquierda/derecha", distancia) + tests · evidencia: `pasos.js` (giro ≥ 30° también dentro de un tramo) + `pasos.test.js` · commit: b3767ae
- [x] **2.1** (S1, S7) `SelectorOrigen` con GPS, mapa y entradas · evidencia: `SelectorOrigen.jsx`, test A3 (sin GPS → modo mapa) · commit: 30d97b1
- [x] **2.2** (S4) `RutaView`: capa de ruta con casing y animación M7, marcadores de seguridad · evidencia: `CapaRuta.jsx` + CSS M7 (trazo, punto, ping); sin verificación visual en navegador (extensión Chrome no conectada) · commit: 30d97b1
- [x] **2.3** (S4) `RouteSummary` + `StepList` (al tocar un paso, la cámara va al tramo) · evidencia: `ResumenRuta.jsx`, `ListaPasos.jsx` (tocar paso → cámara) · commit: 30d97b1
- [x] **2.4** (S4) URL compartible y botón "Cómo llegar" habilitado en la ficha · evidencia: URL `/ruta?hasta=&desde=` y «Cómo llegar» habilitado en la ficha; `rutas.test.jsx` (7) · commit: 30d97b1

## Log
- **L1** — Definida en planificación (2026-11-30).
- **L2** — Implementada (2026-12-02). Origen fuera del campus → entrada del campus más cercana con aviso; origen > 50 m de la red → aviso (primer tramo en línea recta); origen y destino en el mismo nodo = sin camino (ponytail en la migración). `GET /api/rutas/entradas` alimenta el selector. Pendiente fuera de código: verificación visual de M7 en navegador y caminata real (T-063).
