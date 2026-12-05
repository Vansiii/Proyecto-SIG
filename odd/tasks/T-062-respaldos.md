# T-062 · Respaldo automático de la base de datos

- **CU:** — · **Iteración:** 4 · **Depende de:** T-061
- **Clase:** Pequeña · **Riesgo:** 🟠 medio (prevención de pérdida de datos)
- **Rama:** `feat/T-062-respaldos` · **Pronóstico:** ~80 líneas
- **Skills:** `postgis-sql`
- **Estado:** ✅ Hecha

## Specs
- **S1** — "Se recomienda programar respaldos automáticos de la base de datos (pg_dump)" (PUDS §6).
  - Aceptación: servicio `backup` en compose (o cron del host) que ejecuta `pg_dump -Fc` diario a `backups/sig_uagrm-AAAA-MM-DD.dump`, conserva 14 días y respalda también el volumen `uploads/`.
- **S2** — Restauración documentada y **probada**: `pg_restore` en una BD vacía → conteos iguales a los de origen.

## Tasks
- [x] **1.1** (S1) Script y programación del respaldo · evidencia: `deploy/respaldo.sh` + servicio `backup` (ver Log 2026-12-03) · commit: —
- [x] **1.2** (S2) Prueba de restauración + documentación en `docs/DESPLIEGUE.md` · evidencia: `probar-restauracion.sh`, 8 conteos iguales (Log 2026-12-03); docs/DESPLIEGUE.md §6 · commit: —

## Log
- **L1** — Definida en planificación (2026-11-30).
- 2026-12-03 — `deploy/respaldo.sh` (dump -Fc + fotos, 14 días) y `probar-restauracion.sh`. Verificado: respaldo manual y restauración con los 8 conteos iguales. Trampa: un respaldo tomado antes de que `migrar` termine no trae las tablas nuevas; en Git Bash anteponer `MSYS_NO_PATHCONV=1` a los `exec` con rutas.
