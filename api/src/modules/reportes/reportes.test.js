import ExcelJS from 'exceljs'
import jwt from 'jsonwebtoken'
import request from 'supertest'
import { describe, expect, it } from 'vitest'
import { crearApp } from '../../app.js'

const SECRET = 's'.repeat(32)
const REPORTE = {
  filas: [
    {
      idOrgano: 1,
      nombre: 'Canal 11',
      tipo: 'canal_tv',
      bloque: '225',
      superficieM2: 650.5,
      clasificaciones: ['grande'],
    },
    {
      idOrgano: 2,
      nombre: 'Guardería',
      tipo: 'guarderia',
      bloque: null,
      superficieM2: null,
      clasificaciones: null,
    },
  ],
  totalM2: 650.5,
}
const montar = () => {
  const consultas = []
  const pool = {
    query: async (sql, params) => (
      consultas.push({ sql, params }),
      { rows: [/FROM usuario/.test(sql) ? { nombre: 'Ana Pérez' } : REPORTE] }
    ),
  }
  return { consultas, app: crearApp({ pool, corsOrigin: 'http://x', jwtSecret: SECRET }) }
}
const token = jwt.sign({ rol: 'administrador' }, SECRET, { subject: '1' })
const binario = (res, cb) => {
  const partes = []
  res.on('data', (c) => partes.push(c)).on('end', () => cb(null, Buffer.concat(partes)))
}
const pedir = (app, q = '') =>
  request(app)
    .get(`/api/reportes/infraestructura${q}`)
    .set('Authorization', `Bearer ${token}`)
    .buffer(true)
    .parse(binario)
const ARCHIVO = /^attachment; filename="tabla-infraestructura-\d{4}-\d{2}-\d{2}\.(pdf|xlsx)"$/

describe('GET /api/reportes/infraestructura (CU-10 S1)', () => {
  it('401 sin token y no consulta la base (también con formato)', async () => {
    const { app, consultas } = montar()
    for (const q of ['', '?formato=pdf', '?formato=xlsx'])
      expect((await request(app).get(`/api/reportes/infraestructura${q}`)).status).toBe(401)
    expect(consultas).toHaveLength(0)
  })

  it('200 con {filas, totalM2} desde la vista, ordenado por tipo, en una consulta', async () => {
    const { app, consultas } = montar()
    const res = await request(app)
      .get('/api/reportes/infraestructura')
      .set('Authorization', `Bearer ${token}`)
    expect(res.status).toBe(200)
    expect(res.body).toEqual(REPORTE)
    expect(consultas).toHaveLength(1)
    expect(consultas[0].sql).toMatch(/FROM v_tabla_infraestructura/)
    expect(consultas[0].sql).toMatch(/ORDER BY f\.tipo/)
  })

  it('422 con un formato desconocido, sin consultar la base', async () => {
    const { app, consultas } = montar()
    const res = await request(app)
      .get('/api/reportes/infraestructura?formato=csv')
      .set('Authorization', `Bearer ${token}`)
    expect(res.status).toBe(422)
    expect(res.body.error.codigo).toBe('DATOS_INVALIDOS')
    expect(consultas).toHaveLength(0)
  })
})

describe('exportar (CU-10 pasos 5–6, T-051)', () => {
  it('xlsx: MIME, adjunto y se vuelve a leer con exceljs (S3)', async () => {
    const res = await pedir(montar().app, '?formato=xlsx')
    expect(res.status).toBe(200)
    expect(res.headers['content-type']).toMatch(
      /^application\/vnd\.openxmlformats-officedocument\.spreadsheetml\.sheet/,
    )
    expect(res.headers['content-disposition']).toMatch(ARCHIVO)
    expect(res.headers['content-disposition']).toMatch(/\.xlsx"$/)

    const libro = new ExcelJS.Workbook()
    await libro.xlsx.load(res.body)
    const hoja = libro.getWorksheet('Órganos Especiales')
    expect(hoja.rowCount).toBe(REPORTE.filas.length + 2) // cabecera + filas + total
    const cab = hoja.getRow(1)
    expect(cab.getCell(1).value).toBe('Órgano')
    expect(cab.getCell(1).font.bold).toBe(true)
    expect(cab.getCell(1).fill.fgColor.argb).toBe('FF1D327B')
    expect(hoja.getCell('F2').value).toBe(650.5)
    expect(hoja.getCell('F2').numFmt).toBe('#,##0.00')
    expect(hoja.getCell('B2').value).toBe('Canal 11 TV Universitaria')
    expect(hoja.getCell('C3').value).toBe('(sin dato)')
    expect(hoja.getCell('F3').value).toBe('(sin dato)')
    expect(hoja.getCell('A4').value).toBe('Superficie total')
    expect(hoja.getCell('F4').value.formula).toBe('SUM(F2:F3)')
    expect(hoja.getColumn(1).width).toBeGreaterThan(20)
  })

  it('pdf: MIME, adjunto, fuente embebida y usuario del token (S2)', async () => {
    const { app, consultas } = montar()
    const res = await pedir(app, '?formato=pdf')
    expect(res.status).toBe(200)
    expect(res.headers['content-type']).toMatch(/^application\/pdf/)
    expect(res.headers['content-disposition']).toMatch(ARCHIVO)
    expect(res.headers['content-disposition']).toMatch(/\.pdf"$/)
    const cuerpo = res.body.toString('latin1')
    expect(cuerpo.startsWith('%PDF-')).toBe(true)
    expect(cuerpo).toMatch(/PlusJakartaSans/) // fuente embebida, no Helvetica
    expect(cuerpo).not.toMatch(/\/BaseFont \/Helvetica/)
    expect(cuerpo).toMatch(/\/MediaBox \[0 0 841\.89 595\.28\]/) // A4 horizontal
    expect(consultas.find((c) => /FROM usuario/.test(c.sql)).params).toEqual(['1'])
  })
})
