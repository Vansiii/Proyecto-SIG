import L from './leafletDraw.js'
import 'leaflet-draw'
import 'leaflet-draw/dist/leaflet.draw.css'
import { useEffect } from 'react'
import { useMap } from 'react-leaflet'
import { TIPOS_PUNTO } from '@/shared/config/tiposOrgano.js'
import { iconoMarcador } from '@/features/mapa'

export const ESTILO_POLIGONO = {
  color: '#1D327B',
  weight: 3,
  fillColor: '#1D327B',
  fillOpacity: 0.3,
}
export const ESTILO_ERROR = { color: '#D20A18', weight: 4, fillColor: '#D20A18', fillOpacity: 0.4 }

// Textos de la barra de dibujo en español (D5: leaflet-draw con hook propio).
const ES = L.drawLocal
ES.draw.toolbar.actions = { title: 'Cancelar dibujo', text: 'Cancelar' }
ES.draw.toolbar.finish = { title: 'Terminar dibujo', text: 'Terminar' }
ES.draw.toolbar.undo = { title: 'Quitar el último punto', text: 'Quitar último punto' }
ES.draw.toolbar.buttons.polygon = 'Dibujar el contorno del edificio'
ES.draw.toolbar.buttons.marker = 'Marcar un punto'
ES.draw.handlers.polygon.tooltip = {
  start: 'Haz clic para empezar el contorno',
  cont: 'Haz clic para continuar el contorno',
  end: 'Haz clic en el primer punto para cerrarlo',
}
ES.draw.handlers.polygon.error = '<strong>Error:</strong> el contorno no puede cruzarse'
ES.draw.handlers.marker.tooltip.start = 'Haz clic en el mapa para colocar el punto'
ES.edit.toolbar.actions = {
  save: { title: 'Guardar cambios', text: 'Aceptar' },
  cancel: { title: 'Descartar cambios', text: 'Cancelar' },
  clearAll: { title: 'Borrar todo', text: 'Borrar todo' },
}
ES.edit.toolbar.buttons = {
  edit: 'Mover vértices y puntos',
  editDisabled: 'No hay nada que editar',
  remove: 'Borrar',
  removeDisabled: 'No hay nada que borrar',
}
ES.edit.handlers.edit.tooltip = {
  text: 'Arrastra los vértices o puntos para moverlos',
  subtext: 'Pulsa «Cancelar» para deshacer',
}
ES.edit.handlers.remove.tooltip.text = 'Haz clic en un elemento para borrarlo'

export const iconoPunto = (tipo) => iconoMarcador(TIPOS_PUNTO[tipo] ?? TIPOS_PUNTO.servicio)

// Capas Leaflet a partir de las FeatureCollection de la API; cada capa conserva su `feature`
// (con idAmbiente / idPunto / tipo) para que `toGeoJSON()` lo devuelva y el servidor actualice en vez de duplicar.
export function llenarGrupo(grupo, { ambientes, puntos }) {
  grupo.clearLayers()
  for (const f of ambientes.features) {
    const capa = L.GeoJSON.geometryToLayer(f, { style: () => ESTILO_POLIGONO })
    capa.feature = f
    capa.setStyle(ESTILO_POLIGONO)
    grupo.addLayer(capa)
  }
  for (const f of puntos.features) {
    const capa = L.marker(L.GeoJSON.coordsToLatLng(f.geometry.coordinates), {
      icon: iconoPunto(f.properties.tipo),
    })
    capa.feature = f
    grupo.addLayer(capa)
  }
}

// S2: fija tipo e ícono del punto recién dibujado y lo agrega al grupo.
export function colocarPunto(grupo, capa, tipo) {
  capa.setIcon(iconoPunto(tipo))
  capa.feature = { type: 'Feature', properties: { tipo } }
  grupo.addLayer(capa)
}

export const contar = (grupo) => {
  const { cuerpo } = leerGrupo(grupo)
  return { contornos: cuerpo.ambientes.features.length, puntos: cuerpo.puntos.features.length }
}

// Separa el grupo en las dos colecciones que espera `PUT /organos/:id/geometria`.
export function leerGrupo(grupo) {
  const ambientes = []
  const puntos = []
  grupo.eachLayer((capa) => {
    const f = capa.toGeoJSON()
    ;(f.geometry.type === 'Polygon' ? ambientes : puntos).push({ feature: f, capa })
  })
  const coleccion = (lista) => ({
    type: 'FeatureCollection',
    features: lista.map((x) => x.feature),
  })
  return {
    cuerpo: { ambientes: coleccion(ambientes), puntos: coleccion(puntos) },
    capasAmbientes: ambientes.map((x) => x.capa),
    capasPuntos: puntos.map((x) => x.capa),
  }
}

// Monta la barra de dibujo en el mapa. `alCrearPunto(capa)` decide el tipo antes de añadirlo al grupo.
export function useLeafletDraw({ grupoRef, inicial, alCrearPunto, alCambiar }) {
  const map = useMap()
  useEffect(() => {
    const grupo = new L.FeatureGroup().addTo(map)
    grupoRef.current = grupo
    llenarGrupo(grupo, inicial)
    const control = new L.Control.Draw({
      position: 'topleft',
      draw: {
        polygon: { allowIntersection: false, showArea: true, shapeOptions: ESTILO_POLIGONO },
        marker: { icon: iconoPunto('entrada') },
        polyline: false,
        rectangle: false,
        circle: false,
        circlemarker: false,
      },
      edit: { featureGroup: grupo },
    })
    map.addControl(control)
    const creado = ({ layer, layerType }) => {
      if (layerType === 'marker') return alCrearPunto(layer)
      layer.feature = { type: 'Feature', properties: {} }
      grupo.addLayer(layer)
      alCambiar()
    }
    map.on(L.Draw.Event.CREATED, creado)
    map.on(L.Draw.Event.EDITED, alCambiar)
    map.on(L.Draw.Event.DELETED, alCambiar)
    return () => {
      map.off(L.Draw.Event.CREATED, creado)
      map.off(L.Draw.Event.EDITED, alCambiar)
      map.off(L.Draw.Event.DELETED, alCambiar)
      map.removeControl(control)
      map.removeLayer(grupo)
      grupoRef.current = null
    }
    // Se monta una vez por sesión de edición: `inicial` y los callbacks no deben reiniciar el control.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [map])
}
