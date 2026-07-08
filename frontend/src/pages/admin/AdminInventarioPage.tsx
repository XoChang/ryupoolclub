import { useState } from 'react';
import { useForm } from 'react-hook-form';
import {
  useInventario,
  useCrearItemInventario,
  useEditarItemInventario,
  useEliminarItemInventario,
  useRegistrarMovimiento,
  useRegistrarVenta,
  useVentas,
  useReporteVentas,
  useSubirFotoInventario,
  type ItemInventarioDTO,
  type ItemInventarioInput,
  type MetodoPagoVenta,
} from '../../api/adminInventario';
import { ApiError } from '../../api/apiClient';

function hoyISO(): string {
  return new Date().toISOString().slice(0, 10);
}

function haceUnaSemanaISO(): string {
  return new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);
}

function NuevoItemForm({ onDone }: { onDone: () => void }) {
  const crear = useCrearItemInventario();
  const subirFoto = useSubirFotoInventario();
  const [fotoUrl, setFotoUrl] = useState<string | null>(null);
  const [errorFoto, setErrorFoto] = useState<string | null>(null);
  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm<ItemInventarioInput>({
    defaultValues: { unidad: 'unidades', visiblePublico: false },
  });

  const onSeleccionarArchivo = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const archivo = e.target.files?.[0];
    if (!archivo) return;
    setErrorFoto(null);
    try {
      const { url } = await subirFoto.mutateAsync(archivo);
      setFotoUrl(url);
    } catch (err) {
      setErrorFoto(err instanceof ApiError ? err.message : 'No pudimos subir la imagen.');
    }
  };

  const onSubmit = handleSubmit(async (values) => {
    await crear.mutateAsync({
      ...values,
      cantidadActual: Number(values.cantidadActual),
      stockMinimo: Number(values.stockMinimo),
      precioVenta: Number(values.precioVenta),
      descripcion: values.descripcion ?? '',
      fotoUrl,
    });
    reset({ nombre: '', unidad: 'unidades', cantidadActual: undefined, stockMinimo: undefined, precioVenta: undefined, descripcion: '', visiblePublico: false });
    setFotoUrl(null);
    onDone();
  });

  return (
    <form onSubmit={onSubmit} noValidate aria-label="Nuevo ítem de inventario" className="border border-border p-6 mb-10 grid gap-4 sm:grid-cols-5">
      <div>
        <label className="block text-xs tracking-wideish uppercase text-textSecondary mb-1">Nombre</label>
        <input className="w-full bg-surface border border-border focus:border-gold p-2" {...register('nombre', { required: true })} />
        {errors.nombre && <p role="alert" className="text-accent text-sm mt-1">Requerido</p>}
      </div>
      <div>
        <label className="block text-xs tracking-wideish uppercase text-textSecondary mb-1">Unidad</label>
        <input className="w-full bg-surface border border-border focus:border-gold p-2" {...register('unidad', { required: true })} />
      </div>
      <div>
        <label className="block text-xs tracking-wideish uppercase text-textSecondary mb-1">Cantidad inicial</label>
        <input type="number" min="0" className="w-full bg-surface border border-border focus:border-gold p-2" {...register('cantidadActual', { required: true, valueAsNumber: true })} />
      </div>
      <div>
        <label className="block text-xs tracking-wideish uppercase text-textSecondary mb-1">Stock mínimo</label>
        <input type="number" min="0" className="w-full bg-surface border border-border focus:border-gold p-2" {...register('stockMinimo', { required: true, valueAsNumber: true })} />
      </div>
      <div>
        <label className="block text-xs tracking-wideish uppercase text-textSecondary mb-1">Precio venta (S/)</label>
        <input type="number" min="0" step="0.5" className="w-full bg-surface border border-border focus:border-gold p-2" {...register('precioVenta', { required: true, valueAsNumber: true, min: 0 })} />
      </div>
      <div className="sm:col-span-2">
        <label className="block text-xs tracking-wideish uppercase text-textSecondary mb-1">Descripción (opcional, para la web)</label>
        <input className="w-full bg-surface border border-border focus:border-gold p-2" {...register('descripcion')} />
      </div>
      <div className="sm:col-span-2">
        <label className="block text-xs tracking-wideish uppercase text-textSecondary mb-1">Foto (opcional, JPG/PNG)</label>
        <input type="file" accept="image/jpeg,image/png" onChange={onSeleccionarArchivo} className="w-full text-sm" />
        {subirFoto.isPending && <p className="text-textSecondary text-xs mt-1">Subiendo…</p>}
        {fotoUrl && <p className="text-estadoPagada text-xs mt-1">Imagen lista</p>}
        {errorFoto && <p role="alert" className="text-accent text-xs mt-1">{errorFoto}</p>}
      </div>
      <div className="flex items-end">
        <label className="flex items-center gap-2 text-sm text-textSecondary">
          <input type="checkbox" {...register('visiblePublico')} className="accent-gold" />
          Mostrar en la web (sección Accesorios)
        </label>
      </div>
      <div className="sm:col-span-5">
        <button type="submit" disabled={isSubmitting} className="bg-accent hover:bg-accent-hover disabled:opacity-60 text-textPrimary tracking-wideish uppercase text-sm px-5 py-2 transition-colors">
          Agregar ítem
        </button>
      </div>
    </form>
  );
}

