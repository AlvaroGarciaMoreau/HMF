import { NavLink } from 'react-router-dom';
import { BarChart3, CalendarDays, LogOut, ShieldCheck } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

const NAV_ITEMS = [
  { to: '/', label: 'Calendario', icon: CalendarDays, end: true },
  { to: '/estadisticas', label: 'Estadísticas', icon: BarChart3, end: false },
];

export function Navbar({ children }) {
  const { user, logout, useEmulators } = useAuth();

  return (
    <div className="min-h-dvh bg-slate-50 text-slate-900 flex flex-col lg:flex-row">
      <a href="#main-content" className="skip-link">
        Saltar al contenido principal
      </a>

      {/* Barra superior en móvil */}
      <header className="lg:hidden sticky top-0 z-20 bg-white/95 backdrop-blur border-b border-slate-200 px-4 py-3 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-9 h-9 rounded-xl bg-indigo-600 text-white flex items-center justify-center shrink-0 shadow-xs">
            <CalendarDays className="w-5 h-5" aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <span className="block text-base font-bold tracking-tight text-slate-900 leading-tight">
              HMFK
            </span>
            <span className="block text-[11px] text-slate-500 truncate">{user?.email}</span>
          </div>
        </div>

        <button
          type="button"
          onClick={logout}
          aria-label="Cerrar sesión"
          className="inline-flex items-center gap-1.5 min-h-10 px-3 rounded-xl border border-slate-200 text-xs font-medium text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
        >
          <LogOut className="w-4 h-4" aria-hidden="true" />
          <span>Salir</span>
        </button>
      </header>

      {/* Sidebar en escritorio */}
      <aside className="hidden lg:flex lg:flex-col lg:w-64 lg:shrink-0 bg-white border-r border-slate-200 sticky top-0 h-dvh p-5 justify-between">
        <div>
          <div className="flex items-center gap-3 px-2 mb-7">
            <div className="w-10 h-10 rounded-xl bg-indigo-600 text-white flex items-center justify-center shadow-sm">
              <CalendarDays className="w-5 h-5" aria-hidden="true" />
            </div>
            <div>
              <span className="block text-lg font-bold tracking-tight text-slate-900 leading-none">
                HMFK
              </span>
              <span className="block text-xs text-slate-500 mt-1">Registro personal</span>
            </div>
          </div>

          <nav aria-label="Principal" className="space-y-1.5">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  className={({ isActive }) =>
                    `flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-semibold transition-colors border ${
                      isActive
                        ? 'bg-indigo-50 text-indigo-700 border-indigo-200'
                        : 'text-slate-600 border-transparent hover:bg-slate-100 hover:text-slate-900'
                    }`
                  }
                >
                  <Icon className="w-5 h-5 shrink-0" aria-hidden="true" />
                  <span>{item.label}</span>
                </NavLink>
              );
            })}
          </nav>
        </div>

        <div className="pt-4 border-t border-slate-100 space-y-3">
          {useEmulators && (
            <div className="rounded-xl bg-indigo-50 border border-indigo-100 px-3 py-2 text-xs text-indigo-700 font-medium">
              Entorno local (Emulador)
            </div>
          )}

          <div className="px-2">
            <div className="flex items-center gap-1.5 text-xs font-medium text-emerald-700">
              <ShieldCheck className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>Cuenta verificada</span>
            </div>
            <p className="mt-0.5 text-xs text-slate-500 truncate" title={user?.email || ''}>
              {user?.email}
            </p>
          </div>

          <button
            type="button"
            onClick={logout}
            className="w-full min-h-11 flex items-center gap-2.5 px-3.5 py-2 rounded-xl text-sm font-medium text-slate-600 hover:text-red-700 hover:bg-red-50 transition-colors cursor-pointer"
          >
            <LogOut className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>Cerrar sesión</span>
          </button>
        </div>
      </aside>

      {/* Contenido principal */}
      <main
        id="main-content"
        tabIndex={-1}
        className="flex-1 min-w-0 pb-24 lg:pb-10 px-4 py-5 sm:px-6 lg:px-8 max-w-6xl w-full mx-auto outline-none"
      >
        {children}
      </main>

      {/* Bottom Navigation en móvil */}
      <nav
        aria-label="Navegación móvil"
        className="lg:hidden fixed bottom-0 inset-x-0 z-20 bg-white/95 backdrop-blur border-t border-slate-200 px-3 py-1.5"
      >
        <ul className="grid grid-cols-2 gap-2 max-w-md mx-auto">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            return (
              <li key={item.to}>
                <NavLink
                  to={item.to}
                  end={item.end}
                  className={({ isActive }) =>
                    `flex flex-col items-center justify-center gap-0.5 min-h-12 rounded-xl text-xs font-semibold transition-colors border ${
                      isActive
                        ? 'bg-indigo-50 text-indigo-700 border-indigo-200'
                        : 'text-slate-600 border-transparent hover:bg-slate-50'
                    }`
                  }
                >
                  <Icon className="w-5 h-5" aria-hidden="true" />
                  <span>{item.label}</span>
                </NavLink>
              </li>
            );
          })}
        </ul>
      </nav>
    </div>
  );
}
