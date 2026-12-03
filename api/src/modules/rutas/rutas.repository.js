import { featureCollection } from '../../lib/geojson.js'

const punto = (lng, lat) => JSON.stringify({ type: 'Point', coordinates: [lng, lat] })
const PT = (n) => `ST_SetSRID(ST_GeomFromGeoJSON($${n}), 4326)`

// Sin límite cargado (T-005 S3) todo se considera dentro del campus.
export const estaEnCampus = async (db, lng, lat) =>
  (
    await db.query(
      `SELECT (NOT EXISTS (SELECT 1 FROM limite_campus)
               OR ST_Within(${PT(1)}, (SELECT ST_Union(geom) FROM limite_campus))) AS dentro`,
      [punto(lng, lat)],
    )
  ).rows[0].dentro

const ENTRADA = `SELECT id_punto AS "idPunto", nombre, ST_X(geom) AS lng, ST_Y(geom) AS lat
  FROM punto_interes WHERE tipo = 'entrada'`

// D7: entradas del campus = sin órgano.
export const entradasCampus = async (db) =>
  (await db.query(`${ENTRADA} AND id_organo IS NULL ORDER BY nombre NULLS LAST, id_punto`)).rows

export const entradaCampusMasCercana = async (db, lng, lat) =>
  (
    await db.query(`${ENTRADA} AND id_organo IS NULL ORDER BY geom <-> ${PT(1)} LIMIT 1`, [
      punto(lng, lat),
    ])
  ).rows[0]

// D8: destino = entrada del órgano más cercana al origen; si no tiene, su ubicación.
// null = órgano inexistente o inactivo.
export async function destinoDelOrgano(db, idOrgano, lng, lat) {
  const o = (
    await db.query(
      `SELECT id_organo AS "idOrgano", nombre, ST_X(ubicacion) AS lng, ST_Y(ubicacion) AS lat
       FROM organo_especial WHERE id_organo = $1 AND estado = 'activo'`,
      [idOrgano],
    )
  ).rows[0]
  if (!o) return null
  const e = (
    await db.query(`${ENTRADA} AND id_organo = $2 ORDER BY geom <-> ${PT(1)} LIMIT 1`, [
      punto(lng, lat),
      idOrgano,
    ])
  ).rows[0]
  if (e) return { idOrgano, nombre: o.nombre, lng: e.lng, lat: e.lat }
  return o.lng == null ? { idOrgano, nombre: o.nombre, sinUbicacion: true } : o
}

// fn_ruta_corta (migración 005): sin fila = sin camino.
export async function rutaCorta(db, origen, destino) {
  const f = (
    await db.query(
      `SELECT ST_AsGeoJSON(linea)::json AS geom, distancia_m AS "distanciaM", tramos, seguridad,
              acceso_origen_m AS "accesoOrigenM", acceso_destino_m AS "accesoDestinoM"
       FROM fn_ruta_corta(${PT(1)}, ${PT(2)})`,
      [punto(origen.lng, origen.lat), punto(destino.lng, destino.lat)],
    )
  ).rows[0]
  if (!f) return null
  return { ...f, seguridad: featureCollection(f.seguridad) }
}
