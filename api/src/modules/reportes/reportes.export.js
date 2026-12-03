// CU-10 pasos 5–6 (T-051): la tabla de infraestructura como xlsx (S3) o pdf (S2).
import { createRequire } from 'node:module'
import { fileURLToPath } from 'node:url'
import ExcelJS from 'exceljs'
import PDFDocument from 'pdfkit'

// ponytail: copia de las etiquetas de web/src/shared/config (tiposOrgano.js, ambientes.js); si cambian allá, aquí.
const TIPOS = {
  corte_electoral: 'Corte Electoral Universitaria',
  defensoria_universitaria: 'Defensoría Universitaria',
  guarderia: 'Guardería Universitaria',
  canal_tv: 'Canal 11 TV Universitaria',
  tribunal_justicia: 'Tribunal de Justicia Universitaria',
  contraloria: 'Contraloría Universitaria',
}
const CLASES = { pequeno: 'Pequeño', mediano: 'Mediano', grande: 'Grande' }
const AZUL = '#1D327B'
const ROJO = '#D20A18'
const SIN_DATO = '(sin dato)'
const TITULO = 'Tabla de infraestructura · Órganos Especiales'

const texto = (v) => (v == null || v === '' ? null : String(v))
const clases = (c) => (c?.length ? c.map((x) => CLASES[x] ?? x).join(', ') : null)
// [título, ancho xlsx (caracteres), ancho pdf (pt), valor]
const COLUMNAS = [
  ['Órgano', 34, 150, (f) => texto(f.nombre)],
  ['Tipo', 32, 140, (f) => TIPOS[f.tipo] ?? texto(f.tipo)],
  ['Bloque', 14, 50, (f) => texto(f.bloque)],
  ['Responsable', 26, 110, (f) => texto(f.responsable)],
  ['Horario', 22, 115, (f) => texto(f.horario)],
  ['Superficie (m²)', 16, 80, (f) => f.superficieM2 ?? null],
  ['Clasificación', 18, 90, (f) => clases(f.clasificaciones)],
]
const SUP = 5 // índice de la columna de superficie

export async function xlsx({ filas }) {
  const libro = new ExcelJS.Workbook()
  const hoja = libro.addWorksheet('Órganos Especiales', { views: [{ state: 'frozen', ySplit: 1 }] })
  hoja.columns = COLUMNAS.map(([header, width]) => ({ header, width }))
  hoja.getColumn(SUP + 1).numFmt = '#,##0.00'
  const cab = hoja.getRow(1)
  cab.font = { bold: true, color: { argb: 'FFFFFFFF' } }
  cab.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF1D327B' } }
  filas.forEach((f) => hoja.addRow(COLUMNAS.map(([, , , v]) => v(f) ?? SIN_DATO)))
  const col = String.fromCharCode(65 + SUP)
  const ultima = filas.length + 1
  const total = hoja.addRow(['Superficie total'])
  // ponytail: SUM ignora el texto «(sin dato)»; el resultado en caché lo calcula Excel al abrir.
  total.getCell(SUP + 1).value = { formula: ultima > 1 ? `SUM(${col}2:${col}${ultima})` : '0' }
  total.font = { bold: true }
  return Buffer.from(await libro.xlsx.writeBuffer())
}

const require = createRequire(import.meta.url)
const fuente = (peso) =>
  require.resolve(`@fontsource/plus-jakarta-sans/files/plus-jakarta-sans-latin-${peso}-normal.woff`)
const LOGO = fileURLToPath(new URL('../../../assets/logo.png', import.meta.url))

export function pdf({ filas, totalM2 }, { usuario, fecha }) {
  const doc = new PDFDocument({
    size: 'A4',
    layout: 'landscape',
    margin: 36,
    info: { Title: TITULO },
  })
  doc.registerFont('normal', fuente(400)).registerFont('negrita', fuente(700))
  const ancho = doc.page.width
  const izq = doc.page.margins.left
  const m2 = (n) =>
    n.toLocaleString('es-BO', { minimumFractionDigits: 2, maximumFractionDigits: 2 })

  // Cabecera azul con filete rojo (DESIGN_SYSTEM §cabecera), logo, título, fecha y usuario.
  doc.rect(0, 0, ancho, 70).fill(AZUL).rect(0, 70, ancho, 3).fill(ROJO)
  doc
    .circle(izq + 21, 35, 21)
    .fill('#FFFFFF')
    .image(LOGO, izq + 7, 21, { height: 28 })
  doc
    .fill('#FFFFFF')
    .font('negrita')
    .fontSize(16)
    .text(TITULO, izq + 54, 20)
  doc
    .font('normal')
    .fontSize(9)
    .text(
      `Generado el ${fecha.toLocaleDateString('es-BO', { dateStyle: 'long', timeZone: 'America/La_Paz' })} por ${usuario}`,
      izq + 54,
      42,
    )

  let y = 92
  // La fila crece con la celda más alta: nada se corta.
  const fila = (celdas, { fondo, fuenteFila = 'normal' } = {}) => {
    doc.font(fuenteFila).fontSize(8.5)
    const textos = celdas.map((c) => c ?? SIN_DATO)
    const alto =
      Math.max(...textos.map((t, i) => doc.heightOfString(t, { width: COLUMNAS[i][2] - 8 }))) + 14
    if (y + alto > doc.page.height - doc.page.margins.bottom) {
      doc.addPage()
      y = doc.page.margins.top
      encabezado() // cada página repite los títulos de columna
      doc.font(fuenteFila).fontSize(8.5)
    }
    if (fondo) doc.rect(izq, y, ancho - 2 * izq, alto).fill(fondo)
    let x = izq
    textos.forEach((t, i) => {
      const w = COLUMNAS[i][2]
      doc
        .fill(celdas[i] == null ? '#8A93A6' : fondo === AZUL ? '#FFFFFF' : '#0F1838')
        .text(t, x + 4, y + 7, { width: w - 8, align: i === SUP ? 'right' : 'left' })
      x += w
    })
    y += alto
  }

  const encabezado = () =>
    fila(
      COLUMNAS.map(([t]) => t),
      { fondo: AZUL, fuenteFila: 'negrita' },
    )
  encabezado()
  filas.forEach((f, i) =>
    fila(
      COLUMNAS.map(([, , , v], j) => (j === SUP && v(f) != null ? m2(v(f)) : v(f))),
      { fondo: i % 2 ? '#F1F4FB' : undefined },
    ),
  )
  const pie = COLUMNAS.map(() => '')
  pie[0] = 'Superficie total'
  pie[SUP] = `${m2(totalM2)}`
  fila(pie, { fondo: '#DDE6F8', fuenteFila: 'negrita' })
  doc.end()
  return doc
}
