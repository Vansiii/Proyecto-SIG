const REQUERIDAS = ['DATABASE_URL', 'JWT_SECRET', 'CORS_ORIGIN', 'PORT']

export function leerEnv(fuente = process.env) {
  const faltan = REQUERIDAS.filter((k) => !fuente[k])
  if (faltan.length) throw new Error(`Faltan variables de entorno: ${faltan.join(', ')}`)
  if (fuente.JWT_SECRET.length < 32) throw new Error('JWT_SECRET debe tener al menos 32 caracteres')
  return {
    databaseUrl: fuente.DATABASE_URL,
    jwtSecret: fuente.JWT_SECRET,
    jwtExpiresIn: fuente.JWT_EXPIRES_IN ?? '8h',
    corsOrigin: fuente.CORS_ORIGIN,
    port: Number(fuente.PORT),
    uploadsDir: fuente.UPLOADS_DIR ?? 'uploads',
    // Saltos de proxy confiables (1 = Nginx del compose). Vacío = sin proxy.
    trustProxy: fuente.TRUST_PROXY ? Number(fuente.TRUST_PROXY) : false,
    // CU-12: carpeta de ogrinfo/ogr2ogr (vacía = PATH) y de las cargas temporales (vacía = tmp del SO).
    interop: {
      gdalDir: fuente.GDAL_BIN_DIR ?? '',
      ...(fuente.INTEROP_DIR ? { raiz: fuente.INTEROP_DIR } : {}),
    },
  }
}
