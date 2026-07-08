import { useQuery } from '@tanstack/react-query';
import { apiClient } from './apiClient';

export interface RegistroAuditoria {
  id: string;
  adminEmail: string | null;
  accion: string;
  recursoTipo: string;
  recursoId: string;
  detalle: string | null;
  createdAt: string;
}

export function useAuditoria(accion: string) {
  return useQuery({
    queryKey: ['admin-auditoria', accion],
    queryFn: () => apiClient.get<{ data: RegistroAuditoria[] }>('/api/admin/auditoria', accion ? { accion } : undefined),
    select: (res) => res.data,
  });
}
