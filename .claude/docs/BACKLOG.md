# BACKLOG.md — Plan de construcción

Índice de las tareas. **La definición completa de cada una (Specs citadas del PUDS, criterios de aceptación, desglose y Log) está en su documento de `odd/tasks/`.** Este archivo solo lleva el orden y el estado.

Orden: primero lo de **riesgo alto**, porque fija la arquitectura y los datos (PUDS §2.1.3). Luego lo público, después la administración y al final la transición.

**Estado:** ⬜ Pendiente · 🟡 En curso · ✅ Hecha · ⛔ Bloqueada
**Clase ODD:** P = Pequeña · G = Grande ([odd/PROTOCOL.md](../../odd/PROTOCOL.md#4-clasificar))
**Riesgo:** 🔴 alto · 🟠 medio · 🟢 bajo

## Iteración 1 · Línea base arquitectónica y visual
> Al cerrar: portada y mapa oscuro con los 6 órganos reales, leyenda animada y login funcionando en la API.

| ID | Tarea | CU | Clase | Riesgo | Depende de | Estado |
|---|---|---|---|---|---|---|
| [T-001](../../odd/tasks/T-001-repo-git.md) | Repositorio Git y estructura raíz | — | P | 🟢 | — | ✅ |
| [T-002](../../odd/tasks/T-002-scaffold-web.md) | Scaffold `web/` (Vite, React, Tailwind, ESLint, Vitest) | — | P | 🟢 | T-001 | ✅ |
| [T-003](../../odd/tasks/T-003-base-de-datos.md) | Base de datos PostGIS + pgRouting en Docker | — | G | 🔴 | T-001 | ✅ |
| [T-004](../../odd/tasks/T-004-scaffold-api.md) | Scaffold `api/` (Express + imagen con GDAL) | — | P | 🟢 | T-001 | ✅ |
| [T-005](../../odd/tasks/T-005-datos-iniciales.md) | Datos iniciales: importar KML/JSON y digitalizar faltantes | 03, 11 | G | 🔴 | T-003 | 🟡 |
| [T-006](../../odd/tasks/T-006-base-app.md) | Base de la app: router, cliente API, TanStack Query | — | P | 🟢 | T-002 | ✅ |
| [T-007](../../odd/tasks/T-007-design-system-codigo.md) | Sistema de diseño en código + kit UI + guía viva | — | G | 🟠 | T-006 | ✅ |
| [T-008](../../odd/tasks/T-008-portada-y-shell.md) | Portada y shell público (sheet, panel, ⌘K, tema, splash) | 06 | G | 🟠 | T-007 | ✅ |
| [T-010](../../odd/tasks/T-010-visualizar-mapa.md) | Visualizar mapa con capas y leyenda | 06 | G | 🔴 | T-004, T-005, T-008 | ✅ |
| [T-020](../../odd/tasks/T-020-autenticacion-api.md) | Autenticación en la API (JWT) | 01 | G | 🔴 | T-004 | ✅ |

## Iteración 2 · Consulta pública completa y gestión básica

| ID | Tarea | CU | Clase | Riesgo | Depende de | Estado |
|---|---|---|---|---|---|---|
| [T-011](../../odd/tasks/T-011-buscar-organo.md) | Buscar órgano | 07 | P | 🟢 | T-010 | ✅ |
| [T-012](../../odd/tasks/T-012-ficha-organo.md) | Ficha del órgano (abierto ahora, llamar, compartir) | 08 | P | 🟠 | T-010 | ✅ |
| [T-013](../../odd/tasks/T-013-que-hay-aqui.md) | "¿Qué hay aquí?" con GPS y brújula | 08 A1 | G | 🔴 | T-012 | ✅ |
| [T-014](../../odd/tasks/T-014-recorrido-guiado.md) | Recorrido guiado por los Órganos Especiales | 06 | P | 🟢 | T-012 | ✅ |
| [T-021](../../odd/tasks/T-021-login-web.md) | Login web y rutas protegidas | 01 | P | 🔴 | T-020, T-007 | ✅ |
| [T-034](../../odd/tasks/T-034-shell-admin.md) | Shell y tablero de administración | — | P | 🟢 | T-021 | ✅ |
| [T-030](../../odd/tasks/T-030-gestionar-organos.md) | Gestionar órganos especiales | 02 | G | 🟠 | T-034 | ✅ |
| [T-031](../../odd/tasks/T-031-digitalizar-geometria.md) | Digitalizar geometría (Leaflet.draw) | 03 | G | 🔴 | T-030 | ✅ |

## Iteración 3 · Rutas, operaciones SIG e importación ArcMap

| ID | Tarea | CU | Clase | Riesgo | Depende de | Estado |
|---|---|---|---|---|---|---|
| [T-032](../../odd/tasks/T-032-editar-atributos.md) | Editar atributos | 04 | P | 🟢 | T-030 | ✅ |
| [T-033](../../odd/tasks/T-033-superficie-clasificacion.md) | Superficie y clasificación de ambientes | 05 | P | 🟠 | T-031 | ✅ |
| [T-040](../../odd/tasks/T-040-red-senderos.md) | Red de senderos y puntos de seguridad | 11 | G | 🔴 | T-034, T-005 | ✅ |
| [T-041](../../odd/tasks/T-041-trazar-ruta.md) | Trazar ruta animada con pgRouting | 09 | G | 🔴 | T-040, T-012 | ✅ |
| [T-070](../../odd/tasks/T-070-analizar-archivos-arcmap.md) | Analizar archivos de ArcMap (GDAL) | 12 | G | 🔴 | T-004, T-034 | ✅ |
| [T-071](../../odd/tasks/T-071-importar-capas-arcmap.md) | Importar capas de ArcMap a PostGIS | 12 | G | 🔴 | T-070 | ✅ |

## Iteración 4 · Reportes, exportación y transición

| ID | Tarea | CU | Clase | Riesgo | Depende de | Estado |
|---|---|---|---|---|---|---|
| [T-050](../../odd/tasks/T-050-tabla-infraestructura.md) | Tabla de infraestructura | 10 | P | 🟢 | T-033 | ✅ |
| [T-051](../../odd/tasks/T-051-exportar-tabla.md) | Exportar tabla a PDF y Excel | 10 | P | 🟠 | T-050 | ✅ |
| [T-072](../../odd/tasks/T-072-capas-externas-mapa.md) | Capas de otros grupos en el mapa público | 06/08 ext. | P | 🟠 | T-071, T-010 | ✅ |
| [T-073](../../odd/tasks/T-073-gestionar-capas-externas.md) | Gestionar capas externas | 12 | P | 🟢 | T-071 | ✅ |
| [T-074](../../odd/tasks/T-074-exportar-arcmap.md) | Exportar capas para ArcMap | 13 | G | 🟠 | T-071 | 🟡 |
| [T-060](../../odd/tasks/T-060-auditoria-ux-a11y.md) | Auditoría responsive y de accesibilidad | 06–13 | P | 🟢 | T-041, T-072 | 🟡 |
| [T-065](../../odd/tasks/T-065-pulido-rendimiento.md) | Pulido de microinteracciones y rendimiento | — | P | 🟠 | T-060 | ⬜ |
| [T-066](../../odd/tasks/T-066-ui-impacto.md) | Rediseño visual de impacto (UI/UX) | — | G | 🟠 | T-007 | ✅ |
| [T-061](../../odd/tasks/T-061-despliegue.md) | Despliegue con Docker Compose y HTTPS | — | G | 🔴 | T-051, T-074 | ✅ |
| [T-062](../../odd/tasks/T-062-respaldos.md) | Respaldo automático de la BD | — | P | 🟠 | T-061 | ✅ |
| [T-063](../../odd/tasks/T-063-pruebas-campo.md) | Pruebas de campo en la Ciudad Universitaria | 08, 09 | P | 🟠 | T-061 | ⬜ |
| [T-064](../../odd/tasks/T-064-actualizar-puds.md) | Actualizar documento PUDS y manual | — | P | 🟢 | T-063 | ⬜ |
| [T-085](../../odd/tasks/T-085-sedes-provinciales.md) | Sedes provinciales en el mapa (18 facultades) | 06 ext. | P | 🔴 | T-010 | ✅ |
| [T-086](../../odd/tasks/T-086-carga-rapida-offline.md) | Carga rápida y mapa sin conexión (Service Worker) | 06 nf | P | 🟡 | T-010 | ✅ |
| [T-087](../../odd/tasks/T-087-mapa-base-unico.md) | Un solo mapa base (`CapaBase`); satélite sin «Map data not yet available» | 03/06 | P | 🟢 | T-031 | ✅ |
| [T-088](../../odd/tasks/T-088-entradas-osm.md) | Entradas del campus desde OSM (borrador) y en el editor | 09/11 | P | 🟡 | T-040 | ✅ |

**Total:** 39 tareas (15 G · 24 P).

## Ideas fuera de alcance (no implementar sin pedirlo)

- Rutas accesibles: costo alto a escaleras (§6 del documento).
- Mapa 3D con MapLibre (descartado en D14).
- Presencia en tiempo real ("N personas conectadas") y clima, como en la referencia.
- Adoptar una capa externa como datos propios.
- Proveedor de teselas propio con caché.
