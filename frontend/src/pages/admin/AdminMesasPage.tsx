import { useState } from 'react';
import { useForm } from 'react-hook-form';
import {
  useCatalogoAdmin,
  useCrearTipoMesa,
  useEditarTipoMesa,
  useEliminarTipoMesa,
  useSubirFotoMesa,
  useReordenarTipoMesa,
  type TipoMesaInput,
} from '../../api/adminMesas';
import { ApiError, isApiConflictError } from '../../api/apiClient';
import type { TipoMesaDTO } from '../../api/types';

interface FormValues {
  nombre: string;
  tipo: 'POOL' | 'BILLAR' | 'SNOOKER';
  descripcion: string;
  precioHora: number;
}

function MesaForm({
  mesaEnEdicion,
  onCancel,
}: {
  mesaEnEdicion: TipoMesaDTO | null;
  onCancel: () => void;
}) {
  const crear = useCrearTipoMesa();
  const editar = useEditarTipoMesa();
  const subirFoto = useSubirFotoMesa();
  const [fotoUrl, setFotoUrl] = useState(mesaEnEdicion?.fotoUrl ?? '');
  const [errorFoto, setErrorFoto] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    reset,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    defaultValues: mesaEnEdicion
      ? { nombre: mesaEnEdicion.nombre, tipo: mesaEnEdicion.tipo, descripcion: mesaEnEdicion.descripcion, precioHora: mesaEnEdicion.precioHora }
      : { tipo: 'POOL' },
  });
  const [errorGeneral, setErrorGeneral] = useState<string | null>(null);
  const valores = watch();

  const onSeleccionarArchivo = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const archivo = e.target.files?.[0];
    if (!archivo) return;
    setErrorFoto(null);
    try {
      const { url } = await subirFoto.mutateAsync(archivo);
      setFotoUrl(url);
    } catch (err) {
      setErrorFoto(
        err instanceof ApiError
          ? err.message
          : 'No pudimos subir la imagen. Verifica que sea JPG/PNG y pese menos de 5MB.',
      );
    }
  };

  const onSubmit = handleSubmit(async (values) => {
    setErrorGeneral(null);
    if (!fotoUrl) {
      setErrorGeneral('Sube una foto para la mesa.');
      return;
    }
    const input: TipoMesaInput = { ...values, fotoUrl, precioHora: Number(values.precioHora), activa: mesaEnEdicion?.activa ?? true };
    try {
      if (mesaEnEdicion) {
        await editar.mutateAsync({ id: mesaEnEdicion.id, input });
      } else {
        await crear.mutateAsync(input);
        reset({ nombre: '', tipo: 'POOL', descripcion: '', precioHora: undefined });
        setFotoUrl('');
      }
      onCancel();
    } catch (err) {
      setErrorGeneral(err instanceof ApiError ? err.message : 'No pudimos guardar el tipo de mesa');
    }
  });

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_260px] mb-10">
      <form onSubmit={onSubmit} noValidate aria-label="Formulario de tipo de mesa" className="border border-border p-6 space-y-4">
        <h2 className="font-display text-lg">{mesaEnEdicion ? `Editar: ${mesaEnEdicion.nombre}` : 'Nuevo tipo de mesa'}</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="nombre" className="block text-xs tracking-wideish uppercase text-textSecondary mb-1">Nombre</label>
            <input id="nombre" className="w-full bg-surface border border-border focus:border-gold p-2" {...register('nombre', { required: 'Ingresa un nombre' })} />
            {errors.nombre && <p role="alert" className="text-accent text-sm mt-1">{errors.nombre.message}</p>}
          </div>
          <div>
            <label htmlFor="tipo" className="block text-xs tracking-wideish uppercase text-textSecondary mb-1">Tipo</label>
            <select id="tipo" className="w-full bg-surface border border-border focus:border-gold p-2" {...register('tipo', { required: true })}>
              <option value="POOL">Pool</option>
              <option value="BILLAR">Billar</option>
              <option value="SNOOKER">Snooker</option>
            </select>
          </div>
          <div>
            <label htmlFor="precioHora" className="block text-xs tracking-wideish uppercase text-textSecondary mb-1">Precio por hora (S/)</label>
            <input id="precioHora" type="number" step="0.5" min="0.5" className="w-full bg-surface border border-border focus:border-gold p-2" {...register('precioHora', { required: 'Ingresa un precio', valueAsNumber: true, min: { value: 0.01, message: 'Debe ser mayor a 0' } })} />
            {errors.precioHora && <p role="alert" className="text-accent text-sm mt-1">{errors.precioHora.message}</p>}
          </div>
          <div>
            <label htmlFor="foto" className="block text-xs tracking-wideish uppercase text-textSecondary mb-1">Foto (JPG/PNG, máx. 5MB)</label>
            <input id="foto" type="file" accept="image/jpeg,image/png" onChange={onSeleccionarArchivo} className="w-full text-sm" />
            {subirFoto.isPending && <p className="text-textSecondary text-xs mt-1">Subiendo…</p>}
            {errorFoto && <p role="alert" className="text-accent text-sm mt-1">{errorFoto}</p>}
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="descripcion" className="block text-xs tracking-wideish uppercase text-textSecondary mb-1">Descripción</label>
            <textarea id="descripcion" rows={2} className="w-full bg-surface border border-border focus:border-gold p-2" {...register('descripcion')} />
          </div>
        </div>
        {errorGeneral && <p role="alert" className="text-accent text-sm">{errorGeneral}</p>}
        <div className="flex gap-3">
          <button type="submit" disabled={isSubmitting || subirFoto.isPending} className="bg-accent hover:bg-accent-hover disabled:opacity-60 text-textPrimary tracking-wideish uppercase text-sm px-5 py-2 transition-colors">
            {isSubmitting ? 'Guardando…' : mesaEnEdicion ? 'Guardar cambios' : 'Crear mesa'}
          </button>
          {mesaEnEdicion && (
            <button type="button" onClick={onCancel} className="border border-border px-5 py-2 text-sm hover:border-borderStrong transition-colors">
              Cancelar
            </button>
          )}
        </div>
      </form>

      <div>
        <p className="text-xs tracking-wideish uppercase text-gold mb-2">Vista previa (catálogo público)</p>
        <article className="border border-border bg-surface">
          <div className="aspect-[16/9] overflow-hidden border-b border-border bg-surfaceAlt">
            {fotoUrl && <img src={fotoUrl} alt="" className="h-full w-full object-cover" />}
          </div>
          <div className="p-4">
            <div className="flex items-baseline justify-between gap-2">
              <h3 className="font-display text-base">{valores.nombre || 'Nombre de la mesa'}</h3>
              <span className="shrink-0 text-gold text-sm">S/ {(Number(valores.precioHora) || 0).toFixed(0)}<span className="text-textMuted text-xs">/h</span></span>
            </div>
            <p className="text-textSecondary text-xs mt-1">{valores.descripcion || 'Descripción de la mesa…'}</p>
          </div>
        </article>
      </div>
    </div>
  );
}

