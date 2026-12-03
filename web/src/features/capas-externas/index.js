// API pública de la feature (STEERING §3).
export { default as CapasExternasMapa } from './CapasExternasMapa.jsx'
export { default as FichaEntidadExterna } from './FichaEntidadExterna.jsx'
export { PALETA_EXTERNAS, estiloCapa } from './estilo.js'
export {
  invalidarCapasExternas,
  useActualizarCapa,
  useCapasExternas,
  useEliminarCapa,
} from './hooks.js'
