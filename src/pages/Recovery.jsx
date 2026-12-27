import { useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { ArrowLeft, KeyRound, Mail, CheckCircle2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { isValidEmail, mapFirebaseAuthError } from '../utils/validation';

export function Recovery() {
  const { isAuthenticated, isFirebaseConfigured, resetPassword } = useAuth();
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [sent, setSent] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  if (isAuthenticated) {
    return <Navigate to="/" replace />;
  }

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');

    if (!isValidEmail(email)) {
      setError('Introduce un correo electrónico válido.');
      return;
    }

    setSubmitting(true);
    try {
      await resetPassword(email);
      setSent(true);
    } catch (err) {
      // Para evitar enumeración de cuentas, solo mostramos errores de red/cuota/formato
      if (err?.code === 'auth/user-not-found') {
        setSent(true);
      } else {
        setError(mapFirebaseAuthError(err));
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="min-h-dvh flex items-center justify-center bg-slate-50 px-4 py-8">
      <div className="w-full max-w-md">
        <div className="text-center mb-6">
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-indigo-600 text-white shadow-sm mb-3">
            <KeyRound className="w-6 h-6" aria-hidden="true" />
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Recuperar contraseña</h1>
          <p className="mt-1 text-sm text-slate-600">
            Te enviaremos un enlace seguro para restablecer tu acceso.
          </p>
        </div>

        <section className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-sm">
          {sent ? (
            <div role="status" aria-live="polite" className="text-center">
              <div className="mx-auto w-11 h-11 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center mb-3">
                <CheckCircle2 className="w-6 h-6" aria-hidden="true" />
              </div>
              <h2 className="text-lg font-semibold text-slate-900">Solicitud enviada</h2>
              <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                Si existe una cuenta registrada con{' '}
                <strong className="font-semibold text-slate-800">{email.trim()}</strong>, recibirás
                en breve un correo con instrucciones para crear una nueva contraseña.
              </p>
              <Link
                to="/login"
                className="mt-6 w-full min-h-12 inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 transition-colors"
              >
                <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                Volver a iniciar sesión
              </Link>
            </div>
          ) : (
            <>
              {error && (
                <div
                  role="alert"
                  className="mb-4 rounded-xl bg-red-50 border border-red-200 px-3.5 py-2.5 text-sm text-red-700"
                >
                  {error}
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label
                    htmlFor="recovery-email"
                    className="block text-sm font-medium text-slate-700 mb-1.5"
                  >
                    Correo electrónico
                  </label>
                  <div className="relative">
                    <Mail
                      className="w-4 h-4 text-slate-400 absolute start-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                      aria-hidden="true"
                    />
                    <input
                      id="recovery-email"
                      name="email"
                      type="email"
                      required
                      autoComplete="username"
                      autoCapitalize="none"
                      autoCorrect="off"
                      spellCheck={false}
                      enterKeyHint="done"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="tu@correo.com"
                      className="hmfk-input w-full min-h-12 rounded-xl border border-slate-300 bg-white ps-10 pe-3.5 py-2.5 text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 outline-none transition"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={submitting || !isFirebaseConfigured}
                  className="w-full min-h-12 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-indigo-700 disabled:opacity-60 transition-colors cursor-pointer"
                >
                  {submitting ? 'Enviando enlace...' : 'Enviar enlace de recuperación'}
                </button>
              </form>

              <div className="mt-6 text-center">
                <Link
                  to="/login"
                  className="inline-flex items-center gap-1.5 text-sm font-medium text-indigo-600 hover:text-indigo-700 hover:underline"
                >
                  <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                  Volver a iniciar sesión
                </Link>
              </div>
            </>
          )}
        </section>
      </div>
    </main>
  );
}
