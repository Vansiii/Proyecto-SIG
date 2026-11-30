import { HttpError } from "../lib/http-errors.js";

export const noEncontrado = (req, res) =>
  res
    .status(404)
    .json({
      error: {
        codigo: "NO_ENCONTRADO",
        mensaje: "Ruta no encontrada",
        campos: {},
      },
    });

// eslint-disable-next-line no-unused-vars -- Express exige 4 parámetros
export function manejarErrores(err, req, res, next) {
  if (err instanceof HttpError) {
    return res
      .status(err.status)
      .json({
        error: { codigo: err.codigo, mensaje: err.message, campos: err.campos },
      });
  }
  if (err.type === "entity.parse.failed") {
    return res
      .status(400)
      .json({
        error: {
          codigo: "JSON_INVALIDO",
          mensaje: "El cuerpo no es JSON válido",
          campos: {},
        },
      });
  }
  if (err.type === "entity.too.large") {
    return res
      .status(413)
      .json({
        error: {
          codigo: "CUERPO_GRANDE",
          mensaje: "El cuerpo supera 1 MB",
          campos: {},
        },
      });
  }
  console.error(err);
  res
    .status(500)
    .json({
      error: {
        codigo: "ERROR_INTERNO",
        mensaje: "Ocurrió un error inesperado",
        campos: {},
      },
    });
}
