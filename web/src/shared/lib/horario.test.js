import { estadoHorario, interpretarHorario } from './horario.js'

// Formatos reales de Proyecto SIG/organos_datos.json
const PARTIDO = 'Lun-Vie 08:00-12:00 y 14:00-18:00'
const CORRIDO = 'Lun-Vie 08:00-15:00'
const SIN_DIAS = 'Mañana 07:30-12:10; tarde 13:45-18:30'

// La Paz = UTC-4: 2026-12-02 es miércoles; 12:00 UTC = 08:00 en La Paz.
const lapaz = (dia, hhmm) => new Date(`2026-12-${dia}T${hhmm}:00-04:00`)

describe('interpretarHorario', () => {
  it('lee días y tramos', () => {
    expect(interpretarHorario(PARTIDO)).toEqual({
      dias: [1, 2, 3, 4, 5],
      tramos: [
        [480, 720],
        [840, 1080],
      ],
    })
    expect(interpretarHorario(CORRIDO).tramos).toEqual([[480, 900]])
  })

  it.each([SIN_DIAS, null, '', 'Lunes a viernes', 'Lun-Vie 25:00-26:00', 'Vie-Lun 08:00-12:00'])(
    'no adivina: %j → null',
    (texto) => expect(interpretarHorario(texto)).toBeNull(),
  )
})

describe('estadoHorario (zona America/La_Paz)', () => {
  it('abierto, cerrado entre tramos y fuera de horario', () => {
    expect(estadoHorario(PARTIDO, lapaz('02', '09:00'))).toBe('abierto')
    expect(estadoHorario(PARTIDO, lapaz('02', '13:00'))).toBe('cerrado')
    expect(estadoHorario(PARTIDO, lapaz('02', '19:00'))).toBe('cerrado')
  })

  it('pronto cierra en los últimos 30 min; el cierre exacto ya es cerrado', () => {
    expect(estadoHorario(CORRIDO, lapaz('02', '14:30'))).toBe('pronto')
    expect(estadoHorario(CORRIDO, lapaz('02', '15:00'))).toBe('cerrado')
  })

  it('fin de semana cerrado', () => {
    expect(estadoHorario(CORRIDO, lapaz('05', '10:00'))).toBe('cerrado') // sábado
  })

  it('usa la hora de La Paz aunque el instante venga en otra zona', () => {
    // 13:00Z = 09:00 en La Paz → abierto, sin importar la zona del dispositivo
    expect(estadoHorario(CORRIDO, new Date('2026-12-02T13:00:00Z'))).toBe('abierto')
  })

  it('sin interpretación no hay estado', () => {
    expect(estadoHorario(SIN_DIAS, lapaz('02', '09:00'))).toBeNull()
    expect(estadoHorario(null)).toBeNull()
  })
})
