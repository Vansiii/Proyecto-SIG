import jwt from "jsonwebtoken";
import { HttpError } from "../lib/http-errors.js";

const noAutorizado = () =>
  new HttpError(
    401,
    "NO_AUTORIZADO",
    "Tu sesión no es válida o venció. Ingresa de nuevo.",
  );

// Verifica `Authorization: Bearer <jwt>` (solo HS256, nunca `none`) y deja req.usuario = { sub, rol }.
export const requireAuth = (secret) => (req, res, next) => {
  const [esquema, token] = (req.headers.authorization ?? "").split(" ");
  if (esquema !== "Bearer" || !token) return next(noAutorizado());
  try {
    req.usuario = jwt.verify(token, secret, { algorithms: ["HS256"] });
    next();
  } catch {
    next(noAutorizado());
  }
};
