import { Timestamp } from 'firebase-admin/firestore';
import { getDb } from '../../../infrastructure/firestore/db';
import { RecursoNoEncontradoError, MesaNoDisponibleError, EstadoInvalidoError } from '../../../domain/errors';
import type { MesaSesion, MetodoPago } from '../../../domain/entities/MesaSesion';
import type { Reserva } from '../../../domain/entities/Reserva';

export type EstadoMesaEnVivo = 'LIBRE' | 'OCUPADA_WALKIN' | 'OCUPADA_RESERVA';

/**
 * Reservas cuyo fechaHoraInicio ya pasó, ordenadas de más reciente a más antigua.
 * Se filtra CANCELADA y fechaHoraFin en memoria en vez de combinarlo en la query:
 * Firestore requiere un índice compuesto para mezclar `!=` con un rango en otro campo,
 * y con `duracionHoras` máximo de 6h, mirar las últimas reservas ya iniciadas basta.
 */
async function reservasRecientementeIniciadas(mesaId: string | null, ahora: Date, limite: number) {
  const db = getDb();
  let query: FirebaseFirestore.Query = db.collection('reservas').where('fechaHoraInicio', '<=', Timestamp.fromDate(ahora));
  if (mesaId) query = query.where('mesaId', '==', mesaId);
  const snap = await query.orderBy('fechaHoraInicio', 'desc').limit(limite).get();
  return snap.docs.map((doc) => doc.data() as Reserva);
}

export class IniciarSesionUseCase {
  async execute(mesaId: string) {
    const db = getDb();
    const mesaRef = db.collection('tiposMesa').doc(mesaId);
    const ahora = new Date();

    const mesaSnap = await mesaRef.get();
    if (!mesaSnap.exists) throw new RecursoNoEncontradoError('TipoMesa', mesaId);

    const sesionActivaSnap = await db.collection('sesionesEnVivo').where('mesaId', '==', mesaId).where('estado', '==', 'EN_CURSO').limit(1).get();
    if (!sesionActivaSnap.empty) throw new MesaNoDisponibleError(mesaId);

    const reservasRecientes = await reservasRecientementeIniciadas(mesaId, ahora, 5);
    const hayReservaActiva = reservasRecientes.some((r) => r.estado !== 'CANCELADA' && r.fechaHoraFin.toDate() > ahora);
    if (hayReservaActiva) throw new MesaNoDisponibleError(mesaId);

    const ahoraTs = Timestamp.now();
    const ref = db.collection('sesionesEnVivo').doc();
    const mesa = mesaSnap.data()!;
    await ref.set({
      mesaId,
      mesaNombre: mesa.nombre,
      precioHoraAlMomento: mesa.precioHora,
      horaInicio: ahoraTs,
      horaFin: null,
      montoTotal: null,
      metodoPago: null,
      estado: 'EN_CURSO',
      createdAt: ahoraTs,
      updatedAt: ahoraTs,
    });

    return { id: ref.id, mesaId, horaInicio: ahora.toISOString() };
  }
}

export class DetenerSesionUseCase {
  async execute(sesionId: string, metodoPago: MetodoPago = 'EFECTIVO') {
    const db = getDb();
    const ref = db.collection('sesionesEnVivo').doc(sesionId);

    return db.runTransaction(async (tx) => {
      const snap = await tx.get(ref);
      if (!snap.exists) throw new RecursoNoEncontradoError('MesaSesion', sesionId);
      const sesion = snap.data() as MesaSesion;
      if (sesion.estado !== 'EN_CURSO') throw new EstadoInvalidoError('La sesión ya fue finalizada');

      const ahora = Timestamp.now();
      const horasJugadas = (ahora.toMillis() - sesion.horaInicio.toMillis()) / (1000 * 60 * 60);
      const montoTotal = Math.round(horasJugadas * sesion.precioHoraAlMomento * 100) / 100;

      tx.update(ref, { horaFin: ahora, montoTotal, metodoPago, estado: 'FINALIZADA', updatedAt: ahora });
      return { id: sesionId, montoTotal, horasJugadas: Math.round(horasJugadas * 100) / 100 };
    });
  }
}

export class ObtenerEstadoMesasUseCase {
  async execute(): Promise<{ mesaId: string; nombre: string; estado: EstadoMesaEnVivo; sesionId?: string; horaInicio?: string }[]> {
    const db = getDb();
    const ahora = new Date();

    const [mesasSnap, sesionesActivasSnap, reservasRecientes] = await Promise.all([
      db.collection('tiposMesa').where('activa', '==', true).where('deletedAt', '==', null).get(),
      db.collection('sesionesEnVivo').where('estado', '==', 'EN_CURSO').get(),
      reservasRecientementeIniciadas(null, ahora, 50),
    ]);

    const sesionPorMesa = new Map<string, { sesionId: string; horaInicio: string }>();
    sesionesActivasSnap.docs.forEach((doc) => {
      const s = doc.data() as MesaSesion;
      sesionPorMesa.set(s.mesaId, { sesionId: doc.id, horaInicio: s.horaInicio.toDate().toISOString() });
    });

    const mesasConReservaActiva = new Set<string>();
    reservasRecientes.forEach((r) => {
      if (r.estado !== 'CANCELADA' && r.fechaHoraFin.toDate() > ahora) mesasConReservaActiva.add(r.mesaId);
    });

    return mesasSnap.docs.map((doc) => {
      const nombre = doc.data().nombre as string;
      const sesionActiva = sesionPorMesa.get(doc.id);
      if (sesionActiva) {
        return { mesaId: doc.id, nombre, estado: 'OCUPADA_WALKIN' as const, sesionId: sesionActiva.sesionId, horaInicio: sesionActiva.horaInicio };
      }
      if (mesasConReservaActiva.has(doc.id)) {
        return { mesaId: doc.id, nombre, estado: 'OCUPADA_RESERVA' as const };
      }
      return { mesaId: doc.id, nombre, estado: 'LIBRE' as const };
    });
  }
}
