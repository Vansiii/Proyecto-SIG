# T-031 · Digitalizar geometría del órgano especial

- **CU:** CU-03 · **Prototipo:** P-05 · **Iteración:** 2 · **Depende de:** T-030
- **Clase:** Grande · **Riesgo:** 🔴 alto (datos geográficos, validación espacial, transacciones)
- **Rama:** `feat/T-031-digitalizar` · **Pronóstico:** ~650 líneas
- **Skills:** `leaflet-map`, `postgis-sql`, `api-endpoint`, `ui-design-system`
- **Estado:** ⬜ Pendiente

## Specs
- **S1** — "Desde el registro del órgano (CU-02), el actor elige \"Digitalizar en el mapa\". El sistema muestra el mapa base con las herramientas de dibujo de polígono y punto." (pasos 1–2)
  - Aceptación: `EditorMapa` a pantalla completa en el admin, con mapa base **Satélite** obligatorio, barra de herramientas propia (polígono, punto, editar vértices, borrar y deshacer) sobre `useLeafletDraw`, y el límite del campus visible como contorno discontinuo.
- **S2** — "El actor dibuja el contorno del edificio siguiendo la imagen satelital. El actor marca los puntos de entrada y, si corresponde, los extintores y servicios cercanos, indicando su tipo." (pasos 3–4)
  - Aceptación: al crear un punto aparece un selector de tipo (entrada, extintor o servicio) con glifos; el área se muestra en vivo mientras se dibuja.
- **S3** — "El actor presiona \"Guardar geometría\". El sistema valida que el polígono sea cerrado y válido y que esté dentro del límite del campus." (pasos 5–6)
  - Aceptación: 🔒 `PUT /api/organos/:id/geometria {ambientes: FC, puntos: FC}` valida en la BD con `ST_IsValid` y `ST_Within(limite_campus)`.
- **S4** — "El sistema guarda las geometrías en PostGIS (sistema de referencia EPSG:4326) asociadas al órgano. El sistema dibuja las nuevas geometrías en sus capas." (pasos 7–8)
  - Aceptación: en una transacción; el disparador calcula la superficie; también se actualiza `organo_especial.ubicacion` (punto dentro del polígono con `ST_PointOnSurface`); animación M16 e invalidación de `['capas']`.
- **S5** — "**A1.** Geometría inválida: si en el paso 6 el polígono se cruza a sí mismo o queda fuera del campus, el sistema resalta el error y pide corregirlo."
  - Verificación: test de API → `422 {codigo:"GEOMETRIA_INVALIDA"|"FUERA_DEL_CAMPUS", mensaje, campos:{motivo: ST_IsValidReason}}`; la UI pinta el polígono en rojo error con el mensaje.
- **S6** — "**A2.** Geometría existente: si en el paso 3 el órgano ya tiene geometría, el sistema permite mover sus vértices en lugar de dibujarla de nuevo."
- **S7** — Punto de extensión CU-05: al guardar, el panel lateral muestra la superficie calculada y "Clasificar ambiente" (T-033).

## Tasks
- [ ] **1.1** (S3, S4, S5) Endpoint de geometría transaccional + tests (válida, autointersección, fuera del campus) · evidencia: — · commit: —
- [ ] **1.2** (S1) `useLeafletDraw` + barra de herramientas propia · evidencia: — · commit: —
- [ ] **1.3** (S2) Selector de tipo de punto + área en vivo · evidencia: — · commit: —
- [ ] **1.4** (S4, S5, S6) Guardar, errores resaltados y edición de lo existente · evidencia: — · commit: —
- [ ] **1.5** (S7) Panel de superficie tras guardar · evidencia: — · commit: —

## Log
- **L1** — Definida en planificación (2026-11-30).
