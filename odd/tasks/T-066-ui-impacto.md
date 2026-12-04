# T-066 · Rediseño visual de impacto (UI/UX)

- **CU:** transversal (CU-06, CU-07, CU-08, CU-01)  ·  **Prototipo:** P-01, P-02, P-03
- **Clase:** Grande  ·  **Riesgo:** medio — toca el kit UI compartido (Button, Tabs) que usan todas las pantallas
- **Rama:** `feat/T-066-ui-impacto`
- **Pronóstico:** ~500 líneas
- **Tests:** Vitest (`npm test` en `web/`) — los existentes siguen pasando; capturas a 390 y 1440 px
- **Estado:** ✅ Hecha

## Specs

- **S1** — Pedido del equipo (2026-12-03): «mejorar por completo a un nivel impresionante la UI/UX… tipografía, estilo, efectos visuales, transiciones, animaciones».
  - Aceptación: portada, login, panel lateral, ficha y pestañas con tipografía óptica, profundidad (vidrio con brillo, grano, aurora animada) y microinteracciones; sin romper flujos ni accesibilidad.
  - Verificación: `npm run lint && npm test && npm run build`; capturas en claro/oscuro a 390 y 1440 px.
- **S2** — DESIGN_SYSTEM §16: contraste AA, movimiento reducido, teclado.
  - Aceptación: texto sobre el botón primario ≥ 4,5:1 en los dos temas; toda animación nueva apagada con `prefers-reduced-motion`.
- **S3** — Defecto observado: en móvil la tarjeta «Para empezar» tapa la hoja inferior y el botón «Cómo llegar».
  - Aceptación: en < 768 px la tarjeta no se superpone a la hoja asomada ni a los controles.

## Tasks

- [x] **1.1** (S1, S2) web — tokens: Fraunces con eje óptico, relleno primario degradado AA, grano, aurora animada, brillo de vidrio, selección y scrollbar · evidencia: lint ok, 179/179 tests, build ok (JS inicial 181,7 kB gzip, antes 169,5), capturas 390/1440 claro/oscuro · commit: —
- [x] **1.2** (S1) web — portada a pantalla completa con satélite, pines animados y cifras · evidencia: capturas; pines dentro del límite real del campus · commit: —
- [x] **1.3** (S1) web — login, pestañas con indicador deslizante, ficha con cabecera degradada y datos con íconos, marcadores con brillo · evidencia: capturas ficha claro/oscuro, login, /diseno · commit: —
- [x] **1.4** (S3) web — «Para empezar» arriba en móvil, con entrada animada · evidencia: captura 390 px sin solapamiento; test «Para empezar» pasa · commit: —

## Log

- **L1** — Abierta (2026-12-03). Auditoría con capturas de Chrome headless: botón primario oscuro en salmón con texto oscuro (se ve lavado), portada partida sin jerarquía, ficha con bloque plano, login plano, solapamiento en móvil (S3).
- **L2** — Hecho. Animaciones nuevas M17–M20 en DESIGN_SYSTEM §7.2; decisión D36 en MEMORY. Contraste: blanco sobre rojo-600 5,3:1 y sobre rojo-800 9:1. Pendiente fuera de alcance: admin (hereda botón y pestañas, sin rediseño propio) y Lighthouse (T-065).
- **L3** — Reabierta 1.2 (2026-12-03): el usuario rechazó la portada satelital por «genérica, muy hecha por IA». Nueva portada = directorio del campus: plano real (límite, 38 módulos, escala de 100 m y norte) + tablero azul UAGRM «¿A qué órgano vas?» con los 6 órganos (estado de horario, abre `/organo/:id`); fila ↔ pin enlazados al pasar o enfocar. Evidencia: capturas 1440/390 con estado encendido; 179/179 tests (con `--maxWorkers=3`: con la máquina cargada, 17 `findBy` vencían por tiempo y pasan aislados); build ok, JS inicial 129,6 kB gzip.
