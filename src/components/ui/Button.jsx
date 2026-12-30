export function Button({
  children,
  variant = 'primary',
  size = 'md',
  fullWidth = false,
  className = '',
  type = 'button',
  disabled = false,
  onClick,
  id,
  ...props
}) {
  const base =
    'inline-flex items-center justify-center gap-2 font-semibold rounded-xl transition-all duration-150 active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed disabled:active:scale-100 select-none touch-target';

  const variants = {
    primary: 'bg-brand-700 hover:bg-brand-800 text-white shadow-sm',
    secondary: 'bg-white hover:bg-slate-50 text-slate-800 border border-slate-300',
    accent: 'bg-accent-500 hover:bg-accent-600 text-slate-950 shadow-sm',
    danger: 'bg-red-600 hover:bg-red-700 text-white shadow-sm',
    dangerOutline: 'bg-white hover:bg-red-50 text-red-700 border border-red-200',
    subtle: 'bg-brand-50 hover:bg-brand-100 text-brand-800',
    ghost: 'bg-transparent hover:bg-slate-100 text-slate-700',
  };

  const sizes = {
    sm: 'px-3.5 py-2 text-xs min-h-[44px]',
    md: 'px-4 py-2.5 text-sm min-h-[46px]',
    lg: 'px-5 py-3 text-sm min-h-[50px]',
  };

  return (
    <button
      id={id}
      type={type}
      disabled={disabled}
      onClick={onClick}
      className={`${base} ${variants[variant] || variants.primary} ${sizes[size] || sizes.md} ${
        fullWidth ? 'w-full' : ''
      } ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}
