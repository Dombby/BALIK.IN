import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Compass, ShieldCheck, SearchCheck, Handshake, ArrowRight } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { Button } from '../components/ui/Button';

const SLIDES = [
  {
    id: 'slide-1',
    icon: SearchCheck,
    badge: 'Langkah 1 · Lapor & Cari Cepat',
    title: 'Yang hilang, bisa balik.',
    description:
      'Platform Lost & Found terpusat untuk kampus dan ruang publik di Banjarmasin, Banjarbaru, dan Martapura.',
    accentBg: 'bg-brand-50 text-brand-700',
    highlights: ['ULM, Poliban, UNISKA', 'Q Mall, Siring & Murjani', 'Alun-alun Martapura'],
  },
  {
    id: 'slide-2',
    icon: ShieldCheck,
    badge: 'Langkah 2 · Privasi Terjaga',
    title: 'Ciri khusus & nomor HP tetap aman.',
    description:
      'Detail rahasia barang tidak dipublikasikan ke umum. Nomor HP baru dibuka setelah klaim diverifikasi dan disetujui Admin.',
    accentBg: 'bg-accent-50 text-accent-700',
    highlights: ['Ciri khusus hanya untuk verifikasi', 'Nomor HP disamarkan otomatis'],
  },
  {
    id: 'slide-3',
    icon: Handshake,
    badge: 'Langkah 3 · Cocok Otomatis',
    title: 'Saran kecocokan & serah terima tenang.',
    description:
      'Sistem mencocokkan laporan berdasarkan kategori, lokasi, dan tanggal berdekatan, lalu menghubungkan penemu dan pemilik lewat chat.',
    accentBg: 'bg-emerald-50 text-emerald-700',
    highlights: ['Matching engine otomatis', 'Timeline status transparan'],
  },
];

export function OnboardingPage() {
  const [showSplash, setShowSplash] = useState(true);
  const [slideIndex, setSlideIndex] = useState(0);
  const { completeOnboarding } = useApp();
  const navigate = useNavigate();

  useEffect(() => {
    const timer = window.setTimeout(() => setShowSplash(false), 1150);
    return () => window.clearTimeout(timer);
  }, []);

  const finish = (target = '/') => {
    completeOnboarding();
    navigate(target, { replace: true });
  };

  if (showSplash) {
    return (
      <div
        onClick={() => setShowSplash(false)}
        className="flex-1 flex flex-col items-center justify-center bg-brand-700 text-white px-8 text-center cursor-pointer select-none"
      >
        <div className="w-20 h-20 rounded-3xl bg-white text-brand-700 flex items-center justify-center shadow-elevated animate-pop-in">
          <Compass className="w-11 h-11" aria-hidden="true" />
        </div>
        <h1 className="text-3xl font-extrabold tracking-tight mt-5">
          Balik<span className="text-accent-400">.in</span>
        </h1>
        <p className="text-sm text-brand-100 mt-1.5 font-medium">Yang hilang, bisa balik.</p>
        <div className="mt-10 flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-white/90 animate-pulse" />
          <span className="w-2 h-2 rounded-full bg-white/50 animate-pulse" style={{ animationDelay: '150ms' }} />
          <span className="w-2 h-2 rounded-full bg-white/30 animate-pulse" style={{ animationDelay: '300ms' }} />
        </div>
        <span className="text-[11px] text-brand-200 mt-4">Ketuk layar untuk lanjut</span>
      </div>
    );
  }

  const slide = SLIDES[slideIndex];
  const Icon = slide.icon;
  const isLast = slideIndex === SLIDES.length - 1;

  return (
    <div className="flex-1 flex flex-col bg-surface">
      {/* Header Lewati */}
      <div className="flex items-center justify-between px-5 pt-4 pb-2">
        <div className="flex items-center gap-1.5 text-sm font-extrabold text-slate-900">
          <Compass className="w-5 h-5 text-brand-700" aria-hidden="true" />
          <span>Balik.in</span>
        </div>
        <button
          type="button"
          onClick={() => finish('/')}
          className="touch-target px-3 text-xs font-semibold text-slate-600 hover:text-brand-700 rounded-xl"
        >
          Lewati
        </button>
      </div>

      {/* Konten Slide */}
      <div className="flex-1 flex flex-col items-center justify-center px-7 text-center animate-fade-in" key={slide.id}>
        <div className={`w-28 h-28 rounded-[32px] ${slide.accentBg} flex items-center justify-center shadow-card mb-6`}>
          <Icon className="w-14 h-14 stroke-[1.75]" aria-hidden="true" />
        </div>

        <span className="inline-flex px-3 py-1 rounded-full bg-white border border-slate-200 text-[11px] font-semibold text-brand-800 mb-3">
          {slide.badge}
        </span>

        <h1 className="text-2xl font-extrabold text-slate-900 leading-tight tracking-tight">
          {slide.title}
        </h1>
        <p className="text-sm text-slate-600 leading-relaxed mt-3 max-w-[300px]">
          {slide.description}
        </p>

        <div className="flex flex-wrap items-center justify-center gap-2 mt-5">
          {slide.highlights.map((h) => (
            <span
              key={h}
              className="px-2.5 py-1 rounded-lg bg-white border border-slate-200/80 text-[11px] font-medium text-slate-700"
            >
              {h}
            </span>
          ))}
        </div>
      </div>

      {/* Indikator & Tombol */}
      <div className="px-6 pb-8 pt-4 space-y-4">
        <div className="flex items-center justify-center gap-2" role="tablist" aria-label="Indikator slide">
          {SLIDES.map((s, idx) => (
            <button
              key={s.id}
              type="button"
              role="tab"
              aria-selected={idx === slideIndex}
              aria-label={`Slide ${idx + 1}`}
              onClick={() => setSlideIndex(idx)}
              className={`h-2 rounded-full transition-all duration-300 ${
                idx === slideIndex ? 'w-7 bg-brand-700' : 'w-2 bg-slate-300'
              }`}
            />
          ))}
        </div>

        {isLast ? (
          <div className="space-y-2.5">
            <Button fullWidth size="lg" onClick={() => finish('/')}>
              <span>Mulai Jelajahi</span>
              <ArrowRight className="w-4 h-4" />
            </Button>
            <Button fullWidth variant="secondary" size="md" onClick={() => finish('/auth')}>
              Masuk atau Daftar Akun
            </Button>
          </div>
        ) : (
          <Button fullWidth size="lg" onClick={() => setSlideIndex((i) => i + 1)}>
            <span>Lanjut</span>
            <ArrowRight className="w-4 h-4" />
          </Button>
        )}
      </div>
    </div>
  );
}
