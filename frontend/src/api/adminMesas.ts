import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { apiClient } from './apiClient';
import type { TipoMesaDTO, TipoMesaEnum } from './types';

export function useCatalogoAdmin() {
  return useQuery({
    queryKey: ['admin-mesas'],
    queryFn: () => apiClient.get<{ data: TipoMesaDTO[] }>('/api/admin/mesas'),
    select: (res) => res.data,
  });
}

export interface TipoMesaInput {
  nombre: string;
  tipo: TipoMesaEnum;
  descripcion: string;
  fotoUrl: string;
  precioHora: number;
  activa: boolean;
}

export function useCrearTipoMesa() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: TipoMesaInput) => apiClient.postJson<TipoMesaDTO>('/api/admin/mesas', input),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['admin-mesas'] }),
  });
}

export function useEditarTipoMesa() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: Partial<TipoMesaInput> }) =>
      apiClient.putJson<TipoMesaDTO>(`/api/admin/mesas/${id}`, input),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-mesas'] });
      queryClient.invalidateQueries({ queryKey: ['mesas'] });
    },
  });
}

export function useEliminarTipoMesa() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => apiClient.deleteJson<{ eliminada: boolean }>(`/api/admin/mesas/${id}`),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['admin-mesas'] }),
  });
}

export function useSubirFotoMesa() {
  return useMutation({
    mutationFn: (archivo: File) => {
      const formData = new FormData();
      formData.append('foto', archivo);
      return apiClient.postMultipart<{ url: string }>('/api/admin/mesas/upload-foto', formData);
    },
  });
}

export function useReordenarTipoMesa() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, direccion }: { id: string; direccion: 'arriba' | 'abajo' }) =>
      apiClient.patchJson(`/api/admin/mesas/${id}/orden`, { direccion }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['admin-mesas'] }),
  });
}
