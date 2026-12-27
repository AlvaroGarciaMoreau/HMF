export function FloatingButton({
  onClick,
  label,
  icon: Icon,
  disabled = false,
  variant = 'primary',
}) {
  const variantClasses =
    variant === 'primary'
      ? 'bg-indigo-600 text-white hover:bg-indigo-700 active:bg-indigo-800 shadow-indigo-600/30'
      : 'bg-slate-900 text-white hover:bg-slate-800 active:bg-slate-950 shadow-slate-900/25';

  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
      className={`fixed bottom-22 end-4 lg:bottom-8 lg:end-8 z-30 inline-flex items-center justify-center gap-2 min-w-14 min-h-14 px-4 sm:px-5 rounded-full font-semibold text-sm shadow-lg transition-transform hover:scale-[1.03] active:scale-[0.98] disabled:opacity-50 disabled:pointer-events-none cursor-pointer ${variantClasses}`}
    >
      {Icon && <Icon className="w-5 h-5 shrink-0" aria-hidden="true" />}
      <span className="hidden sm:inline">{label}</span>
    </button>
  );
}