function EditarItemForm({ item, onClose }: { item: ItemInventarioDTO; onClose: () => void }) {
  const editar = useEditarItemInventario();
  const subirFoto = useSubirFotoInventario();
  const [nombre, setNombre] = useState(item.nombre);
  const [unidad, setUnidad] = useState(item.unidad);
  const [stockMinimo, setStockMinimo] = useState(String(item.stockMinimo));
  const [precioVenta, setPrecioVenta] = useState(String(item.precioVenta));
  const [descripcion, setDescripcion] = useState(item.descripcion);
  const [fotoUrl, setFotoUrl] = useState(item.fotoUrl);
  const [visiblePublico, setVisiblePublico] = useState(item.visiblePublico);
  const [error, setError] = useState<string | null>(null);

  const onSeleccionarArchivo = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const archivo = e.target.files?.[0];
    if (!archivo) return;
    try {
      const { url } = await subirFoto.mutateAsync(archivo);
      setFotoUrl(url);
    } catch {
      setError('No pudimos subir la imagen.');
    }
  };

  const guardar = async () => {
    setError(null);
    try {
      await editar.mutateAsync({
        id: item.id,
        input: { nombre, unidad, stockMinimo: Number(stockMinimo), precioVenta: Number(precioVenta), descripcion, fotoUrl, visiblePublico },
      });
      onClose();
    } catch {
      setError('No pudimos guardar los cambios.');
    }
  };

  return (
    <div className="mt-2 border border-border p-3 grid gap-3 sm:grid-cols-4">
      <div>
        <label className="block text-xs text-textSecondary mb-1">Nombre</label>
        <input value={nombre} onChange={(e) => setNombre(e.target.value)} className="bg-surface border border-border focus:border-gold p-1.5 text-sm w-full" />
      </div>
      <div>
        <label className="block text-xs text-textSecondary mb-1">Unidad</label>
        <input value={unidad} onChange={(e) => setUnidad(e.target.value)} className="bg-surface border border-border focus:border-gold p-1.5 text-sm w-full" />
      </div>
      <div>
        <label className="block text-xs text-textSecondary mb-1">Stock mínimo</label>
        <input type="number" min="0" value={stockMinimo} onChange={(e) => setStockMinimo(e.target.value)} className="bg-surface border border-border focus:border-gold p-1.5 text-sm w-full" />
      </div>
      <div>
        <label className="block text-xs text-textSecondary mb-1">Precio venta (S/)</label>
        <input type="number" min="0" step="0.5" value={precioVenta} onChange={(e) => setPrecioVenta(e.target.value)} className="bg-surface border border-border focus:border-gold p-1.5 text-sm w-full" />
      </div>
      <div className="sm:col-span-2">
        <label className="block text-xs text-textSecondary mb-1">Descripción (para la web)</label>
        <input value={descripcion} onChange={(e) => setDescripcion(e.target.value)} className="bg-surface border border-border focus:border-gold p-1.5 text-sm w-full" />
      </div>
      <div className="sm:col-span-2">
        <label className="block text-xs text-textSecondary mb-1">Foto</label>
        <input type="file" accept="image/jpeg,image/png" onChange={onSeleccionarArchivo} className="w-full text-sm" />
        {subirFoto.isPending && <p className="text-textSecondary text-xs mt-1">Subiendo…</p>}
        {fotoUrl && <p className="text-estadoPagada text-xs mt-1">Imagen lista</p>}
      </div>
      <div className="flex items-end">
        <label className="flex items-center gap-2 text-sm text-textSecondary">
          <input type="checkbox" checked={visiblePublico} onChange={(e) => setVisiblePublico(e.target.checked)} className="accent-gold" />
          Mostrar en la web
        </label>
      </div>
      {error && <p role="alert" className="text-accent text-xs sm:col-span-4">{error}</p>}
      <div className="sm:col-span-4 flex gap-3">
        <button onClick={guardar} disabled={editar.isPending} className="bg-accent hover:bg-accent-hover text-xs px-3 py-1.5">Guardar</button>
        <button onClick={onClose} className="border border-border text-xs px-3 py-1.5 hover:border-borderStrong">Cancelar</button>
      </div>
    </div>
  );
}

