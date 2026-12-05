import { mkdtemp, writeFile } from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'
import { describe, expect, it } from 'vitest'
import { argumentosOgrinfo, ejecutar, normalizar } from './gdal.js'

const cs = (id) => ({ projjson: { id } })

describe('normalizar (T-070 S2, S4)', () => {
  const json = {
    layers: [
      { name: 'Facultad', geometryFields: [], featureCount: 5, fields: [] },
      {
        name: 'Modulo',
        featureCount: 38,
        geometryFields: [
          { type: 'MultiPolygon', extent: [1, 2, 3, 4], coordinateSystem: cs({ authority: 'EPSG', code: 32720 }) },
        ],
        fields: [{ name: 'nombre', type: 'String', alternativeName: 'Nombre del módulo' }],
        features: [{ properties: { nombre: 'Módulo 225' } }],
      },
      {
        name: 'Ruta',
        featureCount: 1,
        geometryFields: [{ type: 'LineString', coordinateSystem: cs({ authority: 'OGC', code: 'CRS84' }) }],
      },
      { name: 'SinPrj', featureCount: 2, geometryFields: [{ type: 'Point' }] },
    ],
  }
  const { capas, omitidas } = normalizar(json)

  it('una tabla sin geometría va a omitidas', () => {
    expect(omitidas).toEqual([{ nombre: 'Facultad', motivo: 'sin geometría' }])
    expect(capas.map((c) => c.nombre)).toEqual(['Modulo', 'Ruta', 'SinPrj'])
  })

  it('capa con tipo, total, srid EPSG, campos con alias, extensión y muestra', () => {
    expect(capas[0]).toEqual({
      nombre: 'Modulo',
      tipoGeometria: 'MultiPolygon',
      total: 38,
      srid: 32720,
      campos: [{ nombre: 'nombre', tipo: 'String', alias: 'Nombre del módulo' }],
      extension: [1, 2, 3, 4],
      muestra: [{ nombre: 'Módulo 225' }],
    })
  })

  it('CRS84 cuenta como 4326; sin sistema de referencia → srid null (A2)', () => {
    expect(capas[1].srid).toBe(4326)
    expect(capas[2].srid).toBeNull()
    expect(capas[2].muestra).toEqual([])
  })

  it('CRS compuesto (WGS 84 + EGM96 de un KML→gdb) toma el SRID horizontal', () => {
    const compuesto = {
      projjson: {
        type: 'CompoundCRS',
        components: [{ type: 'GeographicCRS', id: { authority: 'EPSG', code: 4326 } }, { type: 'VerticalCRS' }],
      },
    }
    const { capas: [c] } = normalizar({
      layers: [{ name: 'Points', geometryFields: [{ type: 'Point', coordinateSystem: compuesto }] }],
    })
    expect(c.srid).toBe(4326)
  })
})

describe('argumentosOgrinfo (S4: codificación)', () => {
  it('shapefile sin .cpg → CP1252; con encoding elegido → ese; con .cpg → el del .cpg', async () => {
    const dir = await mkdtemp(path.join(os.tmpdir(), 't070-'))
    const shp = path.join(dir, 'a.shp')
    expect(argumentosOgrinfo(shp)).toContain('ENCODING=CP1252')
    expect(argumentosOgrinfo(shp, 'UTF-8')).toContain('ENCODING=UTF-8')
    await writeFile(path.join(dir, 'a.cpg'), 'UTF-8')
    expect(argumentosOgrinfo(shp).join(' ')).not.toMatch(/ENCODING/)
    expect(argumentosOgrinfo(shp, 'ISO-8859-1')).toContain('ENCODING=ISO-8859-1')
  })

  // En Windows el disco no distingue mayúsculas: esta prueba solo muerde en Linux (el contenedor).
  it('CALLES.CPG en mayúsculas también cuenta como .cpg', async () => {
    const dir = await mkdtemp(path.join(os.tmpdir(), 't070-'))
    await writeFile(path.join(dir, 'CALLES.CPG'), 'UTF-8')
    expect(argumentosOgrinfo(path.join(dir, 'CALLES.SHP')).join(' ')).not.toMatch(/ENCODING/)
  })

  it('la ruta va al final como un solo argumento y la .gdb no lleva ENCODING', () => {
    const args = argumentosOgrinfo('C:/x y/UAGRM.gdb', 'UTF-8')
    expect(args.at(-1)).toBe('C:/x y/UAGRM.gdb')
    expect(args.join(' ')).not.toMatch(/ENCODING/)
    expect(args).toEqual(expect.arrayContaining(['-json', '-features', '-limit', '5', '-geom=NO']))
  })
})

describe('ejecutar (S5)', () => {
  it('tiempo agotado → 422 TIEMPO_AGOTADO', async () => {
    const e = await ejecutar(process.execPath, ['-e', 'setTimeout(() => {}, 10000)'], { timeout: 200 }).catch(
      (x) => x,
    )
    expect(e).toMatchObject({ status: 422, codigo: 'TIEMPO_AGOTADO' })
  })

  it('no pasa por un shell: los metacaracteres llegan literales', async () => {
    const salida = await ejecutar(process.execPath, ['-e', 'console.log(process.argv[1])', '$(whoami) & dir'])
    expect(salida.trim()).toBe('$(whoami) & dir')
  })

  it('binario ausente (GDAL_BIN_DIR mal puesto) → 500 HERRAMIENTA_NO_DISPONIBLE, no «archivo sin capas»', async () => {
    const e = await ejecutar(path.join(os.tmpdir(), 'no-existe', 'ogrinfo'), ['-json']).catch((x) => x)
    expect(e).toMatchObject({ status: 500, codigo: 'HERRAMIENTA_NO_DISPONIBLE' })
  })
})
