import { useQuery } from '@tanstack/react-query';
import { apiClient } from './apiClient';

export interface AccesorioDTO {
  id: string;
  nombre: string;
  descripcion: string;
  fotoUrl: string | null;
  precioVenta: number;
  disponible: boolean;
}

export function useAccesorios() {
  return useQuery({
    queryKey: ['accesorios'],
    queryFn: () => apiClient.get<{ data: AccesorioDTO[] }>('/api/accesorios'),
    select: (res) => res.data,
  });
}
