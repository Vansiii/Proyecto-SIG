import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import request from "supertest";
import { crearApp } from "../../app.js";
import { requireAuth } from "../../middlewares/auth.js";

const SECRET = "s".repeat(32);
const HASH = bcrypt.hashSync("clave-correcta-1", 4);
const USUARIOS = {
  "ana@uagrm.edu.bo": {
    id_usuario: 1,
    nombre: "Ana",
    correo: "ana@uagrm.edu.bo",
    contrasena_hash: HASH,
    rol: "administrador",
    activo: true,
  },
  "baja@uagrm.edu.bo": {
    id_usuario: 2,
    nombre: "Baja",
    correo: "baja@uagrm.edu.bo",
    contrasena_hash: HASH,
    rol: "administrador",
    activo: false,
  },
};
// El repositorio filtra por activo en SQL; el pool falso imita ese contrato.
const pool = {
  query: async (sql, [correo]) => {
    const u = USUARIOS[correo.toLowerCase()];
    return { rows: u && (u.activo || !/activo/i.test(sql)) ? [u] : [] };
  },
};
const app = (extra = {}) =>
  crearApp({
    pool,
    corsOrigin: "http://x",
    jwtSecret: SECRET,
    jwtExpiresIn: "8h",
    ...extra,
  });
const login = (a, cuerpo) => request(a).post("/api/auth/login").send(cuerpo);

describe("POST /api/auth/login", () => {
  it("200 con token HS256 {sub, rol} y usuario, sin el hash", async () => {
    const res = await login(app(), {
      correo: "ANA@uagrm.edu.bo",
      contrasena: "clave-correcta-1",
    });
    expect(res.status).toBe(200);
    expect(res.body.usuario).toEqual({
      id: 1,
      nombre: "Ana",
      correo: "ana@uagrm.edu.bo",
      rol: "administrador",
    });
    const payload = jwt.verify(res.body.token, SECRET, {
      algorithms: ["HS256"],
    });
    expect(payload).toMatchObject({ sub: "1", rol: "administrador" });
    expect(payload.exp - payload.iat).toBe(8 * 3600);
    expect(JSON.stringify(res.body)).not.toContain("hash");
  });

  it.each([
    ["contraseña errónea", { correo: "ana@uagrm.edu.bo", contrasena: "mala" }],
    [
      "correo inexistente",
      { correo: "nadie@uagrm.edu.bo", contrasena: "clave-correcta-1" },
    ],
    [
      "cuenta inactiva",
      { correo: "baja@uagrm.edu.bo", contrasena: "clave-correcta-1" },
    ],
  ])("401 idéntico: %s (CU-01 A1)", async (_, cuerpo) => {
    const res = await login(app(), cuerpo);
    expect(res.status).toBe(401);
    expect(res.body).toEqual({
      error: {
        codigo: "CREDENCIALES_INCORRECTAS",
        mensaje: "Credenciales incorrectas",
        campos: {},
      },
    });
  });

  it("422 si faltan campos o no son texto", async () => {
    expect((await login(app(), { correo: "a@b.c" })).status).toBe(422);
    expect((await login(app(), { correo: 1, contrasena: {} })).status).toBe(
      422,
    );
  });

  it("429 tras superar el límite de intentos (S5)", async () => {
    const a = app({ limiteLogin: { max: 2, windowMs: 60_000 } });
    const malo = { correo: "ana@uagrm.edu.bo", contrasena: "mala" };
    await login(a, malo);
    await login(a, malo);
    const res = await login(a, malo);
    expect(res.status).toBe(429);
    expect(res.body.error.codigo).toBe("DEMASIADOS_INTENTOS");
  });
});

describe("requireAuth", () => {
  const ejecutar = (headers) => {
    let error;
    const req = { headers };
    requireAuth(SECRET)(req, {}, (e) => {
      error = e;
    });
    return { error, req };
  };
  const firmar = (opts = {}, secreto = SECRET) =>
    jwt.sign({ rol: "administrador" }, secreto, { subject: "1", ...opts });

  it("token válido → req.usuario {sub, rol}", () => {
    const { error, req } = ejecutar({ authorization: `Bearer ${firmar()}` });
    expect(error).toBeUndefined();
    expect(req.usuario).toMatchObject({ sub: "1", rol: "administrador" });
  });

  it("sin token, malformado, firma inválida, vencido o alg none → 401", () => {
    const casos = [
      undefined,
      "Bearer basura",
      "Basic abc",
      `Bearer ${firmar({}, "otro-secreto-otro-secreto-otro-secreto")}`,
      `Bearer ${firmar({ expiresIn: -10 })}`,
      `Bearer ${jwt.sign({ rol: "administrador" }, "", { algorithm: "none", subject: "1" })}`,
    ];
    for (const authorization of casos) {
      const { error } = ejecutar({ authorization });
      expect(error?.status, String(authorization)).toBe(401);
      expect(error.codigo).toBe("NO_AUTORIZADO");
    }
  });
});
