import { QueryClient } from '@tanstack/react-query'

// 5 min: las capas casi no cambian; el admin invalida tras guardar (CU-02 paso 7).
// offlineFirst (T-086): sin red igual pide, para que responda la caché del Service Worker.
export const queryClient = new QueryClient({
  defaultOptions: { queries: { staleTime: 5 * 60 * 1000, retry: 1, networkMode: 'offlineFirst' } },
})
