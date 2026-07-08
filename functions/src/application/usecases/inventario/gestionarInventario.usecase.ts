import { Timestamp } from 'firebase-admin/firestore';
import { getDb } from '../../../infrastructure/firestore/db';
import { RecursoNoEncontradoError, EstadoInvalidoError } from '../../../domain/errors';
import type { ItemInventario, TipoMovimientoInventario } from '../../../domain/entities/ItemInventario';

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

export class ListarInventarioUseCase {
  async execute() {
    const snap = await getDb().collection('inventario').where('deletedAt', '==', null).get();
    return snap.docs
      .map((doc) => ({ ...(doc.data() as Omit<ItemInventario, 'id'>), id: doc.id }))
      .map((item) => ({ ...item, bajoMinimo: item.cantidadActual < item.stockMinimo }))
      .sort((a, b) => a.nombre.localeCompare(b.nombre));
  }
}

export class ListarAccesoriosPublicoUseCase {
  async execute() {
    const snap = await getDb()
      .collection('inventario')
      .where('visiblePublico', '==', true)
      .where('deletedAt', '==', null)
      .get();
    return snap.docs
      .map((doc) => {
        const item = doc.data() as Omit<ItemInventario, 'id'>;
        return {
          id: doc.id,
          nombre: item.nombre,
          descripcion: item.descripcion,
          fotoUrl: item.fotoUrl,
          precioVenta: item.precioVenta,
          disponible: item.cantidadActual > 0,
        };
      })
      .sort((a, b) => a.nombre.localeCompare(b.nombre));
  }
}

export class CrearItemInventarioUseCase {
  async execute(input: ItemInventarioInput) {
    const ahora = Timestamp.now();
    const ref = await getDb()
      .collection('inventario')
      .add({ ...input, createdAt: ahora, updatedAt: ahora, deletedAt: null });
    return { id: ref.id, ...input };
  }
}

export class EditarItemInventarioUseCase {
  async execute(id: string, input: Partial<ItemInventarioInput>) {
    const ref = getDb().collection('inventario').doc(id);
    const snap = await ref.get();
    if (!snap.exists) throw new RecursoNoEncontradoError('ItemInventario', id);
    await ref.update({ ...input, updatedAt: Timestamp.now() });
    return { id, ...input };
  }
}

export class EliminarItemInventarioUseCase {
  async execute(id: string) {
    const ref = getDb().collection('inventario').doc(id);
    const snap = await ref.get();
    if (!snap.exists) throw new RecursoNoEncontradoError('ItemInventario', id);
    await ref.update({ deletedAt: Timestamp.now() });
    return { id, eliminado: true };
  }
}

export class RegistrarMovimientoInventarioUseCase {
  async execute(itemId: string, tipo: TipoMovimientoInventario, cantidad: number, motivo: string | undefined, adminUid: string) {
    const db = getDb();
    const itemRef = db.collection('inventario').doc(itemId);

    return db.runTransaction(async (tx) => {
      const snap = await tx.get(itemRef);
      if (!snap.exists) throw new RecursoNoEncontradoError('ItemInventario', itemId);
      const item = snap.data() as ItemInventario;

      const nuevaCantidad = tipo === 'ENTRADA' ? item.cantidadActual + cantidad : item.cantidadActual - cantidad;
      if (nuevaCantidad < 0) throw new EstadoInvalidoError('La salida dejaría el stock en negativo');

      const ahora = Timestamp.now();
      tx.update(itemRef, { cantidadActual: nuevaCantidad, updatedAt: ahora });

      const movRef = db.collection('inventarioMovimientos').doc();
      tx.set(movRef, {
        itemId,
        itemNombre: item.nombre,
        tipo,
        cantidad,
        motivo: motivo ?? null,
        adminUid,
        createdAt: ahora,
      });

      return { id: movRef.id, itemId, nuevaCantidad, bajoMinimo: nuevaCantidad < item.stockMinimo };
    });
  }
}

export class ListarMovimientosInventarioUseCase {
  async execute(itemId?: string) {
    const db = getDb();
    let query: FirebaseFirestore.Query = db.collection('inventarioMovimientos');
    if (itemId) query = query.where('itemId', '==', itemId);
    const snap = await query.limit(200).get();

    return snap.docs
      .map((doc) => {
        const m = doc.data();
        return {
          id: doc.id,
          itemId: m.itemId as string,
          itemNombre: m.itemNombre as string,
          tipo: m.tipo as TipoMovimientoInventario,
          cantidad: m.cantidad as number,
          motivo: m.motivo as string | null,
          createdAt: (m.createdAt as FirebaseFirestore.Timestamp).toDate().toISOString(),
        };
      })
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }
}
