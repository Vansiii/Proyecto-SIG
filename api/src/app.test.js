import request from "supertest";
import { crearApp } from "./app.js";
import { leerEnv } from "./config/env.js";

const app = (query) =>
  crearApp({ pool: { query }, corsOrigin: "http://localhost:5173" });
const ENV = {
  DATABASE_URL: "postgres://x",
  JWT_SECRET: "x".repeat(32),
  CORS_ORIGIN: "http://localhost:5173",
  PORT: "3000",
};

describe("GET /api/health", () => {
  it("200 con la BD arriba", async () => {
    const res = await request(app(async () => ({ rows: [{}] }))).get(
      "/api/health",
    );
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ estado: "ok", bd: "ok" });
  });
  it("503 con la BD caída", async () => {
    const res = await request(
      app(async () => {
        throw new Error("down");
      }),
    ).get("/api/health");
    expect(res.status).toBe(503);
  });
});

describe("errores", () => {
  it("404 con formato uniforme", async () => {
    const res = await request(app(async () => ({}))).get("/api/nada");
    expect(res.status).toBe(404);
    expect(res.body.error.codigo).toBe("NO_ENCONTRADO");
  });
  it("400 con JSON inválido", async () => {
    const res = await request(app(async () => ({})))
      .post("/api/health")
      .set("Content-Type", "application/json")
      .send("{x");
    expect(res.status).toBe(400);
    expect(res.body.error.codigo).toBe("JSON_INVALIDO");
  });
});

describe("leerEnv", () => {
  it("lee la configuración válida", () => expect(leerEnv(ENV).port).toBe(3000));
  it("falla nombrando las variables faltantes", () => {
    expect(() => leerEnv({ ...ENV, DATABASE_URL: "", PORT: "" })).toThrow(
      /DATABASE_URL, PORT/,
    );
  });
  it("exige JWT_SECRET de 32+ caracteres", () => {
    expect(() => leerEnv({ ...ENV, JWT_SECRET: "corto" })).toThrow(
      /JWT_SECRET/,
    );
  });
});
