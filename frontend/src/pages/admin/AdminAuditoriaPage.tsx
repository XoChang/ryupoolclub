import { useState } from 'react';
import { useAuditoria } from '../../api/adminAuditoria';

const ACCIONES = [
  'RESERVA_PAGADA',
  'RESERVA_CANCELADA',
  'RESERVA_EDITADA',
  'RESERVA_POSTERGADA',
  'RESERVA_ELIMINADA',
  'MESA_CREADA',
  'MESA_EDITADA',
  'MESA_ELIMINADA',
  'SESION_INICIADA',
  'SESION_DETENIDA',
  'CLIENTE_META_ACTUALIZADA',
];

function formatFechaHora(iso: string): string {
  return new Date(iso).toLocaleString('es-PE', { dateStyle: 'medium', timeStyle: 'medium', timeZone: 'America/Lima' });
}

export function AdminAuditoriaPage() {
  const [accion, setAccion] = useState('');
  const { data, isLoading, isError, refetch } = useAuditoria(accion);

  return (
    <main className="mx-auto max-w-5xl px-8 py-10">
      <h1 className="font-display text-2xl mb-2">Logs de auditoría</h1>
      <p className="text-textSecondary text-sm mb-6">Registro de solo lectura de las acciones realizadas en el panel.</p>

      <div className="mb-8">
        <label htmlFor="filtro-accion" className="block text-xs tracking-wideish uppercase text-textSecondary mb-1">Tipo de acción</label>
        <select id="filtro-accion" value={accion} onChange={(e) => setAccion(e.target.value)} className="bg-surface border border-border focus:border-gold p-2 text-sm">
          <option value="">Todas</option>
          {ACCIONES.map((a) => (
            <option key={a} value={a}>{a}</option>
          ))}
        </select>
      </div>

      {isLoading && (
        <div role="status" aria-busy="true" className="space-y-2">
          {[0, 1, 2].map((i) => <div key={i} className="h-10 border border-border animate-pulse bg-surfaceAlt/40" />)}
        </div>
      )}

      {isError && (
        <div role="alert" className="border border-accent/40 p-6">
          <p>No pudimos cargar el registro de auditoría.</p>
          <button onClick={() => refetch()} className="mt-2 underline text-gold hover:text-gold-bright">Reintentar</button>
        </div>
      )}

      {!isLoading && !isError && (!data || data.length === 0) && (
        <p className="text-textSecondary">No hay registros para este filtro.</p>
      )}

      {!isLoading && !isError && data && data.length > 0 && (
        <table className="w-full border-collapse text-sm">
          <thead>
            <tr className="border-b border-border text-left text-textSecondary text-xs tracking-wideish uppercase">
              <th className="py-2">Fecha</th>
              <th className="py-2">Admin</th>
              <th className="py-2">Acción</th>
              <th className="py-2">Recurso</th>
              <th className="py-2">Detalle</th>
            </tr>
          </thead>
          <tbody>
            {data.map((r) => (
              <tr key={r.id} className="border-b border-border">
                <td className="py-2 text-textMuted">{formatFechaHora(r.createdAt)}</td>
                <td className="py-2">{r.adminEmail ?? '—'}</td>
                <td className="py-2 text-gold">{r.accion}</td>
                <td className="py-2 text-textSecondary">{r.recursoTipo} · {r.recursoId.slice(0, 8)}…</td>
                <td className="py-2">{r.detalle ?? '—'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </main>
  );
}
