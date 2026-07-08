import { randomUUID } from 'crypto';
import { getStorage } from 'firebase-admin/storage';
import type { StorageAdapter, SubirImagenInput } from '../../application/ports/StorageAdapter';

/**
 * Bucket dedicado a RYU POOL CLUB dentro del proyecto compartido `portfolio-jasc`.
 * Nunca usar el bucket por defecto del proyecto: ese ya lo usa el portafolio del dueño.
 */
export const RYUPOOLCLUB_BUCKET_NAME = 'portfolio-jasc-ryupoolclub';

export class FirebaseStorageAdapter implements StorageAdapter {
  async subirImagenCatalogo({ buffer, mime }: SubirImagenInput): Promise<string> {
    const extension = mime === 'image/png' ? 'png' : 'jpg';
    const path = `catalogo/${randomUUID()}.${extension}`;
    const bucket = getStorage().bucket(RYUPOOLCLUB_BUCKET_NAME);
    const file = bucket.file(path);
    const token = randomUUID();

    // catalogo/** es de lectura pública (ver storage.rules) — se genera un token de descarga
    // estable para armar una URL permanente, en vez de una URL firmada que expiraría.
    await file.save(buffer, { metadata: { contentType: mime, metadata: { firebaseStorageDownloadTokens: token } } });

    return `https://firebasestorage.googleapis.com/v0/b/${bucket.name}/o/${encodeURIComponent(path)}?alt=media&token=${token}`;
  }
}
