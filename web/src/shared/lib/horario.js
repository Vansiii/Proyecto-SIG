const DIAS = ['dom', 'lun', 'mar', 'mie', 'jue', 'vie', 'sab']
const DIAS_EN = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat']
const quitarTildes = (t) => t.normalize('NFD').replace(/[̀-ͯ]/g, '')

// "Lun-Vie 08:00-12:00 y 14:00-18:00" → { dias: [1..5], tramos: [[480, 720], [840, 1080]] }.
// Solo entiende un rango de días y tramos HH:MM-HH:MM. Todo lo demás (p. ej. "Mañana 07:30-12:10;
// tarde 13:45-18:30", sin días) devuelve null: nunca se adivina (ux-patterns).
export function interpretarHorario(texto) {
  if (typeof texto !== 'string') return null
  const m = quitarTildes(texto.trim().toLowerCase()).match(/^([a-z]{3})-([a-z]{3}) (.+)$/)
  if (!m) return null
  const [desde, hasta] = [DIAS.indexOf(m[1]), DIAS.indexOf(m[2])]
  if (desde < 0 || hasta < desde) return null
  const tramos = m[3].split(/ y /).map((t) => t.match(/^(\d{2}):(\d{2})-(\d{2}):(\d{2})$/))
  if (tramos.some((t) => !t)) return null
  const minutos = tramos.map(([, h1, m1, h2, m2]) => [+h1 * 60 + +m1, +h2 * 60 + +m2])
  if (minutos.some(([a, b]) => a >= b || b > 1440)) return null
  return { dias: DIAS.slice(desde, hasta + 1).map((d) => DIAS.indexOf(d)), tramos: minutos }
}

// Hora de pared en Bolivia (UTC-4, sin horario de verano), sea cual sea la zona del dispositivo.
const ahoraEnLaPaz = (fecha) => {
  const p = Object.fromEntries(
    new Intl.DateTimeFormat('en-US', {
      timeZone: 'America/La_Paz',
      weekday: 'short',
      hour: '2-digit',
      minute: '2-digit',
      hourCycle: 'h23',
    })
      .formatToParts(fecha)
      .map(({ type, value }) => [type, value]),
  )
  return { dia: DIAS_EN.indexOf(p.weekday.toLowerCase()), min: +p.hour * 60 + +p.minute }
}

const MINUTOS_PRONTO = 30

// 'abierto' | 'pronto' | 'cerrado' | null (null = no se pudo interpretar: sin badge).
export function estadoHorario(texto, fecha = new Date()) {
  const h = interpretarHorario(texto)
  if (!h) return null
  const { dia, min } = ahoraEnLaPaz(fecha)
  if (!h.dias.includes(dia)) return 'cerrado'
  const tramo = h.tramos.find(([a, b]) => min >= a && min < b)
  if (!tramo) return 'cerrado'
  return tramo[1] - min <= MINUTOS_PRONTO ? 'pronto' : 'abierto'
}
