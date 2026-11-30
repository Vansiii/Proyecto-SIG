---
name: react-feature
description: Convenciones para crear o modificar componentes, hooks, páginas y features del cliente React + Vite + Tailwind en web/ del SIG UAGRM. Úsala al agregar una pantalla de los prototipos P-01..P-06, un componente de feature, un hook de datos con TanStack Query o un componente del kit UI compartido.
---

# React feature (web/)

Arquitectura y reglas de dependencia: `.claude/docs/STEERING.md §3` y `§5`. Estilo y movimiento: skill `ui-design-system`. Flujos y textos: skill `ux-patterns`. Resumen operativo:

## Dónde va cada cosa

| Qué | Dónde |
|---|---|
| Pantalla (compone features) | `src/pages/XxxPage.jsx` |
| Componente de un CU | `src/features/<feature>/components/Xxx.jsx` |
| Llamadas HTTP de la feature | `src/features/<feature>/api.js` (funciones puras sobre `shared/api/client.js`) |
| Hooks de datos | `src/features/<feature>/hooks/useXxx.js` (`useQuery` / `useMutation`) |
| API pública de la feature | `src/features/<feature>/index.js` (lo único importable desde fuera) |
| UI genérica (2+ usos) | `src/shared/components/ui/` |
| Colores/íconos por tipo de órgano | `src/shared/config/tiposOrgano.js` |

`pages → features → shared`. Nunca importes `features/a/components/...` desde `features/b`.

## Plantillas

```js
// features/organos-admin/api.js
import { api } from '@/shared/api/client';
export const listarOrganos = (params) => api.get('/organos', { params });
export const guardarOrgano = ({ id, ...datos }) =>
  id ? api.put(`/organos/${id}`, datos) : api.post('/organos', datos);
```

```js
// features/organos-admin/hooks/useGuardarOrgano.js
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { guardarOrgano } from '../api';
export function useGuardarOrgano() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: guardarOrgano,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['organos'] });
      qc.invalidateQueries({ queryKey: ['capas'] }); // CU-02 paso 7: actualiza la capa del mapa
    },
  });
}
```

Query keys: `['capas']`, `['organos', filtros]`, `['organo', id]`, `['ruta', origen, destino]`, `['reporte']`.

## Checklist de componente

- [ ] Mobile-first (375 px) y `md:`/`lg:` para escritorio. Táctil ≥ 44 px (`min-h-11`).
- [ ] Estados: cargando (`Spinner`), error (`Alert` + botón "Reintentar" → `refetch`), vacío (`EmptyState`).
- [ ] Semántica y a11y: `button` para acciones, `label` asociado, `aria-label` en botones de ícono, foco visible (`focus-visible:ring-2`).
- [ ] Textos exactos del CU para mensajes ("Credenciales incorrectas", "No se encontraron resultados").
- [ ] Datos ausentes → `"(sin dato)"`, nunca inventados.
- [ ] Sin fetch en componentes de presentación; reciben props.
- [ ] Variantes Tailwind con objeto de mapeo:
  ```js
  const variantes = { primary: 'bg-primary text-on-primary', secondary: 'bg-secondary text-on-secondary' }; // tokens: skill ui-design-system
  ```

## Test (Vitest + RTL)

Prueba comportamiento, no implementación: render → interacción (`userEvent`) → lo que ve el usuario. Mockea `api.js` de la feature con `vi.mock`, no `fetch`. Envuelve en `QueryClientProvider` con `retry: false`.

```js
it('muestra "No se encontraron resultados" y los 6 órganos (CU-07 A1)', async () => { /* … */ });
```

Nombra los tests con el CU y el flujo que verifican.
