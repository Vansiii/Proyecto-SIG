---
name: postgis-sql
description: Esquema, migraciones y consultas PostgreSQL + PostGIS + pgRouting del SIG UAGRM en db/ - áreas, longitudes, proximidad, validación de geometrías contra el límite del campus, búsqueda por rumbo, topología de senderos y ruta más corta. Úsala al tocar SQL, triggers, seeds GeoJSON o repositorios espaciales.
---

# PostGIS y pgRouting

Esquema base: documento §3.2.2.2 → `db/init/001_schema.sql`. Cambios posteriores: `db/migrations/NNN_descripcion.sql` (solo hacia adelante, idempotentes con `IF NOT EXISTS` cuando se pueda).

## Reglas

- SRID **4326** en todas las columnas `GEOMETRY(<Tipo>, 4326)`.
- **Metros = `::geography`.** `ST_Area(geom::geography)`, `ST_Length(geom::geography)`, `ST_DWithin(a::geography, b::geography, 30)`. Sobre `geometry` 4326 el resultado está en grados.
- Para ordenar por cercanía usa el operador KNN `<->` sobre `geometry` (usa el índice GiST), luego mide en `geography`.
- Valida en la BD, no en JS: `ST_IsValid`, `ST_IsValidReason` (para el mensaje), `ST_Within(geom, (SELECT geom FROM limite_campus))`.
- Entrada desde la API: `ST_SetSRID(ST_GeomFromGeoJSON($1), 4326)`. Salida: `ST_AsGeoJSON(geom)::json`.
- Constantes de dominio (30 m, 1 m, 100/500 m², 1,2 m/s): `.claude/docs/STEERING.md §4`.

## Recetas

**Validar polígono (CU-03)**
```sql
WITH g AS (SELECT ST_SetSRID(ST_GeomFromGeoJSON($1), 4326) AS geom)
SELECT ST_IsValid(geom) AS valido, ST_IsValidReason(geom) AS motivo,
       ST_Within(geom, (SELECT geom FROM limite_campus LIMIT 1)) AS dentro_campus
FROM g;
```

**Ficha con superficie (CU-08)**
```sql
SELECT o.*, ST_AsGeoJSON(o.ubicacion)::json AS ubicacion, COALESCE(SUM(a.superficie_m2), 0) AS superficie_total_m2
FROM organo_especial o LEFT JOIN ambiente a USING (id_organo)
WHERE o.id_organo = $1 AND o.estado = 'activo' GROUP BY o.id_organo;
```

**Órgano en la dirección del celular (CU-08 A1)** — `$1` lng, `$2` lat, `$3` rumbo°
```sql
WITH u AS (SELECT ST_SetSRID(ST_MakePoint($1, $2), 4326) AS p)
SELECT o.id_organo, ST_Distance(o.ubicacion::geography, u.p::geography) AS distancia_m
FROM organo_especial o, u
WHERE o.estado = 'activo'
  AND ST_DWithin(o.ubicacion::geography, u.p::geography, 150)
  AND abs(((degrees(ST_Azimuth(u.p, o.ubicacion)) - $3 + 540)::numeric % 360) - 180) <= 30
ORDER BY distancia_m LIMIT 1;
```

**Topología de senderos (CU-11)** — decidir en T-003 según versión (ver MEMORY):
```sql
-- pgRouting ≤ 3.7
SELECT pgr_createTopology('sendero', 0.00001, 'geom', 'id_sendero', 'source', 'target', clean := true);
-- pgRouting ≥ 3.8 (createTopology deprecada): pgr_extractVertices + UPDATE de source/target
```
Tolerancia en grados: `0.00001° ≈ 1,1 m` en Santa Cruz (≈ tolerancia de 1 m de CU-11 A1).

**Senderos aislados (CU-11 A1)**
```sql
SELECT s.id_sendero FROM sendero s
WHERE NOT EXISTS (SELECT 1 FROM sendero o WHERE o.id_sendero <> s.id_sendero
  AND ST_DWithin(o.geom::geography, ST_StartPoint(s.geom)::geography, 1))
   OR NOT EXISTS (SELECT 1 FROM sendero o WHERE o.id_sendero <> s.id_sendero
  AND ST_DWithin(o.geom::geography, ST_EndPoint(s.geom)::geography, 1));
```

**Ruta más corta (CU-09)**
```sql
-- 1. Nodo más cercano a un punto
SELECT id FROM sendero_vertices_pgr ORDER BY the_geom <-> ST_SetSRID(ST_MakePoint($1, $2), 4326) LIMIT 1;
-- 2. Dijkstra no dirigido + geometría unida
WITH r AS (
  SELECT * FROM pgr_dijkstra(
    'SELECT id_sendero AS id, source, target, costo AS cost, costo_inverso AS reverse_cost FROM sendero',
    $1::bigint, $2::bigint, directed := false))
SELECT ST_AsGeoJSON(ST_LineMerge(ST_Union(s.geom)))::json AS ruta, SUM(s.longitud_m) AS distancia_m
FROM r JOIN sendero s ON s.id_sendero = r.edge;
-- 0 filas / ruta NULL → CU-09 A2 "sin conexión en la red"
-- 3. Seguridad a ≤ 30 m
SELECT id_punto, tipo, nombre, ST_AsGeoJSON(geom)::json AS geom FROM punto_interes
WHERE tipo IN ('extintor', 'centro_medico') AND ST_DWithin(geom::geography, ST_GeomFromGeoJSON($1)::geography, 30);
```

## Verificación

- Tras cambiar esquema: `docker compose down -v && docker compose up -d db` debe recrear todo sin errores.
- Tests de repositorios espaciales contra la BD de Docker con geometrías de seed de resultado conocido (área calculada en QGIS, ruta esperada entre dos nodos).
- Revisa `EXPLAIN` si una consulta espacial no usa el índice GiST.
