---
name: geo-mobile
description: Uso de la geolocalización (GPS) y la orientación/brújula del celular en el navegador para el SIG UAGRM - punto de inicio de rutas (CU-09) y modo "¿Qué hay aquí?" apuntando con el celular (CU-08 A1). Úsala al implementar useGeolocation, useDeviceOrientation, permisos, o cualquier flujo que dependa del dispositivo.
---

# GPS y brújula en el navegador

## Requisitos

- **Contexto seguro:** solo funciona en HTTPS o `localhost`. Para probar en el celular durante el desarrollo: `vite --host` + túnel HTTPS (p. ej. `cloudflared tunnel --url http://localhost:5173`) o `@vitejs/plugin-basic-ssl`.
- Siempre debe existir un **camino sin dispositivo** (elegir en el mapa): CU-08 A2, CU-09 A3.

## `useGeolocation`

```js
export function useGeolocation() {
  const [estado, setEstado] = useState({ posicion: null, error: null, cargando: false });
  const obtener = useCallback(() => {
    if (!('geolocation' in navigator)) return setEstado({ posicion: null, error: 'NO_SOPORTADO', cargando: false });
    setEstado((s) => ({ ...s, cargando: true }));
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => setEstado({ posicion: { lat: coords.latitude, lng: coords.longitude, precisionM: coords.accuracy }, error: null, cargando: false }),
      (e) => setEstado({ posicion: null, error: e.code === 1 ? 'PERMISO_DENEGADO' : 'NO_DISPONIBLE', cargando: false }),
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 15000 },
    );
  }, []);
  return { ...estado, obtener };
}
```
- Pide la ubicación **tras un gesto** ("Mi ubicación", "Cómo llegar"), nunca al cargar la página.
- Si `precisionM > 50`, avisa que la ubicación es imprecisa y ofrece elegir en el mapa.

## `useDeviceOrientation` (rumbo 0–360°, 0 = norte)

```js
async function pedirPermiso() {
  const DOE = window.DeviceOrientationEvent;
  if (typeof DOE?.requestPermission === 'function') return (await DOE.requestPermission()) === 'granted'; // iOS 13+, requiere gesto
  return 'DeviceOrientationEvent' in window;
}
function rumbo(e) {
  if (typeof e.webkitCompassHeading === 'number') return e.webkitCompassHeading;     // iOS: ya relativo al norte
  if (e.absolute && e.alpha != null) return (360 - e.alpha) % 360;                    // Android absoluto
  return null;                                                                         // sin brújula fiable
}
// Escuchar 'deviceorientationabsolute' si existe; si no, 'deviceorientation'.
```
- Suaviza: promedia las últimas ~5 lecturas (ojo al salto 359°→0°: promediar con seno/coseno).
- Rumbo `null` → CU-08 A1 cae a "órgano más cercano" sin dirección, avisando.

## "¿Qué hay aquí?" (CU-08 A1)

Cliente: botón → `pedirPermiso()` (en el mismo click) → posición + rumbo → `GET /api/organos/cercano?lat&lng&rumbo`.
Servidor (ver skill `postgis-sql`): candidatos con `ST_DWithin(...::geography, 150)`, diferencia angular entre `degrees(ST_Azimuth(usuario, organo.ubicacion))` y `rumbo` ≤ 30°, el de menor distancia. Constantes en `config`.

## Pruebas

- Unitarias: función `rumbo()` y el promedio circular (puras).
- Hooks: mockear `navigator.geolocation` con `vi.stubGlobal`.
- Campo (T-063): Android Chrome **y** iOS Safari, dentro del campus.
