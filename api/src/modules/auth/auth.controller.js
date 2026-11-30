import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { asyncHandler } from "../../lib/async-handler.js";
import { HttpError } from "../../lib/http-errors.js";
import { buscarActivoPorCorreo } from "./auth.repository.js";

// Hash ficticio: si el usuario no existe se compara igual, para no filtrar por tiempo qué correos existen.
const HASH_FICTICIO = bcrypt.hashSync("sin-usuario", 10);

export const crearLogin = ({ pool, jwtSecret, jwtExpiresIn }) =>
  asyncHandler(async (req, res) => {
    const { correo, contrasena } = req.body ?? {};
    if (
      typeof correo !== "string" ||
      typeof contrasena !== "string" ||
      !correo ||
      !contrasena
    ) {
      throw new HttpError(
        422,
        "DATOS_INVALIDOS",
        "Ingresa tu correo y tu contraseña",
        {
          correo:
            typeof correo === "string" && correo ? undefined : "Requerido",
          contrasena:
            typeof contrasena === "string" && contrasena
              ? undefined
              : "Requerida",
        },
      );
    }
    const usuario = await buscarActivoPorCorreo(pool, correo);
    const coincide = await bcrypt.compare(
      contrasena,
      usuario?.contrasena_hash ?? HASH_FICTICIO,
    );
    if (!usuario || !coincide) {
      throw new HttpError(
        401,
        "CREDENCIALES_INCORRECTAS",
        "Credenciales incorrectas",
      );
    }
    const token = jwt.sign({ rol: usuario.rol }, jwtSecret, {
      algorithm: "HS256",
      subject: String(usuario.id_usuario),
      expiresIn: jwtExpiresIn,
    });
    res.json({
      token,
      usuario: {
        id: usuario.id_usuario,
        nombre: usuario.nombre,
        correo: usuario.correo,
        rol: usuario.rol,
      },
    });
  });
