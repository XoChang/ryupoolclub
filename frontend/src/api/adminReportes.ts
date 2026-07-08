import { useQuery } from '@tanstack/react-query';
import { apiClient } from './apiClient';

export interface CierreCaja {
  desde: string;
  hasta: string;
  totalIngreso: number;
  porMetodoPago: { YAPE: number; EFECTIVO: number; OTRO: number };
  reservasPagadas: number;
  sesionesFinalizadas: number;
}

export function useCierreCaja(desde: string, hasta: string) {
  return useQuery({
    queryKey: ['admin-cierre-caja', desde, hasta],
    queryFn: () =>
      apiClient.get<CierreCaja>('/api/admin/reportes/cierre-caja', {
        desde: `${desde}T00:00:00.000Z`,
        hasta: `${hasta}T23:59:59.999Z`,
      }),
    enabled: !!desde && !!hasta,
  });
}

export interface ComparativoPeriodo {
  ingreso: number;
  reservasPagadas: number;
  sesionesFinalizadas: number;
}

export function useComparativoPeriodos() {
  return useQuery({
    queryKey: ['admin-comparativo'],
    queryFn: () => apiClient.get<{ mesActual: ComparativoPeriodo; mesAnterior: ComparativoPeriodo }>('/api/admin/reportes/comparativo'),
  });
}
