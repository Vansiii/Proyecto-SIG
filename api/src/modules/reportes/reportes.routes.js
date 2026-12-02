import { Router } from 'express'
import { asyncHandler } from '../../lib/async-handler.js'
import { HttpError } from '../../lib/http-errors.js'
import { requireAuth } from '../../middlewares/auth.js'
import { pdf, xlsx } from './reportes.export.js'
import { nombreUsuario, obtenerInfraestructura } from './reportes.repository.js'

const MIME = {
  pdf: 'application/pdf',
  xlsx: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
}

// CU-10: JSON por defecto; ?formato=pdf|xlsx descarga el archivo (T-051 S1).
export const crearReportesRouter = ({ pool, jwtSecret }) =>
  Router()
    .use(requireAuth(jwtSecret))
    .get(
      '/infraestructura',
      asyncHandler(async (req, res) => {
        const { formato } = req.query
        if (formato !== undefined && !MIME[formato])
          throw new HttpError(422, 'DATOS_INVALIDOS', 'El formato debe ser pdf o xlsx.', {
            formato: 'Usa pdf o xlsx.',
          })
        const reporte = await obtenerInfraestructura(pool)
        if (!formato) return res.json(reporte)

        const fecha = new Date()
        const dia = fecha.toLocaleDateString('sv-SE', { timeZone: 'America/La_Paz' }) // AAAA-MM-DD
        res.type(MIME[formato]).attachment(`tabla-infraestructura-${dia}.${formato}`)
        if (formato === 'xlsx') return res.send(await xlsx(reporte))
        const usuario = (await nombreUsuario(pool, req.usuario.sub)) ?? 'administrador'
        pdf(reporte, { usuario, fecha }).pipe(res)
      }),
    )
