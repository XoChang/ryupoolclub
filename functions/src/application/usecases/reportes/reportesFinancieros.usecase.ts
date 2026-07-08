import { Timestamp } from 'firebase-admin/firestore';
import { getDb } from '../../../infrastructure/firestore/db';
import type { Reserva } from '../../../domain/entities/Reserva';
import type { MesaSesion } from '../../../domain/entities/MesaSesion';

export interface CierreCaja {
  desde: string;
  hasta: string;
  totalIngreso: number;
  porMetodoPago: { YAPE: number; EFECTIVO: number; OTRO: number };
  reservasPagadas: number;
  sesionesFinalizadas: number;
}

export class ObtenerCierreCajaUseCase {
  async execute(desde: Date, hasta: Date): Promise<CierreCaja> {
    const db = getDb();
    const desdeTs = Timestamp.fromDate(desde);
    const hastaTs = Timestamp.fromDate(hasta);

    // Reservas: se filtran por validadaEn (momento real del cobro), no por fechaHoraInicio,
    // para que el cierre de caja refleje cuándo entró el dinero, no cuándo se jugará.
    // Sin filtro de `estado` a propósito (evita un índice compuesto): validadaEn solo se
    // setea cuando se marca PAGADA, así que su sola presencia en el rango ya identifica el cobro.
    const [reservasSnap, sesionesSnap] = await Promise.all([
      db.collection('reservas').where('validadaEn', '>=', desdeTs).where('validadaEn', '<=', hastaTs).get(),
      db.collection('sesionesEnVivo').where('horaFin', '>=', desdeTs).where('horaFin', '<=', hastaTs).get(),
    ]);

    const porMetodoPago = { YAPE: 0, EFECTIVO: 0, OTRO: 0 };

    reservasSnap.docs.forEach((doc) => {
      const r = doc.data() as Reserva;
      porMetodoPago.YAPE += r.montoTotal; // toda reserva se paga por Yape (ver 01-pm.md)
    });

    sesionesSnap.docs.forEach((doc) => {
      const s = doc.data() as MesaSesion;
      const metodo = s.metodoPago ?? 'EFECTIVO';
      porMetodoPago[metodo] += s.montoTotal ?? 0;
    });

    return {
      desde: desde.toISOString(),
      hasta: hasta.toISOString(),
      totalIngreso: porMetodoPago.YAPE + porMetodoPago.EFECTIVO + porMetodoPago.OTRO,
      porMetodoPago,
      reservasPagadas: reservasSnap.size,
      sesionesFinalizadas: sesionesSnap.size,
    };
  }
}

export interface ComparativoPeriodo {
  ingreso: number;
  reservasPagadas: number;
  sesionesFinalizadas: number;
}

export class ObtenerComparativoPeriodosUseCase {
  async execute(): Promise<{ mesActual: ComparativoPeriodo; mesAnterior: ComparativoPeriodo }> {
    const ahora = new Date();
    const inicioMesActual = new Date(ahora.getFullYear(), ahora.getMonth(), 1);
    const inicioMesAnterior = new Date(ahora.getFullYear(), ahora.getMonth() - 1, 1);
    const finMesAnterior = new Date(inicioMesActual.getTime() - 1);

    const cierre = new ObtenerCierreCajaUseCase();
    const [actual, anterior] = await Promise.all([
      cierre.execute(inicioMesActual, ahora),
      cierre.execute(inicioMesAnterior, finMesAnterior),
    ]);

    return {
      mesActual: { ingreso: actual.totalIngreso, reservasPagadas: actual.reservasPagadas, sesionesFinalizadas: actual.sesionesFinalizadas },
      mesAnterior: { ingreso: anterior.totalIngreso, reservasPagadas: anterior.reservasPagadas, sesionesFinalizadas: anterior.sesionesFinalizadas },
    };
  }
}