function MovimientoForm({ item, onClose }: { item: ItemInventarioDTO; onClose: () => void }) {
  const registrar = useRegistrarMovimiento();
  const [tipo, setTipo] = useState<'ENTRADA' | 'SALIDA'>('ENTRADA');
  const [cantidad, setCantidad] = useState('');
  const [motivo, setMotivo] = useState('');
  const [error, setError] = useState<string | null>(null);

  const confirmar = async () => {
    setError(null);
    const cant = Number(cantidad);
    if (!cant || cant <= 0) return;
    try {
      await registrar.mutateAsync({ id: item.id, tipo, cantidad: cant, motivo: motivo || undefined });
      onClose();
    } catch {
      setError('No pudimos registrar el movimiento (¿la salida deja el stock en negativo?).');
    }
  };

  return (
    <div className="mt-2 border border-border p-3 flex flex-wrap items-end gap-3">
      <div>
        <label className="block text-xs text-textSecondary mb-1">Tipo</label>
        <select value={tipo} onChange={(e) => setTipo(e.target.value as 'ENTRADA' | 'SALIDA')} className="bg-surface border border-border focus:border-gold p-1.5 text-sm">
          <option value="ENTRADA">Entrada</option>
          <option value="SALIDA">Salida</option>
        </select>
      </div>
      <div>
        <label className="block text-xs text-textSecondary mb-1">Cantidad</label>
        <input type="number" min="1" value={cantidad} onChange={(e) => setCantidad(e.target.value)} className="bg-surface border border-border focus:border-gold p-1.5 text-sm w-24" />
      </div>
      <div>
        <label className="block text-xs text-textSecondary mb-1">Motivo (opcional)</label>
        <input value={motivo} onChange={(e) => setMotivo(e.target.value)} className="bg-surface border border-border focus:border-gold p-1.5 text-sm" />
      </div>
      {error && <p role="alert" className="text-accent text-xs w-full">{error}</p>}
      <button onClick={confirmar} disabled={registrar.isPending} className="bg-accent hover:bg-accent-hover text-xs px-3 py-1.5">Confirmar</button>
      <button onClick={onClose} className="border border-border text-xs px-3 py-1.5 hover:border-borderStrong">Cancelar</button>
    </div>
  );
}

