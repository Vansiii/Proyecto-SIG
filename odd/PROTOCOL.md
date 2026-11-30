# ODD — Organic Driven Development (protocolo del proyecto)

> **"Lo pequeño se mantiene pequeño."** El nivel de planificación, documentación y control se adapta al tamaño, al riesgo y a la claridad de cada tarea. El trabajo pequeño no pasa por ningún pipeline; el trabajo grande y autorizado tiene **un solo documento de feature recuperable**.

Basado en ODD de [Gentle AI](https://github.com/Gentleman-Programming/gentle-ai/blob/main/docs/usage.md#organic-driven-development-odd), adaptado a este proyecto: el espejo de memoria (Engram) se reemplaza por `.claude/docs/MEMORY.md` + `.claude/docs/BACKLOG.md`, y la trazabilidad se vincula a los casos de uso del PUDS.

---

## 1. El protocolo (7 pasos, en orden)

### 1. Autorizar
¿La petición autoriza un cambio? Preguntas, revisiones, análisis y propuestas son **de solo lectura**: se responden sin editar archivos. Solo se escribe cuando el usuario pide un cambio.

### 2. Explorar
Lee, en proporción a la petición: el CU en `.claude/docs/Documentacion_Organos_Especiales.md`, `.claude/docs/STEERING.md`, `.claude/docs/MEMORY.md`, la tarea en `.claude/docs/BACKLOG.md` y el código que se va a tocar. Sigue el flujo real de punta a punta antes de decidir.

### 3. Resolver la incertidumbre
- Investiga solo para una duda **con nombre** (p. ej. "¿react-leaflet 4 soporta React 19?").
- Como máximo **un cuestionamiento** a una premisa de alto impacto no probada.
- Si queda una decisión humana pendiente, pregunta (una vez, con opciones y recomendación). Si no queda ninguna, continúa.

### 4. Clasificar

| Clase | Criterio | Qué se hace |
|---|---|---|
| **Pequeña** | Entendida, riesgo contenido, y **se puede retomar solo con la petición + `git diff`** | Se hace en línea. Sin documento de feature, sin subagentes. Se actualiza BACKLOG/MEMORY si aplica. |
| **Grande** | Falla la prueba de retomar: si la sesión se corta, otra persona/agente no sabría seguir solo con el diff | Se crea `odd/tasks/<feature>.md` **antes de escribir código**. |

- Lo que decide es **comprensión, riesgo y capacidad de retomar**, nunca la cantidad de archivos, comandos o tests.
- ~400 líneas cambiadas (sumas + restas) es una **heurística de planificación** para cortar rebanadas, no un límite.

**Marca de riesgo alto** (independiente del tamaño). Una tarea es de riesgo alto si toca:
datos persistentes o migraciones · seguridad/autenticación · contratos compartidos (API, esquema de BD, formato GeoJSON) · topología de la red de senderos o cálculo de rutas · APIs del dispositivo (GPS, brújula) · despliegue · o código sin un test que detecte una regresión.

Riesgo alto ⇒ test primero obligatorio, verificación explícita de flujos alternativos y, si es Grande, una verificación independiente (otro agente o el compañero revisa contra las Specs).

### 5. Registrar (antes del primer cambio)
En este proyecto **cada tarea del backlog ya tiene su documento de definición** en `odd/tasks/T-xxx-*.md` (Specs citadas del PUDS + desglose).
1. Abre el documento de la tarea. Si el trabajo pedido **no** está en el backlog y es Grande, copia `odd/tasks/_template.md` a `odd/tasks/<T-xxx>-<nombre-corto>.md` y agrégalo al BACKLOG.
2. Revisa que `## Specs` siga siendo correcto frente al código actual y a MEMORY; si cambió algo, actualízalo y anótalo en `## Log`.
3. Cambia `Estado` a `🟡 En curso` en el documento y en `.claude/docs/BACKLOG.md`.
4. **Pequeñas:** basta con marcar casillas con evidencia. **Grandes:** además se usa el Log completo (decisiones, correcciones, evidencia) y el conteo de líneas.
5. Dile al usuario en **una línea** qué tarea abriste y cuántos pasos tiene.

### 6. Implementar tarea por tarea
- La topología más pequeña que funcione. Test primero por defecto (Vitest).
- Marca `[x]` **solo con evidencia observada** y anota la evidencia y el commit en la línea.
- Commits: Conventional Commits, en rama `feat/T-xxx-nombre`, rebanadas de ~400 líneas.
- Si cambia la intención: actualiza Specs y Tasks juntos; conserva lo válido, agrega tareas nuevas y **reabre** con motivo las invalidadas. Todo queda en `## Log`.

### 7. Cerrar
Reporta: resultado verificado, cada verificación fallida o pendiente, y el siguiente paso. Luego:
- `.claude/docs/BACKLOG.md`: tarea a `✅ Hecha` (o `🟡` con lo que falta).
- `.claude/docs/MEMORY.md`: decisiones nuevas, trampas descubiertas, estado actual.

---

## 2. Delegación (subagentes)

Solo con un **motivo nombrado**:
- **Exploración:** barrer muchos archivos y traer solo la conclusión.
- **Escritores paralelos:** partes independientes que no tocan los mismos archivos.
- **Respaldo de contexto:** la sesión está por quedarse sin contexto.
- **Verificador independiente:** solo para tareas de riesgo alto.

El subagente recibe la **referencia** al documento de feature, su ID de tarea y los S# vinculados, no un resumen. Lee `## Log` completo antes de editar.

## 3. Retomar una feature

1. Lee el documento de feature completo (Specs → Tasks → Log).
2. Concilia con el código y `git log`: ¿lo marcado `[x]` tiene su commit? ¿hay trabajo sin marcar?
3. Si hay conflicto entre documento y código, **conserva ambas versiones** en el Log y pregunta si cambia el resultado.

## 4. Ejemplos de clasificación en este proyecto

| Petición | Clase | Riesgo |
|---|---|---|
| Cambiar el color de la Guardería en la leyenda | Pequeña | Bajo |
| Agregar validación de formato de teléfono (CU-04) | Pequeña | Bajo |
| Buscador con sugerencias (CU-07) | Pequeña | Bajo |
| Mapa con capas y leyenda (CU-06) | Grande | Alto (contrato GeoJSON) |
| Login con JWT (CU-01) | Grande | Alto (seguridad) |
| Digitalización con Leaflet.draw (CU-03) | Grande | Alto (datos) |
| Ruta con pgRouting (CU-09) | Grande | Alto (rutas) |
| "¿Qué hay aquí?" con brújula (CU-08 A1) | Grande | Alto (APIs del dispositivo) |
