// API pública de la feature (STEERING §3). Carga diferida: el mapa público no descarga el diálogo
// hasta que alguien toca «Descargar datos».
import { lazy } from 'react'

export const ExportarDialog = lazy(() => import('./ExportarDialog.jsx'))
