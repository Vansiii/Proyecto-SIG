import { Router } from "express";
import { rateLimit } from "express-rate-limit";
import { crearLogin } from "./auth.controller.js";

// 10 intentos por IP cada 15 min. Detrás de Nginx hay que activar `trust proxy` (T-061).
const LIMITE_POR_DEFECTO = { max: 10, windowMs: 15 * 60 * 1000 };

export const crearAuthRouter = ({
  limiteLogin = LIMITE_POR_DEFECTO,
  ...deps
}) => {
  const limitador = rateLimit({
    ...limiteLogin,
    standardHeaders: true,
    legacyHeaders: false,
    handler: (req, res) =>
      res.status(429).json({
        error: {
          codigo: "DEMASIADOS_INTENTOS",
          mensaje:
            "Demasiados intentos. Espera unos minutos e inténtalo de nuevo.",
          campos: {},
        },
      }),
  });
  return Router().post("/login", limitador, crearLogin(deps));
};
