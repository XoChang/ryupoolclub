import { Timestamp } from 'firebase-admin/firestore';
import { getDb } from '../firestore/db';

export type RecursoAuditoria = 'reserva' | 'mesa' | 'sesion' | 'cliente' | 'inventario';

export interface RegistrarAuditoriaInput {
  adminUid: string;
  adminEmail: string | undefined;
  accion: string;
  recursoTipo: RecursoAuditoria;
  recursoId: string;
  detalle?: string;
}

/**
 * Fire-and-forget intencional: un fallo al registrar auditoría nunca debe bloquear
 * la operación real del admin (pagar, cancelar, etc.) — solo se loguea el error.
 */
export function registrarAuditoria(input: RegistrarAuditoriaInput): void {
  getDb()
    .collection('auditLog')
    .add({
      adminUid: input.adminUid,
      adminEmail: input.adminEmail ?? null,
      accion: input.accion,
      recursoTipo: input.recursoTipo,
      recursoId: input.recursoId,
      detalle: input.detalle ?? null,
      createdAt: Timestamp.now(),
    })
    .catch((err) => console.error('No se pudo registrar auditoría', { accion: input.accion, err }));
}
