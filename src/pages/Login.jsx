import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { CalendarDays, Eye, EyeOff, Lock, Mail, MailWarning, RefreshCw } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { GoogleAuthButton } from '../components/ui/GoogleAuthButton';
import { isValidEmail, mapFirebaseAuthError } from '../utils/validation';

export function Login() {
  const {
    user,
    isAuthenticated,
    isUnverified,
    isFirebaseConfigured,
    useEmulators,
    login,
    loginWithGoogle,
    resendVerificationEmail,
    refreshVerificationStatus,
    logout,
  } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const redirectTo = location.state?.from?.pathname || '/';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [cooldown, setCooldown] = useState(0);

  if (isAuthenticated) {
    return <Navigate to={redirectTo} replace />;
  }

  const startCooldown = () => {
    setCooldown(60);
    const id = setInterval(() => {
      setCooldown((prev) => {
        if (prev <= 1) {
          clearInterval(id);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setInfo('');

    if (!isValidEmail(email)) {
      setError('Introduce un correo electrónico con formato válido (ejemplo@dominio.com).');
      return;
    }
    if (!password) {
      setError('Introduce tu contraseña para continuar.');
      return;
    }

    setSubmitting(true);
    try {
      const signedUser = await login(email, password);
      if (signedUser.emailVerified) {
        navigate(redirectTo, { replace: true });
      } else {
        setInfo(
          'Tu correo electrónico aún no está verificado. Confirma el enlace enviado a tu buzón o solicita un reenvío.'
        );
      }
    } catch (err) {
      setError(mapFirebaseAuthError(err));
    } finally {
      setSubmitting(false);
    }
  };

  const handleGoogleSignIn = async () => {
    if (submitting || googleLoading) return;
    setError('');
    setInfo('');
    setGoogleLoading(true);
    try {
      const signedUser = await loginWithGoogle();
      if (signedUser?.emailVerified) {
        navigate(redirectTo, { replace: true });
      }
    } catch (err) {
      setError(mapFirebaseAuthError(err));
    } finally {
      setGoogleLoading(false);
    }
  };

  const handleResend = async () => {
    if (cooldown > 0 || submitting) return;
    setError('');
    setInfo('');
    setSubmitting(true);
    try {
      await resendVerificationEmail();
      setInfo('Correo de verificación reenviado correctamente. Revisa tu bandeja de entrada.');
      startCooldown();
    } catch (err) {
      setError(mapFirebaseAuthError(err));
    } finally {
      setSubmitting(false);
    }
  };

  const handleCheckVerified = async () => {
    setError('');
    setInfo('');
    setSubmitting(true);
    try {
      const verified = await refreshVerificationStatus();
      if (verified) {
        navigate(redirectTo, { replace: true });
      } else {
        setError('Aún no consta como verificado. Abre el enlace del correo y vuelve a comprobar.');
      }
    } catch (err) {
      setError(mapFirebaseAuthError(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="min-h-dvh flex items-center justify-center bg-slate-50 px-4 py-8">
      <div className="w-full max-w-md">
        <div className="text-center mb-6">
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-indigo-600 text-white shadow-sm mb-3">
            <CalendarDays className="w-6 h-6" aria-hidden="true" />
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Iniciar sesión en HMFK</h1>
          <p className="mt-1 text-sm text-slate-600">
            Accede de forma privada a tu calendario y estadísticas personales.
          </p>
          {useEmulators && (
            <span className="mt-2 inline-flex items-center rounded-full bg-indigo-50 border border-indigo-200 px-3 py-0.5 text-xs font-medium text-indigo-700">
              Modo pruebas locales (Emulador Firebase)
            </span>
          )}
        </div>

        <section className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-sm">
          {!isFirebaseConfigured && (
            <div
              role="alert"
              className="mb-5 rounded-xl bg-amber-50 border border-amber-200 px-4 py-3 text-sm text-amber-800"
            >
              Firebase no está configurado todavía. Crea <code>.env.local</code> o ejecuta{' '}
              <code>npm run dev:emulators</code>.
            </div>
          )}

          {isUnverified && user && (
            <div
              role="status"
              aria-live="polite"
              className="mb-5 rounded-xl bg-amber-50 border border-amber-200 p-4 text-sm text-amber-900"
            >
              <div className="flex items-start gap-2.5">
                <MailWarning className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" aria-hidden="true" />
                <div>
                  <p className="font-semibold">Verificación de correo pendiente</p>
                  <p className="mt-1 text-amber-800">
                    La cuenta <strong>{user.email}</strong> debe verificar su correo antes de entrar.
                  </p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={handleCheckVerified}
                      disabled={submitting}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-indigo-700 disabled:opacity-60 cursor-pointer"
                    >
                      <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
                      Comprobar verificación
                    </button>
                    <button
                      type="button"
                      onClick={handleResend}
                      disabled={submitting || cooldown > 0}
                      className="inline-flex items-center rounded-lg border border-amber-300 bg-white px-3 py-1.5 text-xs font-medium text-amber-900 hover:bg-amber-100 disabled:opacity-60 cursor-pointer"
                    >
                      {cooldown > 0 ? `Reenviar en ${cooldown} s` : 'Reenviar correo'}
                    </button>
                    <button
                      type="button"
                      onClick={logout}
                      className="inline-flex items-center rounded-lg px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:text-slate-900 cursor-pointer"
                    >
                      Cambiar cuenta
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {error && (
            <div
              role="alert"
              className="mb-4 rounded-xl bg-red-50 border border-red-200 px-3.5 py-2.5 text-sm text-red-700"
            >
              {error}
            </div>
          )}

          {info && (
            <div
              role="status"
              aria-live="polite"
              className="mb-4 rounded-xl bg-emerald-50 border border-emerald-200 px-3.5 py-2.5 text-sm text-emerald-800"
            >
              {info}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="login-email" className="block text-sm font-medium text-slate-700 mb-1.5">
                Correo electrónico
              </label>
              <div className="relative">
                <Mail
                  className="w-4 h-4 text-slate-400 absolute start-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  id="login-email"
                  name="email"
                  type="email"
                  required
                  autoComplete="username"
                  autoCapitalize="none"
                  autoCorrect="off"
                  spellCheck={false}
                  enterKeyHint="next"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="tu@correo.com"
                  className="hmfk-input w-full min-h-12 rounded-xl border border-slate-300 bg-white ps-10 pe-3.5 py-2.5 text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 outline-none transition"
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label htmlFor="login-password" className="block text-sm font-medium text-slate-700">
                  Contraseña
                </label>
                <Link
                  to="/recovery"
                  className="text-xs font-medium text-indigo-600 hover:text-indigo-700 hover:underline"
                >
                  ¿Olvidaste tu contraseña?
                </Link>
              </div>
              <div className="relative">
                <Lock
                  className="w-4 h-4 text-slate-400 absolute start-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  id="login-password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  autoComplete="current-password"
                  enterKeyHint="done"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Tu contraseña"
                  className="hmfk-input w-full min-h-12 rounded-xl border border-slate-300 bg-white ps-10 pe-12 py-2.5 text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 outline-none transition"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-pressed={showPassword}
                  aria-label={showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}
                  aria-describedby="login-password-toggle-hint"
                  className="absolute end-2 top-1/2 -translate-y-1/2 p-2 rounded-lg text-slate-500 hover:text-slate-800 hover:bg-slate-100 cursor-pointer"
                >
                  {showPassword ? (
                    <EyeOff className="w-4 h-4" aria-hidden="true" />
                  ) : (
                    <Eye className="w-4 h-4" aria-hidden="true" />
                  )}
                </button>
                <span id="login-password-toggle-hint" className="visually-hidden">
                  Aviso: esto mostrará la contraseña en pantalla.
                </span>
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting || googleLoading || !isFirebaseConfigured}
              className="w-full min-h-12 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-indigo-700 disabled:opacity-60 transition-colors cursor-pointer"
            >
              {submitting ? 'Iniciando sesión...' : 'Iniciar sesión'}
            </button>
          </form>

          <div className="relative my-5" aria-hidden="true">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-slate-200" />
            </div>
            <div className="relative flex justify-center text-xs uppercase">
              <span className="bg-white px-3 text-slate-400 font-medium">o continúa con</span>
            </div>
          </div>

          <GoogleAuthButton
            onClick={handleGoogleSignIn}
            loading={googleLoading}
            disabled={submitting || !isFirebaseConfigured}
            label="Continuar con Google"
          />

          <p className="mt-6 text-center text-sm text-slate-600">
            ¿Todavía no tienes cuenta?{' '}
            <Link to="/register" className="font-semibold text-indigo-600 hover:text-indigo-700 hover:underline">
              Crear cuenta
            </Link>
          </p>
        </section>
      </div>
    </main>
  );
}
