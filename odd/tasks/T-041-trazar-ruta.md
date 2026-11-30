# T-041 · Trazar ruta al órgano especial

- **CU:** CU-09 · **Prototipo:** P-03 · **Iteración:** 3 · **Depende de:** T-040, T-012
- **Clase:** Grande · **Riesgo:** 🔴 alto (cálculo de rutas, GPS)
- **Rama:** `feat/T-041-trazar-ruta` · **Pronóstico:** ~750 líneas
- **Skills:** `postgis-sql`, `api-endpoint`, `geo-mobile`, `leaflet-map`, `ui-design-system`, `ux-patterns`
- **Estado:** ⬜ Pendiente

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
- [ ] **1.1** (S2, S3, S5, S6) Módulo `rutas` (nodo más cercano, Dijkstra, unión de geometría, seguridad, fuera del campus) + tests · evidencia: — · commit: —
- [ ] **1.2** (S4) Generación de `pasos` (rumbo entre tramos → "gira a la izquierda/derecha", distancia) + tests · evidencia: — · commit: —
- [ ] **2.1** (S1, S7) `SelectorOrigen` con GPS, mapa y entradas · evidencia: — · commit: —
- [ ] **2.2** (S4) `RutaView`: capa de ruta con casing y animación M7, marcadores de seguridad · evidencia: — · commit: —
- [ ] **2.3** (S4) `RouteSummary` + `StepList` (al tocar un paso, la cámara va al tramo) · evidencia: — · commit: —
- [ ] **2.4** (S4) URL compartible y botón "Cómo llegar" habilitado en la ficha · evidencia: — · commit: —

## Log
- **L1** — Definida en planificación (2026-11-30).
