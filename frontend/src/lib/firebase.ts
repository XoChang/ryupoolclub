import { initializeApp } from 'firebase/app';
import { getAuth, type Auth } from 'firebase/auth';

export const firebaseApp = initializeApp({
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
});

// getAuth() valida el apiKey de inmediato y lanza si es inválido/vacío. Sin esta guarda, el sitio
// público entero se cae solo porque el proyecto Firebase real todavía no está configurado
// (ver ryupoolclub/README.md, paso 1). El panel admin sí necesita una config real para funcionar.
export const firebaseAuth: Auth | null = (() => {
  try {
    return getAuth(firebaseApp);
  } catch {
    console.warn('Firebase Authentication no está configurado (VITE_FIREBASE_* vacíos). El login admin no funcionará hasta que completes frontend/.env — ver README.');
    return null;
  }
})();
