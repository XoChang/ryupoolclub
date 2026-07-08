import { useState } from 'react';
import { useCierreCaja, useComparativoPeriodos } from '../../api/adminReportes';

function hoyISO(): string {
  return new Date().toISOString().slice(0, 10);
}

function haceUnaSemanaISO(): string {
  return new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);
}

export function AdminReportesPage() {
  const [desde, setDesde] = useState(haceUnaSemanaISO());
  const [hasta, setHasta] = useState(hoyISO());
  const { data: cierre, isLoading, isError, refetch } = useCierreCaja(desde, hasta);
  const { data: comparativo } = useComparativoPeriodos();

  return (
    <main className="mx-auto max-w-5xl px-8 py-10">
      <h1 className="font-display text-2xl mb-8">Reportes financieros</h1>

      <div className="flex flex-wrap items-end gap-4 mb-8">
        <div>
          <label htmlFor="caja-desde" className="block text-xs tracking-wideish uppercase text-textSecondary mb-1">Desde</label>
          <input id="caja-desde" type="date" value={desde} onChange={(e) => setDesde(e.target.value)} className="bg-surface border border-border focus:border-gold p-2 text-sm" />
        </div>
        <div>
          <label htmlFor="caja-hasta" className="block text-xs tracking-wideish uppercase text-textSecondary mb-1">Hasta</label>
          <input id="caja-hasta" type="date" value={hasta} onChange={(e) => setHasta(e.target.value)} className="bg-surface border border-border focus:border-gold p-2 text-sm" />
        </div>
      </div>

      {isLoading && (
        <div role="status" aria-busy="true" className="h-24 border border-border animate-pulse bg-surfaceAlt/40 mb-8" />
      )}

      {isError && (
        <div role="alert" className="border border-accent/40 p-6 mb-8">
          <p>No pudimos cargar el cierre de caja.</p>
          <button onClick={() => refetch()} className="mt-2 underline text-gold hover:text-gold-bright">Reintentar</button>
        </div>
      )}

      {!isLoading && !isError && cierre && (
        <div className="mb-10">
          <h2 className="text-xs tracking-widest2 uppercase text-gold mb-4">Cierre de caja</h2>
          <div className="grid gap-4 sm:grid-cols-4">
            <div className="border border-border p-4">
              <p className="text-xs tracking-wideish uppercase text-textSecondary">Total</p>
              <p className="font-display text-2xl mt-1 text-gold">S/ {cierre.totalIngreso.toFixed(2)}</p>
            </div>
            <div className="border border-border p-4">
              <p className="text-xs tracking-wideish uppercase text-textSecondary">Yape</p>
              <p className="font-display text-2xl mt-1">S/ {cierre.porMetodoPago.YAPE.toFixed(2)}</p>
            </div>
            <div className="border border-border p-4">
              <p className="text-xs tracking-wideish uppercase text-textSecondary">Efectivo</p>
              <p className="font-display text-2xl mt-1">S/ {cierre.porMetodoPago.EFECTIVO.toFixed(2)}</p>
            </div>
            <div className="border border-border p-4">
              <p className="text-xs tracking-wideish uppercase text-textSecondary">Otro</p>
              <p className="font-display text-2xl mt-1">S/ {cierre.porMetodoPago.OTRO.toFixed(2)}</p>
            </div>
          </div>
          <p className="text-textSecondary text-sm mt-3">
            {cierre.sesionesFinalizadas} sesión{cierre.sesionesFinalizadas !== 1 ? 'es' : ''} de walk-in
          </p>
        </div>
      )}

      {comparativo && (
        <div>
          <h2 className="text-xs tracking-widest2 uppercase text-gold mb-4">Comparativo: mes actual vs. anterior</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="border border-border p-4">
              <p className="text-xs tracking-wideish uppercase text-textSecondary">Mes actual</p>
              <p className="font-display text-2xl mt-1 text-gold">S/ {comparativo.mesActual.ingreso.toFixed(2)}</p>
              <p className="text-textSecondary text-xs mt-1">{comparativo.mesActual.sesionesFinalizadas} walk-ins</p>
            </div>
            <div className="border border-border p-4">
              <p className="text-xs tracking-wideish uppercase text-textSecondary">Mes anterior</p>
              <p className="font-display text-2xl mt-1">S/ {comparativo.mesAnterior.ingreso.toFixed(2)}</p>
              <p className="text-textSecondary text-xs mt-1">{comparativo.mesAnterior.sesionesFinalizadas} walk-ins</p>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
