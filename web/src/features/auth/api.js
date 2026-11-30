import { api } from '@/shared/api/client.js'

export const iniciarSesion = (correo, contrasena) =>
  api('/auth/login', { method: 'POST', body: { correo, contrasena } })
