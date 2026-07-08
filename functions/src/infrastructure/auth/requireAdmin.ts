import { getAuth } from 'firebase-admin/auth';
import type { NextFunction, Request, Response } from 'express';

export interface AdminRequest extends Request {
  admin?: { uid: string; email: string | undefined };
}

export async function requireAdmin(req: AdminRequest, res: Response, next: NextFunction): Promise<void> {
  const header = req.headers.authorization;
  if (!header?.startsWith('Bearer ')) {
    res.status(401).json({ error: 'No autenticado' });
    return;
  }

  try {
    const decoded = await getAuth().verifyIdToken(header.slice(7));
    if (decoded.rol !== 'admin') {
      res.status(403).json({ error: 'No autorizado' });
      return;
    }
    req.admin = { uid: decoded.uid, email: decoded.email };
    next();
  } catch {
    res.status(401).json({ error: 'Token inválido o expirado' });
  }
}
