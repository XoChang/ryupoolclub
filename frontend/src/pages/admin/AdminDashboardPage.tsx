import { useQuery } from '@tanstack/react-query';
import { apiClient } from '../../api/apiClient';

interface DashboardMetrics {
  ingresos: { dia: number; semana: number; mes: number };
  reservas: { total: number; pagadas: number; pendientes: number; canceladas: number; postergadas: number };
  ocupacionPorMesa: { mesaId: string; nombre: string; porcentaje: number }[];
  rankingMesas: { mesaId: string; nombre: string; horasReservadas: number }[];
}

const TILES: { key: keyof DashboardMetrics['reservas']; label: string; colorClass: string }[] = [
  { key: 'total', label: 'Reservas totales', colorClass: 'bg-gold' },
  { key: 'pagadas', label: 'Pagadas', colorClass: 'bg-estadoPagada' },
  { key: 'pendientes', label: 'Pendientes', colorClass: 'bg-estadoPendiente' },
  { key: 'canceladas', label: 'Canceladas', colorClass: 'bg-estadoCancelada' },
];

export function AdminDashboardPage() {
  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ['admin-dashboard', 'dia'],
    queryFn: () => apiClient.get<DashboardMetrics>('/api/admin/dashboard', { rango: 'dia' }),
  });

  const maxIngreso = data ? Math.max(data.ingresos.dia, data.ingresos.semana, data.ingresos.mes, 1) : 1;

  return (
    <main className="mx-auto max-w-6xl px-8 py-10">
      <h1 className="font-display text-2xl mb-8">Ingresos y ocupación</h1>

      {isLoading && (
        <div role="status" aria-busy="true" className="grid gap-4 sm:grid-cols-4">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="h-24 border border-border animate-pulse bg-surfaceAlt/40" />
          ))}
        </div>
      )}

      {isError && (
        <div role="alert" className="border border-accent/40 p-6">
          <p>No pudimos cargar el dashboard.</p>
          <button onClick={() => refetch()} className="mt-2 underline text-gold hover:text-gold-bright">
            Reintentar
          </button>
        </div>
      )}

      {!isLoading && !isError && data && (
        <>
          <div className="grid gap-4 sm:grid-cols-4 mb-10">
            {TILES.map((tile) => (
              <div key={tile.key} className="relative border border-border p-5 overflow-hidden">
                <span className={`absolute top-0 left-0 right-0 h-[3px] ${tile.colorClass}`} aria-hidden="true" />
                <p className="text-xs tracking-wideish uppercase text-textSecondary">{tile.label}</p>
                <p className="font-display text-3xl mt-2">{data.reservas[tile.key]}</p>
              </div>
            ))}
          </div>

          <h2 className="text-xs tracking-widest2 uppercase text-gold mb-4">Ingresos (solo reservas pagadas)</h2>
          <div className="flex items-end gap-6 h-40 mb-4 border-b border-border pb-2">
            {(['dia', 'semana', 'mes'] as const).map((periodo) => (
              <div key={periodo} className="flex flex-col items-center gap-2 flex-1">
                <span className="text-sm text-gold">S/ {data.ingresos[periodo].toFixed(0)}</span>
                <div
                  className="w-full bg-gold/70"
                  style={{ height: `${Math.max(4, (data.ingresos[periodo] / maxIngreso) * 100)}px` }}
                />
                <span className="text-xs text-textSecondary uppercase tracking-wideish">
                  {periodo === 'dia' ? 'Hoy' : periodo === 'semana' ? '7 días' : 'Mes'}
                </span>
              </div>
            ))}
          </div>

          <div className="grid gap-10 sm:grid-cols-2 mt-10">
            <div>
              <h2 className="text-xs tracking-widest2 uppercase text-gold mb-4">Ocupación de hoy</h2>
              {data.ocupacionPorMesa.length === 0 ? (
                <p className="text-textSecondary text-sm">No hay mesas activas.</p>
              ) : (
                <ul className="space-y-3">
                  {data.ocupacionPorMesa.map((mesa) => (
                    <li key={mesa.mesaId}>
                      <div className="flex justify-between text-sm mb-1">
                        <span>{mesa.nombre}</span>
                        <span className="text-textSecondary">{mesa.porcentaje}%</span>
                      </div>
                      <div className="h-1.5 bg-surface">
                        <div className="h-full bg-gold" style={{ width: `${mesa.porcentaje}%` }} />
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div>
              <h2 className="text-xs tracking-widest2 uppercase text-gold mb-4">Ranking de mesas (mes)</h2>
              {!data.rankingMesas.length ? (
                <p className="text-textSecondary text-sm">Aún no hay datos suficientes.</p>
              ) : (
                <ol className="space-y-2">
                  {data.rankingMesas.map((mesa, i) => (
                    <li key={mesa.mesaId} className="flex items-center justify-between border-b border-border py-2 text-sm">
                      <span className="text-textPrimary">
                        <span className="text-textMuted mr-2">{String(i + 1).padStart(2, '0')}</span>
                        {mesa.nombre}
                      </span>
                      <span className="text-gold">{mesa.horasReservadas}h</span>
                    </li>
                  ))}
                </ol>
              )}
            </div>
          </div>
        </>
      )}
    </main>
  );
}
