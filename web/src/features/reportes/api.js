import { useMutation, useQuery } from '@tanstack/react-query'
import { toast } from 'sonner'
import { api } from '@/shared/api/client.js'

export const obtenerInfraestructura = (signal) => api('/reportes/infraestructura', { signal })

export const useInfraestructura = () =>
  useQuery({
    queryKey: ['reporte-infraestructura'],
    queryFn: ({ signal }) => obtenerInfraestructura(signal),
  })

const ETIQUETA = { pdf: 'PDF', xlsx: 'Excel' }

// CU-10 pasos 5–6 (T-051): el servidor arma el archivo; aquí solo se descarga con su nombre.
async function descargar(formato) {
  const res = await api(`/reportes/infraestructura?formato=${formato}`, { crudo: true })
  const nombre =
    /filename="([^"]+)"/.exec(res.headers.get('Content-Disposition'))?.[1] ??
    `tabla-infraestructura.${formato}`
  const url = URL.createObjectURL(await res.blob())
  Object.assign(document.createElement('a'), { href: url, download: nombre }).click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

export const useExportar = () => {
  const exportar = useMutation({
    mutationFn: descargar,
    onSuccess: (_, f) => toast.success(`Tabla exportada a ${ETIQUETA[f]}`),
    onError: (_, f) =>
      toast.error(`No pudimos generar el ${ETIQUETA[f]}. Revisa tu conexión.`, {
        action: { label: 'Reintentar', onClick: () => exportar.mutate(f) },
      }),
  })
  return exportar
}
