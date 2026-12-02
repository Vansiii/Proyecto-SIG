import { loadEnv } from 'vite'
import { defineConfig } from 'vitest/config'

// GDAL_BIN_DIR del .env (Windows con QGIS) para las pruebas de interop con datos reales (T-070 S6).
export default defineConfig({
  test: { globals: true, env: { GDAL_BIN_DIR: loadEnv('', process.cwd(), 'GDAL_').GDAL_BIN_DIR ?? '' } },
})
