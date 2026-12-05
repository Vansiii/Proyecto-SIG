import { featureCollection } from '../../lib/geojson.js'

const SENDERO = `SELECT s.id_sendero AS "idSendero", s.nombre, s.tipo_via AS "tipoVia",
    s.longitud_m::float AS "longitudM", COALESCE(NOT c.principal, FALSE) AS aislado,
    ST_AsGeoJSON(s.geom)::json AS geom
  FROM sendero s LEFT JOIN fn_componentes_red() c USING (id_sendero)`
// Puntos que gestiona el editor (CU-11 paso 4); T-088 suma las entradas del campus.
const TIPOS = `('extintor', 'centro_medico', 'entrada')`
const PUNTO = `SELECT id_punto AS "idPunto", tipo, nombre, ST_AsGeoJSON(geom)::json AS geom
  FROM punto_interes WHERE id_organo IS NULL AND tipo IN ${TIPOS}`
const g = (geometria) => JSON.stringify(geometria)

export const listarSenderos = async (db) =>
  featureCollection((await db.query(`${SENDERO} ORDER BY s.id_sendero`)).rows)

export const leerSendero = async (db, id) =>
  featureCollection((await db.query(`${SENDERO} WHERE s.id_sendero = $1`, [id])).rows).features[0]

// D6: válida y dentro del campus (sin límite cargado aún, T-005 S3, se acepta).
export const validarGeometria = async (db, geometria) =>
  (
    await db.query(
      `SELECT ST_IsValid(g) AND NOT ST_IsEmpty(g) AND ST_Length(g) > 0 AS valido,
              (NOT EXISTS (SELECT 1 FROM limite_campus)
               OR ST_Within(g, (SELECT ST_Union(geom) FROM limite_campus))) AS dentro
       FROM (SELECT ST_SetSRID(ST_GeomFromGeoJSON($1), 4326) AS g) t`,
      [g(geometria)],
    )
  ).rows[0]

export const puntoDentro = async (db, geometria) =>
  (
    await db.query(
      `SELECT (NOT EXISTS (SELECT 1 FROM limite_campus)
               OR ST_Within(ST_SetSRID(ST_GeomFromGeoJSON($1), 4326),
                            (SELECT ST_Union(geom) FROM limite_campus))) AS dentro`,
      [g(geometria)],
    )
  ).rows[0].dentro

// Escritura de la red: bloquea la tabla (dos guardados a la vez no reconstruyen en paralelo),
// escribe, pega los extremos a la red y reconstruye la topología en la misma transacción (S4).
export const bloquearRed = (db) => db.query('LOCK TABLE sendero IN SHARE ROW EXCLUSIVE MODE')

export const insertarSendero = async (db, { nombre, tipoVia, geometry }) =>
  (
    await db.query(
      `INSERT INTO sendero (nombre, tipo_via, geom) VALUES ($1, $2, ST_SetSRID(ST_GeomFromGeoJSON($3), 4326))
       RETURNING id_sendero AS id`,
      [nombre, tipoVia, g(geometry)],
    )
  ).rows[0].id

export const actualizarSendero = async (db, id, { nombre, tipoVia, geometry }) =>
  (
    await db.query(
      `UPDATE sendero SET nombre = $2, tipo_via = $3, geom = ST_SetSRID(ST_GeomFromGeoJSON($4), 4326)
       WHERE id_sendero = $1`,
      [id, nombre, tipoVia, g(geometry)],
    )
  ).rowCount > 0

export const borrarSendero = async (db, id) =>
  (await db.query('DELETE FROM sendero WHERE id_sendero = $1', [id])).rowCount > 0

export async function rehacerRed(db, id) {
  if (id) await db.query('SELECT fn_conectar_sendero($1)', [id])
  await db.query('SELECT fn_reconstruir_red()')
}

// S7: salud de la red. Los nodos salen de los extremos de cada tramo (source/target).
// Incluye el límite del campus para que el editor lo dibuje (A3).
export async function saludRed(db) {
  const [r, a, n, l] = await Promise.all([
    db.query(`SELECT COALESCE(sum(longitud_m), 0)::float / 1000 AS "totalKm",
                (SELECT count(DISTINCT componente)::int FROM fn_componentes_red()) AS componentes
              FROM sendero`),
    db.query(`SELECT s.id_sendero AS "idSendero", s.nombre, s.longitud_m::float AS "longitudM"
              FROM sendero s JOIN fn_componentes_red() c USING (id_sendero)
              WHERE NOT c.principal ORDER BY s.id_sendero`),
    db.query(`WITH c AS (SELECT * FROM fn_componentes_red())
              SELECT DISTINCT ON (nodo) nodo AS "idNodo", aislado, geom FROM (
                SELECT s.source AS nodo, NOT c.principal AS aislado, ST_AsGeoJSON(ST_StartPoint(s.geom))::json AS geom
                FROM sendero s JOIN c USING (id_sendero)
                UNION ALL
                SELECT s.target, NOT c.principal, ST_AsGeoJSON(ST_EndPoint(s.geom))::json
                FROM sendero s JOIN c USING (id_sendero)) t
              ORDER BY nodo`),
    db.query('SELECT nombre, ST_AsGeoJSON(geom)::json AS geom FROM limite_campus ORDER BY id'),
  ])
  return {
    ...r.rows[0],
    aislados: a.rows,
    nodos: featureCollection(n.rows),
    limite: featureCollection(l.rows),
  }
}

// CU-11 pasos 4 y A2: extintores, centros médicos y entradas generales del campus (sin órgano).
export const listarPuntos = async (db) =>
  featureCollection((await db.query(`${PUNTO} ORDER BY id_punto`)).rows)

const DEVOLVER_PUNTO = `RETURNING id_punto AS "idPunto", tipo, nombre, ST_AsGeoJSON(geom)::json AS geom`

export async function guardarPunto(db, id, { tipo, nombre, geometry }) {
  const r = id
    ? await db.query(
        `UPDATE punto_interes SET tipo = $2, nombre = $3, geom = ST_SetSRID(ST_GeomFromGeoJSON($4), 4326)
         WHERE id_punto = $1 AND id_organo IS NULL AND tipo IN ${TIPOS} ${DEVOLVER_PUNTO}`,
        [id, tipo, nombre, g(geometry)],
      )
    : await db.query(
        `INSERT INTO punto_interes (tipo, nombre, geom)
         VALUES ($1, $2, ST_SetSRID(ST_GeomFromGeoJSON($3), 4326)) ${DEVOLVER_PUNTO}`,
        [tipo, nombre, g(geometry)],
      )
  return featureCollection(r.rows).features[0]
}

export const borrarPunto = async (db, id) =>
  (
    await db.query(
      `DELETE FROM punto_interes WHERE id_punto = $1 AND id_organo IS NULL
         AND tipo IN ${TIPOS}`,
      [id],
    )
  ).rowCount > 0
