export type EstadoReserva = 'PENDIENTE_CONFIRMACION_PAGO' | 'PAGADA' | 'CANCELADA' | 'POSTERGADA';
export type TipoMesaEnum = 'POOL' | 'BILLAR' | 'SNOOKER';

export interface TipoMesaDTO {
  id: string;
  nombre: string;
  tipo: TipoMesaEnum;
  descripcion: string;
  fotoUrl: string;
  precioHora: number;
  activa: boolean;
  orden: number;
}

