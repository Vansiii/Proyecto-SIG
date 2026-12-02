# T-010 · Visualizar mapa de Órganos Especiales

- **CU:** CU-06 · **Prototipo:** P-01 · **Iteración:** 1 · **Depende de:** T-004, T-005, T-008
- **Clase:** Grande · **Riesgo:** 🔴 alto (contrato GeoJSON `/api/capas`, usado por todo el cliente)
- **Rama:** `feat/T-010-visualizar-mapa` · **Pronóstico:** ~700 líneas
- **Skills:** `api-endpoint`, `postgis-sql`, `leaflet-map`, `ui-design-system`
- **Estado:** 🟡 Hecha, sin verificar (verificación final con el lote; capas con datos reales cuando T-005 cargue límite, puntos y senderos)

## Objetivo
El plano digital con los 6 órganos, sus ambientes, senderos y puntos de interés, con estilo "Campus Vivo", leyenda interactiva y control de capas.

## Specs
- **S1** — "El sistema solicita las teselas al Servicio de Mapa Base y centra el mapa en la Ciudad Universitaria." (CU-06, paso 2)
- **S2** — "El sistema solicita a la API las capas en formato GeoJSON: polígonos (edificios), líneas (senderos y vías internas) y puntos (entradas, extintores y servicios)." (paso 3)
  - Aceptación: `GET /api/capas` → `{organos, ambientes, senderos, puntos}`, cada una FeatureCollection RFC 7946; solo órganos `activo`; propiedades en camelCase (`idOrgano`, `tipoOrgano`, `nombre`). Sin token.
  - Verificación: test supertest con la BD de seed (6 órganos, conteos de T-005).
- **S3** — "El sistema dibuja cada capa con un color y un símbolo según el tipo de órgano." (paso 4)
  - Aceptación: estilos de DESIGN_SYSTEM §9.2 desde `tiposOrgano.js`; marcadores con pin y glifo (§6); hover M3 en escritorio; animación de carga M2.
- **S4** — "El sistema muestra la leyenda con Corte Electoral Universitaria, Defensoría Universitaria, Guardería, Canal 11 y los elementos de seguridad." (paso 5) + Tribunal de Justicia y Contraloría (D11).
  - Aceptación: leyenda §9.3 (horizontal abajo en escritorio, pestaña "Capas" en móvil) con glifo + etiqueta + interruptor por fila; al pasar el cursor por una fila se resaltan sus elementos.
- **S5** — "El actor navega por el mapa con zoom y desplazamiento y puede activar o desactivar capas." (paso 6)
  - Aceptación: interruptores por grupo y por tipo; selector de mapa base (Claro, Noche y Satélite); etiquetas desde zoom 17.
- **S6** — "**A1.** Mapa base no disponible: si en el paso 2 no cargan las teselas, el sistema muestra las capas propias sobre un fondo neutro y avisa que el mapa base no está disponible."
  - Verificación: test con `tileerror` simulado → fondo niebla y aviso con el texto de `ux-patterns`.
- **S7** — "**A2.** Error de la API: si en el paso 3 la API no responde, el sistema muestra un mensaje con el botón \"Reintentar\"."
  - Verificación: test de RTL con la API mockeada fallando → mensaje + Reintentar llama a `refetch`.
- **S8** — Lista accesible de los 6 órganos en la pestaña *Explorar* (alternativa al mapa, §13), con chips de filtro por tipo y su conteo (como la referencia).

## Tasks
- [x] **1.1** (S2) `capas.repository.js` (4 consultas con `ST_AsGeoJSON`) + controller + routes + test · evidencia: `api/src/modules/capas/*` · evidencia: `capas.test.js` (3 tests: 4 FeatureCollection, solo activos, 500 uniforme); 18 tests api, lint OK. Sin probar contra PostGIS real (Docker apagado) · commit: —
- [x] **1.2** (S2) `features/mapa/api.js` + `useCapas` (query key `['capas']`) · evidencia: `features/mapa/api.js` + `useCapas.js` · evidencia: `mapa.test.jsx` y verificación en navegador con API simulada · commit: —
- [x] **2.1** (S3) `CapaAmbientes`, `CapaSenderos`, `CapaPuntos` con estilos y `MarcadorIcono` · evidencia: `CapasMapa.jsx` + `iconos.jsx` · evidencia: navegador, 3 órganos + 1 extintor como marcadores con glifo; ambientes y senderos con estilo · commit: —
- [x] **2.2** (S3) Animaciones M2 y M3, y `key` por `dataUpdatedAt` · evidencia: `capas.test.jsx` (turno `--i` de la caída, resaltado por clase sin reemplazar el marcador, ícono memorizado, hover M3 0.35→0.55 / 2→3 con tooltip) · commit: 9f4ef26
- [x] **3.1** (S4, S5) `Leyenda` + `ControlCapas` + selector de mapa base · evidencia: `PanelCapas.jsx` + `EstadoMapa.jsx` · evidencia: test S5 y navegador (apagar «Extintores» quita el marcador); selector Automático/Claro/Noche/Satélite; etiquetas permanentes desde zoom 17 en pastilla `caption` (`capas.test.jsx`: fijas en 17, ausentes en 16 y aparecen al acercarse; en `shadowPane` para no tapar pines) · commit: 9f4ef26
- [x] **3.2** (S6, S7) Estados A1/A2 con tests · evidencia: A1 en `MapaBase.jsx`, A2 en `ListaOrganos.jsx` · evidencia: tests S6 (tileerror) y S7 (Reintentar → nuevo fetch) · commit: —
- [x] **3.3** (S8) Lista *Explorar* con chips y conteo; capturas (checklist §16) · evidencia: `ListaOrganos.jsx` con chips y conteo · evidencia: test S8; capturas §16 en `.harness/evidencias/T-010/web/` (375/768/1280, claro y oscuro, `revisadas.md`) · commit: 9f4ef26

- [ ] **3.4** (S2) Capas `ambientes`, `senderos` y `puntos` con datos reales y su revisión en el mapa → T-005 (digitalización del equipo) · evidencia: — · commit: —
- [ ] **3.5** Verificación final (parte 3 + regresión `--todo`) → lote, antes de subir · evidencia: — · commit: —

## Log
- **L1** — Definida en planificación (2026-11-30).
- **L2** — Implementación (2026-12-01). Pendiente: 2.2 (animaciones M2/M3 escalonadas; hoy solo M3 por CSS), etiquetas permanentes zoom ≥17, capturas §16. `renderToStaticMarkup` sumaba ~65 kB gzip al chunk del mapa: los glifos se rasterizan a SVG con `createRoot`+`flushSync` **al cargar el módulo** (dentro de un render React lanza errores). Chunk MapaPage 88 kB gzip. 26 tests web, lint y build OK.
- **L3** — 2026-12-02 (modo `partes`, junto con T-008). M2 por CSS (`translate`, no `transform`, para no pisar el hover) con `--i` por marcador; los íconos se memorizan porque react-leaflet llama a `setIcon` con cada objeto nuevo y eso reemplaza el elemento (la caída se repetía); el resaltado pasa a clase. Etiquetas fijas desde `ZOOM_ETIQUETAS = 17`: `permanent` solo se lee al crear el tooltip, se recrea con `key`; van en `shadowPane` porque a 1280 la etiqueta de la Corte tapaba el pin del Tribunal. El zoom inicial es 17, así que la prueba S8 ahora busca dentro de la lista (el nombre también está en el mapa). 31 tests de `features/mapa` en verde.
