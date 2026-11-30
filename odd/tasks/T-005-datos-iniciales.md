# T-005 · Datos iniciales: importar lo existente y digitalizar lo que falta

- **CU:** CU-03, CU-11 (datos) · **Iteración:** 1 · **Depende de:** T-003
- **Clase:** Grande · **Riesgo:** 🔴 alto (calidad de datos geográficos, la base de las rutas)
- **Rama:** `feat/T-005-datos-iniciales` · **Pronóstico:** ~200 líneas de scripts + GeoJSON
- **Skills:** `arcmap-interop`, `postgis-sql`
- **Estado:** ⬜ Pendiente

## Objetivo
Poblar PostGIS con los datos reales del campus: los que ya existen en `Proyecto SIG/` y los que faltan para que funcionen las rutas (senderos, entradas, extintores, centros médicos y límite del campus).

## Specs
- **S1** — "Levantar y digitalizar la información geográfica de los Órganos Especiales en datos vectoriales: polígonos para edificios y áreas verdes, puntos para entradas, extintores y servicios, y líneas para senderos y vías internas" (PUDS §1.5.2).
- **S2** — Importar: `uagrm_mymaps.kml` (38 módulos y 6 órganos, EPSG:4326) y `organos_datos.json` (atributos). El punto de cada órgano va a `organo_especial.ubicacion`, y el polígono del módulo que lo contiene (`ST_Contains`) o el más cercano va a `ambiente` como polígono del órgano.
  - Aceptación: 6 órganos con `ubicacion`, responsable, teléfono y horario tal como en el JSON, con tildes correctas; cada uno con ≥ 1 ambiente.
- **S3** — Digitalizar en ArcMap 10.8 (o QGIS) sobre imagen satelital: límite del campus, entradas del campus (`id_organo` NULL, D7), entrada de cada órgano, extintores, centros médicos y red de senderos con los extremos conectados. Si se trabaja en `UAGRM.gdb`, la capa está en EPSG:32720 y se reproyecta al cargar.
  - Aceptación: la topología se crea sin nodos aislados no intencionales (consulta de senderos aislados de la skill `postgis-sql` → 0 filas o justificadas en el Log).
- **S4** — Todo queda en `db/seeds/geojson/*.geojson` (EPSG:4326, RFC 7946) con un script de carga idempotente (`db/seeds/cargar.sh`, con `ogr2ogr` + SQL).
  - Verificación: `docker compose down -v`, levantar, cargar → mismos conteos. Ruta de prueba entre dos entradas del campus devuelve camino.
- **S5** — Datos faltantes: "(sin dato)"; **nunca** se inventan responsables, teléfonos ni horarios.

## Tasks
- [ ] **1.1** (S2) Convertir KML → GeoJSON con `ogr2ogr` y separar en `modulos.geojson` y `organos.geojson` · evidencia: — · commit: —
- [ ] **1.2** (S2, S5) Script que une los atributos del JSON (reparando la codificación) y carga `organo_especial` y `ambiente` · evidencia: — · commit: —
- [ ] **1.3** (S3) Digitalizar límite, entradas, extintores y centros médicos (lo hace el equipo) → `limite_campus.geojson`, `puntos_interes.geojson` · evidencia: — · commit: —
- [ ] **1.4** (S3) Digitalizar la red de senderos con snapping → `senderos.geojson`; construir topología · evidencia: — · commit: —
- [ ] **1.5** (S4) `db/seeds/cargar.sh` idempotente + conteos esperados en `db/tests/seed.sql` · evidencia: — · commit: —
- [ ] **1.6** (S3) Revisión visual en ArcMap/QGIS conectando a PostGIS y captura en el Log · evidencia: — · commit: —

## Log
- **L1** — Definida en planificación (2026-11-30). Se descubrió que ya existen datos reales en `Proyecto SIG/` (MEMORY › Datos). Alcance de 6 órganos (D11).
