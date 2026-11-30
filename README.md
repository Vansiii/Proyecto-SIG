# SIG UAGRM · Órganos Especiales

Aplicación web SIG que publica en un mapa interactivo los Órganos Especiales de la UAGRM (ficha, búsqueda, ruta a pie, administración de geometrías e interoperabilidad con ArcMap).
INF442 Sistemas de Información Geográfica — UAGRM, Gestión 1-2026.

## Cómo levantarlo
Ver [AGENTS.md §5](AGENTS.md). Resumen:

```bash
docker compose up -d db          # PostGIS + pgRouting
cd api && npm install && npm run dev   # http://localhost:3000
cd web && npm install && npm run dev   # http://localhost:5173
```

## Documentación
`AGENTS.md` (punto de entrada), `.claude/docs/` (STEERING, MEMORY, BACKLOG, DESIGN_SYSTEM), `odd/` (flujo y tareas).

## Integrantes
_(completa el equipo)_
