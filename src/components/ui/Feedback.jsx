import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Check, ChevronLeft, ChevronRight } from 'lucide-react';

export function Stepper({ steps, currentIndex, className = '' }) {
  return (
    <div className={`w-full ${className}`} aria-label="Tahapan laporan">
      <div className="flex items-center justify-between">
        {steps.map((step, idx) => {
          const isDone = idx < currentIndex;
          const isCurrent = idx === currentIndex;
          return (
            <div key={step} className="flex items-center flex-1 last:flex-none">
              <div className="flex flex-col items-center">
                <div
                  className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition-colors ${
                    isDone
                      ? 'bg-brand-700 text-white'
                      : isCurrent
                      ? 'bg-brand-700 text-white ring-4 ring-brand-100'
                      : 'bg-slate-200 text-slate-500'
                  }`}
                >
                  {isDone ? <Check className="w-4 h-4 stroke-[2.5]" /> : idx + 1}
                </div>
                <span
                  className={`mt-1.5 text-[10px] font-semibold whitespace-nowrap ${
                    isCurrent || isDone ? 'text-brand-800' : 'text-slate-400'
                  }`}
                >
                  {step}
                </span>
              </div>
              {idx < steps.length - 1 && (
                <div
                  className={`flex-1 h-0.5 mx-1.5 mb-5 rounded-full transition-colors ${
                    idx < currentIndex ? 'bg-brand-700' : 'bg-slate-200'
                  }`}
                />
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function Breadcrumbs({ items, className = '' }) {
  return (
    <nav aria-label="Breadcrumb" className={`flex items-center gap-1 text-xs text-slate-500 overflow-x-auto mobile-scroll ${className}`}>
      {items.map((item, idx) => {
        const isLast = idx === items.length - 1;
        return (
          <div key={`${item.label}-${idx}`} className="flex items-center gap-1 shrink-0">
            {idx > 0 && <ChevronRight className="w-3.5 h-3.5 text-slate-400" aria-hidden="true" />}
            {item.to && !isLast ? (
              <Link to={item.to} className="hover:text-brand-700 font-medium transition-colors py-1">
                {item.label}
              </Link>
            ) : (
              <span className={isLast ? 'font-semibold text-slate-800 truncate max-w-[170px]' : ''}>
                {item.label}
              </span>
            )}
          </div>
        );
      })}
    </nav>
  );
}

export function SkeletonCard() {
  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 overflow-hidden shadow-card">
      <div className="aspect-[4/3] skeleton-shimmer" />
      <div className="p-3 space-y-2">
        <div className="h-3 w-16 rounded-full skeleton-shimmer" />
        <div className="h-4 w-full rounded-md skeleton-shimmer" />
        <div className="h-3 w-3/4 rounded-md skeleton-shimmer" />
      </div>
    </div>
  );
}

export function SkeletonList({ count = 4 }) {
  return (
    <div className="grid grid-cols-2 gap-3" aria-busy="true" aria-label="Memuat daftar barang">
      {Array.from({ length: count }).map((_, idx) => (
        <SkeletonCard key={idx} />
      ))}
    </div>
  );
}

export function EmptyState({ icon: Icon, title, description, action, className = '' }) {
  return (
    <div
      className={`flex flex-col items-center justify-center text-center px-6 py-10 bg-white rounded-2xl border border-dashed border-slate-300 ${className}`}
    >
      {Icon && (
        <div className="w-14 h-14 rounded-2xl bg-brand-50 text-brand-700 flex items-center justify-center mb-3.5">
          <Icon className="w-7 h-7" aria-hidden="true" />
        </div>
      )}
      <h3 className="text-sm font-bold text-slate-900">{title}</h3>
      {description && <p className="text-xs text-slate-500 mt-1 max-w-[260px] leading-relaxed">{description}</p>}
      {action && <div className="mt-4 w-full max-w-[220px]">{action}</div>}
    </div>
  );
}

export function Carousel({ slides, autoPlayMs = 5200, className = '' }) {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (!autoPlayMs || slides.length <= 1) return undefined;
    const timer = window.setInterval(() => {
      setIndex((prev) => (prev + 1) % slides.length);
    }, autoPlayMs);
    return () => window.clearInterval(timer);
  }, [autoPlayMs, slides.length]);

  const go = (next) => setIndex((next + slides.length) % slides.length);

  return (
    <div className={`relative overflow-hidden rounded-2xl ${className}`}>
      <div
        className="flex transition-transform duration-500 ease-out"
        style={{ transform: `translateX(-${index * 100}%)` }}
      >
        {slides.map((slide) => (
          <div key={slide.id} className="w-full shrink-0">
            {slide.content}
          </div>
        ))}
      </div>

      {slides.length > 1 && (
        <div className="absolute bottom-2.5 left-4 right-4 flex items-center justify-between">
          <div className="flex items-center gap-1.5">
            {slides.map((s, i) => (
              <button
                key={s.id}
                type="button"
                aria-label={`Tampilkan banner ${i + 1}`}
                onClick={() => setIndex(i)}
                className={`h-1.5 rounded-full transition-all ${
                  i === index ? 'w-5 bg-white' : 'w-1.5 bg-white/45'
                }`}
              />
            ))}
          </div>
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => go(index - 1)}
              aria-label="Slide sebelumnya"
              className="w-7 h-7 rounded-full bg-white/20 hover:bg-white/35 text-white flex items-center justify-center backdrop-blur-sm transition-colors"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => go(index + 1)}
              aria-label="Slide berikutnya"
              className="w-7 h-7 rounded-full bg-white/20 hover:bg-white/35 text-white flex items-center justify-center backdrop-blur-sm transition-colors"
            >
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export function StickyActionBar({ children, className = '' }) {
  return (
    <div
      className={`sticky bottom-0 z-30 bg-white/95 backdrop-blur-md border-t border-slate-200 px-4 pt-3 pb-safe shadow-sticky ${className}`}
    >
      {children}
    </div>
  );
}
