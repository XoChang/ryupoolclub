import { Navigate, Outlet } from 'react-router-dom';
import { useAdminAuthStore } from '../stores/adminAuth.store';

export function RequireAdminAuth() {
  const { admin, cargando } = useAdminAuthStore();

  if (cargando) {
    return (
      <div role="status" aria-busy="true" className="p-8 text-textSecondary">
        Verificando sesión…
      </div>
    );
  }

  if (!admin) return <Navigate to="/admin/login" replace />;

  return <Outlet />;
}