export function AdminMesasPage() {
  const { data: mesas, isLoading, isError, refetch } = useCatalogoAdmin();
  const editarMesa = useEditarTipoMesa();
  const eliminarMesa = useEliminarTipoMesa();
  const reordenar = useReordenarTipoMesa();
  const [mesaEnEdicion, setMesaEnEdicion] = useState<TipoMesaDTO | null>(null);
  const [errorEliminar, setErrorEliminar] = useState<string | null>(null);

  const toggleActiva = (mesa: TipoMesaDTO) => {
    editarMesa.mutate({ id: mesa.id, input: { activa: !mesa.activa } });
  };

  const eliminar = async (mesa: TipoMesaDTO) => {
    setErrorEliminar(null);
    if (!window.confirm(`¿Eliminar "${mesa.nombre}"? Esta acción no se puede deshacer.`)) return;
    try {
      await eliminarMesa.mutateAsync(mesa.id);
    } catch (err) {
      if (isApiConflictError(err)) {
        setErrorEliminar(`No se puede eliminar "${mesa.nombre}": tiene reservas asociadas. Desactívala en su lugar.`);
      } else {
        setErrorEliminar('No pudimos eliminar el tipo de mesa.');
      }
    }
  };

  return (
    <main className="mx-auto max-w-5xl px-8 py-10">
      <h1 className="font-display text-2xl mb-8">Catálogo de mesas</h1>

      <MesaForm mesaEnEdicion={mesaEnEdicion} onCancel={() => setMesaEnEdicion(null)} />

      {errorEliminar && (
        <p role="alert" className="border border-accent/40 p-3 text-sm mb-6">
          {errorEliminar}
        </p>
      )}

      {isLoading && (
        <div role="status" aria-busy="true" className="space-y-2">
          {[0, 1, 2].map((i) => <div key={i} className="h-14 border border-border animate-pulse bg-surfaceAlt/40" />)}
        </div>
      )}

      {isError && (
        <div role="alert" className="border border-accent/40 p-6">
          <p>No pudimos cargar el catálogo.</p>
          <button onClick={() => refetch()} className="mt-2 underline text-gold hover:text-gold-bright">Reintentar</button>
        </div>
      )}

      {!isLoading && !isError && (!mesas || mesas.length === 0) && (
        <p className="text-textSecondary">Aún no has creado ningún tipo de mesa.</p>
      )}

      {!isLoading && !isError && mesas && mesas.length > 0 && (
        <table className="w-full border-collapse text-sm">
          <thead>
            <tr className="border-b border-border text-left text-textSecondary text-xs tracking-wideish uppercase">
              <th className="py-2">Orden</th>
              <th className="py-2">Nombre</th>
              <th className="py-2">Tipo</th>
              <th className="py-2">Precio/h</th>
              <th className="py-2">Estado</th>
              <th className="py-2">Acciones</th>
            </tr>
          </thead>
          <tbody>
            {mesas.map((mesa, i) => (
              <tr key={mesa.id} className="border-b border-border">
                <td className="py-3">
                  <div className="flex gap-1">
                    <button
                      onClick={() => reordenar.mutate({ id: mesa.id, direccion: 'arriba' })}
                      disabled={i === 0 || reordenar.isPending}
                      className="text-textSecondary hover:text-gold disabled:opacity-30"
                      aria-label={`Mover ${mesa.nombre} arriba`}
                    >
                      ↑
                    </button>
                    <button
                      onClick={() => reordenar.mutate({ id: mesa.id, direccion: 'abajo' })}
                      disabled={i === mesas.length - 1 || reordenar.isPending}
                      className="text-textSecondary hover:text-gold disabled:opacity-30"
                      aria-label={`Mover ${mesa.nombre} abajo`}
                    >
                      ↓
                    </button>
                  </div>
                </td>
                <td className="py-3">{mesa.nombre}</td>
                <td className="py-3 text-textSecondary">{mesa.tipo}</td>
                <td className="py-3 text-gold">S/ {mesa.precioHora.toFixed(2)}</td>
                <td className="py-3">
                  <span className={mesa.activa ? 'text-estadoPagada' : 'text-textMuted'}>
                    {mesa.activa ? 'Activa' : 'Inactiva'}
                  </span>
                </td>
                <td className="py-3 space-x-3 whitespace-nowrap">
                  <button onClick={() => setMesaEnEdicion(mesa)} className="underline text-gold hover:text-gold-bright">Editar</button>
                  <button onClick={() => toggleActiva(mesa)} className="underline text-textSecondary hover:text-textPrimary">
                    {mesa.activa ? 'Desactivar' : 'Activar'}
                  </button>
                  <button onClick={() => eliminar(mesa)} className="underline text-accent hover:text-accent-hover">Eliminar</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </main>
  );
}
