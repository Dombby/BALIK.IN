import { useLocation, useNavigate } from 'react-router-dom';
import { CheckCircle2, PartyPopper, Clock, ShieldCheck, ArrowRight, Home } from 'lucide-react';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';

export function SuccessPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const state = location.state || {};

  const kind = state.kind || 'report';
  const title =
    state.title ||
    (kind === 'claim'
      ? 'Klaim Berhasil Terkirim!'
      : kind === 'returned'
      ? 'Barang Berhasil Kembali!'
      : 'Laporan Berhasil Dikirim!');
  const subtitle =
    state.subtitle ||
    'Terima kasih telah menggunakan Balik.in. Anda dapat memantau status laporan kapan saja di menu Riwayat.';
  const ticketCode = state.ticketCode || 'BLK-2026';

  const Icon = kind === 'returned' ? PartyPopper : CheckCircle2;

  return (
    <div className="flex-1 flex flex-col bg-surface px-6 py-8 justify-between">
      <div className="flex-1 flex flex-col items-center justify-center text-center">
        <div
          className={`w-24 h-24 rounded-[30px] flex items-center justify-center shadow-card mb-5 animate-pop-in ${
            kind === 'returned'
              ? 'bg-accent-100 text-accent-700'
              : 'bg-emerald-100 text-emerald-700'
          }`}
        >
          <Icon className="w-12 h-12" aria-hidden="true" />
        </div>

        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white border border-slate-200 text-xs font-mono font-bold text-brand-800 mb-3">
          Tiket: {ticketCode}
        </span>

        <h1 className="text-2xl font-extrabold text-slate-900 leading-tight">{title}</h1>
        <p className="text-xs text-slate-600 leading-relaxed mt-2.5 max-w-[290px]">{subtitle}</p>

        <Card className="w-full p-4 mt-6 text-left space-y-2.5">
          <p className="text-[11px] font-bold text-slate-500 uppercase tracking-wide">
            Langkah Berikutnya
          </p>
          {kind === 'returned' ? (
            <div className="flex items-start gap-2.5 text-xs text-slate-700">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 mt-0.5 shrink-0" />
              <span>Status barang kini tercatat selesai di Riwayat. Terima kasih sudah menjaga kejujuran di lingkungan kampus!</span>
            </div>
          ) : (
            <>
              <div className="flex items-start gap-2.5 text-xs text-slate-700">
                <ShieldCheck className="w-4 h-4 text-brand-700 mt-0.5 shrink-0" />
                <span>Admin meninjau {kind === 'claim' ? 'kecocokan jawaban ciri khusus Anda' : 'kelengkapan laporan Anda'}.</span>
              </div>
              <div className="flex items-start gap-2.5 text-xs text-slate-700">
                <Clock className="w-4 h-4 text-amber-600 mt-0.5 shrink-0" />
                <span>Pantau perubahan status dari Dilaporkan hingga Dikembalikan di menu Riwayat.</span>
              </div>
            </>
          )}
        </Card>
      </div>

      <div className="space-y-2.5 pt-4">
        <Button fullWidth size="lg" onClick={() => navigate('/history')}>
          <span>Lihat Riwayat &amp; Timeline</span>
          <ArrowRight className="w-4 h-4" />
        </Button>
        <Button fullWidth variant="secondary" onClick={() => navigate('/')}>
          <Home className="w-4 h-4" />
          <span>Kembali ke Beranda</span>
        </Button>
      </div>
    </div>
  );
}
