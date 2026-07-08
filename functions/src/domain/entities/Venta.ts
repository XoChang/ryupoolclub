import type { Timestamp } from 'firebase-admin/firestore';

export type MetodoPagoVenta = 'YAPE' | 'EFECTIVO' | 'OTRO';

export interface VentaLinea {
  itemId: string;
  itemNombre: string;
  cantidad: number;
  precioUnitario: number;
  subtotal: number;
}

export interface Venta {
  id: string;
  lineas: VentaLinea[];
  montoTotal: number;
  metodoPago: MetodoPagoVenta;
  adminUid: string;
  createdAt: Timestamp;
}
