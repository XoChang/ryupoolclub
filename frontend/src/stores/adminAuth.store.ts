import { create } from 'zustand';
import { onAuthStateChanged, type User } from 'firebase/auth';
import { firebaseAuth } from '../lib/firebase';

interface AdminAuthState {
  admin: { uid: string; email: string } | null;
  cargando: boolean;
  firebaseConfigurado: boolean;
}

export const useAdminAuthStore = create<AdminAuthState>(() => ({
  admin: null,
  cargando: firebaseAuth !== null,
  firebaseConfigurado: firebaseAuth !== null,
}));

if (firebaseAuth) {
  onAuthStateChanged(firebaseAuth, (user: User | null) => {
    useAdminAuthStore.setState({
      admin: user ? { uid: user.uid, email: user.email ?? '' } : null,
      cargando: false,
    });
  });
}
