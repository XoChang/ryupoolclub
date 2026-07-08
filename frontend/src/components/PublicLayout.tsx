import { Link, Outlet, useLocation } from 'react-router-dom';
import { SealMark } from './SealMark';
import { WhatsAppButton } from './WhatsAppButton';

const NAV_ITEMS = [
  { to: '/', label: 'Inicio' },
  { to: '/mesas', label: 'Mesas' },
];

export function PublicLayout() {
  const location = useLocation();

  return (
    <div className="min-h-screen flex flex-col bg-radial-vignette">
      <header className="border-b border-border">
        <div className="mx-auto max-w-5xl px-6 py-5 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-3 group">
            <SealMark size={34} />
            <span className="font-display text-lg tracking-wideish text-textPrimary group-hover:text-gold transition-colors">
              RYU POOL CLUB
            </span>
          </Link>
          <nav aria-label="Navegación principal" className="flex items-center gap-6 text-sm">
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
        </div>
      </header>

      <main className="flex-1">
        <Outlet />
      </main>

      <footer className="border-t border-border mt-16">
        <div className="mx-auto max-w-5xl px-6 py-8 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-textMuted tracking-wideish">
          <p>© {new Date().getFullYear()} RYU POOL CLUB — Todos los derechos reservados</p>
          <p>Todos los días · 12:00 – 00:00</p>
        </div>
      </footer>

      <WhatsAppButton variant="floating" />
    </div>
  );
}
