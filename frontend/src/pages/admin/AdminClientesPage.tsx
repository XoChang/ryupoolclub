import { useState } from 'react';
import { useClientesAdmin, useFichaCliente, useActualizarMetaCliente } from '../../api/adminClientes';
import type { EstadoReserva } from '../../api/types';

const ESTADO_LABEL: Record<EstadoReserva, string> = {
  PENDIENTE_CONFIRMACION_PAGO: 'Pendiente',
  PAGADA: 'Pagada',
  CANCELADA: 'Cancelada',
  POSTERGADA: 'Postergada',
};

function formatFecha(iso: string): string {
  return new Date(iso).toLocaleDateString('es-PE', { dateStyle: 'medium', timeZone: 'America/Lima' });
}

function FichaClienteDrawer({ telefono, onClose }: { telefono: string; onClose: () => void }) {
  const { data: ficha, isLoading } = useFichaCliente(telefono);
  const actualizarMeta = useActualizarMetaCliente();
  const [notas, setNotas] = useState('');

  return (
    <div role="dialog" aria-label="Ficha del cliente" className="fixed inset-0 bg-black/70 flex items-center justify-center p-6 z-50">
      <div className="bg-surface border border-borderStrong p-6 max-w-md w-full max-h-[85vh] overflow-y-auto">
        {isLoading && <p role="status" aria-busy="true" className="text-textSecondary">Cargando ficha…</p>}
        {ficha && (
          <>
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="font-display text-lg">{ficha.nombre}</p>
                <p className="text-textSecondary text-sm">{ficha.telefono}{ficha.email ? ` · ${ficha.email}` : ''}</p>
              </div>
              <button
                onClick={() => actualizarMeta.mutate({ telefono, input: { vip: !ficha.vip } })}
                className={`text-xs px-3 py-1 border ${ficha.vip ? 'border-gold text-gold' : 'border-border text-textSecondary'}`}
              >
                {ficha.vip ? '★ VIP' : 'Marcar VIP'}
              </button>
            </div>

            <h3 className="text-xs tracking-widest2 uppercase text-gold mt-6 mb-3">Historial de reservas</h3>
            {ficha.historial.length === 0 ? (
              <p className="text-textSecondary text-sm">Sin reservas registradas.</p>
            ) : (
              <ul className="space-y-2">
                {ficha.historial.map((r) => (
                  <li key={r.id} className="flex justify-between text-sm border-b border-border py-1.5">
                    <span>{r.mesaNombre} — {formatFecha(r.fechaHoraInicio)}</span>
                    <span className="text-textSecondary">{ESTADO_LABEL[r.estado]} · S/ {r.montoTotal.toFixed(2)}</span>
                  </li>
                ))}
              </ul>
            )}

            <h3 className="text-xs tracking-widest2 uppercase text-gold mt-6 mb-2">Notas internas</h3>
            <textarea
              rows={3}
              defaultValue={ficha.notas}
              onChange={(e) => setNotas(e.target.value)}
              placeholder="Ej. prefiere mesa Pool 1, suele llegar tarde…"
              className="w-full bg-surfaceAlt border border-border focus:border-gold p-2 text-sm"
            />
            <button
              onClick={() => actualizarMeta.mutate({ telefono, input: { notas } })}
              disabled={actualizarMeta.isPending}
              className="mt-2 text-xs underline text-gold hover:text-gold-bright"
            >
              Guardar nota
            </button>

            <button onClick={onClose} className="block ml-auto mt-6 border border-border px-4 py-1.5 text-sm hover:border-borderStrong">
              Cerrar
            </button>
          </>
        )}
      </div>
    </div>
  );
}

export function AdminClientesPage() {
  const [busqueda, setBusqueda] = useState('');
  const [telefonoSeleccionado, setTelefonoSeleccionado] = useState<string | null>(null);
  const { data: clientes, isLoading, isError, refetch } = useClientesAdmin(busqueda);

  return (
    <main className="mx-auto max-w-5xl px-8 py-10">
      <h1 className="font-display text-2xl mb-6">Clientes</h1>

      <input
        type="search"
        value={busqueda}
        onChange={(e) => setBusqueda(e.target.value)}
        placeholder="Buscar por nombre o teléfono…"
        aria-label="Buscar cliente"
        className="w-full max-w-sm bg-surface border border-border focus:border-gold p-2 text-sm mb-8"
      />

      {isLoading && (
        <div role="status" aria-busy="true" className="space-y-2">
          {[0, 1, 2].map((i) => <div key={i} className="h-14 border border-border animate-pulse bg-surfaceAlt/40" />)}
        </div>
      )}

      {isError && (
        <div role="alert" className="border border-accent/40 p-6">
          <p>No pudimos cargar los clientes.</p>
          <button onClick={() => refetch()} className="mt-2 underline text-gold hover:text-gold-bright">Reintentar</button>
        </div>
      )}

      {!isLoading && !isError && (!clientes || clientes.length === 0) && (
        <p className="text-textSecondary">No se encontraron clientes.</p>
      )}

      {!isLoading && !isError && clientes && clientes.length > 0 && (
        <table className="w-full border-collapse text-sm">
          <thead>
            <tr className="border-b border-border text-left text-textSecondary text-xs tracking-wideish uppercase">
              <th className="py-2">Cliente</th>
              <th className="py-2">Reservas</th>
              <th className="py-2">Total gastado</th>
              <th className="py-2">Saldo pendiente</th>
              <th className="py-2">Última visita</th>
            </tr>
          </thead>
          <tbody>
            {clientes.map((c) => (
              <tr key={c.telefono} className="border-b border-border cursor-pointer hover:bg-surfaceAlt/40" onClick={() => setTelefonoSeleccionado(c.telefono)}>
                <td className="py-3">
                  {c.vip && <span className="text-gold mr-1">★</span>}
                  {c.nombre}
                  <span className="block text-textMuted text-xs">{c.telefono}</span>
                </td>
                <td className="py-3">{c.totalReservas}</td>
                <td className="py-3 text-estadoPagada">S/ {c.totalGastado.toFixed(2)}</td>
                <td className="py-3">
                  {c.saldoPendiente > 0 ? <span className="text-estadoPendiente">S/ {c.saldoPendiente.toFixed(2)}</span> : <span className="text-textMuted">—</span>}
                </td>
                <td className="py-3 text-textSecondary">{formatFecha(c.ultimaReserva)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      {telefonoSeleccionado && (
        <FichaClienteDrawer telefono={telefonoSeleccionado} onClose={() => setTelefonoSeleccionado(null)} />
      )}
    </main>
  );
}
