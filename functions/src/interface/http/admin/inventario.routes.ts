import { Router } from 'express';
import { z } from 'zod';
import { requireAdmin, type AdminRequest } from '../../../infrastructure/auth/requireAdmin';
import {
  ListarInventarioUseCase,
  CrearItemInventarioUseCase,
  EditarItemInventarioUseCase,
  EliminarItemInventarioUseCase,
  RegistrarMovimientoInventarioUseCase,
  ListarMovimientosInventarioUseCase,
} from '../../../application/usecases/inventario/gestionarInventario.usecase';
import {
  RegistrarVentaUseCase,
  ListarVentasUseCase,
  ObtenerReporteVentasUseCase,
} from '../../../application/usecases/inventario/registrarVenta.usecase';
import { RecursoNoEncontradoError, EstadoInvalidoError } from '../../../domain/errors';
import { registrarAuditoria } from '../../../infrastructure/auditoria/registrarAuditoria';

export const inventarioAdminRouter = Router();
inventarioAdminRouter.use(requireAdmin);

const itemInputSchema = z.object({
  nombre: z.string().trim().min(1).max(80),
  unidad: z.string().trim().min(1).max(20),
  cantidadActual: z.coerce.number().min(0),
  stockMinimo: z.coerce.number().min(0),
  precioVenta: z.coerce.number().min(0),
  descripcion: z.string().trim().max(300).default(''),
  fotoUrl: z.string().trim().url().nullable().default(null),
  visiblePublico: z.boolean().default(false),
});

inventarioAdminRouter.get('/admin/inventario', async (_req, res) => {
  const data = await new ListarInventarioUseCase().execute();
  res.status(200).json({ data });
});

inventarioAdminRouter.post('/admin/inventario', async (req: AdminRequest, res) => {
  const parsed = itemInputSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]!.message });
    return;
  }
  const creado = await new CrearItemInventarioUseCase().execute(parsed.data);
  registrarAuditoria({ adminUid: req.admin!.uid, adminEmail: req.admin!.email, accion: 'INVENTARIO_ITEM_CREADO', recursoTipo: 'inventario', recursoId: creado.id, detalle: creado.nombre });
  res.status(201).json(creado);
});

inventarioAdminRouter.put('/admin/inventario/:id', async (req: AdminRequest, res) => {
  const parsed = itemInputSchema.partial().safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]!.message });
    return;
  }
  try {
    const actualizado = await new EditarItemInventarioUseCase().execute(req.params.id!, parsed.data);
    registrarAuditoria({ adminUid: req.admin!.uid, adminEmail: req.admin!.email, accion: 'INVENTARIO_ITEM_EDITADO', recursoTipo: 'inventario', recursoId: req.params.id! });
    res.status(200).json(actualizado);
  } catch (err) {
    if (err instanceof RecursoNoEncontradoError) res.status(404).json({ error: err.message });
    else res.status(500).json({ error: 'Error interno al editar el ítem' });
  }
});

inventarioAdminRouter.delete('/admin/inventario/:id', async (req: AdminRequest, res) => {
  try {
    const resultado = await new EliminarItemInventarioUseCase().execute(req.params.id!);
    registrarAuditoria({ adminUid: req.admin!.uid, adminEmail: req.admin!.email, accion: 'INVENTARIO_ITEM_ELIMINADO', recursoTipo: 'inventario', recursoId: req.params.id! });
    res.status(200).json(resultado);
  } catch (err) {
    if (err instanceof RecursoNoEncontradoError) res.status(404).json({ error: err.message });
    else res.status(500).json({ error: 'Error interno al eliminar el ítem' });
  }
});

const movimientoSchema = z.object({
  tipo: z.enum(['ENTRADA', 'SALIDA']),
  cantidad: z.coerce.number().positive(),
  motivo: z.string().trim().max(200).optional(),
});

inventarioAdminRouter.post('/admin/inventario/:id/movimiento', async (req: AdminRequest, res) => {
  const parsed = movimientoSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]!.message });
    return;
  }
  try {
    const resultado = await new RegistrarMovimientoInventarioUseCase().execute(
      req.params.id!,
      parsed.data.tipo,
      parsed.data.cantidad,
      parsed.data.motivo,
      req.admin!.uid,
    );
    registrarAuditoria({
      adminUid: req.admin!.uid,
      adminEmail: req.admin!.email,
      accion: parsed.data.tipo === 'ENTRADA' ? 'INVENTARIO_ENTRADA' : 'INVENTARIO_SALIDA',
      recursoTipo: 'inventario',
      recursoId: req.params.id!,
      detalle: `${parsed.data.cantidad} ${parsed.data.motivo ?? ''}`.trim(),
    });
    res.status(201).json(resultado);
  } catch (err) {
    if (err instanceof RecursoNoEncontradoError) res.status(404).json({ error: err.message });
    else if (err instanceof EstadoInvalidoError) res.status(400).json({ error: err.message });
    else res.status(500).json({ error: 'Error interno al registrar el movimiento' });
  }
});

inventarioAdminRouter.get('/admin/inventario/:id/movimientos', async (req, res) => {
  const data = await new ListarMovimientosInventarioUseCase().execute(req.params.id);
  res.status(200).json({ data });
});

const lineaVentaSchema = z.object({ itemId: z.string().min(1), cantidad: z.coerce.number().int().positive() });
const ventaSchema = z.object({
  lineas: z.array(lineaVentaSchema).min(1),
  metodoPago: z.enum(['YAPE', 'EFECTIVO', 'OTRO']),
});

// Rutas de venta montadas bajo /admin/inventario porque cada venta descuenta stock
// del mismo inventario (ver RegistrarVentaUseCase) — no es un módulo separado en Firestore.
inventarioAdminRouter.post('/admin/inventario/ventas', async (req: AdminRequest, res) => {
  const parsed = ventaSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]!.message });
    return;
  }
  try {
    const resultado = await new RegistrarVentaUseCase().execute(parsed.data.lineas, parsed.data.metodoPago, req.admin!.uid);
    registrarAuditoria({
      adminUid: req.admin!.uid,
      adminEmail: req.admin!.email,
      accion: 'VENTA_REGISTRADA',
      recursoTipo: 'inventario',
      recursoId: resultado.id,
      detalle: `S/ ${resultado.montoTotal.toFixed(2)} (${resultado.lineas.length} ítem${resultado.lineas.length > 1 ? 's' : ''})`,
    });
    res.status(201).json(resultado);
  } catch (err) {
    if (err instanceof RecursoNoEncontradoError) res.status(404).json({ error: err.message });
    else if (err instanceof EstadoInvalidoError) res.status(400).json({ error: err.message });
    else res.status(500).json({ error: 'Error interno al registrar la venta' });
  }
});

inventarioAdminRouter.get('/admin/inventario/ventas', async (_req, res) => {
  const data = await new ListarVentasUseCase().execute();
  res.status(200).json({ data });
});

const rangoVentasSchema = z.object({ desde: z.string(), hasta: z.string() });

inventarioAdminRouter.get('/admin/inventario/ventas/reporte', async (req, res) => {
  const parsed = rangoVentasSchema.safeParse(req.query);
  if (!parsed.success) {
    res.status(400).json({ error: 'Rango de fechas inválido' });
    return;
  }
  const reporte = await new ObtenerReporteVentasUseCase().execute(new Date(parsed.data.desde), new Date(parsed.data.hasta));
  res.status(200).json(reporte);
});
