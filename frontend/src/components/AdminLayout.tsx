import { Link, Outlet, useLocation } from 'react-router-dom';
import { signOut } from 'firebase/auth';
import { firebaseAuth } from '../lib/firebase';
import { useAdminAuthStore } from '../stores/adminAuth.store';
import { SealMark } from './SealMark';

const NAV_ITEMS = [
  { to: '/admin', label: 'Dashboard' },
  { to: '/admin/walkins', label: 'Tiempo en vivo' },
  { to: '/admin/mesas', label: 'Catálogo' },
  { to: '/admin/clientes', label: 'Clientes' },
  { to: '/admin/reportes', label: 'Reportes' },
  { to: '/admin/auditoria', label: 'Auditoría' },
  { to: '/admin/inventario', label: 'Inventario' },
];

export function AdminLayout() {
  const location = useLocation();
  const admin = useAdminAuthStore((s) => s.admin);

  return (
    <div className="min-h-screen">
      <header className="border-b border-border">
        <div className="mx-auto max-w-6xl px-8 py-4 flex items-center justify-between gap-6 flex-wrap">
          <div className="flex items-center gap-3">
            <SealMark size={30} />
            <span className="font-display text-base">RYU POOL CLUB</span>
          </div>
          <nav aria-label="Navegación del panel" className="flex items-center gap-5 text-sm">
            {NAV_ITEMS.map((item) => {
              const activo = location.pathname === item.to;
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  aria-current={activo ? 'page' : undefined}
                  className={`relative pb-1 transition-colors ${
                    activo ? 'text-gold' : 'text-textSecondary hover:text-textPrimary'
                  }`}
                >
                  {item.label}
                  {activo && <span className="absolute -bottom-[1px] left-0 right-0 h-px bg-gold" />}
                </Link>
              );
            })}
          </nav>
          <div className="flex items-center gap-4 text-sm text-textSecondary">
            {admin?.email && <span>{admin.email}</span>}
            <button
              onClick={() => firebaseAuth && signOut(firebaseAuth)}
              className="border border-border px-3 py-1.5 hover:border-borderStrong hover:text-textPrimary transition-colors"
            >
              Cerrar sesión
            </button>
          </div>
        </div>
      </header>
      <Outlet />
    </div>
  );
}
