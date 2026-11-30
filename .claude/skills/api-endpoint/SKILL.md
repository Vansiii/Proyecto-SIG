---
name: api-endpoint
description: Cómo crear o modificar endpoints de la API REST Node.js + Express del SIG UAGRM en api/ - módulo con routes/controller/repository, validación de entrada, middleware JWT, errores uniformes y respuestas GeoJSON. Úsala al implementar cualquier ruta del contrato de STEERING.md §4.
---

# Endpoint Express

Contrato: `.claude/docs/STEERING.md §4`. Si el endpoint no está ahí, agrégalo primero (es un contrato compartido → riesgo alto).

## Estructura del módulo

```
api/src/modules/<modulo>/
├── <modulo>.routes.js       # HTTP: método, ruta, middlewares
├── <modulo>.controller.js   # valida reglas de negocio, orquesta, responde
├── <modulo>.repository.js   # SQL parametrizado (único lugar con SQL)
└── <modulo>.test.js         # supertest sobre app.js
```
Monta el router en `app.js`: `app.use('/api/organos', organosRouter)`.

## Plantillas

```js
// organos.routes.js
import { Router } from 'express';
import { requireAuth } from '../../middlewares/auth.js';
import { validate } from '../../middlewares/validate.js';
import * as ctrl from './organos.controller.js';
export const organosRouter = Router()
  .get('/', ctrl.listar)
  .get('/buscar', ctrl.buscar)
  .get('/:id', ctrl.obtenerFicha)
  .post('/', requireAuth, validate(esquemaOrgano), ctrl.crear)
  .put('/:id', requireAuth, validate(esquemaOrgano), ctrl.actualizar)
  .delete('/:id', requireAuth, ctrl.darDeBaja);
```

```js
// organos.controller.js
import { asyncHandler } from '../../lib/async-handler.js';
import { HttpError } from '../../lib/http-errors.js';
import * as repo from './organos.repository.js';
export const crear = asyncHandler(async (req, res) => {
  if (await repo.existeNombre(req.body.nombre)) throw new HttpError(409, 'NOMBRE_DUPLICADO', 'Ya existe un órgano con ese nombre');
  res.status(201).json(await repo.insertar({ ...req.body, actualizadoPor: req.usuario.sub }));
});
```

```js
// organos.repository.js
import { pool } from '../../db/pool.js';
export async function existeNombre(nombre, excluirId = null) {
  const { rowCount } = await pool.query(
    'SELECT 1 FROM organo_especial WHERE lower(nombre) = lower($1) AND ($2::int IS NULL OR id_organo <> $2)', [nombre, excluirId]);
  return rowCount > 0;
}
```

## Reglas

- **SQL solo con parámetros** (`$1`). Nunca interpolar strings del usuario.
- **snake_case → camelCase** en el repositorio (función `mapear` por entidad). La API responde camelCase.
- **Errores:** lanza `HttpError(status, codigo, mensaje, campos?)`; `middlewares/error.js` responde `{ error: { codigo, mensaje, campos } }`. 500 nunca filtra detalles internos (log sí).
- **Auth:** `requireAuth` verifica `Authorization: Bearer`, rechaza vencidos con 401 y deja `req.usuario = { sub, rol }`. Toda escritura lo usa.
- **Validación en el borde:** `validate(esquema)` para forma y formatos; reglas de negocio (duplicados) en el controlador; reglas espaciales en la BD.
- **GeoJSON:** el SQL devuelve `ST_AsGeoJSON(geom)::json`; arma FeatureCollection con `lib/geojson.js`:
  ```js
  export const featureCollection = (filas, geomKey = 'geom') => ({ type: 'FeatureCollection',
    features: filas.map(({ [geomKey]: geometry, ...properties }) => ({ type: 'Feature', geometry, properties })) });
  ```
- **Escrituras múltiples** (geometría con varios ambientes y puntos; senderos + topología): una transacción con `pool.connect()` → `BEGIN` / `COMMIT` / `ROLLBACK` en `finally`.
- **Baja lógica** (CU-02 A2): `UPDATE … SET estado='inactivo'`, nunca `DELETE` de órganos.

## Tests (supertest)

```js
import request from 'supertest'; import { app } from '../../app.js';
it('rechaza nombre duplicado con 409 (CU-02 A1)', async () => {
  const res = await request(app).post('/api/organos').set('Authorization', `Bearer ${tokenPrueba}`).send({ nombre: 'Canal 11', tipo: 'canal_tv' });
  expect(res.status).toBe(409); expect(res.body.error.codigo).toBe('NOMBRE_DUPLICADO');
});
```
Cubre para cada endpoint: éxito, cada flujo alternativo del CU, sin token (si es 🔒) y entrada inválida.
