import { useState } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { MailCheck, RefreshCw, LogOut, ShieldAlert } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { mapFirebaseAuthError } from '../../utils/validation';

export function ProtectedRoute({ children }) {
  const {
    user,
    loading,
    isAuthenticated,
    isUnverified,
    isFirebaseConfigured,
    resendVerificationEmail,
    refreshVerificationStatus,
    logout,
  } = useAuth();
  const location = useLocation();
  const [statusMsg, setStatusMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [busy, setBusy] = useState(false);
  const [cooldown, setCooldown] = useState(0);

  if (!isFirebaseConfigured) {
    return (
      <main className="min-h-dvh flex items-center justify-center p-4 bg-slate-50">
        <section className="max-w-lg w-full bg-white border border-amber-200 rounded-2xl p-6 shadow-sm">
          <div className="flex items-center gap-3 text-amber-700 mb-3">
            <ShieldAlert className="w-6 h-6 shrink-0" aria-hidden="true" />
            <h1 className="text-lg font-semibold text-slate-900">Configuración de Firebase pendiente</h1>
          </div>
          <p className="text-sm text-slate-600 leading-relaxed mb-4">
            No se encontraron variables de entorno de Firebase. Para pruebas locales inicia los
            emuladores con <code className="px-1.5 py-0.5 bg-slate-100 rounded text-xs">npm run dev:emulators</code>{' '}
            o copia <code className="px-1.5 py-0.5 bg-slate-100 rounded text-xs">.env.example</code> a{' '}
            <code className="px-1.5 py-0.5 bg-slate-100 rounded text-xs">.env.local</code> con las
            claves de tu proyecto Firebase.
          </p>
        </section>
      </main>
    );
  }

  if (loading) {
    return (
      <main className="min-h-dvh flex flex-col items-center justify-center bg-slate-50 p-6">
        <div
          className="w-10 h-10 rounded-full border-4 border-indigo-200 border-t-indigo-600 animate-spin"
          role="progressbar"
          aria-label="Cargando sesión"
        />
        <p className="mt-4 text-sm text-slate-600">Verificando sesión segura...</p>
      </main>
    );
  }

  if (!user) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (isUnverified) {
    const startCooldown = () => {
      setCooldown(60);
      const timer = setInterval(() => {
        setCooldown((prev) => {
          if (prev <= 1) {
            clearInterval(timer);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    };

    const handleResend = async () => {
      if (cooldown > 0 || busy) return;
      setBusy(true);
      setErrorMsg('');
      setStatusMsg('');
      try {
        await resendVerificationEmail();
        setStatusMsg('Hemos enviado un nuevo correo de verificación. Revisa tu bandeja de entrada y correo no deseado.');
        startCooldown();
      } catch (err) {
        setErrorMsg(mapFirebaseAuthError(err));
      } finally {
        setBusy(false);
      }
    };

    const handleRefresh = async () => {
      if (busy) return;
      setBusy(true);
      setErrorMsg('');
      setStatusMsg('');
      try {
        const verified = await refreshVerificationStatus();
        if (!verified) {
          setErrorMsg('Tu correo todavía figura como no verificado. Pulsa primero el enlace que enviamos a tu buzón.');
        }
      } catch (err) {
        setErrorMsg(mapFirebaseAuthError(err));
      } finally {
        setBusy(false);
      }
    };

    return (
      <main className="min-h-dvh flex items-center justify-center p-4 bg-slate-50">
        <section className="max-w-md w-full bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-sm">
          <div className="w-12 h-12 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center mb-4">
            <MailCheck className="w-6 h-6" aria-hidden="true" />
          </div>
          <h1 className="text-xl font-bold text-slate-900">Verifica tu correo electrónico</h1>
          <p className="mt-2 text-sm text-slate-600 leading-relaxed">
            Por seguridad, el acceso a tus datos privados requiere confirmar tu cuenta{' '}
            <strong className="font-semibold text-slate-800">{user.email}</strong>. Abre el enlace
            de verificación que te enviamos y luego pulsa en comprobar estado.
          </p>

          {statusMsg && (
            <div
              role="status"
              aria-live="polite"
              className="mt-4 rounded-xl bg-emerald-50 border border-emerald-200 px-3.5 py-2.5 text-sm text-emerald-800"
            >
              {statusMsg}
            </div>
          )}

          {errorMsg && (
            <div
              role="alert"
              className="mt-4 rounded-xl bg-red-50 border border-red-200 px-3.5 py-2.5 text-sm text-red-700"
            >
              {errorMsg}
            </div>
          )}

          <div className="mt-6 flex flex-col gap-3">
            <button
              type="button"
              onClick={handleRefresh}
              disabled={busy}
              className="w-full min-h-12 inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-60 transition-colors cursor-pointer"
            >
              <RefreshCw className={`w-4 h-4 ${busy ? 'animate-spin' : ''}`} aria-hidden="true" />
              Ya he verificado mi correo
            </button>

            <button
              type="button"
              onClick={handleResend}
              disabled={busy || cooldown > 0}
              className="w-full min-h-12 inline-flex items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-60 transition-colors cursor-pointer"
            >
              {cooldown > 0
                ? `Reenviar correo en ${cooldown} s`
                : 'Reenviar correo de verificación'}
            </button>

            <button
              type="button"
              onClick={logout}
              className="w-full min-h-11 inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2 text-sm font-medium text-slate-500 hover:text-slate-800 hover:bg-slate-100 transition-colors cursor-pointer"
            >
              <LogOut className="w-4 h-4" aria-hidden="true" />
              Cerrar sesión y usar otra cuenta
            </button>
          </div>
        </section>
      </main>
    );
  }

  if (isAuthenticated) {
    return children;
  }

  return <Navigate to="/login" replace />;
}
