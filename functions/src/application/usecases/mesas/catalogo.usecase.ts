import { Timestamp } from 'firebase-admin/firestore';
import { getDb } from '../../../infrastructure/firestore/db';
import { FirestoreTipoMesaRepository } from '../../../infrastructure/firestore/FirestoreTipoMesaRepository';
import { RecursoNoEncontradoError, ReservaConAsociacionesError } from '../../../domain/errors';
import type { TipoMesaEnum } from '../../../domain/entities/TipoMesa';

export interface TipoMesaInput {
  nombre: string;
  tipo: TipoMesaEnum;
  descripcion: string;
  fotoUrl: string;
  precioHora: number;
  activa: boolean;
}

const repo = new FirestoreTipoMesaRepository();

export class ListarCatalogoPublicoUseCase {
  async execute() {
    return repo.listarActivas();
  }
}

export class ListarCatalogoAdminUseCase {
  async execute() {
    return repo.listarTodas();
  }
}

export class CrearTipoMesaUseCase {
  async execute(input: TipoMesaInput) {
    const ahora = Timestamp.now();
    const orden = await repo.contarActivas();
    const ref = await getDb()
      .collection('tiposMesa')
      .add({ ...input, orden, createdAt: ahora, updatedAt: ahora, deletedAt: null });
    return { id: ref.id, orden, ...input };
  }
}

export class EditarTipoMesaUseCase {
  async execute(id: string, input: Partial<TipoMesaInput>) {
    const mesa = await repo.buscarPorId(id);
    if (!mesa) throw new RecursoNoEncontradoError('TipoMesa', id);
    await getDb().collection('tiposMesa').doc(id).update({ ...input, updatedAt: Timestamp.now() });
    return { ...mesa, ...input, id };
  }
}

export class EliminarTipoMesaUseCase {
  async execute(id: string) {
    const mesa = await repo.buscarPorId(id);
    if (!mesa) throw new RecursoNoEncontradoError('TipoMesa', id);
    if (await repo.tieneReservasAsociadas(id)) throw new ReservaConAsociacionesError(id);
    await getDb().collection('tiposMesa').doc(id).update({ deletedAt: Timestamp.now() });
    return { id, eliminada: true };
  }
}

/** Intercambia el campo `orden` entre dos mesas para moverlas arriba/abajo en el catálogo. */
export class ReordenarTipoMesaUseCase {
  async execute(id: string, direccion: 'arriba' | 'abajo') {
    const mesas = await repo.listarTodas();
    const indice = mesas.findIndex((m) => m.id === id);
    if (indice === -1) throw new RecursoNoEncontradoError('TipoMesa', id);

    const indiceVecino = direccion === 'arriba' ? indice - 1 : indice + 1;
    if (indiceVecino < 0 || indiceVecino >= mesas.length) return { id, orden: mesas[indice]!.orden };

    const mesa = mesas[indice]!;
    const vecino = mesas[indiceVecino]!;
    const db = getDb();
    await db.runTransaction(async (tx) => {
      tx.update(db.collection('tiposMesa').doc(mesa.id), { orden: vecino.orden, updatedAt: Timestamp.now() });
      tx.update(db.collection('tiposMesa').doc(vecino.id), { orden: mesa.orden, updatedAt: Timestamp.now() });
    });

    return { id, orden: vecino.orden };
  }
}