function TabInventario() {
  const { data: items, isLoading, isError, refetch } = useInventario();
  const eliminar = useEliminarItemInventario();
  const [itemConMovimiento, setItemConMovimiento] = useState<string | null>(null);
  const [itemEnEdicion, setItemEnEdicion] = useState<string | null>(null);

  return (
    <>
      <NuevoItemForm onDone={() => {}} />

      {isLoading && (
        <div role="status" aria-busy="true" className="space-y-2">
          {[0, 1, 2].map((i) => <div key={i} className="h-14 border border-border animate-pulse bg-surfaceAlt/40" />)}
        </div>
      )}

      {isError && (
        <div role="alert" className="border border-accent/40 p-6">
          <p>No pudimos cargar el inventario.</p>
          <button onClick={() => refetch()} className="mt-2 underline text-gold hover:text-gold-bright">Reintentar</button>
        </div>
      )}

      {!isLoading && !isError && (!items || items.length === 0) && (
        <p className="text-textSecondary">Aún no has agregado insumos.</p>
      )}

      {!isLoading && !isError && items && items.length > 0 && (
        <div className="space-y-3">
          {items.map((item) => (
            <div key={item.id} className={`border p-4 ${item.bajoMinimo ? 'border-accent/50' : 'border-border'}`}>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="font-display text-lg">{item.nombre}</p>
                  <p className="text-textSecondary text-sm">
                    {item.cantidadActual} {item.unidad} · <span className="text-gold">S/ {item.precioVenta.toFixed(2)}</span>
                    {item.bajoMinimo && <span className="text-accent ml-2">⚠ bajo el mínimo ({item.stockMinimo})</span>}
                  </p>
                </div>
                <div className="flex gap-4 text-sm">
                  <button onClick={() => setItemEnEdicion(itemEnEdicion === item.id ? null : item.id)} className="underline text-gold hover:text-gold-bright">
                    Editar
                  </button>
                  <button onClick={() => setItemConMovimiento(itemConMovimiento === item.id ? null : item.id)} className="underline text-gold hover:text-gold-bright">
                    Registrar movimiento
                  </button>
                  <button onClick={() => eliminar.mutate(item.id)} className="underline text-accent hover:text-accent-hover">
                    Eliminar
                  </button>
                </div>
              </div>
              {itemEnEdicion === item.id && <EditarItemForm item={item} onClose={() => setItemEnEdicion(null)} />}
              {itemConMovimiento === item.id && <MovimientoForm item={item} onClose={() => setItemConMovimiento(null)} />}
            </div>
          ))}
        </div>
      )}
    </>
  );
}

interface LineaCarrito {
  itemId: string;
  nombre: string;
  cantidad: number;
  precioUnitario: number;
  stockDisponible: number;
}

