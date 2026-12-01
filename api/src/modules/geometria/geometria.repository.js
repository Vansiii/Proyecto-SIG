import { featureCollection } from '../../lib/geojson.js'

const AMBIENTES = `SELECT id_ambiente AS "idAmbiente", tipo_ambiente AS "tipoAmbiente",
    superficie_m2::float AS "superficieM2", clasificacion,
    clasificacion_confirmada AS "clasificacionConfirmada",
    CASE WHEN superficie_m2 < 100 THEN 'pequeno' WHEN superficie_m2 <= 500 THEN 'mediano'
         ELSE 'grande' END AS "claseSugerida",
    ST_AsGeoJSON(geom)::json AS geom
  FROM ambiente WHERE id_organo = $1 ORDER BY id_ambiente`
const PUNTOS = `SELECT id_punto AS "idPunto", tipo, nombre, ST_AsGeoJSON(geom)::json AS geom
  FROM punto_interes WHERE id_organo = $1 ORDER BY id_punto`

export const organoExiste = async (db, id) =>
  (await db.query('SELECT 1 FROM organo_especial WHERE id_organo = $1', [id])).rowCount > 0

export async function leerGeometria(db, id) {
  const [a, p, l] = await Promise.all([
    db.query(AMBIENTES, [id]),
    db.query(PUNTOS, [id]),
    db.query(
      'SELECT nombre, ST_AsGeoJSON(ST_Union(geom))::json AS geom FROM limite_campus GROUP BY nombre',
    ),
  ])
  return {
    ambientes: featureCollection(a.rows),
    puntos: featureCollection(p.rows),
    limite: featureCollection(l.rows),
  }
}

// D6: validación en la BD. `dentro` es true si aún no hay límite cargado (T-005 S3).
export const validarPoligono = async (db, geometria) =>
  (
    await db.query(
      `SELECT ST_IsValid(g) AS valido, ST_IsValidReason(g) AS motivo,
              (NOT EXISTS (SELECT 1 FROM limite_campus)
               OR ST_Within(g, (SELECT ST_Union(geom) FROM limite_campus))) AS dentro
       FROM (SELECT ST_SetSRID(ST_GeomFromGeoJSON($1), 4326) AS g) t`,
      [JSON.stringify(geometria)],
    )
  ).rows[0]

export const puntoDentro = async (db, geometria) =>
  (
    await db.query(
      `SELECT (NOT EXISTS (SELECT 1 FROM limite_campus)
               OR ST_Within(g, (SELECT ST_Union(geom) FROM limite_campus))) AS dentro
       FROM (SELECT ST_SetSRID(ST_GeomFromGeoJSON($1), 4326) AS g) t`,
      [JSON.stringify(geometria)],
    )
  ).rows[0].dentro

// Los ids existentes se actualizan (conservan tipo y clasificación); los ausentes se borran; lo nuevo se inserta.
export async function sincronizarAmbientes(db, idOrgano, poligonos) {
  const conservar = poligonos.filter((p) => p.id).map((p) => p.id)
  await db.query('DELETE FROM ambiente WHERE id_organo = $1 AND id_ambiente <> ALL($2::int[])', [
    idOrgano,
    conservar,
  ])
  for (const { id, geometry } of poligonos) {
    const g = JSON.stringify(geometry)
    if (id) {
      const r = await db.query(
        `UPDATE ambiente SET geom = ST_SetSRID(ST_GeomFromGeoJSON($3), 4326)
         WHERE id_ambiente = $1 AND id_organo = $2`,
        [id, idOrgano, g],
      )
      if (r.rowCount) continue
    }
    await db.query(
      'INSERT INTO ambiente (id_organo, geom) VALUES ($1, ST_SetSRID(ST_GeomFromGeoJSON($2), 4326))',
      [idOrgano, g],
    )
  }
}

export async function sincronizarPuntos(db, idOrgano, puntos) {
  const conservar = puntos.filter((p) => p.id).map((p) => p.id)
  await db.query('DELETE FROM punto_interes WHERE id_organo = $1 AND id_punto <> ALL($2::int[])', [
    idOrgano,
    conservar,
  ])
  for (const { id, tipo, geometry } of puntos) {
    const g = JSON.stringify(geometry)
    if (id) {
      const r = await db.query(
        `UPDATE punto_interes SET tipo = $4, geom = ST_SetSRID(ST_GeomFromGeoJSON($3), 4326)
         WHERE id_punto = $1 AND id_organo = $2`,
        [id, idOrgano, g, tipo],
      )
      if (r.rowCount) continue
    }
    await db.query(
      `INSERT INTO punto_interes (id_organo, tipo, geom) VALUES ($1, $3, ST_SetSRID(ST_GeomFromGeoJSON($2), 4326))`,
      [idOrgano, g, tipo],
    )
  }
}

// ubicacion = punto dentro del contorno (ST_PointOnSurface), para marcador, ruta y búsqueda.
export const actualizarUbicacion = async (db, idOrgano, usuarioId) =>
  db.query(
    `UPDATE organo_especial SET actualizado_por = $2, fecha_actualizacion = now(),
       ubicacion = COALESCE(
         (SELECT ST_PointOnSurface(ST_Union(geom)) FROM ambiente WHERE id_organo = $1), ubicacion)
     WHERE id_organo = $1`,
    [idOrgano, usuarioId],
  )

// CU-05 paso 6: al guardar, la clase queda confirmada y el disparador ya no la recalcula.
export const clasificarAmbiente = async (pool, id, { tipoAmbiente, clasificacion }) =>
  (
    await pool.query(
      `UPDATE ambiente SET tipo_ambiente = $2, clasificacion = $3, clasificacion_confirmada = TRUE
       WHERE id_ambiente = $1
       RETURNING id_ambiente AS "idAmbiente", id_organo AS "idOrgano", tipo_ambiente AS "tipoAmbiente",
         superficie_m2::float AS "superficieM2", clasificacion,
         clasificacion_confirmada AS "clasificacionConfirmada"`,
      [id, tipoAmbiente, clasificacion],
    )
  ).rows[0]
