import { AlertCircle, CheckCircle2 } from 'lucide-react';
import { STATUS_META } from '../../data/constants';

export function Badge({ children, variant = 'neutral', className = '' }) {
  const styles = {
    neutral: 'bg-slate-100 text-slate-700 border-slate-200',
    brand: 'bg-brand-50 text-brand-800 border-brand-200',
    accent: 'bg-accent-50 text-accent-800 border-accent-200',
    lost: 'bg-lost-bg text-lost-text border-lost-border',
    found: 'bg-found-bg text-found-text border-found-border',
    sky: 'bg-sky-50 text-sky-800 border-sky-200',
    danger: 'bg-red-50 text-red-800 border-red-200',
  };

  return (
    <span
      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold border whitespace-nowrap ${
        styles[variant] || styles.neutral
      } ${className}`}
    >
      {children}
    </span>
  );
}

/**
 * Badge tipe barang: merah untuk Hilang, hijau untuk Ditemukan (selalu disertai ikon & teks).
 */
export function TypeBadge({ type, className = '' }) {
  const isLost = type === 'hilang';
  return (
    <Badge variant={isLost ? 'lost' : 'found'} className={className}>
      {isLost ? (
        <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
      ) : (
        <CheckCircle2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
      )}
      <span>{isLost ? 'Hilang' : 'Ditemukan'}</span>
    </Badge>
  );
}

export function StatusIndicator({ status, compact = false, className = '' }) {
  const meta = STATUS_META[status] || STATUS_META.dilaporkan;
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold border ${meta.badgeClass} ${className}`}
    >
      <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${meta.dotClass}`} aria-hidden="true" />
      <span>{compact ? meta.shortLabel : meta.label}</span>
    </span>
  );
}
