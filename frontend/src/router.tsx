import { lazy, Suspense } from 'react';
import { createBrowserRouter, RouterProvider } from 'react-router-dom';
import { LandingPage } from './pages/public/LandingPage';
import { CatalogoPage } from './pages/public/CatalogoPage';
import { AdminLoginPage } from './pages/admin/AdminLoginPage';
import { RequireAdminAuth } from './components/RequireAdminAuth';
import { PublicLayout } from './components/PublicLayout';

// El panel admin se carga en un chunk separado: el bundle público no lo incluye (ADR-003 en 03-analysis.md)
const AdminLayout = lazy(() => import('./components/AdminLayout').then((m) => ({ default: m.AdminLayout })));
const AdminDashboardPage = lazy(() =>
  import('./pages/admin/AdminDashboardPage').then((m) => ({ default: m.AdminDashboardPage })),
);
const AdminMesasPage = lazy(() => import('./pages/admin/AdminMesasPage').then((m) => ({ default: m.AdminMesasPage })));
const AdminReportesPage = lazy(() =>
  import('./pages/admin/AdminReportesPage').then((m) => ({ default: m.AdminReportesPage })),
);
const AdminWalkInsPage = lazy(() => import('./pages/admin/AdminWalkInsPage').then((m) => ({ default: m.AdminWalkInsPage })));
const AdminClientesPage = lazy(() =>
  import('./pages/admin/AdminClientesPage').then((m) => ({ default: m.AdminClientesPage })),
);
const AdminAuditoriaPage = lazy(() =>
  import('./pages/admin/AdminAuditoriaPage').then((m) => ({ default: m.AdminAuditoriaPage })),
);
const AdminInventarioPage = lazy(() =>
  import('./pages/admin/AdminInventarioPage').then((m) => ({ default: m.AdminInventarioPage })),
);

function AdminSuspense({ children }: { children: React.ReactNode }) {
  return <Suspense fallback={<div role="status" aria-busy="true">Cargando panel…</div>}>{children}</Suspense>;
}

const router = createBrowserRouter([
  {
    element: <PublicLayout />,
    children: [
      { path: '/', element: <LandingPage /> },
      { path: '/mesas', element: <CatalogoPage /> },
    ],
  },
  { path: '/admin/login', element: <AdminLoginPage /> },
  {
    element: <RequireAdminAuth />,
    children: [
      {
        element: (
          <AdminSuspense>
            <AdminLayout />
          </AdminSuspense>
        ),
        children: [
          { path: '/admin', element: <AdminDashboardPage /> },
          { path: '/admin/mesas', element: <AdminMesasPage /> },
          { path: '/admin/reportes', element: <AdminReportesPage /> },
          { path: '/admin/walkins', element: <AdminWalkInsPage /> },
          { path: '/admin/clientes', element: <AdminClientesPage /> },
          { path: '/admin/auditoria', element: <AdminAuditoriaPage /> },
          { path: '/admin/inventario', element: <AdminInventarioPage /> },
        ],
      },
    ],
  },
]);

export function AppRouter() {
  return <RouterProvider router={router} />;
}
