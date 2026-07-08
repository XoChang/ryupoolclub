import { useQuery } from '@tanstack/react-query';
import { apiClient } from './apiClient';
import type { TipoMesaDTO } from './types';

export function useCatalogo() {
  return useQuery({
    queryKey: ['mesas'],
    queryFn: () => apiClient.get<{ data: TipoMesaDTO[] }>('/api/mesas'),
    select: (res) => res.data,
  });
}
