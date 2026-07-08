import { Router } from 'express';
import { z } from 'zod';
import { requireAdmin } from '../../../infrastructure/auth/requireAdmin';
import { ObtenerMetricasUseCase } from '../../../application/usecases/dashboard/obtenerMetricas.usecase';
import { ObtenerCierreCajaUseCase, ObtenerComparativoPeriodosUseCase } from '../../../application/usecases/reportes/reportesFinancieros.usecase';

export const dashboardAdminRouter = Router();
dashboardAdminRouter.use(requireAdmin);

const rangoSchema = z.enum(['dia', 'semana', 'mes']).default('dia');

dashboardAdminRouter.get('/admin/dashboard', async (req, res) => {
  const rango = rangoSchema.parse(req.query.rango);
  const metricas = await new ObtenerMetricasUseCase().execute(rango);
  res.status(200).json(metricas);
});

const rangoFechasSchema = z.object({ desde: z.string(), hasta: z.string() });

dashboardAdminRouter.get('/admin/reportes/cierre-caja', async (req, res) => {
  const parsed = rangoFechasSchema.safeParse(req.query);
  if (!parsed.success) {
    res.status(400).json({ error: 'Rango de fechas inválido' });
    return;
  }
  const cierre = await new ObtenerCierreCajaUseCase().execute(new Date(parsed.data.desde), new Date(parsed.data.hasta));
  res.status(200).json(cierre);
});

dashboardAdminRouter.get('/admin/reportes/comparativo', async (_req, res) => {
  const comparativo = await new ObtenerComparativoPeriodosUseCase().execute();
  res.status(200).json(comparativo);
});
