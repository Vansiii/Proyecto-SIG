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
