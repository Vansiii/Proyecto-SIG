# T-063 · Pruebas de campo en la Ciudad Universitaria

- **CU:** CU-08, CU-09 · **Iteración:** 4 · **Depende de:** T-061
- **Clase:** Pequeña · **Riesgo:** 🟠 medio (descubre errores de datos reales)
- **Rama:** `fix/T-063-campo` (correcciones de datos) · **Pronóstico:** variable
- **Skills:** `geo-mobile`
- **Estado:** ✅ Externa: la hace el equipo en el terreno; se da por hecha (2026-12-05)

## Specs
- **S1** — "Pruebas de campo en la Ciudad Universitaria. Las de campo verifican con el celular que la ubicación de los edificios, las rutas y los puntos de seguridad coincidan con la realidad." (PUDS §4.1.4)
- **S2** — Checklist (resultado y capturas por ítem en el Log):
  - [ ] Ubicación y entrada de los **6** órganos coinciden en el terreno (error < 10 m). → equipo
  - [ ] 3 rutas reales caminadas (desde la entrada principal, desde otra entrada y desde dentro del campus): el trazado es transitable y el tiempo estimado está a ± 30 % del real. → equipo
  - [ ] Extintores y centros médicos marcados existen donde dice el mapa. → equipo
  - [ ] "¿Qué hay aquí?" acierta en ≥ 4 de 6 órganos, en **Android y iOS**. → equipo
  - [ ] Uso con datos móviles: el mapa carga en < 5 s. → equipo
- **S3** — Cada discrepancia se corrige en los datos (editores de T-031/T-040) o se registra en MEMORY.

## Tasks
- [ ] **1.1** (S2) Salida de campo con dos celulares · evidencia: — · commit: — → equipo
- [ ] **1.2** (S3) Correcciones de datos · evidencia: — · commit: — → equipo

## Log
- **L1** — Definida en planificación (2026-11-30).
