import { Router } from 'express';
import { ListarCatalogoPublicoUseCase } from '../../../application/usecases/mesas/catalogo.usecase';

export const mesasPublicRouter = Router();
const useCase = new ListarCatalogoPublicoUseCase();

mesasPublicRouter.get('/mesas', async (_req, res) => {
  try {
    const data = await useCase.execute();
    res.status(200).json({ data });
  } catch (err) {
    console.error('Error listando catálogo público', err, { requestId: _req.headers['x-request-id'] });
    res.status(500).json({ error: 'Error interno al listar el catálogo' });
  }
});
