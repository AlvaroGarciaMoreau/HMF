import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { CalendarDays, CheckCircle2, Circle, Eye, EyeOff, Lock, Mail } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { GoogleAuthButton } from '../components/ui/GoogleAuthButton';
import {
  evaluatePasswordStrength,
  isValidEmail,
  mapFirebaseAuthError,
} from '../utils/validation';

export function Register() {
  const { isAuthenticated, isFirebaseConfigured, register, loginWithGoogle } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [error, setError] = useState('');
  const [createdEmail, setCreatedEmail] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);

  if (isAuthenticated) {
    return <Navigate to="/" replace />;
  }

  const strength = evaluatePasswordStrength(password);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');

    if (!isValidEmail(email)) {
      setError('Introduce un correo electrónico válido (por ejemplo, nombre@dominio.com).');
      return;
    }
    if (!strength.isStrong) {
      setError(
        'La contraseña debe tener al menos 8 caracteres e incluir mayúsculas, minúsculas y un número.'
      );
      return;
    }
    if (password !== confirmPassword) {
      setError('Las contraseñas no coinciden. Revísalas antes de continuar.');
      return;
    }

    setSubmitting(true);
    try {
      await register(email, password);
      setCreatedEmail(email.trim());
    } catch (err) {
      setError(mapFirebaseAuthError(err));
    } finally {
      setSubmitting(false);
    }
  };

  const handleGoogleSignUp = async () => {
    if (submitting || googleLoading) return;
    setError('');
    setGoogleLoading(true);
    try {
      const signedUser = await loginWithGoogle();
      if (signedUser?.emailVerified) {
        navigate('/', { replace: true });
      }
    } catch (err) {
      setError(mapFirebaseAuthError(err));
    } finally {
      setGoogleLoading(false);
    }
  };

  if (createdEmail) {
    return (
      <main className="min-h-dvh flex items-center justify-center bg-slate-50 px-4 py-8">
        <section className="max-w-md w-full bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-sm text-center">
          <div className="mx-auto w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center mb-4">
            <CheckCircle2 className="w-6 h-6" aria-hidden="true" />
          </div>
          <h1 className="text-xl font-bold text-slate-900">¡Cuenta creada! Verifica tu correo</h1>
          <p className="mt-2 text-sm text-slate-600 leading-relaxed">
            Hemos enviado un correo de confirmación a{' '}
            <strong className="font-semibold text-slate-900">{createdEmail}</strong>. Abre el
            enlace para activar tu cuenta y proteger tus datos.
          </p>
          <div className="mt-6 flex flex-col gap-2.5">
            <Link
              to="/login"
              className="w-full min-h-12 inline-flex items-center justify-center rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 transition-colors"
            >
              Ir a iniciar sesión
            </Link>
          </div>
        </section>
      </main>
    );
  }

  return (
    <main className="min-h-dvh flex items-center justify-center bg-slate-50 px-4 py-8">
      <div className="w-full max-w-md">
        <div className="text-center mb-6">
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-indigo-600 text-white shadow-sm mb-3">
            <CalendarDays className="w-6 h-6" aria-hidden="true" />
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Crear cuenta en HMFK</h1>
          <p className="mt-1 text-sm text-slate-600">
            Tus registros estarán aislados y protegidos con tu cuenta verificada.
          </p>
        </div>

        <section className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-sm">
          {error && (
            <div
              role="alert"
              className="mb-4 rounded-xl bg-red-50 border border-red-200 px-3.5 py-2.5 text-sm text-red-700"
            >
              {error}
            </div>
          )}

          <GoogleAuthButton
            onClick={handleGoogleSignUp}
            loading={googleLoading}
            disabled={submitting || !isFirebaseConfigured}
            label="Registrarse con Google"
          />

          <div className="relative my-5" aria-hidden="true">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-slate-200" />
            </div>
            <div className="relative flex justify-center text-xs uppercase">
              <span className="bg-white px-3 text-slate-400 font-medium">o con correo electrónico</span>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="reg-email" className="block text-sm font-medium text-slate-700 mb-1.5">
                Correo electrónico
              </label>
              <div className="relative">
                <Mail
                  className="w-4 h-4 text-slate-400 absolute start-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  id="reg-email"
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
              <label htmlFor="reg-password" className="block text-sm font-medium text-slate-700 mb-1">
                Contraseña
              </label>
              <ul
                id="reg-password-rules"
                className="mb-2 grid grid-cols-2 gap-1 text-xs text-slate-600"
              >
                <li className="flex items-center gap-1.5">
                  {strength.checks.minLength ? (
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" aria-hidden="true" />
                  ) : (
                    <Circle className="w-3.5 h-3.5 text-slate-300 shrink-0" aria-hidden="true" />
                  )}
                  Mínimo 8 caracteres
                </li>
                <li className="flex items-center gap-1.5">
                  {strength.checks.hasUpper ? (
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" aria-hidden="true" />
                  ) : (
                    <Circle className="w-3.5 h-3.5 text-slate-300 shrink-0" aria-hidden="true" />
                  )}
                  Una mayúscula
                </li>
                <li className="flex items-center gap-1.5">
                  {strength.checks.hasLower ? (
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" aria-hidden="true" />
                  ) : (
                    <Circle className="w-3.5 h-3.5 text-slate-300 shrink-0" aria-hidden="true" />
                  )}
                  Una minúscula
                </li>
                <li className="flex items-center gap-1.5">
                  {strength.checks.hasNumber ? (
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" aria-hidden="true" />
                  ) : (
                    <Circle className="w-3.5 h-3.5 text-slate-300 shrink-0" aria-hidden="true" />
                  )}
                  Un número
                </li>
              </ul>

              <div className="relative">
                <Lock
                  className="w-4 h-4 text-slate-400 absolute start-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  id="reg-password"
                  name="new-password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  minLength={8}
                  autoComplete="new-password"
                  enterKeyHint="next"
                  aria-describedby="reg-password-rules"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Crea una contraseña segura"
                  className="hmfk-input w-full min-h-12 rounded-xl border border-slate-300 bg-white ps-10 pe-12 py-2.5 text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 outline-none transition"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-pressed={showPassword}
                  aria-label={showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}
                  className="absolute end-2 top-1/2 -translate-y-1/2 p-2 rounded-lg text-slate-500 hover:text-slate-800 hover:bg-slate-100 cursor-pointer"
                >
                  {showPassword ? (
                    <EyeOff className="w-4 h-4" aria-hidden="true" />
                  ) : (
                    <Eye className="w-4 h-4" aria-hidden="true" />
                  )}
                </button>
              </div>
              {password.length > 0 && (
                <p className="mt-1 text-xs text-slate-600">
                  Fortaleza:{' '}
                  <span
                    className={
                      strength.isStrong
                        ? 'font-semibold text-emerald-700'
                        : 'font-semibold text-amber-700'
                    }
                  >
                    {strength.label}
                  </span>
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="reg-confirm-password"
                className="block text-sm font-medium text-slate-700 mb-1.5"
              >
                Confirmar contraseña
              </label>
              <div className="relative">
                <Lock
                  className="w-4 h-4 text-slate-400 absolute start-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  id="reg-confirm-password"
                  name="confirm-password"
                  type={showConfirm ? 'text' : 'password'}
                  required
                  minLength={8}
                  autoComplete="new-password"
                  enterKeyHint="done"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Repite tu contraseña"
                  className="hmfk-input w-full min-h-12 rounded-xl border border-slate-300 bg-white ps-10 pe-12 py-2.5 text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 outline-none transition"
                />
                <button
                  type="button"
                  onClick={() => setShowConfirm((prev) => !prev)}
                  aria-pressed={showConfirm}
                  aria-label={
                    showConfirm
                      ? 'Ocultar confirmación de contraseña'
                      : 'Mostrar confirmación de contraseña'
                  }
                  className="absolute end-2 top-1/2 -translate-y-1/2 p-2 rounded-lg text-slate-500 hover:text-slate-800 hover:bg-slate-100 cursor-pointer"
                >
                  {showConfirm ? (
                    <EyeOff className="w-4 h-4" aria-hidden="true" />
                  ) : (
                    <Eye className="w-4 h-4" aria-hidden="true" />
                  )}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting || googleLoading || !isFirebaseConfigured}
              className="w-full min-h-12 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-indigo-700 disabled:opacity-60 transition-colors cursor-pointer"
            >
              {submitting ? 'Creando cuenta...' : 'Crear cuenta'}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-slate-600">
            ¿Ya tienes cuenta?{' '}
            <Link to="/login" className="font-semibold text-indigo-600 hover:text-indigo-700 hover:underline">
              Iniciar sesión
            </Link>
          </p>
        </section>
      </div>
    </main>
  );
}
