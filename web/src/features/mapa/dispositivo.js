import { useEffect, useState } from 'react'

// T-013 (CU-08 A1, S3): GPS y brújula del celular. Solo en HTTPS o localhost (skill geo-mobile).

// Rumbo 0–360° (0 = norte) de un DeviceOrientationEvent, o null si no hay brújula fiable.
export function rumbo(e) {
  if (typeof e.webkitCompassHeading === 'number') return e.webkitCompassHeading // iOS: ya va al norte
  if (e.absolute && typeof e.alpha === 'number') return (360 - e.alpha) % 360 // Android absoluto
  return null // alpha relativo: no sirve para saber hacia dónde mira
}

// Promedio de ángulos con seno/coseno: el de 350° y 10° es 0°, no 180°.
export function promedioCircular(angulos) {
  if (!angulos.length) return null
  const rad = angulos.map((a) => (a * Math.PI) / 180)
  const s = rad.reduce((t, a) => t + Math.sin(a), 0)
  const c = rad.reduce((t, a) => t + Math.cos(a), 0)
  return ((Math.atan2(s, c) * 180) / Math.PI + 360) % 360
}

// Ángulo continuo para la transición CSS: suma la diferencia más corta. De 359° a 1° son +2° (361°), no
// −358°: si no, el cono da la vuelta entera cada vez que el rumbo tiembla alrededor del norte.
export const girarHacia = (anterior, nuevo) =>
  anterior === null ? nuevo : anterior + ((((nuevo - anterior) % 360) + 540) % 360) - 180

// iOS 13+ (y Chrome reciente) pide permiso y solo dentro del gesto: llamarla antes del primer `await` del clic.
export async function pedirPermisoBrujula() {
  const DOE = window.DeviceOrientationEvent
  if (typeof DOE?.requestPermission === 'function') {
    try {
      return (await DOE.requestPermission()) === 'granted'
    } catch {
      return false
    }
  }
  return !!DOE
}

// ponytail: promesa y no hook useGeolocation: el flujo de «¿Qué hay aquí?» la espera dentro de un clic.
// Un hook con estado llega cuando «Mi ubicación» (hoy desactivado) lo necesite.
export const obtenerPosicion = () =>
  new Promise((resolver, rechazar) => {
    if (!('geolocation' in navigator)) return rechazar(new Error('NO_SOPORTADO'))
    navigator.geolocation.getCurrentPosition(
      ({ coords }) =>
        resolver({ lat: coords.latitude, lng: coords.longitude, precisionM: coords.accuracy }),
      (e) => rechazar(new Error(e.code === 1 ? 'PERMISO_DENEGADO' : 'NO_DISPONIBLE')),
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 15000 },
    )
  })

const LECTURAS = 5

// Rumbo suavizado (últimas 5 lecturas) mientras `activo`; null sin brújula o sin lecturas aún.
export function useDeviceOrientation(activo) {
  const [valor, setValor] = useState(null)
  useEffect(() => {
    if (!activo) return
    const lecturas = []
    // Android da el rumbo absoluto en su propio evento; iOS lo da en el normal (webkitCompassHeading).
    const evento =
      'ondeviceorientationabsolute' in window ? 'deviceorientationabsolute' : 'deviceorientation'
    const alLeer = (e) => {
      const r = rumbo(e)
      if (r === null) return
      lecturas.push(r)
      if (lecturas.length > LECTURAS) lecturas.shift()
      setValor(promedioCircular(lecturas))
    }
    window.addEventListener(evento, alLeer)
    return () => {
      window.removeEventListener(evento, alLeer)
      setValor(null)
    }
  }, [activo])
  return valor
}
