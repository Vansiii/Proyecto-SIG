// Extensión de cada capa reproyectada a EPSG:4326 en PostGIS ([minLng, minLat, maxLng, maxLat]).
// Capas sin SRID, sin extensión o con un SRID que PostGIS no conoce → null.
export async function extensiones4326(pool, capas) {
  const entrada = capas.map((c) => ({ srid: c.srid, e: c.extension }))
  const { rows } = await pool.query(
    `SELECT (t.i - 1)::int AS i,
            ARRAY[ST_XMin(g), ST_YMin(g), ST_XMax(g), ST_YMax(g)]::float8[] AS extension
     FROM jsonb_array_elements($1::jsonb) WITH ORDINALITY AS t(c, i)
     JOIN spatial_ref_sys s ON s.srid = (t.c->>'srid')::int
     CROSS JOIN LATERAL ST_Transform(ST_MakeEnvelope(
       (t.c->'e'->>0)::float8, (t.c->'e'->>1)::float8, (t.c->'e'->>2)::float8, (t.c->'e'->>3)::float8,
       s.srid), 4326) AS g
     WHERE jsonb_array_length(t.c->'e') = 4`,
    [JSON.stringify(entrada)],
  )
  const porIndice = new Map(rows.map((r) => [r.i, r.extension]))
  return capas.map((_, i) => porIndice.get(i) ?? null)
}

// DESIGN_SYSTEM §2.4: paleta rotativa de capas externas.
export const PALETA = ['#64748B', '#A16207', '#4D7C0F', '#0369A1', '#7E22CE', '#BE123C']
export const LOTE = 1000

export const CAPA_EXTERNA = `id_capa AS id, nombre, grupo_origen AS "grupoOrigen", formato_origen AS "formatoOrigen",
  archivo_origen AS "archivoOrigen", capa_origen AS "capaOrigen", srid_origen AS "sridOrigen",
  tipo_geometria AS "tipoGeometria", campos, campo_etiqueta AS "campoEtiqueta", estilo,
  visible_publico AS "visiblePublico", total_entidades AS "totalEntidades", importado_en AS "importadoEn"`

// T-071 S3: una capa en su transacción (`db` ya en BEGIN). Lotes de 1000, ST_MakeValid, total y tipo reales.
// ponytail: color = cantidad de capas % 6; si se borran capas, puede repetirse un color vecino.
export async function guardarCapa(db, capa, features) {
  const {
    rows: [{ id }],
  } = await db.query(
    `INSERT INTO capa_externa (nombre, grupo_origen, formato_origen, archivo_origen, capa_origen, srid_origen,
       tipo_geometria, campos, campo_etiqueta, estilo, importado_por)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8::jsonb, $9,
       jsonb_build_object('color', ($10::text[])[(SELECT count(*) FROM capa_externa) % 6 + 1],
                          'opacidad', 0.35, 'grosor', 2), $11)
     RETURNING id_capa AS id`,
    [
      capa.nombre, capa.grupoOrigen, capa.formatoOrigen, capa.archivoOrigen, capa.capaOrigen, capa.sridOrigen,
      capa.tipoGeometria.slice(0, 20), JSON.stringify(capa.campos), capa.campoEtiqueta, PALETA, capa.importadoPor,
    ],
  )
  for (let i = 0; i < features.length; i += LOTE)
    await db.query(
      `INSERT INTO entidad_externa (id_capa, geom, propiedades)
       SELECT $1, ST_MakeValid(ST_SetSRID(ST_GeomFromGeoJSON(f->'geometry'), 4326)),
              CASE jsonb_typeof(f->'properties') WHEN 'object' THEN f->'properties' ELSE '{}'::jsonb END
       FROM jsonb_array_elements($2::jsonb) AS f
       WHERE jsonb_typeof(f->'geometry') = 'object'`,
      [id, JSON.stringify(features.slice(i, i + LOTE))],
    )
  const { rows } = await db.query(
    `UPDATE capa_externa c SET
       total_entidades = (SELECT count(*) FROM entidad_externa WHERE id_capa = $1),
       tipo_geometria = COALESCE((SELECT substr(ST_GeometryType(geom), 4) FROM entidad_externa
                                  WHERE id_capa = $1 GROUP BY 1 ORDER BY count(*) DESC LIMIT 1), c.tipo_geometria)
     WHERE id_capa = $1
     RETURNING ${CAPA_EXTERNA}`,
    [id],
  )
  return rows[0]
}
