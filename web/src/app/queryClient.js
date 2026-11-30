import { QueryClient } from '@tanstack/react-query'

// 5 min: las capas casi no cambian; el admin invalida tras guardar (CU-02 paso 7).
export const queryClient = new QueryClient({
  defaultOptions: { queries: { staleTime: 5 * 60 * 1000, retry: 1 } },
})
