import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { apiClient } from './apiClient';

export type EstadoMesaEnVivo = 'LIBRE' | 'OCUPADA_WALKIN' | 'OCUPADA_RESERVA';

export interface EstadoMesa {
  mesaId: string;
  nombre: string;
  estado: EstadoMesaEnVivo;
  sesionId?: string;
  horaInicio?: string;
}

export function useEstadoMesasEnVivo() {
  return useQuery({
    queryKey: ['admin-estado-mesas'],
    queryFn: () => apiClient.get<{ data: EstadoMesa[] }>('/api/admin/mesas/estado-en-vivo'),
    select: (res) => res.data,
    refetchInterval: 15_000, // refresca cada 15s para reflejar sesiones iniciadas desde otra pestaña/dispositivo
  });
}

export function useIniciarSesion() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (mesaId: string) => apiClient.postJson<{ id: string; horaInicio: string }>(`/api/admin/mesas/${mesaId}/sesion/iniciar`, {}),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['admin-estado-mesas'] }),
  });
}

export type MetodoPago = 'YAPE' | 'EFECTIVO' | 'OTRO';

export function useDetenerSesion() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ sesionId, metodoPago }: { sesionId: string; metodoPago: MetodoPago }) =>
      apiClient.patchJson<{ montoTotal: number; horasJugadas: number }>(`/api/admin/sesiones/${sesionId}/detener`, { metodoPago }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['admin-estado-mesas'] }),
  });
}
