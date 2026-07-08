import { Router } from 'express';
import { z } from 'zod';
import Busboy from 'busboy';
import { requireAdmin, type AdminRequest } from '../../../infrastructure/auth/requireAdmin';
import { registrarAuditoria } from '../../../infrastructure/auditoria/registrarAuditoria';
import {
  ListarCatalogoAdminUseCase,
  CrearTipoMesaUseCase,
  EditarTipoMesaUseCase,
  EliminarTipoMesaUseCase,
  ReordenarTipoMesaUseCase,
} from '../../../application/usecases/mesas/catalogo.usecase';
import { tipoMesaInputSchema, IMAGEN_MAX_BYTES, IMAGEN_MIME_PERMITIDOS } from '../schemas/catalogo.schema';
import { RecursoNoEncontradoError, ReservaConAsociacionesError } from '../../../domain/errors';
import { FirebaseStorageAdapter } from '../../../infrastructure/storage/FirebaseStorageAdapter';

export const mesasAdminRouter = Router();
mesasAdminRouter.use(requireAdmin);

mesasAdminRouter.get('/admin/mesas', async (_req, res) => {
  const data = await new ListarCatalogoAdminUseCase().execute();
  res.status(200).json({ data });
});

mesasAdminRouter.post('/admin/mesas', async (req: AdminRequest, res) => {
  const parsed = tipoMesaInputSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]!.message });
    return;
  }
  const creado = await new CrearTipoMesaUseCase().execute(parsed.data);
  registrarAuditoria({ adminUid: req.admin!.uid, adminEmail: req.admin!.email, accion: 'MESA_CREADA', recursoTipo: 'mesa', recursoId: creado.id, detalle: creado.nombre });
  res.status(201).json(creado);
});

mesasAdminRouter.put('/admin/mesas/:id', async (req: AdminRequest, res) => {
  const parsed = tipoMesaInputSchema.partial().safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]!.message });
    return;
  }
  try {
    const actualizado = await new EditarTipoMesaUseCase().execute(req.params.id!, parsed.data);
    registrarAuditoria({ adminUid: req.admin!.uid, adminEmail: req.admin!.email, accion: 'MESA_EDITADA', recursoTipo: 'mesa', recursoId: req.params.id! });
    res.status(200).json(actualizado);
  } catch (err) {
    if (err instanceof RecursoNoEncontradoError) res.status(404).json({ error: err.message });
    else res.status(500).json({ error: 'Error interno al editar el tipo de mesa' });
  }
});

mesasAdminRouter.delete('/admin/mesas/:id', async (req: AdminRequest, res) => {
  try {
    const resultado = await new EliminarTipoMesaUseCase().execute(req.params.id!);
    registrarAuditoria({ adminUid: req.admin!.uid, adminEmail: req.admin!.email, accion: 'MESA_ELIMINADA', recursoTipo: 'mesa', recursoId: req.params.id! });
    res.status(200).json(resultado);
  } catch (err) {
    if (err instanceof ReservaConAsociacionesError) res.status(409).json({ error: err.message });
    else if (err instanceof RecursoNoEncontradoError) res.status(404).json({ error: err.message });
    else res.status(500).json({ error: 'Error interno al eliminar el tipo de mesa' });
  }
});

const reordenarSchema = z.object({ direccion: z.enum(['arriba', 'abajo']) });

mesasAdminRouter.patch('/admin/mesas/:id/orden', async (req, res) => {
  const parsed = reordenarSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Dirección inválida' });
    return;
  }
  try {
    const resultado = await new ReordenarTipoMesaUseCase().execute(req.params.id!, parsed.data.direccion);
    res.status(200).json(resultado);
  } catch (err) {
    if (err instanceof RecursoNoEncontradoError) res.status(404).json({ error: err.message });
    else res.status(500).json({ error: 'Error interno al reordenar el catálogo' });
  }
});

mesasAdminRouter.post('/admin/mesas/upload-foto', (req: AdminRequest & { rawBody?: Buffer }, res) => {
  const busboy = Busboy({ headers: req.headers, limits: { fileSize: IMAGEN_MAX_BYTES } });
  let buffer: Buffer | undefined;
  let mime: string | undefined;
  let archivoDemasiadoGrande = false;

  busboy.on('file', (name, stream, info) => {
    if (name !== 'foto' || !IMAGEN_MIME_PERMITIDOS.includes(info.mimeType)) {
      stream.resume();
      return;
    }
    mime = info.mimeType;
    const chunks: Buffer[] = [];
    stream.on('data', (chunk: Buffer) => chunks.push(chunk));
    stream.on('limit', () => {
      archivoDemasiadoGrande = true;
    });
    stream.on('end', () => {
      buffer = Buffer.concat(chunks);
    });
  });

  busboy.on('finish', () => {
    void (async () => {
      if (archivoDemasiadoGrande) {
        res.status(400).json({ error: 'La imagen supera el tamaño máximo de 5MB' });
        return;
      }
      if (!buffer || !mime) {
        res.status(400).json({ error: 'Sube una imagen JPG o PNG en el campo "foto"' });
        return;
      }
      const url = await new FirebaseStorageAdapter().subirImagenCatalogo({ buffer, mime });
      res.status(201).json({ url });
    })();
  });

  // req.rawBody: Cloud Functions ya bufferiza el body completo antes de que el handler corra,
  // así que volver a leer req como stream (req.pipe) trunca la petición ("Unexpected end of form").
  if (req.rawBody) busboy.end(req.rawBody);
  else req.pipe(busboy);
});
