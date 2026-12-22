import { QueryClient } from '@tanstack/react-query'
import axios from 'axios'

export const createQueryClient = () =>
  new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: 30_000,
        // Reintentar un 401, 403 o 404 no cambia el resultado.
        retry: (failures, error) => failures < 2 && !(axios.isAxiosError(error) && error.response)
      }
    }
  })
