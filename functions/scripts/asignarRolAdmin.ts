/**
 * Uso: tsx scripts/asignarRolAdmin.ts <email>
 * Requiere GOOGLE_APPLICATION_CREDENTIALS apuntando a una service account con permisos de Admin SDK,
 * o ejecutarse con `firebase emulators:exec` contra el emulador de Auth en local.
 */
import { initializeApp } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';

async function main() {
  const email = process.argv[2];
  if (!email) {
    console.error('Uso: tsx scripts/asignarRolAdmin.ts <email>');
    process.exit(1);
  }

  initializeApp();
  const auth = getAuth();
  const user = await auth.getUserByEmail(email);
  await auth.setCustomUserClaims(user.uid, { rol: 'admin' });
  console.log(`Custom claim rol=admin asignado a ${email} (uid: ${user.uid})`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
