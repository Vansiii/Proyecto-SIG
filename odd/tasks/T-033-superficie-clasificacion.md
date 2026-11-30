# T-033 · Calcular superficie y clasificar ambientes

- **CU:** CU-05 · **Prototipo:** P-05 · **Iteración:** 3 · **Depende de:** T-031
- **Clase:** Pequeña · **Riesgo:** 🟠 medio (trampa del disparador, MEMORY)
- **Rama:** `feat/T-033-superficie` · **Pronóstico:** ~300 líneas
- **Skills:** `postgis-sql`, `api-endpoint`, `ui-design-system`
- **Estado:** ⬜ Pendiente

## Specs
- **S1** — "El sistema calcula el área de cada polígono en metros cuadrados con PostGIS (función ST_Area sobre el tipo geography)." (paso 2) → la calcula el disparador `fn_ambiente_superficie`.
- **S2** — "El sistema muestra la superficie y propone una clase por tamaño: pequeño (menos de 100 m²), mediano (100 a 500 m²) o grande (más de 500 m²)." (paso 3)
  - Aceptación: `PanelSuperficie` con la cifra animada (M8) y un medidor visual de tres tramos que marca la clase propuesta.
- **S3** — "El actor asigna o confirma el tipo de ambiente: oficina, sala de atención, sala de cuidado infantil, estudio de televisión u otro. … El sistema guarda la superficie y la clasificación como atributos del ambiente." (pasos 4–6)
  - Aceptación: 🔒 `PUT /api/ambientes/:id {tipoAmbiente, clasificacion}` → `200`.
- **S4** — "**A1.** Sin geometría: si en el paso 1 el órgano no tiene polígono, el sistema avisa y ofrece ir a digitalizarlo (CU-03)."
- **S5** — "**A2.** Geometría modificada: si el polígono cambia después, el sistema recalcula la superficie automáticamente." + trampa de MEMORY: la clasificación vieja no se recalcula. Solución: columna `clasificacion_confirmada BOOLEAN DEFAULT false`; el disparador recalcula la clase si no está confirmada, y si lo está y cambió el tramo, la UI avisa "La superficie cambió de clase; revisa la clasificación".
  - Verificación: test SQL (cambiar el polígono de 80 m² a 200 m² sin confirmar → `mediano`; confirmado → se conserva y se marca el aviso).

## Tasks
- [ ] **1.1** (S5) Migración `clasificacion_confirmada` + disparador actualizado + tests SQL · evidencia: — · commit: —
- [ ] **1.2** (S3) Endpoint `PUT /ambientes/:id` + test · evidencia: — · commit: —
- [ ] **1.3** (S2, S4) `PanelSuperficie` + estado sin geometría · evidencia: — · commit: —

## Log
- **L1** — Definida en planificación (2026-11-30).
