// leaflet-draw 1.0.x espera `L` global y usa una variable `type` sin declarar al calcular el área
// (ReferenceError en módulos estrictos). Este archivo se importa ANTES que leaflet-draw para arreglar ambas cosas.
import L from 'leaflet'

window.L = L
window.type = ''

export default L
