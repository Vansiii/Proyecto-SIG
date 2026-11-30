# T-062 · Respaldo automático de la base de datos

- **CU:** — · **Iteración:** 4 · **Depende de:** T-061
- **Clase:** Pequeña · **Riesgo:** 🟠 medio (prevención de pérdida de datos)
- **Rama:** `feat/T-062-respaldos` · **Pronóstico:** ~80 líneas
- **Skills:** `postgis-sql`
- **Estado:** ⬜ Pendiente

## Specs
- **S1** — "Se recomienda programar respaldos automáticos de la base de datos (pg_dump)" (PUDS §6).
  - Aceptación: servicio `backup` en compose (o cron del host) que ejecuta `pg_dump -Fc` diario a `backups/sig_uagrm-AAAA-MM-DD.dump`, conserva 14 días y respalda también el volumen `uploads/`.
- **S2** — Restauración documentada y **probada**: `pg_restore` en una BD vacía → conteos iguales a los de origen.

## Tasks
- [ ] **1.1** (S1) Script y programación del respaldo · evidencia: — · commit: —
- [ ] **1.2** (S2) Prueba de restauración + documentación en `docs/DESPLIEGUE.md` · evidencia: — · commit: —

## Log
- **L1** — Definida en planificación (2026-11-30).
