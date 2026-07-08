import { Timestamp } from 'firebase-admin/firestore';
import { getDb } from '../../../infrastructure/firestore/db';
import type { Reserva } from '../../../domain/entities/Reserva';

export type RangoDashboard = 'dia' | 'semana' | 'mes';

const HORAS_OPERATIVAS_DIA = 12; // horario 12:00-24:00 (ver 03-analysis.md)

export class ObtenerMetricasUseCase {
  async execute(rango: RangoDashboard) {
    const db = getDb();
    const ahora = new Date();
    const inicioHoy = new Date(ahora.getFullYear(), ahora.getMonth(), ahora.getDate());
    const finHoy = new Date(inicioHoy.getTime() + 24 * 60 * 60 * 1000);
    const inicioSemana = new Date(ahora.getTime() - 7 * 24 * 60 * 60 * 1000);
    const inicioMes = new Date(ahora.getFullYear(), ahora.getMonth(), 1);
    // inicioMes es la ventana más amplia de las tres — una sola query cubre día/semana/mes,
    // ocupación de hoy y ranking del mes, todo agregado en memoria (evita índices compuestos:
    // ver ListarReservasUseCase para la misma decisión).
    const desdeMasAmplio = inicioSemana < inicioMes ? inicioSemana : inicioMes;

    const [reservasRecientesSnap, totalSnap, pendientesSnap, canceladasSnap, postergadasSnap, mesasActivasSnap, alertasCandidatasSnap] =
      await Promise.all([
        db.collection('reservas').where('fechaHoraInicio', '>=', Timestamp.fromDate(desdeMasAmplio)).get(),
        db.collection('reservas').where('deletedAt', '==', null).count().get(),
        db.collection('reservas').where('estado', '==', 'PENDIENTE_CONFIRMACION_PAGO').count().get(),
        db.collection('reservas').where('estado', '==', 'CANCELADA').count().get(),
        db.collection('reservas').where('estado', '==', 'POSTERGADA').count().get(),
        db.collection('tiposMesa').where('activa', '==', true).where('deletedAt', '==', null).get(),
        db.collection('reservas').where('estado', '==', 'PENDIENTE_CONFIRMACION_PAGO').limit(20).get(),
      ]);

    const reservas = reservasRecientesSnap.docs.map((doc) => doc.data() as Reserva);
    const pagadas = reservas.filter((r) => r.estado === 'PAGADA');
    const sumaDesde = (desde: Date) => pagadas.filter((r) => r.fechaHoraInicio.toDate() >= desde).reduce((acc, r) => acc + r.montoTotal, 0);
    const contarDesde = (desde: Date) => pagadas.filter((r) => r.fechaHoraInicio.toDate() >= desde).length;

    const horasOcupadasPorMesaHoy = new Map<string, number>();
    reservas.forEach((r) => {
      if (r.estado === 'CANCELADA') return;
      if (r.fechaHoraInicio.toDate() < inicioHoy || r.fechaHoraInicio.toDate() >= finHoy) return;
      horasOcupadasPorMesaHoy.set(r.mesaId, (horasOcupadasPorMesaHoy.get(r.mesaId) ?? 0) + r.duracionHoras);
    });

    const ocupacionPorMesa = mesasActivasSnap.docs.map((doc) => {
      const horas = horasOcupadasPorMesaHoy.get(doc.id) ?? 0;
      return {
        mesaId: doc.id,
        nombre: doc.data().nombre as string,
        porcentaje: Math.min(100, Math.round((horas / HORAS_OPERATIVAS_DIA) * 100)),
      };
    });

    const rankingMap = new Map<string, { nombre: string; horas: number }>();
    pagadas
      .filter((r) => r.fechaHoraInicio.toDate() >= inicioMes)
      .forEach((r) => {
        const actual = rankingMap.get(r.mesaId) ?? { nombre: r.mesaNombre, horas: 0 };
        actual.horas += r.duracionHoras;
        rankingMap.set(r.mesaId, actual);
      });
    const rankingMesas = [...rankingMap.entries()]
      .map(([mesaId, v]) => ({ mesaId, nombre: v.nombre, horasReservadas: v.horas }))
      .sort((a, b) => b.horasReservadas - a.horasReservadas)
      .slice(0, 5);

    const alertasPendientes = alertasCandidatasSnap.docs
      .map((doc) => {
        const r = doc.data() as Reserva;
        return {
          id: doc.id,
          clienteNombre: r.nombreCliente,
          mesaNombre: r.mesaNombre,
          fechaHoraInicio: r.fechaHoraInicio.toDate().toISOString(),
          montoTotal: r.montoTotal,
        };
      })
      .sort((a, b) => new Date(a.fechaHoraInicio).getTime() - new Date(b.fechaHoraInicio).getTime())
      .slice(0, 5);

    return {
      ingresos: { dia: sumaDesde(inicioHoy), semana: sumaDesde(inicioSemana), mes: sumaDesde(inicioMes) },
      reservas: {
        total: totalSnap.data().count,
        pagadas: rango === 'dia' ? contarDesde(inicioHoy) : rango === 'semana' ? contarDesde(inicioSemana) : contarDesde(inicioMes),
        pendientes: pendientesSnap.data().count,
        canceladas: canceladasSnap.data().count,
        postergadas: postergadasSnap.data().count,
      },
      ocupacionPorMesa,
      rankingMesas,
      alertasPendientes,
    };
  }
}
