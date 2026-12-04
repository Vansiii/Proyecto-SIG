// Campus Ciudad Universitaria UAGRM (bbox de modulos.geojson). Formato Leaflet: [lat, lng].
export const CENTRO_CAMPUS = [-17.7752, -63.1961]
export const ZOOM_INICIAL = 17
// T-085: el mapa público se aleja hasta ver las sedes provinciales del departamento.
export const ZOOM_MIN = 7
export const ZOOM_MAX = 20
// Margen de ~300 m alrededor del campus: el usuario no se pierde en el mapa.
export const LIMITES_CAMPUS = [
  [-17.7812, -63.2025],
  [-17.7702, -63.1878],
]
// Departamento de Santa Cruz: encuadre del mapa público (solo visualización; los datos siguen
// validándose contra limite_campus). Margen oeste extra: el panel lateral tapa ~300 px a la izquierda y,
// si el encuadre fuera más angosto que la pantalla, Leaflet lo centraría y no dejaría arrastrar.
export const LIMITES_DEPARTAMENTO = [
  [-21.5, -69.0],
  [-13.0, -57.0],
]
export const CLAVE_PORTADA = 'sig_portada'
