export function SegmentedControl({ options, value, onChange, className = '', size = 'md' }) {
  return (
    <div
      role="tablist"
      className={`inline-flex w-full p-1 rounded-xl bg-slate-200/70 gap-1 ${className}`}
    >
      {options.map((opt) => {
        const active = opt.value === value;
        return (
          <button
            key={opt.value}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onChange(opt.value)}
            className={`flex-1 inline-flex items-center justify-center gap-1.5 rounded-lg font-semibold transition-all duration-150 min-h-[44px] px-2.5 ${
              size === 'sm' ? 'text-xs' : 'text-[13px]'
            } ${
              active
                ? 'bg-white text-brand-800 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <span>{opt.label}</span>
            {typeof opt.count === 'number' && opt.count > 0 && (
              <span
                className={`px-1.5 py-0.5 rounded-full text-[10px] font-bold leading-none ${
                  active ? 'bg-brand-100 text-brand-800' : 'bg-slate-300/80 text-slate-700'
                }`}
              >
                {opt.count}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
