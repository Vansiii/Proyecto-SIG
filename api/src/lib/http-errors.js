export class HttpError extends Error {
  constructor(status, codigo, mensaje, campos = {}) {
    super(mensaje);
    this.status = status;
    this.codigo = codigo;
    this.campos = campos;
  }
}
