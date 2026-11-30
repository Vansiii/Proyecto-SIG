---
name: ux-patterns
description: Patrones de experiencia de usuario del SIG UAGRM - arquitectura de información, navegación (bottom sheet móvil, panel lateral, paleta Ctrl+K, URLs compartibles), flujos de ≤3 toques, microcopy en español, estados vacíos/carga/error, primera visita, recorrido guiado, atajos y accesibilidad. Úsala al diseñar o revisar cualquier flujo o pantalla, al escribir textos de la interfaz, o al decidir dónde va una acción.
---

# UX · Patrones del SIG

Referencia completa: `.claude/docs/DESIGN_SYSTEM.md` §11–§13.

## Preguntas antes de diseñar una pantalla

1. ¿Qué tarea del usuario resuelve y en cuántos toques? Las metas están en §12.1: buscar → ver → llegar en ≤ 3.
2. ¿Quién la usa y dónde? Visitante en el celular, caminando, con una mano; o admin en la PC.
3. ¿Cuál es **la** acción principal? Solo esa es roja (`primary`).
4. ¿Qué ve el usuario mientras carga, si falla, si no hay datos o si falta un campo?
5. ¿Se puede compartir o volver atrás? El estado va en la URL (§11.5).

## Navegación pública

| Pantalla | Móvil (< 768) | Escritorio |
|---|---|---|
| Lista y filtros | BottomSheet en `peek` con chips | SidePanel pestaña *Explorar* |
| Ficha | Sheet en `medio` (se arrastra a `completo`) | Contenido del SidePanel (cross-fade) |
| Ruta | Sheet `medio` con RouteSummary; el mapa encuadra la ruta | Pestaña *Ruta* |
| Capas y leyenda | Pestaña "Capas" del sheet | Leyenda flotante abajo a la derecha |
| Búsqueda | SearchBar fija arriba | SearchBar + `⌘K` |

Reglas:
- **Un solo panel en móvil.** Abrir una ficha reemplaza la lista y "atrás" vuelve.
- El botón atrás del navegador y `Esc` cierran capas en orden inverso.
- El mapa siempre conserva al menos el 40 % visible en móvil cuando el sheet está en `medio`.

## Microcopy

| Situación | Texto |
|---|---|
| Búsqueda sin resultados (CU-07 A1) | **"No se encontraron resultados"** + "Estos son los 6 órganos especiales:" + lista |
| Error de API (CU-06 A2) | "No pudimos cargar el mapa. Revisa tu conexión." + botón **Reintentar** |
| Teselas caídas (CU-06 A1) | "El mapa de fondo no está disponible. Mostramos los edificios igual." |
| GPS denegado (CU-08 A2, CU-09 A3) | "No tenemos permiso para tu ubicación. Toca el mapa para elegir desde dónde sales." |
| Sin camino (CU-09 A2) | "No encontramos un camino por los senderos hasta ahí. Prueba desde otra entrada." |
| Login fallido (CU-01 A1) | **"Credenciales incorrectas"** (textual del CU) |
| Campo vacío en ficha | "(sin dato)" en `text-muted` |
| Confirmar baja (CU-02 A2) | Título: "¿Dar de baja «{nombre}»?" · Cuerpo: "Dejará de verse en el mapa público. Su historial se conserva." · Botones: "Cancelar" / **"Dar de baja"** (danger) |
| Importación ArcMap OK | "Importamos 3 capas (412 elementos) de «Grupo 4». Ya puedes verlas en el mapa." |

Tuteo, frases cortas y verbos de acción. Nada de "Error 500" ni "null" a la vista del usuario.

## Estados (obligatorios en cada vista con datos)

- **Cargando:** skeleton con la forma final. Si tarda menos de 400 ms no se muestra nada (evita parpadeos).
- **Error:** qué pasó + Reintentar. Nunca una pantalla en blanco.
- **Vacío:** ilustración + frase + acción ("Aún no hay capas de otros grupos. **Importar desde ArcMap**").
- **Parcial:** datos con "(sin dato)" donde falte.

## Badge "Abierto ahora"

Calculado en el cliente desde `horario` (formatos reales: "Lun-Vie 08:00-12:00 y 14:00-18:00", "Mañana 07:30-12:10; tarde 13:45-18:30") con la zona `America/La_Paz`. Si no se puede interpretar, se omite el badge y se muestra el texto del horario. **Nunca adivinar.** El parser es una función pura con tests de los formatos del JSON real.

## Recorrido guiado (T-014)

Encadena `flyToBounds` por los 6 órganos: tarjeta con nombre, función en una línea, Anterior/Siguiente, autoplay de 6 s, pausa al tocar el mapa y salida con Esc. Con movimiento reducido no hay autoplay y la cámara usa `setView`.

## Accesibilidad mínima por pantalla

Orden de foco lógico · `aria-live` para resultados de búsqueda y de ruta · lista alternativa al mapa · objetivos ≥ 44 px · sin dependencia exclusiva del color. Revisión final con la skill `web-design-guidelines`.
