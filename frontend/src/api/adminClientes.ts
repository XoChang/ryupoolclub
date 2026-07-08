import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { apiClient } from './apiClient';
import type { EstadoReserva } from './types';

export interface ClienteResumen {
  telefono: string;
  nombre: string;
  email: string | null;
  totalReservas: number;
  totalGastado: number;
  saldoPendiente: number;
  ultimaReserva: string;
  vip: boolean;
}

export interface FichaCliente {
  telefono: string;
  nombre: string;
  email: string | null;
  vip: boolean;
  notas: string;
  historial: { id: string; mesaNombre: string; fechaHoraInicio: string; montoTotal: number; estado: EstadoReserva }[];
}

export function useClientesAdmin(busqueda: string) {
  return useQuery({
    queryKey: ['admin-clientes', busqueda],
    queryFn: () => apiClient.get<{ data: ClienteResumen[] }>('/api/admin/clientes', busqueda ? { busqueda } : undefined),
    select: (res) => res.data,
  });
}

export function useFichaCliente(telefono: string | null) {
  return useQuery({
    queryKey: ['admin-cliente', telefono],
    queryFn: () => apiClient.get<FichaCliente>(`/api/admin/clientes/${telefono}`),
    enabled: !!telefono,
  });
}

export function useActualizarMetaCliente() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ telefono, input }: { telefono: string; input: { vip?: boolean; notas?: string } }) =>
      apiClient.patchJson(`/api/admin/clientes/${telefono}/meta`, input),
    onSuccess: (_, { telefono }) => {
      queryClient.invalidateQueries({ queryKey: ['admin-clientes'] });
      queryClient.invalidateQueries({ queryKey: ['admin-cliente', telefono] });
    },
  });
}
