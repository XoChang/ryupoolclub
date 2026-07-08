import { Router } from 'express';
import { z } from 'zod';
import { requireAdmin, type AdminRequest } from '../../../infrastructure/auth/requireAdmin';
import { IniciarSesionUseCase, DetenerSesionUseCase, ObtenerEstadoMesasUseCase } from '../../../application/usecases/sesiones/gestionarSesionEnVivo.usecase';
import { MesaNoDisponibleError, RecursoNoEncontradoError, EstadoInvalidoError } from '../../../domain/errors';
import { registrarAuditoria } from '../../../infrastructure/auditoria/registrarAuditoria';

const detenerSchema = z.object({ metodoPago: z.enum(['YAPE', 'EFECTIVO', 'OTRO']).default('EFECTIVO') });

export const sesionesAdminRouter = Router();
sesionesAdminRouter.use(requireAdmin);

sesionesAdminRouter.get('/admin/mesas/estado-en-vivo', async (_req, res) => {
  const estado = await new ObtenerEstadoMesasUseCase().execute();
  res.status(200).json({ data: estado });
});

sesionesAdminRouter.post('/admin/mesas/:id/sesion/iniciar', async (req: AdminRequest, res) => {
  try {
    const resultado = await new IniciarSesionUseCase().execute(req.params.id!);
    registrarAuditoria({ adminUid: req.admin!.uid, adminEmail: req.admin!.email, accion: 'SESION_INICIADA', recursoTipo: 'sesion', recursoId: resultado.id });
    res.status(201).json(resultado);
  } catch (err) {
    if (err instanceof RecursoNoEncontradoError) res.status(404).json({ error: err.message });
    else if (err instanceof MesaNoDisponibleError) res.status(409).json({ error: err.message });
    else res.status(500).json({ error: 'Error interno al iniciar la sesión' });
  }
});

sesionesAdminRouter.patch('/admin/sesiones/:id/detener', async (req: AdminRequest, res) => {
  const parsed = detenerSchema.safeParse(req.body ?? {});
  if (!parsed.success) {
    res.status(400).json({ error: 'Método de pago inválido' });
    return;
  }
  try {
    const resultado = await new DetenerSesionUseCase().execute(req.params.id!, parsed.data.metodoPago);
    registrarAuditoria({
      adminUid: req.admin!.uid,
      adminEmail: req.admin!.email,
      accion: 'SESION_DETENIDA',
      recursoTipo: 'sesion',
      recursoId: req.params.id!,
      detalle: `S/ ${resultado.montoTotal.toFixed(2)} (${parsed.data.metodoPago})`,
    });
    res.status(200).json(resultado);
  } catch (err) {
    if (err instanceof RecursoNoEncontradoError) res.status(404).json({ error: err.message });
    else if (err instanceof EstadoInvalidoError) res.status(400).json({ error: err.message });
    else res.status(500).json({ error: 'Error interno al detener la sesión' });
  }
});
