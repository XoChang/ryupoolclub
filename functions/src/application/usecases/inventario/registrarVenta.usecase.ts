import { Timestamp } from 'firebase-admin/firestore';
import { getDb } from '../../../infrastructure/firestore/db';
import { RecursoNoEncontradoError, EstadoInvalidoError } from '../../../domain/errors';
import type { ItemInventario } from '../../../domain/entities/ItemInventario';
import type { MetodoPagoVenta, VentaLinea } from '../../../domain/entities/Venta';

export interface LineaVentaInput {
  itemId: string;
  cantidad: number;
}

export class RegistrarVentaUseCase {
  async execute(lineas: LineaVentaInput[], metodoPago: MetodoPagoVenta, adminUid: string) {
    if (lineas.length === 0) throw new EstadoInvalidoError('La venta debe tener al menos un ítem');
    const db = getDb();

    return db.runTransaction(async (tx) => {
      const itemRefs = lineas.map((l) => db.collection('inventario').doc(l.itemId));
      const itemSnaps = await Promise.all(itemRefs.map((ref) => tx.get(ref)));

      const lineasResult: VentaLinea[] = [];
      let montoTotal = 0;

      itemSnaps.forEach((snap, i) => {
        const linea = lineas[i]!;
        if (!snap.exists) throw new RecursoNoEncontradoError('ItemInventario', linea.itemId);
        const item = snap.data() as ItemInventario;
        const nuevaCantidad = item.cantidadActual - linea.cantidad;
        if (nuevaCantidad < 0) {
          throw new EstadoInvalidoError(`Stock insuficiente de "${item.nombre}" (quedan ${item.cantidadActual})`);
        }
        const subtotal = Math.round(item.precioVenta * linea.cantidad * 100) / 100;
        montoTotal += subtotal;
        lineasResult.push({ itemId: linea.itemId, itemNombre: item.nombre, cantidad: linea.cantidad, precioUnitario: item.precioVenta, subtotal });
      });
      montoTotal = Math.round(montoTotal * 100) / 100;

      const ahora = Timestamp.now();
      itemRefs.forEach((ref, i) => {
        const item = itemSnaps[i]!.data() as ItemInventario;
        tx.update(ref, { cantidadActual: item.cantidadActual - lineas[i]!.cantidad, updatedAt: ahora });
      });

      lineasResult.forEach((l) => {
        const movRef = db.collection('inventarioMovimientos').doc();
        tx.set(movRef, {
          itemId: l.itemId,
          itemNombre: l.itemNombre,
          tipo: 'SALIDA',
          cantidad: l.cantidad,
          motivo: 'Venta',
          adminUid,
          createdAt: ahora,
        });
      });

      const ventaRef = db.collection('ventas').doc();
      tx.set(ventaRef, { lineas: lineasResult, montoTotal, metodoPago, adminUid, createdAt: ahora });

      return { id: ventaRef.id, lineas: lineasResult, montoTotal, metodoPago, createdAt: ahora.toDate().toISOString() };
    });
  }
}

export class ListarVentasUseCase {
  async execute(limite = 50) {
    const db = getDb();
    const snap = await db.collection('ventas').orderBy('createdAt', 'desc').limit(limite).get();
    return snap.docs.map((doc) => {
      const v = doc.data();
      return {
        id: doc.id,
        lineas: v.lineas as VentaLinea[],
        montoTotal: v.montoTotal as number,
        metodoPago: v.metodoPago as MetodoPagoVenta,
        createdAt: (v.createdAt as FirebaseFirestore.Timestamp).toDate().toISOString(),
      };
    });
  }
}

export interface ReporteVentas {
  desde: string;
  hasta: string;
  totalIngreso: number;
  porMetodoPago: { YAPE: number; EFECTIVO: number; OTRO: number };
  ventasCount: number;
  rankingItems: { itemId: string; nombre: string; cantidad: number; ingreso: number }[];
}

export class ObtenerReporteVentasUseCase {
  async execute(desde: Date, hasta: Date): Promise<ReporteVentas> {
    const db = getDb();
    const snap = await db
      .collection('ventas')
      .where('createdAt', '>=', Timestamp.fromDate(desde))
      .where('createdAt', '<=', Timestamp.fromDate(hasta))
      .get();

    const porMetodoPago = { YAPE: 0, EFECTIVO: 0, OTRO: 0 };
    const porItem = new Map<string, { nombre: string; cantidad: number; ingreso: number }>();
    let totalIngreso = 0;

    snap.docs.forEach((doc) => {
      const v = doc.data();
      const metodo = v.metodoPago as MetodoPagoVenta;
      const monto = v.montoTotal as number;
      porMetodoPago[metodo] += monto;
      totalIngreso += monto;
      (v.lineas as VentaLinea[]).forEach((l) => {
        const actual = porItem.get(l.itemId) ?? { nombre: l.itemNombre, cantidad: 0, ingreso: 0 };
        actual.cantidad += l.cantidad;
        actual.ingreso += l.subtotal;
        porItem.set(l.itemId, actual);
      });
    });

    const rankingItems = [...porItem.entries()]
      .map(([itemId, v]) => ({ itemId, ...v }))
      .sort((a, b) => b.ingreso - a.ingreso)
      .slice(0, 10);

    return {
      desde: desde.toISOString(),
      hasta: hasta.toISOString(),
      totalIngreso: Math.round(totalIngreso * 100) / 100,
      porMetodoPago,
      ventasCount: snap.size,
      rankingItems,
    };
  }
}
