import { Timestamp } from 'firebase-admin/firestore';
import { getDb } from '../../../infrastructure/firestore/db';
import type { Reserva } from '../../../domain/entities/Reserva';

const LIMITE_RESERVAS_PARA_AGREGAR = 1000; // suficiente para el volumen de un solo local

export interface ClienteResumen {
  telefono: string;
  nombre: string;
  email: string | null;
  totalReservas: number;
  totalGastado: number;
  saldoPendiente: number;
  ultimaReserva: string;
  vip: boolean;
}

async function obtenerVipPorTelefono(telefonos: string[]): Promise<Set<string>> {
  if (telefonos.length === 0) return new Set();
  const db = getDb();
  const docs = await Promise.all(telefonos.map((t) => db.collection('clientesMeta').doc(t).get()));
  const vip = new Set<string>();
  docs.forEach((doc) => {
    if (doc.exists && doc.data()?.vip === true) vip.add(doc.id);
  });
  return vip;
}

export class ListarClientesUseCase {
  async execute(busqueda?: string): Promise<ClienteResumen[]> {
    const db = getDb();
    // Sin orderBy a propósito: combinar el filtro deletedAt con un orderBy en otro campo
    // requeriría un índice compuesto que no existe. El orden final se resuelve en memoria
    // más abajo (por ultimaReserva), y el límite es solo una cota de seguridad razonable.
    const snap = await db.collection('reservas').where('deletedAt', '==', null).limit(LIMITE_RESERVAS_PARA_AGREGAR).get();

    const porTelefono = new Map<string, ClienteResumen>();
    snap.docs.forEach((doc) => {
      const r = doc.data() as Reserva;
      const fechaISO = r.fechaHoraInicio.toDate().toISOString();
      const actual = porTelefono.get(r.telefonoCliente) ?? {
        telefono: r.telefonoCliente,
        nombre: r.nombreCliente,
        email: r.emailCliente,
        totalReservas: 0,
        totalGastado: 0,
        saldoPendiente: 0,
        ultimaReserva: fechaISO,
        vip: false,
      };
      actual.totalReservas += 1;
      if (r.estado === 'PAGADA') actual.totalGastado += r.montoTotal;
      if (r.estado === 'PENDIENTE_CONFIRMACION_PAGO') actual.saldoPendiente += r.montoTotal;
      if (fechaISO > actual.ultimaReserva) {
        actual.ultimaReserva = fechaISO;
        actual.nombre = r.nombreCliente; // usar el nombre más reciente por si cambió
        actual.email = r.emailCliente;
      }
      porTelefono.set(r.telefonoCliente, actual);
    });

    const vipSet = await obtenerVipPorTelefono([...porTelefono.keys()]);
    let clientes = [...porTelefono.values()].map((c) => ({ ...c, vip: vipSet.has(c.telefono) }));

    if (busqueda) {
      const q = busqueda.trim().toLowerCase();
      clientes = clientes.filter((c) => c.nombre.toLowerCase().includes(q) || c.telefono.includes(q));
    }

    return clientes.sort((a, b) => new Date(b.ultimaReserva).getTime() - new Date(a.ultimaReserva).getTime());
  }
}

export class ObtenerFichaClienteUseCase {
  async execute(telefono: string) {
    const db = getDb();
    const [reservasSnap, metaDoc] = await Promise.all([
      db.collection('reservas').where('telefonoCliente', '==', telefono).where('deletedAt', '==', null).get(),
      db.collection('clientesMeta').doc(telefono).get(),
    ]);

    const reservas = reservasSnap.docs.map((doc) => ({ ...(doc.data() as Reserva), id: doc.id }));
    reservas.sort((a, b) => b.fechaHoraInicio.toMillis() - a.fechaHoraInicio.toMillis());

    const historial = reservas.map((r) => ({
      id: r.id,
      mesaNombre: r.mesaNombre,
      fechaHoraInicio: r.fechaHoraInicio.toDate().toISOString(),
      montoTotal: r.montoTotal,
      estado: r.estado,
    }));

    return {
      telefono,
      nombre: reservas[0]?.nombreCliente ?? telefono,
      email: reservas[0]?.emailCliente ?? null,
      vip: metaDoc.exists ? Boolean(metaDoc.data()?.vip) : false,
      notas: metaDoc.exists ? ((metaDoc.data()?.notas as string) ?? '') : '',
      historial,
    };
  }
}

export class ActualizarMetaClienteUseCase {
  async execute(telefono: string, input: { vip?: boolean; notas?: string }) {
    const db = getDb();
    await db.collection('clientesMeta').doc(telefono).set({ ...input, updatedAt: Timestamp.now() }, { merge: true });
    return { telefono, ...input };
  }
}