function TabVentas() {
  const { data: items } = useInventario();
  const registrarVenta = useRegistrarVenta();
  const { data: ventas, isLoading: cargandoVentas } = useVentas();

  const [itemSeleccionado, setItemSeleccionado] = useState('');
  const [cantidad, setCantidad] = useState('1');
  const [carrito, setCarrito] = useState<LineaCarrito[]>([]);
  const [metodoPago, setMetodoPago] = useState<MetodoPagoVenta>('EFECTIVO');
  const [error, setError] = useState<string | null>(null);
  const [exito, setExito] = useState<string | null>(null);

  const [desde, setDesde] = useState(haceUnaSemanaISO());
  const [hasta, setHasta] = useState(hoyISO());
  const { data: reporte } = useReporteVentas(desde, hasta);

  const agregarAlCarrito = () => {
    setError(null);
    const item = items?.find((i) => i.id === itemSeleccionado);
    const cant = Number(cantidad);
    if (!item || !cant || cant <= 0) return;
    const yaEnCarrito = carrito.find((l) => l.itemId === item.id)?.cantidad ?? 0;
    if (yaEnCarrito + cant > item.cantidadActual) {
      setError(`Solo quedan ${item.cantidadActual} ${item.unidad} de "${item.nombre}".`);
      return;
    }
    setCarrito((prev) => {
      const existente = prev.find((l) => l.itemId === item.id);
      if (existente) {
        return prev.map((l) => (l.itemId === item.id ? { ...l, cantidad: l.cantidad + cant } : l));
      }
      return [...prev, { itemId: item.id, nombre: item.nombre, cantidad: cant, precioUnitario: item.precioVenta, stockDisponible: item.cantidadActual }];
    });
    setCantidad('1');
  };

  const quitarDelCarrito = (itemId: string) => setCarrito((prev) => prev.filter((l) => l.itemId !== itemId));

  const total = carrito.reduce((acc, l) => acc + l.precioUnitario * l.cantidad, 0);

  const confirmarVenta = async () => {
    setError(null);
    setExito(null);
    if (carrito.length === 0) return;
    try {
      const resultado = await registrarVenta.mutateAsync({
        lineas: carrito.map((l) => ({ itemId: l.itemId, cantidad: l.cantidad })),
        metodoPago,
      });
      setExito(`Venta registrada: S/ ${resultado.montoTotal.toFixed(2)}`);
      setCarrito([]);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'No pudimos registrar la venta.');
    }
  };

  return (
    <>
      <div className="border border-border p-6 mb-10">
        <h2 className="text-xs tracking-widest2 uppercase text-gold mb-4">Nueva venta</h2>

        <div className="flex flex-wrap items-end gap-3 mb-5">
          <div>
            <label className="block text-xs text-textSecondary mb-1">Producto</label>
            <select value={itemSeleccionado} onChange={(e) => setItemSeleccionado(e.target.value)} className="bg-surface border border-border focus:border-gold p-2 text-sm min-w-[200px]">
              <option value="">Selecciona...</option>
              {items?.filter((i) => i.cantidadActual > 0).map((i) => (
                <option key={i.id} value={i.id}>{i.nombre} — S/ {i.precioVenta.toFixed(2)} ({i.cantidadActual} disp.)</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs text-textSecondary mb-1">Cantidad</label>
            <input type="number" min="1" value={cantidad} onChange={(e) => setCantidad(e.target.value)} className="bg-surface border border-border focus:border-gold p-2 text-sm w-20" />
          </div>
          <button onClick={agregarAlCarrito} disabled={!itemSeleccionado} className="border border-border px-4 py-2 text-sm hover:border-borderStrong transition-colors disabled:opacity-50">
            + Agregar
          </button>
        </div>

        {carrito.length === 0 ? (
          <p className="text-textSecondary text-sm mb-5">El carrito está vacío.</p>
        ) : (
          <table className="w-full border-collapse text-sm mb-5">
            <thead>
              <tr className="border-b border-border text-left text-textSecondary text-xs tracking-wideish uppercase">
                <th className="py-2">Producto</th>
                <th className="py-2">Cant.</th>
                <th className="py-2">Precio</th>
                <th className="py-2">Subtotal</th>
                <th className="py-2" />
              </tr>
            </thead>
            <tbody>
              {carrito.map((l) => (
                <tr key={l.itemId} className="border-b border-border">
                  <td className="py-2">{l.nombre}</td>
                  <td className="py-2">{l.cantidad}</td>
                  <td className="py-2">S/ {l.precioUnitario.toFixed(2)}</td>
                  <td className="py-2 text-gold">S/ {(l.precioUnitario * l.cantidad).toFixed(2)}</td>
                  <td className="py-2">
                    <button onClick={() => quitarDelCarrito(l.itemId)} className="text-accent hover:text-accent-hover text-xs underline">Quitar</button>
                  </td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr className="font-semibold">
                <td className="py-2" colSpan={3}>Total</td>
                <td className="py-2 text-gold">S/ {total.toFixed(2)}</td>
                <td />
              </tr>
            </tfoot>
          </table>
        )}

        <div className="flex flex-wrap items-end gap-4">
          <div>
            <label className="block text-xs text-textSecondary mb-1">Método de pago</label>
            <select value={metodoPago} onChange={(e) => setMetodoPago(e.target.value as MetodoPagoVenta)} className="bg-surface border border-border focus:border-gold p-2 text-sm">
              <option value="EFECTIVO">Efectivo</option>
              <option value="YAPE">Yape</option>
              <option value="OTRO">Otro</option>
            </select>
          </div>
          <button
            onClick={confirmarVenta}
            disabled={carrito.length === 0 || registrarVenta.isPending}
            className="bg-accent hover:bg-accent-hover disabled:opacity-60 text-textPrimary tracking-wideish uppercase text-sm px-5 py-2 transition-colors"
          >
            {registrarVenta.isPending ? 'Registrando…' : 'Registrar venta'}
          </button>
        </div>

        {error && <p role="alert" className="text-accent text-sm mt-3">{error}</p>}
        {exito && <p role="status" className="text-estadoPagada text-sm mt-3">{exito}</p>}
      </div>

      <div className="mb-10">
        <h2 className="text-xs tracking-widest2 uppercase text-gold mb-4">Reporte de ventas</h2>
        <div className="flex flex-wrap items-end gap-4 mb-4">
          <div>
            <label className="block text-xs text-textSecondary mb-1">Desde</label>
            <input type="date" value={desde} onChange={(e) => setDesde(e.target.value)} className="bg-surface border border-border focus:border-gold p-2 text-sm" />
          </div>
          <div>
            <label className="block text-xs text-textSecondary mb-1">Hasta</label>
            <input type="date" value={hasta} onChange={(e) => setHasta(e.target.value)} className="bg-surface border border-border focus:border-gold p-2 text-sm" />
          </div>
        </div>
        {reporte && (
          <div className="grid gap-4 sm:grid-cols-4 mb-6">
            <div className="border border-border p-4">
              <p className="text-xs tracking-wideish uppercase text-textSecondary">Total</p>
              <p className="font-display text-2xl mt-1 text-gold">S/ {reporte.totalIngreso.toFixed(2)}</p>
            </div>
            <div className="border border-border p-4">
              <p className="text-xs tracking-wideish uppercase text-textSecondary">Yape</p>
              <p className="font-display text-2xl mt-1">S/ {reporte.porMetodoPago.YAPE.toFixed(2)}</p>
            </div>
            <div className="border border-border p-4">
              <p className="text-xs tracking-wideish uppercase text-textSecondary">Efectivo</p>
              <p className="font-display text-2xl mt-1">S/ {reporte.porMetodoPago.EFECTIVO.toFixed(2)}</p>
            </div>
            <div className="border border-border p-4">
              <p className="text-xs tracking-wideish uppercase text-textSecondary">Ventas</p>
              <p className="font-display text-2xl mt-1">{reporte.ventasCount}</p>
            </div>
          </div>
        )}
        {reporte && reporte.rankingItems.length > 0 && (
          <>
            <p className="text-xs tracking-widest2 uppercase text-gold mb-3">Más vendidos</p>
            <ol className="space-y-2 mb-6">
              {reporte.rankingItems.map((r, i) => (
                <li key={r.itemId} className="flex items-center justify-between border-b border-border py-2 text-sm">
                  <span><span className="text-textMuted mr-2">{String(i + 1).padStart(2, '0')}</span>{r.nombre} ({r.cantidad})</span>
                  <span className="text-gold">S/ {r.ingreso.toFixed(2)}</span>
                </li>
              ))}
            </ol>
          </>
        )}
      </div>

      <div>
        <h2 className="text-xs tracking-widest2 uppercase text-gold mb-4">Historial reciente</h2>
        {cargandoVentas && <p className="text-textSecondary text-sm">Cargando…</p>}
        {!cargandoVentas && (!ventas || ventas.length === 0) && <p className="text-textSecondary text-sm">Aún no hay ventas registradas.</p>}
        {ventas && ventas.length > 0 && (
          <ul className="space-y-2">
            {ventas.map((v) => (
              <li key={v.id} className="border border-border p-3 text-sm flex flex-wrap items-center justify-between gap-2">
                <span className="text-textSecondary">
                  {new Date(v.createdAt).toLocaleString('es-PE', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'America/Lima' })}
                  {' — '}
                  {v.lineas.map((l) => `${l.cantidad}× ${l.itemNombre}`).join(', ')}
                </span>
                <span className="text-gold whitespace-nowrap">S/ {v.montoTotal.toFixed(2)} · {v.metodoPago}</span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </>
  );
}

export function AdminInventarioPage() {
  const [tab, setTab] = useState<'inventario' | 'ventas'>('inventario');

  return (
    <main className="mx-auto max-w-4xl px-8 py-10">
      <h1 className="font-display text-2xl mb-6">Inventario</h1>

      <div className="flex border border-border mb-8 w-fit">
        <button
          onClick={() => setTab('inventario')}
          className={`px-4 py-2 text-sm ${tab === 'inventario' ? 'bg-accent text-textPrimary' : 'text-textSecondary hover:text-textPrimary'}`}
        >
          Inventario
        </button>
        <button
          onClick={() => setTab('ventas')}
          className={`px-4 py-2 text-sm ${tab === 'ventas' ? 'bg-accent text-textPrimary' : 'text-textSecondary hover:text-textPrimary'}`}
        >
          Ventas
        </button>
      </div>

      {tab === 'inventario' ? <TabInventario /> : <TabVentas />}
    </main>
  );
}
