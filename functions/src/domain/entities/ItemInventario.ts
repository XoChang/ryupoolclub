import type { Timestamp } from 'firebase-admin/firestore';

export interface ItemInventario {
  id: string;
  nombre: string;
  unidad: string;
  cantidadActual: number;
  stockMinimo: number;
  precioVenta: number;
  descripcion: string;
  fotoUrl: string | null;
  visiblePublico: boolean;
  createdAt: Timestamp;
  updatedAt: Timestamp;
  deletedAt: Timestamp | null;
}

export type TipoMovimientoInventario = 'ENTRADA' | 'SALIDA';

export interface MovimientoInventario {
  id: string;
  itemId: string;
  itemNombre: string;
  tipo: TipoMovimientoInventario;
  cantidad: number;
  motivo: string | null;
  adminUid: string;
  createdAt: Timestamp;
}
