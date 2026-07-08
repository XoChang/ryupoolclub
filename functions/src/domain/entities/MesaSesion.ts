import type { Timestamp } from 'firebase-admin/firestore';

export type EstadoSesion = 'EN_CURSO' | 'FINALIZADA';
export type MetodoPago = 'YAPE' | 'EFECTIVO' | 'OTRO';

/** Sesión de "walk-in": cliente que llega sin reserva y se le cobra por tiempo real jugado. */
export interface MesaSesion {
  id: string;
  mesaId: string;
  mesaNombre: string;
  precioHoraAlMomento: number;
  horaInicio: Timestamp;
  horaFin: Timestamp | null;
  montoTotal: number | null;
  metodoPago: MetodoPago | null;
  estado: EstadoSesion;
  createdAt: Timestamp;
  updatedAt: Timestamp;
}
