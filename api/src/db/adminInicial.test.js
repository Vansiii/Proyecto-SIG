import bcrypt from 'bcrypt'
import { crearAdminInicial } from './adminInicial.js'

const poolCon = (usuarios) => {
  const consultas = []
  return {
    consultas,
    query: async (sql, params) => {
      consultas.push({ sql, params })
      return { rows: sql.startsWith('SELECT') ? usuarios : [] }
    },
  }
}
const datos = { correo: 'Admin@UAGRM.edu.bo', nombre: 'Ana', clave: 'una-clave-larga' }

test('sin variables no hace nada', async () => {
  const pool = poolCon([])
  expect(await crearAdminInicial(pool, {})).toBe('omitido')
  expect(pool.consultas).toHaveLength(0)
})

test('con la tabla vacía crea el admin con la clave en bcrypt', async () => {
  const pool = poolCon([])
  expect(await crearAdminInicial(pool, datos)).toBe('creado')
  const [, , hash] = pool.consultas[1].params
  expect(await bcrypt.compare('una-clave-larga', hash)).toBe(true)
})

test('si ya hay usuarios no crea otro', async () => {
  const pool = poolCon([{ '?column?': 1 }])
  expect(await crearAdminInicial(pool, datos)).toBe('existe')
  expect(pool.consultas).toHaveLength(1)
})

test('rechaza una clave corta', async () => {
  await expect(crearAdminInicial(poolCon([]), { ...datos, clave: 'corta' })).rejects.toThrow()
})
