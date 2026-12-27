export function GoogleAuthButton({
  onClick,
  disabled = false,
  loading = false,
  label = 'Continuar con Google',
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled || loading}
      className="w-full min-h-12 inline-flex items-center justify-center gap-3 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-800 shadow-2xs hover:bg-slate-50 hover:border-slate-400 active:bg-slate-100 disabled:opacity-60 transition-colors cursor-pointer"
    >
      <svg
        className="w-5 h-5 shrink-0"
        viewBox="0 0 24 24"
        aria-hidden="true"
        focusable="false"
      >
        <path
          fill="#4285F4"
          d="M23.49 12.27c0-.79-.07-1.54-.2-2.27H12v4.3h6.45a5.52 5.52 0 0 1-2.39 3.62v3h3.87c2.26-2.08 3.56-5.15 3.56-8.65z"
        />
        <path
          fill="#34A853"
          d="M12 24c3.24 0 5.95-1.07 7.93-2.91l-3.87-3a7.21 7.21 0 0 1-10.72-3.79H1.35v3.1A12 12 0 0 0 12 24z"
        />
        <path
          fill="#FBBC05"
          d="M5.34 14.3a7.2 7.2 0 0 1 0-4.6V6.6H1.35a12 12 0 0 0 0 10.8l3.99-3.1z"
        />
        <path
          fill="#EA4335"
          d="M12 4.75c1.76 0 3.34.61 4.58 1.8l3.43-3.43C17.95 1.19 15.24 0 12 0 7.31 0 3.25 2.69 1.35 6.6l3.99 3.1A7.16 7.16 0 0 1 12 4.75z"
        />
      </svg>
      <span>{loading ? 'Conectando con Google...' : label}</span>
    </button>
  );
}
