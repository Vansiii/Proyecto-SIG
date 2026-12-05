# AGENTS.md — SIG UAGRM · Módulo de Órganos Especiales

Punto de entrada para cualquier agente de IA (Claude Code, Codex, Cursor, etc.) que trabaje en este repositorio. Léelo completo antes de actuar.

## 1. Qué es el proyecto

Aplicación web SIG que publica en un mapa interactivo los **Órganos Especiales** de la UAGRM (Corte Electoral Universitaria, Defensoría Universitaria, Guardería, Canal 11, Tribunal de Justicia Universitaria y Contraloría Universitaria; ver D11 en MEMORY): ficha de información, búsqueda, ruta a pie por los senderos del campus con extintores y centros médicos cercanos, un panel de administración para digitalizar geometrías, editar atributos, calcular superficies y generar la tabla de infraestructura, e **interoperabilidad con ArcMap** para importar las capas de otros grupos y exportar las propias (CU-12, CU-13). Diseño "Campus Vivo" con los colores UAGRM.

- Materia: INF442 Sistemas de Información Geográfica — UAGRM, Gestión 1-2026.
- Fuente de verdad funcional: [Documentacion_Organos_Especiales.md](.claude/docs/Documentacion_Organos_Especiales.md) (PUDS: 11 casos de uso CU-01…CU-11, prototipos P-01…P-06, modelo de datos y script SQL).

## 2. Archivos de contexto (orden de lectura)

| Archivo | Para qué | Cuándo leerlo |
|---|---|---|
| `AGENTS.md` | Reglas operativas y mapa del repo | Siempre, primero |
| [SOUL.md](.claude/docs/SOUL.md) | Identidad, valores y tono del agente | Siempre |
| [STEERING.md](.claude/docs/STEERING.md) | Stack, arquitectura, convenciones, contrato de API | Antes de escribir código |
| [DESIGN_SYSTEM.md](.claude/docs/DESIGN_SYSTEM.md) | Sistema de diseño "Campus Vivo": colores UAGRM, tipografía, movimiento, componentes, UX | Antes de cualquier trabajo de UI |
| [MEMORY.md](.claude/docs/MEMORY.md) | Estado actual, decisiones tomadas, trampas conocidas | Siempre; actualízalo al cerrar |
| [BACKLOG.md](.claude/docs/BACKLOG.md) | Índice de las 38 tareas por iteración, con estado | Para elegir o ubicar trabajo |
| [odd/PROTOCOL.md](odd/PROTOCOL.md) | Flujo de trabajo ODD | Antes de cualquier cambio |
| `odd/tasks/T-xxx-*.md` | Definición de cada tarea: Specs citadas del PUDS, desglose, evidencia y Log | Antes de empezar o retomar una tarea |
| `.claude/skills/*/SKILL.md` | Recetas por tipo de tarea | Cuando la tarea coincide con la skill |

## 3. Estructura del repositorio

```
Proyecto SIG/
├── AGENTS.md  CLAUDE.md
├── .claude/
│   ├── docs/                              # SOUL, STEERING, DESIGN_SYSTEM, MEMORY, BACKLOG
│   │   └── Documentacion_Organos_Especiales.md   # especificación PUDS (no editar sin pedirlo)
│   └── skills/                            # skills del proyecto
├── Proyecto SIG/                          # datos SIG fuente (ArcMap: KML, .gdb, .mxd, JSON). Solo lectura; no mover
├── odd/
│   ├── PROTOCOL.md                        # cómo trabajamos (ODD)
│   └── tasks/                             # un .md por tarea del backlog (T-001…T-074) + _template.md
├── web/                                   # React + Vite + Tailwind (cliente SIG)   ← T-002
├── api/                                   # Node.js + Express (API REST GeoJSON)    ← T-004
├── db/                                    # SQL: init, migraciones, seeds GeoJSON   ← T-003
└── docker-compose.yml                     # db (+ api y web en la fase de despliegue)
```

La estructura interna de `web/`, `api/` y `db/` está definida en [STEERING.md §3](.claude/docs/STEERING.md). Las carpetas se crean en su tarea del backlog, no antes.

## 4. Reglas obligatorias

