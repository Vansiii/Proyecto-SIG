import { describe, expect, it } from 'vitest'
import {
  construirKml,
  construirLeeme,
  hayMulti,
  mapearCampos,
  nombreSeguro,
  porFamilia,
  renombrar,
} from './formatos.js'

describe('mapearCampos (S2: nombres ≤ 10 caracteres con mapeo explícito)', () => {
  it('abrevia, quita tildes y nunca pasa de 10', () => {
    const m = mapearCampos([
      'superficieM2',
      'tipoAmbiente',
      'clasificacion',
      'longitudM',
      'Dirección',
    ])
    expect(m).toEqual({
      superficieM2: 'sup_m2',
      tipoAmbiente: 'tipo_ambie',
      clasificacion: 'clasif',
      longitudM: 'long_m',
      Dirección: 'direccion',
    })
    for (const v of Object.values(m)) expect(v.length).toBeLessThanOrEqual(10)
  })
  it('los que chocan reciben sufijo numérico y siguen siendo únicos', () => {
    const m = mapearCampos([
      'nombre_del_edificio_a',
      'nombre_del_edificio_b',
      'nombre_del_edificio_c',
    ])
    const v = Object.values(m)
    expect(new Set(v).size).toBe(3)
    expect(v.every((x) => x.length <= 10)).toBe(true)
  })
})

describe('familias de geometría (S2: un .shp por tipo)', () => {
  const p = (type, extra = {}) => ({
    type: 'Feature',
    geometry: { type, coordinates: [] },
    properties: extra,
  })
  it('separa puntos, líneas y polígonos y descarta lo que no cabe', () => {
    const g = porFamilia([
      p('Point'),
      p('MultiPolygon'),
      p('Polygon'),
      p('LineString'),
      { geometry: null },
      p('GeometryCollection'),
    ])
    expect(Object.keys(g).sort()).toEqual(['lineas', 'poligonos', 'puntos'])
    expect(g.poligonos).toHaveLength(2)
    expect(hayMulti(g.poligonos)).toBe(true)
    expect(hayMulti(g.puntos)).toBe(false)
  })
  it('renombrar aplica el mapa y guarda objetos como texto', () => {
    const r = renombrar([p('Point', { tipoAmbiente: 'oficina', extra: { a: 1 } })], {
      tipoAmbiente: 'tipo_ambie',
    })
    expect(r[0].properties).toEqual({ tipo_ambie: 'oficina', extra: '{"a":1}' })
  })
  it('nombreSeguro', () => expect(nombreSeguro('Cañería · Módulo 3')).toBe('caneria_modulo_3'))
})

describe('construirKml (S3: estilo por capa)', () => {
  const capas = [
    {
      id: 'organos',
      etiqueta: 'Órganos <especiales>',
      color: '#D20A18',
      features: [
        {
          geometry: { type: 'Point', coordinates: [-63.19, -17.77] },
          properties: { nombre: 'Corte & Cía' },
        },
        {
          geometry: {
            type: 'MultiPolygon',
            coordinates: [
              [
                [
                  [0, 0],
                  [1, 0],
                  [1, 1],
                  [0, 0],
                ],
              ],
            ],
          },
          properties: {},
        },
        { geometry: null, properties: {} },
      ],
    },
  ]
  const kml = construirKml(capas)
  it('un estilo por capa en aabbggrr y Placemarks con el estilo', () => {
    expect(kml).toContain('<Style id="organos">')
    expect(kml).toContain('<color>ff180ad2</color>') // #D20A18 → ff + 18 0a d2
    expect(kml).toContain('<styleUrl>#organos</styleUrl>')
  })
  it('escapa el texto y arma los tipos de geometría', () => {
    expect(kml).toContain('Órganos &lt;especiales&gt;')
    expect(kml).toContain('<name>Corte &amp; Cía</name>')
    expect(kml).toContain('<Point><coordinates>-63.19,-17.77</coordinates></Point>')
    expect(kml).toContain('<MultiGeometry><Polygon>')
    expect((kml.match(/<Placemark>/g) ?? []).length).toBe(2) // la geometría nula se omite
  })
})

describe('LEEME (S2)', () => {
  it('lista cada archivo con su diccionario de campos', () => {
    const t = construirLeeme({
      formato: 'Shapefile',
      srid: 32720,
      fecha: '2026-12-02',
      archivos: [
        {
          archivo: 'ambientes.shp',
          capa: 'Ambientes',
          geometria: 'Polígonos',
          campos: { superficieM2: 'sup_m2', id: 'id' },
          total: 3,
        },
      ],
    })
    expect(t).toContain('UTM zona 20S (EPSG:32720), en metros')
    expect(t).toContain('ambientes.shp  ·  Ambientes  ·  Polígonos  ·  3 elementos')
    expect(t).toContain('sup_m2  ←  superficieM2')
    expect(t).toContain('límitan'.slice(0, 0) + 'los shapefiles limitan')
  })
})
