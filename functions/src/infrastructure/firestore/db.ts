import { getFirestore, type Firestore } from 'firebase-admin/firestore';

/**
 * El proyecto Firebase (`portfolio-jasc`) ya aloja el portafolio del dueño con su propia base
 * `(default)`. RYU POOL CLUB usa una base Firestore con nombre propio para no compartir ni
 * sobrescribir las reglas/datos del portafolio (ver ryupoolclub/README.md).
 */
export const RYUPOOLCLUB_DATABASE_ID = 'ryupoolclub';

let dbInstance: Firestore | undefined;

export function getDb(): Firestore {
  if (!dbInstance) dbInstance = getFirestore(RYUPOOLCLUB_DATABASE_ID);
  return dbInstance;
}
