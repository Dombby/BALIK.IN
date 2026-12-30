import { Check, Clock, XCircle } from 'lucide-react';
import { TIMELINE_STEPS, STATUS_META } from '../../data/constants';
import { formatDateShort } from '../../utils/format';

export function Timeline({ item }) {
  const currentStep = STATUS_META[item.status]?.stepIndex ?? 0;
  const isRejected = item.status === 'ditolak';

  const getEntryForStep = (key) => (item.timeline || []).find((t) => t.status === key);

  if (isRejected) {
    const rejectEntry = getEntryForStep('ditolak');
    return (
      <div className="p-3.5 rounded-2xl bg-red-50 border border-red-200 flex items-start gap-2.5">
        <XCircle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
        <div>
          <p className="text-xs font-bold text-red-800">Laporan Ditolak Admin</p>
          <p className="text-[11px] text-red-700 mt-0.5 leading-relaxed">
            {rejectEntry?.note || item.rejectReason || 'Informasi belum lengkap untuk ditayangkan.'}
          </p>
        </div>
      </div>
    );
  }

  return (
    <ol className="space-y-0" aria-label="Timeline status barang">
      {TIMELINE_STEPS.map((step, idx) => {
        const entry = getEntryForStep(step.key);
        const reached = idx <= currentStep;
        const isCurrent = idx === currentStep;
        const isLast = idx === TIMELINE_STEPS.length - 1;

        return (
          <li key={step.key} className="flex gap-3">
            <div className="flex flex-col items-center">
              <div
                className={`w-6 h-6 rounded-full flex items-center justify-center shrink-0 border-2 transition-colors ${
                  reached
                    ? isCurrent
                      ? 'bg-brand-700 border-brand-200 text-white ring-2 ring-brand-100'
                      : 'bg-emerald-600 border-emerald-600 text-white'
                    : 'bg-white border-slate-300 text-slate-300'
                }`}
              >
                {reached ? (
                  <Check className="w-3.5 h-3.5 stroke-[3]" />
                ) : (
                  <Clock className="w-3 h-3" />
                )}
              </div>
              {!isLast && (
                <div
                  className={`w-0.5 flex-1 min-h-[26px] ${
                    idx < currentStep ? 'bg-emerald-500' : 'bg-slate-200'
                  }`}
                />
              )}
            </div>
            <div className={`pb-3.5 ${isLast ? 'pb-0' : ''} flex-1 min-w-0`}>
              <div className="flex items-center justify-between gap-2">
                <p
                  className={`text-xs font-bold ${
                    reached ? 'text-slate-900' : 'text-slate-400'
                  }`}
                >
                  {step.label}
                </p>
                {entry?.at && (
                  <span className="text-[10px] text-slate-400 shrink-0">
                    {formatDateShort(entry.at)}
                  </span>
                )}
              </div>
              <p className={`text-[11px] mt-0.5 leading-snug ${reached ? 'text-slate-600' : 'text-slate-400'}`}>
                {entry?.note || step.desc}
              </p>
            </div>
          </li>
        );
      })}
    </ol>
  );
}
