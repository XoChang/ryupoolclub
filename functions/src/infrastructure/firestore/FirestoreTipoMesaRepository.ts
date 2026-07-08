import { getDb } from './db';
import type { TipoMesa } from '../../domain/entities/TipoMesa';

function porOrden(a: TipoMesa, b: TipoMesa): number {
  return (a.orden ?? 0) - (b.orden ?? 0);
}

export class FirestoreTipoMesaRepository {
  private coleccion() {
    return getDb().collection('tiposMesa');
  }

  async listarActivas(): Promise<TipoMesa[]> {
    const snap = await this.coleccion().where('activa', '==', true).where('deletedAt', '==', null).get();
    return snap.docs.map((doc) => ({ id: doc.id, ...(doc.data() as Omit<TipoMesa, 'id'>) })).sort(porOrden);
  }

  async listarTodas(): Promise<TipoMesa[]> {
    const snap = await this.coleccion().where('deletedAt', '==', null).get();
    return snap.docs.map((doc) => ({ id: doc.id, ...(doc.data() as Omit<TipoMesa, 'id'>) })).sort(porOrden);
  }

  async buscarPorId(id: string): Promise<TipoMesa | null> {
    const doc = await this.coleccion().doc(id).get();
    if (!doc.exists) return null;
    return { id: doc.id, ...(doc.data() as Omit<TipoMesa, 'id'>) };
  }

  async contarActivas(): Promise<number> {
    const snap = await this.coleccion().where('deletedAt', '==', null).count().get();
    return snap.data().count;
  }

  async tieneReservasAsociadas(mesaId: string): Promise<boolean> {
    const snap = await getDb().collection('reservas').where('mesaId', '==', mesaId).limit(1).get();
    return !snap.empty;
  }
}
