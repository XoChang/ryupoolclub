import type { Timestamp } from 'firebase-admin/firestore';

export type EstadoReserva = 'PENDIENTE_CONFIRMACION_PAGO' | 'PAGADA' | 'CANCELADA' | 'POSTERGADA';

export interface Reserva {
  id: string;
  mesaId: string;
  mesaNombre: string;
  nombreCliente: string;
  telefonoCliente: string;
  emailCliente: string | null;
  fechaHoraInicio: Timestamp;
  fechaHoraFin: Timestamp;
  duracionHoras: number;
  montoTotal: number;
  estado: EstadoReserva;
  comprobanteUrl: string;
  numeroOperacion: string | null;
  validadaPorUid: string | null;
  validadaEn: Timestamp | null;
  motivoCancelacion: string | null;
  createdAt: Timestamp;
  updatedAt: Timestamp;
  deletedAt: Timestamp | null;
}
