import { Router } from 'express';
import { ListarAccesoriosPublicoUseCase } from '../../../application/usecases/inventario/gestionarInventario.usecase';

export const accesoriosPublicRouter = Router();
const useCase = new ListarAccesoriosPublicoUseCase();

accesoriosPublicRouter.get('/accesorios', async (_req, res) => {
  try {
    const data = await useCase.execute();
    res.status(200).json({ data });
  } catch (err) {
    console.error('Error listando accesorios público', err, { requestId: _req.headers['x-request-id'] });
    res.status(500).json({ error: 'Error interno al listar los accesorios' });
  }
});
