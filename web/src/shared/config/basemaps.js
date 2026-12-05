const OSM = '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
const URL_OSM = 'https://tile.openstreetmap.org/{z}/{x}/{y}.png'

// CARTO exige API key desde 2025 (devolvía "API KEY REQUIRED"): se usa OSM estándar.
// Claro y noche son las mismas teselas OSM con un filtro CSS de marca (index.css). Sin clave no hay
// alternativa con detalle a zoom 17+: CARTO pide API key y Esri Canvas no pasa del zoom 16 aquí.
export const BASEMAPS = {
  // crossOrigin (T-086): respuesta CORS para que el Service Worker pueda guardarla (una opaca no se guarda).
  claro: {
    nombre: 'Claro',
    url: URL_OSM,
    attribution: OSM,
    className: 'tiles-claro',
    crossOrigin: true,
  },
  noche: {
    nombre: 'Noche',
    url: URL_OSM,
    attribution: OSM,
    className: 'tiles-noche',
    crossOrigin: true,
  },
  satelite: {
    nombre: 'Satélite',
    url: 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
    attribution: 'Tiles &copy; Esri &mdash; Source: Esri, Maxar, Earthstar Geographics',
  },
}
