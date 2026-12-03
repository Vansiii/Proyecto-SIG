const OSM = '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
const URL_OSM = 'https://tile.openstreetmap.org/{z}/{x}/{y}.png'

// CARTO exige API key desde 2025 (devolvía "API KEY REQUIRED"): se usa OSM estándar.
// El modo noche aplica un filtro CSS sobre las mismas teselas (clase en index.css).
export const BASEMAPS = {
  claro: { nombre: 'Claro', url: URL_OSM, attribution: OSM, className: 'tiles-claro' },
  noche: { nombre: 'Noche', url: URL_OSM, attribution: OSM, className: 'tiles-noche' },
  satelite: {
    nombre: 'Satélite',
    url: 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
    attribution: 'Tiles &copy; Esri &mdash; Source: Esri, Maxar, Earthstar Geographics',
  },
}
