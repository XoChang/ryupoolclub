import { useEffect, useState } from 'react';
import { useEstadoMesasEnVivo, useIniciarSesion, useDetenerSesion, type EstadoMesa } from '../../api/adminSesiones';

const ESTADO_LABEL: Record<EstadoMesa['estado'], string> = {
  LIBRE: 'Libre',
  OCUPADA_WALKIN: 'Ocupada (walk-in)',
  OCUPADA_RESERVA: 'Ocupada (reserva)',
};

const ESTADO_COLOR: Record<EstadoMesa['estado'], string> = {
  LIBRE: 'text-estadoPagada',
  OCUPADA_WALKIN: 'text-estadoPendiente',
  OCUPADA_RESERVA: 'text-estadoPostergada',
};

function formatDuracion(ms: number): string {
  const totalSegundos = Math.max(0, Math.floor(ms / 1000));
  const horas = Math.floor(totalSegundos / 3600);
  const minutos = Math.floor((totalSegundos % 3600) / 60);
  const segundos = totalSegundos % 60;
  return `${String(horas).padStart(2, '0')}:${String(minutos).padStart(2, '0')}:${String(segundos).padStart(2, '0')}`;
}

export function AdminWalkInsPage() {
  const { data: mesas, isLoading, isError, refetch } = useEstadoMesasEnVivo();
  const iniciar = useIniciarSesion();
  const detener = useDetenerSesion();
  const [ahora, setAhora] = useState(Date.now());
  const [ultimoCierre, setUltimoCierre] = useState<{ mesa: string; monto: number; horas: number } | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const intervalo = setInterval(() => setAhora(Date.now()), 1000);
    return () => clearInterval(intervalo);
  }, []);

  const onIniciar = async (mesa: EstadoMesa) => {
    setError(null);
    try {
      await iniciar.mutateAsync(mesa.mesaId);
    } catch {
      setError(`No pudimos iniciar la sesión en "${mesa.nombre}".`);
    }
  };

  const onDetener = async (mesa: EstadoMesa) => {
    if (!mesa.sesionId) return;
    const respuesta = window.prompt('¿Cómo pagó el cliente? Escribe: efectivo, yape u otro', 'efectivo');
    if (respuesta === null) return;
    const metodoPago = respuesta.trim().toLowerCase().startsWith('yape')
      ? 'YAPE'
      : respuesta.trim().toLowerCase().startsWith('otro')
        ? 'OTRO'
        : 'EFECTIVO';
    setError(null);
    try {
      const resultado = await detener.mutateAsync({ sesionId: mesa.sesionId, metodoPago });
      setUltimoCierre({ mesa: mesa.nombre, monto: resultado.montoTotal, horas: resultado.horasJugadas });
    } catch {
      setError(`No pudimos detener la sesión en "${mesa.nombre}".`);
    }
  };

  return (
    <main className="mx-auto max-w-5xl px-8 py-10">
      <h1 className="font-display text-2xl mb-2">Control de tiempo en vivo</h1>
      <p className="text-textSecondary text-sm mb-8">Para clientes que llegan sin reserva (walk-ins) — el cobro se calcula por tiempo jugado.</p>

      {ultimoCierre && (
        <div className="border border-gold/50 bg-surface p-4 mb-6 flex items-center justify-between">
          <p className="text-sm">
            Sesión cerrada en <strong>{ultimoCierre.mesa}</strong>: {ultimoCierre.horas.toFixed(2)}h jugadas.
          </p>
          <p className="text-gold text-lg">S/ {ultimoCierre.monto.toFixed(2)}</p>
        </div>
      )}

      {error && <p role="alert" className="border border-accent/40 p-3 text-sm mb-6">{error}</p>}

      {isLoading && (
        <div role="status" aria-busy="true" className="grid gap-4 sm:grid-cols-3">
          {[0, 1, 2].map((i) => <div key={i} className="h-32 border border-border animate-pulse bg-surfaceAlt/40" />)}
        </div>
      )}

      {isError && (
        <div role="alert" className="border border-accent/40 p-6">
          <p>No pudimos cargar el estado de las mesas.</p>
          <button onClick={() => refetch()} className="mt-2 underline text-gold hover:text-gold-bright">Reintentar</button>
        </div>
      )}

      {!isLoading && !isError && (!mesas || mesas.length === 0) && (
        <p className="text-textSecondary">No hay mesas activas en el catálogo.</p>
      )}

      {!isLoading && !isError && mesas && mesas.length > 0 && (
        <div className="grid gap-4 sm:grid-cols-3">
          {mesas.map((mesa) => (
            <div key={mesa.mesaId} className="border border-border p-5">
              <p className="font-display text-lg">{mesa.nombre}</p>
              <p className={`text-xs tracking-wideish uppercase mt-1 ${ESTADO_COLOR[mesa.estado]}`}>{ESTADO_LABEL[mesa.estado]}</p>

              {mesa.estado === 'OCUPADA_WALKIN' && mesa.horaInicio && (
                <p className="font-display text-2xl mt-3 tabular-nums">
                  {formatDuracion(ahora - new Date(mesa.horaInicio).getTime())}
                </p>
              )}

              <div className="mt-4">
                {mesa.estado === 'LIBRE' && (
                  <button
                    onClick={() => onIniciar(mesa)}
                    disabled={iniciar.isPending}
                    className="w-full bg-accent hover:bg-accent-hover disabled:opacity-60 text-sm py-2 tracking-wideish uppercase"
                  >
                    Iniciar
                  </button>
                )}
                {mesa.estado === 'OCUPADA_WALKIN' && (
                  <button
                    onClick={() => onDetener(mesa)}
                    disabled={detener.isPending}
                    className="w-full border border-border hover:border-borderStrong disabled:opacity-60 text-sm py-2 tracking-wideish uppercase"
                  >
                    Detener
                  </button>
                )}
                {mesa.estado === 'OCUPADA_RESERVA' && (
                  <p className="text-textMuted text-xs text-center py-2">Reservada — no disponible para walk-in</p>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </main>
  );
}
