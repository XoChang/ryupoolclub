import { Router } from 'express';
import { z } from 'zod';
import { requireAdmin, type AdminRequest } from '../../../infrastructure/auth/requireAdmin';
import {
  ListarClientesUseCase,
  ObtenerFichaClienteUseCase,
  ActualizarMetaClienteUseCase,
} from '../../../application/usecases/clientes/gestionarClientes.usecase';
import { registrarAuditoria } from '../../../infrastructure/auditoria/registrarAuditoria';

export const clientesAdminRouter = Router();
clientesAdminRouter.use(requireAdmin);

clientesAdminRouter.get('/admin/clientes', async (req, res) => {
  const busqueda = typeof req.query.busqueda === 'string' ? req.query.busqueda : undefined;
  const data = await new ListarClientesUseCase().execute(busqueda);
  res.status(200).json({ data });
});

clientesAdminRouter.get('/admin/clientes/:telefono', async (req, res) => {
  const ficha = await new ObtenerFichaClienteUseCase().execute(req.params.telefono!);
  res.status(200).json(ficha);
});

const metaSchema = z.object({ vip: z.boolean().optional(), notas: z.string().max(500).optional() });

clientesAdminRouter.patch('/admin/clientes/:telefono/meta', async (req: AdminRequest, res) => {
  const parsed = metaSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Datos inválidos' });
    return;
  }
  const resultado = await new ActualizarMetaClienteUseCase().execute(req.params.telefono!, parsed.data);
  registrarAuditoria({ adminUid: req.admin!.uid, adminEmail: req.admin!.email, accion: 'CLIENTE_META_ACTUALIZADA', recursoTipo: 'cliente', recursoId: req.params.telefono! });
  res.status(200).json(resultado);
});
