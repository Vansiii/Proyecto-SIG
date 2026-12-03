import { describe, expect, it } from 'vitest'
import { generarPasos } from './pasos.js'

// ~0,0005° ≈ 55 m. Ruta: este → norte (gira a la izquierda) → norte (recto) → este (gira a la derecha).
const t = (nombre, longitudM, ...coordenadas) => ({ nombre, longitudM, coordenadas })
const x0 = -63.19
const y0 = -17.78
const d = 0.0005

describe('generarPasos (CU-09 S4)', () => {
  it('une los tramos rectos y marca los giros con su lado', () => {
    const pasos = generarPasos(
      [
        t('Av. central', 55, [x0, y0], [x0 + d, y0]),
        t('Av. central', 55, [x0 + d, y0], [x0 + 2 * d, y0]), // recto: se funde con el anterior
        t(null, 55, [x0 + 2 * d, y0], [x0 + 2 * d, y0 + d]), // norte = izquierda
        t('Paseo', 55, [x0 + 2 * d, y0 + d], [x0 + 3 * d, y0 + d]), // este = derecha
      ],
      { destino: 'Guardería' },
    )
    expect(pasos.map((p) => p.giro)).toEqual(['inicio', 'izquierda', 'derecha', 'llegada'])
    expect(pasos.map((p) => Math.round(p.distanciaM))).toEqual([106, 56, 53, 0])
    expect(pasos[0].texto).toBe('Camina por Av. central')
    expect(pasos[1].texto).toBe('Gira a la izquierda')
    expect(pasos[2].texto).toBe('Gira a la derecha y sigue por Paseo')
    expect(pasos[3].texto).toBe('Llegaste a Guardería')
    expect(pasos.map((p) => p.indice)).toEqual([1, 2, 3, 4])
  })

  it('un giro de menos de 30° no cuenta', () => {
    const pasos = generarPasos([
      t('A', 50, [x0, y0], [x0 + d, y0]),
      t('A', 50, [x0 + d, y0], [x0 + 2 * d, y0 + d * 0.1]),
    ])
    expect(pasos).toHaveLength(2) // inicio + llegada
  })

  it('suma el acceso en línea recta al primer y último paso', () => {
    const pasos = generarPasos([t('A', 50, [x0, y0], [x0 + d, y0])], {
      accesoOrigenM: 10,
      accesoDestinoM: 5.25,
    })
    expect(pasos[0].distanciaM).toBeCloseTo(53 + 15.25, 0)
  })

  it('un tramo que dobla en un vértice también da giro', () => {
    const pasos = generarPasos([t('A', 110, [x0, y0], [x0 + d, y0], [x0 + d, y0 + d])])
    expect(pasos.map((p) => p.giro)).toEqual(['inicio', 'izquierda', 'llegada'])
  })

  it('sin tramos no hay pasos', () => expect(generarPasos([])).toEqual([]))
})
