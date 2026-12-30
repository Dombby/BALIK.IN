import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  CheckCircle2,
  Search,
  Sparkles,
  ShieldCheck,
  MapPin,
  ArrowRight,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { CATEGORIES } from '../data/constants';
import { TopBar } from '../components/layout/TopBar';
import { BottomNav } from '../components/layout/BottomNav';
import { Carousel, SkeletonList } from '../components/ui/Feedback';
import { CategoryIcon } from '../components/ui/CategoryIcon';
import { ItemCard } from '../components/domain/ItemCard';
import { Card } from '../components/ui/Card';

export function HomePage() {
  const { items, matchSuggestions, currentUser, role } = useApp();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const t = window.setTimeout(() => setLoading(false), 420);
    return () => window.clearTimeout(t);
  }, []);

  const publicItems = useMemo(
    () => items.filter((i) => i.status !== 'ditolak' && i.status !== 'dilaporkan'),
    [items]
  );

  const recentItems = useMemo(() => publicItems.slice(0, 6), [publicItems]);
  const returnedCount = useMemo(
    () => items.filter((i) => i.status === 'dikembalikan').length,
    [items]
  );

  const bannerSlides = [
    {
      id: 'b-1',
      content: (
        <div className="bg-gradient-to-br from-brand-700 via-brand-700 to-brand-900 text-white p-5 pb-11 min-h-[144px] flex flex-col justify-between">
          <div>
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-white/15 text-[10px] font-semibold">
              <MapPin className="w-3 h-3" /> Area Kampus Kalsel
            </span>
            <h2 className="text-base font-extrabold mt-2 leading-snug">
              Yang hilang, bisa balik.
            </h2>
            <p className="text-[11px] text-brand-100 mt-1 max-w-[260px] leading-relaxed">
              Laporkan barang hilang atau temuan di Banjarmasin, Banjarbaru, dan Martapura dalam 4 langkah cepat.
            </p>
          </div>
        </div>
      ),
    },
    {
      id: 'b-2',
      content: (
        <div className="bg-gradient-to-br from-slate-800 to-brand-900 text-white p-5 pb-11 min-h-[144px] flex flex-col justify-between">
          <div>
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-accent-500/25 text-accent-200 text-[10px] font-semibold">
              <ShieldCheck className="w-3 h-3" /> Privasi Terlindungi
            </span>
            <h2 className="text-base font-extrabold mt-2 leading-snug">
              Ciri khusus tetap rahasia
            </h2>
            <p className="text-[11px] text-slate-200 mt-1 max-w-[260px] leading-relaxed">
              Nomor HP pelapor otomatis disembunyikan hingga klaim kepemilikan disetujui Admin.
            </p>
          </div>
        </div>
      ),
    },
    {
      id: 'b-3',
      content: (
        <div className="bg-gradient-to-br from-amber-600 to-amber-800 text-white p-5 pb-11 min-h-[144px] flex flex-col justify-between">
          <div>
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-white/20 text-[10px] font-semibold">
              <Sparkles className="w-3 h-3" /> Saran Otomatis
            </span>
            <h2 className="text-base font-extrabold mt-2 leading-snug">
              {matchSuggestions.length} potensi barang cocok terdeteksi
            </h2>
            <p className="text-[11px] text-amber-50 mt-1 max-w-[260px] leading-relaxed">
              {returnedCount} barang telah berhasil kembali. Cek notifikasi kecocokan sekarang.
            </p>
          </div>
        </div>
      ),
    },
  ];

  return (
    <div className="flex-1 flex flex-col bg-surface overflow-hidden">
      <TopBar showBrand showNotif />

      <main className="flex-1 overflow-y-auto px-4 py-4 space-y-5 mobile-scroll">
        {/* Sapaan singkat & pintasan cari */}
        <div>
          <h1 className="text-base font-extrabold text-slate-900">
            Halo, {currentUser ? currentUser.name.split(' ')[0] : 'Sahabat Balik.in'} 👋
          </h1>
          <button
            type="button"
            onClick={() => navigate('/search')}
            className="mt-2.5 w-full min-h-[46px] px-3.5 rounded-xl bg-white border border-slate-200 shadow-sm flex items-center gap-2.5 text-left text-sm text-slate-400 hover:border-brand-400 transition-colors"
          >
            <Search className="w-4 h-4 text-slate-400 shrink-0" />
            <span className="truncate">Cari dompet, kunci, KTM, tumbler...</span>
          </button>
        </div>

        {/* Banner Carousel */}
        <Carousel slides={bannerSlides} />

        {/* Dua Tombol Aksi Utama (Hukum Hick & Fitts) */}
        <section aria-label="Aksi cepat laporan">
          <div className="grid grid-cols-2 gap-3">
            <button
              id="btn-cta-lost"
              type="button"
              onClick={() => navigate('/report?type=hilang')}
              className="group p-3.5 rounded-2xl bg-lost-bg border border-lost-border text-left hover:border-red-300 transition-all active:scale-[0.98] min-h-[96px] flex flex-col justify-between shadow-sm"
            >
              <div className="w-9 h-9 rounded-xl bg-lost-solid text-white flex items-center justify-center shadow-sm">
                <AlertCircle className="w-5 h-5" />
              </div>
              <div className="mt-2">
                <div className="text-[13px] font-extrabold text-lost-text leading-tight">
                  Saya Kehilangan
                </div>
                <div className="text-[10px] text-red-700/80 mt-0.5">Buat laporan hilang</div>
              </div>
            </button>

            <button
              id="btn-cta-found"
              type="button"
              onClick={() => navigate('/report?type=ditemukan')}
              className="group p-3.5 rounded-2xl bg-found-bg border border-found-border text-left hover:border-emerald-300 transition-all active:scale-[0.98] min-h-[96px] flex flex-col justify-between shadow-sm"
            >
              <div className="w-9 h-9 rounded-xl bg-found-solid text-white flex items-center justify-center shadow-sm">
                <CheckCircle2 className="w-5 h-5" />
              </div>
              <div className="mt-2">
                <div className="text-[13px] font-extrabold text-found-text leading-tight">
                  Saya Menemukan
                </div>
                <div className="text-[10px] text-emerald-700/80 mt-0.5">Bantu kembalikan</div>
              </div>
            </button>
          </div>
        </section>

        {/* Pintasan Saran Kecocokan */}
        {matchSuggestions.length > 0 && role !== 'guest' && (
          <Card
            onClick={() => navigate('/notifications')}
            className="p-3 bg-accent-50 border-accent-200 flex items-center gap-3"
          >
            <div className="w-10 h-10 rounded-xl bg-accent-500 text-slate-950 flex items-center justify-center shrink-0">
              <Sparkles className="w-5 h-5" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-bold text-slate-900">
                {matchSuggestions.length} saran barang yang cocok
              </p>
              <p className="text-[11px] text-accent-800 truncate">
                Kategori, lokasi &amp; tanggal berdekatan terdeteksi
              </p>
            </div>
            <ArrowRight className="w-4 h-4 text-accent-800 shrink-0" />
          </Card>
        )}

        {/* Grid Kategori (Miller's Law: 4x2 ringkas) */}
        <section aria-label="Kategori barang">
          <div className="flex items-center justify-between mb-2.5">
            <h2 className="text-sm font-extrabold text-slate-900">Kategori</h2>
            <Link to="/search" className="text-xs font-semibold text-brand-700 hover:underline py-1">
              Lihat semua
            </Link>
          </div>
          <div className="grid grid-cols-4 gap-2">
            {CATEGORIES.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => navigate(`/search?category=${cat.id}`)}
                className="flex flex-col items-center gap-1.5 p-2 rounded-2xl bg-white border border-slate-200/70 hover:border-brand-300 transition-colors min-h-[74px]"
              >
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${cat.tint}`}>
                  <CategoryIcon name={cat.icon} className="w-5 h-5" />
                </div>
                <span className="text-[10px] font-semibold text-slate-700 leading-tight text-center">
                  {cat.shortLabel}
                </span>
              </button>
            ))}
          </div>
        </section>

        {/* Laporan Terbaru */}
        <section aria-label="Laporan terbaru" className="pb-2">
          <div className="flex items-center justify-between mb-2.5">
            <h2 className="text-sm font-extrabold text-slate-900">Laporan Terbaru</h2>
            <Link to="/search" className="text-xs font-semibold text-brand-700 hover:underline py-1">
              Semua ({publicItems.length})
            </Link>
          </div>

          {loading ? (
            <SkeletonList count={4} />
          ) : (
            <div className="grid grid-cols-2 gap-3">
              {recentItems.map((item) => (
                <ItemCard key={item.id} item={item} showStatus />
              ))}
            </div>
          )}
        </section>
      </main>

      <BottomNav />
    </div>
  );
}
