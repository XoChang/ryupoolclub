import type { Timestamp } from 'firebase-admin/firestore';

export type TipoMesaEnum = 'POOL' | 'BILLAR' | 'SNOOKER';

export interface TipoMesa {
  id: string;
  nombre: string;
  tipo: TipoMesaEnum;
  descripcion: string;
  fotoUrl: string;
  precioHora: number;
  activa: boolean;
  orden: number;
  createdAt: Timestamp;
  updatedAt: Timestamp;
  deletedAt: Timestamp | null;
}
