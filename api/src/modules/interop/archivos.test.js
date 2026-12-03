import { mkdir, mkdtemp, readdir, utimes } from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'
import { describe, expect, it } from 'vitest'
import { entradasDe, limpiarViejas, revisarEntradas, validarExtension } from './archivos.js'

const error = (fn) => {
  try {
    fn()
  } catch (e) {
    return e
  }
}

describe('validarExtension (S3)', () => {
  it('admite los formatos de la skill, sin importar mayúsculas', () => {
    for (const n of ['a.zip', 'b.7z', 'C.MPK', 'd.lpk', 'e.kml', 'f.kmz', 'g.geojson', 'h.json', 'i.csv'])
      expect(validarExtension(n)).toMatch(/^\./)
  })

  it('.exe y sin extensión → 415 FORMATO_NO_ADMITIDO', () => {
    for (const n of ['virus.exe', 'sin-extension', undefined])
      expect(error(() => validarExtension(n))).toMatchObject({ status: 415, codigo: 'FORMATO_NO_ADMITIDO' })
  })

  it('.mxd, .lyr, .mdb y .shp suelto explican qué pedir', () => {
    expect(error(() => validarExtension('UAGRM.mxd')).message).toMatch(/File → Share As → Map Package \(\.mpk\)/)
    expect(error(() => validarExtension('Modulos.lyr')).message).toMatch(/Layer Package \(\.lpk\)/)
    expect(error(() => validarExtension('datos.mdb')).message).toMatch(/Export → To Geodatabase/)
    expect(error(() => validarExtension('capa.shp')).message).toMatch(/\.zip.*\.shx, \.dbf, \.prj/)
  })
})

const LISTADO = [
  'Listing archive: x.zip',
  '--',
  'Path = x.zip',
  'Type = zip',
  '',
  '----------',
  'Path = UAGRM.gdb',
  'Folder = +',
  'Size = 0',
  'Attributes = D',
  'Comment = ',
  '',
  'Path = UAGRM.gdb\\a00000001.gdbtable',
  'Folder = -',
  'Size = 381',
  'Attributes = A',
  '',
].join('\r\n')

describe('entradasDe + revisarEntradas (S5)', () => {
  it('lee las entradas de `7za l -slt` sin contar el propio archivo', () => {
    const entradas = entradasDe(LISTADO)
    expect(entradas.map((e) => e.Path)).toEqual(['UAGRM.gdb', 'UAGRM.gdb\\a00000001.gdbtable'])
    expect(entradas[1].Size).toBe('381')
    expect(() => revisarEntradas(entradas)).not.toThrow()
  })

  it('zip slip: .., ruta absoluta o con unidad → 400 ARCHIVO_INSEGURO', () => {
    for (const Path of ['../evil.txt', 'a/../../evil.txt', 'a\\..\\evil.txt', '/etc/passwd', '\\x', 'C:\\Windows\\x'])
      expect(error(() => revisarEntradas([{ Path, Size: '1' }]))).toMatchObject({
        status: 400,
        codigo: 'ARCHIVO_INSEGURO',
      })
  })

  it('un enlace simbólico → 400; un nombre con puntos no es «..»', () => {
    expect(error(() => revisarEntradas([{ Path: 'a', Attributes: '_ lrwxrwxrwx' }]))).toMatchObject({ status: 400 })
    expect(error(() => revisarEntradas([{ Path: 'a', Attributes: 'A_ -rw-r--r--' }]))).toBeUndefined()
    expect(error(() => revisarEntradas([{ Path: 'v10/..capa..shp', Size: '1' }]))).toBeUndefined()
  })

  it('zip bomb: demasiados archivos o demasiado tamaño descomprimido → 413', () => {
    const limites = { archivos: 3, descomprimido: 100 }
    const muchos = Array.from({ length: 4 }, (_, i) => ({ Path: `f${i}`, Size: '1' }))
    expect(error(() => revisarEntradas(muchos, limites))).toMatchObject({ status: 413, codigo: 'ARCHIVO_GRANDE' })
    expect(error(() => revisarEntradas([{ Path: 'a', Size: '60' }, { Path: 'b', Size: '41' }], limites))).toMatchObject({
      status: 413,
    })
    expect(error(() => revisarEntradas([{ Path: 'a', Size: '100' }], limites))).toBeUndefined()
  })
})

describe('limpiarViejas (S5)', () => {
  it('borra las cargas con más de una hora y deja las recientes', async () => {
    const raiz = await mkdtemp(path.join(os.tmpdir(), 't070-raiz-'))
    await mkdir(path.join(raiz, 'vieja', 'x'), { recursive: true })
    await mkdir(path.join(raiz, 'nueva'))
    const haceDosHoras = new Date(Date.now() - 2 * 3600_000)
    await utimes(path.join(raiz, 'vieja'), haceDosHoras, haceDosHoras)
    await limpiarViejas(raiz)
    expect(await readdir(raiz)).toEqual(['nueva'])
  })

  it('sin carpeta raíz no falla', async () => {
    await expect(limpiarViejas(path.join(os.tmpdir(), 'no-existe-t070'))).resolves.toBeUndefined()
  })
})
