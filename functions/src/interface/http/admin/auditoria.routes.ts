import { Router } from 'express';
import { z } from 'zod';
import { requireAdmin } from '../../../infrastructure/auth/requireAdmin';
import { getDb } from '../../../infrastructure/firestore/db';

export const auditoriaAdminRouter = Router();
auditoriaAdminRouter.use(requireAdmin);

const querySchema = z.object({
  accion: z.string().optional(),
  limit: z.coerce.number().int().min(1).max(200).default(100),
});

auditoriaAdminRouter.get('/admin/auditoria', async (req, res) => {
  const parsed = querySchema.safeParse(req.query);
  if (!parsed.success) {
    res.status(400).json({ error: 'Parámetros inválidos' });
    return;
  }

  // Sin orderBy en Firestore (evita índice compuesto si se agrega el filtro `accion`):
  // se trae un lote acotado y se ordena/filtra en memoria — solo-lectura, bajo volumen.
  const snap = await getDb().collection('auditLog').limit(500).get();
  let registros = snap.docs.map((doc) => {
    const d = doc.data();
    return {
      id: doc.id,
      adminEmail: d.adminEmail as string | null,
      accion: d.accion as string,
      recursoTipo: d.recursoTipo as string,
      recursoId: d.recursoId as string,
      detalle: d.detalle as string | null,
      createdAt: (d.createdAt as FirebaseFirestore.Timestamp).toDate().toISOString(),
    };
  });

  if (parsed.data.accion) registros = registros.filter((r) => r.accion === parsed.data.accion);
  registros.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  registros = registros.slice(0, parsed.data.limit);

  res.status(200).json({ data: registros });
});