1. **Sigue ODD** ([odd/PROTOCOL.md](odd/PROTOCOL.md)): autoriza → explora → resuelve dudas → clasifica (Pequeña/Grande) → registra → implementa → cierra.
2. **Preguntas, revisiones y propuestas son de solo lectura.** No edites archivos hasta que se pida un cambio.
3. **Trazabilidad PUDS:** todo trabajo se vincula a un CU (`CU-xx`) o a una tarea del backlog (`T-xxx`). Commits, documentos de feature y PRs lo citan.
4. **No inventes requisitos.** Si la documentación no lo dice y la decisión cambia el resultado, pregunta. Si es una convención con default razonable, decide y regístralo en MEMORY.md.
5. **Respeta la arquitectura de STEERING.md.** Si necesitas desviarte, propón el cambio y regístralo como decisión (ADR) en MEMORY.md antes de implementarlo.
6. **Coordenadas:** EPSG:4326 en todo el sistema. GeoJSON usa `[lng, lat]`; Leaflet usa `[lat, lng]`. Convierte solo en el borde (ver skill `leaflet-map`).
7. **Cálculos espaciales en PostGIS**, no en el cliente (áreas, distancias, proximidad, rutas).
8. **Seguridad:** nunca subas secretos (`.env` va en `.gitignore`; existe `.env.example`). Rutas de administración siempre detrás del middleware JWT. Contraseñas solo con bcrypt.
9. **Prueba lo que cambias.** Una tarea se marca hecha solo con evidencia observada (test, build, captura o salida de comando).
10. **Commits:** Conventional Commits en español, en rama de feature, rebanadas revisables de ~400 líneas. Ej.: `feat(mapa): capa de órganos con leyenda (CU-06, T-010)`.
11. **Idioma:** código (identificadores) en español alineado al dominio del documento (`organo`, `ambiente`, `sendero`), salvo términos técnicos estándar (`useQuery`, `handler`). Textos de UI y documentación en español.

## 5. Comandos (se completan al hacer el scaffold)

```bash
# Cliente
cd web && npm install && npm run dev        # http://localhost:5173
cd web && npm run lint && npm test && npm run build
# API en Docker (trae GDAL y 7z para importar/exportar ArcMap) → http://localhost:3000
docker compose -f docker-compose.yml -f docker-compose.dev.yml --profile full up --build api
# (cd api && npm run dev funciona en Windows, pero sin GDAL: CU-12/CU-13 fallan con «revisa GDAL_BIN_DIR»)
cd api && npm test
# Base de datos
docker compose up -d db                     # PostGIS + pgRouting en :5432
```

## 6. Skills del proyecto

| Skill | Úsala para |
|---|---|
| `odd-workflow` | Clasificar una tarea, crear/retomar un documento de feature, cerrar |
| `react-feature` | Crear componentes, hooks, páginas y features en `web/` |
| `leaflet-map` | Capas GeoJSON, estilos, leyenda, dibujo (Leaflet.draw), interacción con el mapa |
| `geo-mobile` | GPS, brújula, "¿Qué hay aquí?", permisos del navegador |
| `api-endpoint` | Rutas/controladores/repositorios Express, JWT, validación, respuestas GeoJSON |
| `postgis-sql` | Esquema, migraciones, consultas PostGIS y pgRouting, seeds |
| `ui-design-system` | **Toda UI**: tokens, temas, componentes, animaciones (Motion), efectos, z-index sobre Leaflet |
| `ux-patterns` | Flujos, navegación, microcopy, estados vacío/carga/error, accesibilidad |
| `arcmap-interop` | Importar/exportar archivos de ArcMap (.gdb, .shp, .mpk, .lpk, KML) con GDAL (CU-12, CU-13) |

## 7. Definición de Hecho (DoD)

- Cumple los criterios de aceptación del CU/tarea (flujo principal **y** flujos alternativos).
- `lint`, `test` y `build` pasan en el paquete tocado.
- UI: cumple el checklist de DESIGN_SYSTEM §16 (375/768/1280 px, claro y oscuro, teclado, movimiento reducido, estados).
- BACKLOG.md y, si aplica, el documento de feature actualizados; MEMORY.md con lo aprendido.
