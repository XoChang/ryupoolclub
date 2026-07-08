import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { apiClient } from './apiClient';

export interface ItemInventarioDTO {
  id: string;
  nombre: string;
  unidad: string;
  cantidadActual: number;
  stockMinimo: number;
  precioVenta: number;
  descripcion: string;
  fotoUrl: string | null;
  visiblePublico: boolean;
  bajoMinimo: boolean;
}

export interface ItemInventarioInput {
  nombre: string;
  unidad: string;
  cantidadActual: number;
  stockMinimo: number;
  precioVenta: number;
  descripcion: string;
  fotoUrl: string | null;
  visiblePublico: boolean;
}

export function useSubirFotoInventario() {
  return useMutation({
    mutationFn: (archivo: File) => {
      const formData = new FormData();
      formData.append('foto', archivo);
      return apiClient.postMultipart<{ url: string }>('/api/admin/mesas/upload-foto', formData);
    },
  });
}

export function useInventario() {
  return useQuery({
    queryKey: ['admin-inventario'],
    queryFn: () => apiClient.get<{ data: ItemInventarioDTO[] }>('/api/admin/inventario'),
    select: (res) => res.data,
  });
}

export function useCrearItemInventario() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: ItemInventarioInput) => apiClient.postJson<ItemInventarioDTO>('/api/admin/inventario', input),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['admin-inventario'] }),
  });
}

export function useEditarItemInventario() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: Partial<ItemInventarioInput> }) =>
      apiClient.putJson<ItemInventarioDTO>(`/api/admin/inventario/${id}`, input),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['admin-inventario'] }),
  });
}

export function useEliminarItemInventario() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => apiClient.deleteJson<{ eliminado: boolean }>(`/api/admin/inventario/${id}`),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['admin-inventario'] }),
  });
}

export function useRegistrarMovimiento() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, tipo, cantidad, motivo }: { id: string; tipo: 'ENTRADA' | 'SALIDA'; cantidad: number; motivo?: string }) =>
      apiClient.postJson(`/api/admin/inventario/${id}/movimiento`, { tipo, cantidad, motivo }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['admin-inventario'] }),
  });
}

export type MetodoPagoVenta = 'YAPE' | 'EFECTIVO' | 'OTRO';

export interface VentaLinea {
  itemId: string;
  itemNombre: string;
  cantidad: number;
  precioUnitario: number;
  subtotal: number;
}

export interface VentaDTO {
  id: string;
  lineas: VentaLinea[];
  montoTotal: number;
  metodoPago: MetodoPagoVenta;
  createdAt: string;
}

export interface LineaVentaInput {
  itemId: string;
  cantidad: number;
}

export function useRegistrarVenta() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ lineas, metodoPago }: { lineas: LineaVentaInput[]; metodoPago: MetodoPagoVenta }) =>
      apiClient.postJson<VentaDTO>('/api/admin/inventario/ventas', { lineas, metodoPago }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-inventario'] });
      queryClient.invalidateQueries({ queryKey: ['admin-ventas'] });
    },
  });
}

export function useVentas() {
  return useQuery({
    queryKey: ['admin-ventas'],
    queryFn: () => apiClient.get<{ data: VentaDTO[] }>('/api/admin/inventario/ventas'),
    select: (res) => res.data,
  });
}

export interface ReporteVentas {
  desde: string;
  hasta: string;
  totalIngreso: number;
  porMetodoPago: { YAPE: number; EFECTIVO: number; OTRO: number };
  ventasCount: number;
  rankingItems: { itemId: string; nombre: string; cantidad: number; ingreso: number }[];
}

export function useReporteVentas(desde: string, hasta: string) {
  return useQuery({
    queryKey: ['admin-reporte-ventas', desde, hasta],
    queryFn: () =>
      apiClient.get<ReporteVentas>('/api/admin/inventario/ventas/reporte', {
        desde: `${desde}T00:00:00.000Z`,
        hasta: `${hasta}T23:59:59.999Z`,
      }),
    enabled: !!desde && !!hasta,
  });
}
