---
name: odd-workflow
description: Aplica el flujo Organic Driven Development (ODD) del proyecto SIG UAGRM. Úsala al empezar cualquier petición que pueda cambiar archivos, al clasificar una tarea como Pequeña o Grande, al crear o retomar un documento de feature en odd/tasks/, y al cerrar una tarea (actualizar BACKLOG.md y MEMORY.md).
---

# ODD workflow

Protocolo completo: `odd/PROTOCOL.md`. Esta skill es la lista operativa.

## Al recibir una petición

1. **¿Autoriza un cambio?** Si es pregunta, revisión o propuesta → responde sin editar. Fin.
2. **Explora:** CU en `.claude/docs/Documentacion_Organos_Especiales.md` (busca `CU-xx`), tarea en `.claude/docs/BACKLOG.md`, `.claude/docs/MEMORY.md` (trampas y decisiones), código afectado.
3. **Dudas:** ¿queda una decisión que cambia el resultado y no está en STEERING/MEMORY? → pregunta una vez con opciones + recomendación. Si no, sigue.
4. **Clasifica** con la prueba de retomar:
   > Si la sesión se corta ahora, ¿otro agente seguiría solo con la petición + `git diff`?
   - Sí → **Pequeña**: implementa en línea.
   - No → **Grande**: paso 5 antes de tocar código.
   - Marca **riesgo alto** si toca: BD/migraciones, auth, contrato API/GeoJSON, senderos/rutas, GPS/brújula, despliegue, o código sin test.

## Abrir la tarea

Cada tarea del backlog ya tiene su documento en `odd/tasks/T-xxx-*.md`: ábrelo, verifica las Specs contra el código y MEMORY y pasa el estado a 🟡.
Solo si el trabajo **no** existe en el backlog y es Grande, crea uno nuevo:

```bash
cp odd/tasks/_template.md odd/tasks/T-0xx-nombre-corto.md
```
- `## Specs`: copia **textual** del flujo principal y de cada flujo alternativo del CU como S1, S2… con aceptación y verificación.
- `## Tasks`: una línea por paso (`1.1 (S1) api — …`), en orden de dependencia: BD → API → web.
- `## Log`: L1 = petición del usuario, textual.
- `.claude/docs/BACKLOG.md`: estado 🟡 y enlace al documento.
- Avisa en una línea: "Creé `odd/tasks/T-0xx-….md` con N tareas."

## Implementar

- Test primero (obligatorio en riesgo alto). Corre `npm test` del paquete tocado.
- `[x]` solo con evidencia: `· evidencia: test X pasa · commit: abc123`.
- Commit por rebanada (~400 líneas): `feat(<feature>): <qué> (CU-xx, T-0xx)`.
- Cambio de intención → actualiza Specs y Tasks juntos, reabre con motivo, anota en Log.

## Retomar

Lee el documento completo → concilia `[x]` con `git log` → sigue en la primera tarea sin evidencia.

## Cerrar

1. Reporta: qué se verificó, qué falló, qué quedó sin verificar, siguiente paso.
2. `.claude/docs/BACKLOG.md` → ✅ (o 🟡 con lo pendiente).
3. `.claude/docs/MEMORY.md` → "Estado actual", decisiones nuevas (Dn), trampas descubiertas. Borra lo obsoleto.
