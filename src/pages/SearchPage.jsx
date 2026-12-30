import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Search,
  SlidersHorizontal,
  LayoutGrid,
  List,
  X,
  SearchX,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { CATEGORIES, CITIES, STATUS_META } from '../data/constants';
import { normalizeQuery } from '../utils/format';
import { TopBar } from '../components/layout/TopBar';
import { BottomNav } from '../components/layout/BottomNav';
import { SegmentedControl } from '../components/ui/SegmentedControl';
import { BottomSheet } from '../components/ui/Overlay';
import { Button } from '../components/ui/Button';
import { DatePicker, ListPicker, Textbox } from '../components/ui/Inputs';
import { EmptyState, SkeletonList } from '../components/ui/Feedback';
import { ItemCard } from '../components/domain/ItemCard';

export function SearchPage() {
  const { items, role, showToast } = useApp();
  const [searchParams] = useSearchParams();

  const [query, setQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState(searchParams.get('type') || 'semua');
  const [category, setCategory] = useState(searchParams.get('category') || '');
  const [city, setCity] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [dateFrom, setDateFrom] = useState('');
  const [sortBy, setSortBy] = useState('terbaru');
  const [layout, setLayout] = useState('grid');
  const [filterOpen, setFilterOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  // State draft di dalam BottomSheet
  const [draft, setDraft] = useState({
    category: '',
    city: '',
    statusFilter: '',
    dateFrom: '',
    sortBy: 'terbaru',
  });

  useEffect(() => {
    const catParam = searchParams.get('category');
    if (catParam !== null) setCategory(catParam);
  }, [searchParams]);

  const openFilter = () => {
    setDraft({ category, city, statusFilter, dateFrom, sortBy });
    setFilterOpen(true);
  };

  const applyFilter = () => {
    setCategory(draft.category);
    setCity(draft.city);
    setStatusFilter(draft.statusFilter);
    setDateFrom(draft.dateFrom);
    setSortBy(draft.sortBy);
    setFilterOpen(false);
    setLoading(true);
    window.setTimeout(() => setLoading(false), 260);
    showToast('Filter pencarian diterapkan', 'info');
  };

  const resetAllFilters = () => {
    setQuery('');
    setTypeFilter('semua');
    setCategory('');
    setCity('');
    setStatusFilter('');
    setDateFrom('');
    setSortBy('terbaru');
    setDraft({ category: '', city: '', statusFilter: '', dateFrom: '', sortBy: 'terbaru' });
    setFilterOpen(false);
  };

  const activeFilterCount = [category, city, statusFilter, dateFrom].filter(Boolean).length;

  const filtered = useMemo(() => {
    const q = normalizeQuery(query);
    return items
      .filter((item) => {
        // Publik hanya melihat yang lolos verifikasi / diklaim / dikembalikan
        if (role !== 'admin' && (item.status === 'ditolak' || item.status === 'dilaporkan')) {
          return false;
        }
        if (typeFilter !== 'semua' && item.type !== typeFilter) return false;
        if (category && item.category !== category) return false;
        if (city && item.city !== city) return false;
        if (statusFilter && item.status !== statusFilter) return false;
        if (dateFrom && item.date < dateFrom) return false;
        if (q) {
          const hay = normalizeQuery(
            `${item.title} ${item.generalDesc} ${item.area} ${item.city} ${item.locationDetail} ${item.category}`
          );
          if (!hay.includes(q)) return false;
        }
        return true;
      })
      .sort((a, b) => {
        if (sortBy === 'terlama') return a.date.localeCompare(b.date);
        if (sortBy === 'judul') return a.title.localeCompare(b.title);
        return b.date.localeCompare(a.date) || b.createdAt.localeCompare(a.createdAt);
      });
  }, [items, role, typeFilter, category, city, statusFilter, dateFrom, query, sortBy]);

  return (
    <div className="flex-1 flex flex-col bg-surface overflow-hidden">
      <TopBar
        title="Cari Barang"
        subtitle={`${filtered.length} laporan ditampilkan`}
        showNotif
        rightSlot={
          <button
            type="button"
            onClick={() => setLayout((l) => (l === 'grid' ? 'list' : 'grid'))}
            aria-label={layout === 'grid' ? 'Tampilan daftar' : 'Tampilan grid'}
            className="touch-target flex items-center justify-center rounded-xl text-slate-700 hover:bg-slate-100"
          >
            {layout === 'grid' ? <List className="w-5 h-5" /> : <LayoutGrid className="w-5 h-5" />}
          </button>
        }
      />

      {/* Area pencarian & kontrol cepat */}
      <div className="bg-white border-b border-slate-200 px-4 py-3 space-y-2.5 shrink-0">
        <div className="flex items-center gap-2">
          <Textbox
            id="search-input"
            className="flex-1"
            placeholder="Cari nama barang, kampus, atau area..."
            leftIcon={Search}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            rightSlot={
              query ? (
                <button
                  type="button"
                  onClick={() => setQuery('')}
                  aria-label="Hapus kata kunci"
                  className="p-2 text-slate-400 hover:text-slate-700"
                >
                  <X className="w-4 h-4" />
                </button>
              ) : null
            }
          />
          <button
            id="btn-open-filter"
            type="button"
            onClick={openFilter}
            aria-label="Buka filter lanjutan"
            className={`relative min-h-[46px] px-3.5 rounded-xl border flex items-center gap-1.5 text-xs font-bold transition-colors shrink-0 ${
              activeFilterCount > 0
                ? 'bg-brand-700 text-white border-brand-700'
                : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
            }`}
          >
            <SlidersHorizontal className="w-4 h-4" />
            <span>Filter</span>
            {activeFilterCount > 0 && (
              <span className="min-w-[18px] h-[18px] rounded-full bg-accent-500 text-slate-950 text-[10px] font-extrabold flex items-center justify-center">
                {activeFilterCount}
              </span>
            )}
          </button>
        </div>

        <SegmentedControl
          size="sm"
          value={typeFilter}
          onChange={setTypeFilter}
          options={[
            { value: 'semua', label: 'Semua' },
            { value: 'hilang', label: 'Hilang' },
            { value: 'ditemukan', label: 'Ditemukan' },
          ]}
        />

        {/* Chip filter aktif */}
        {(category || city || statusFilter || dateFrom) && (
          <div className="flex items-center gap-1.5 overflow-x-auto mobile-scroll pb-0.5">
            {category && (
              <button
                type="button"
                onClick={() => setCategory('')}
                className="shrink-0 inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-brand-50 text-brand-800 border border-brand-200 text-[11px] font-semibold"
              >
                <span>{CATEGORIES.find((c) => c.id === category)?.shortLabel || category}</span>
                <X className="w-3 h-3" />
              </button>
            )}
            {city && (
              <button
                type="button"
                onClick={() => setCity('')}
                className="shrink-0 inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-brand-50 text-brand-800 border border-brand-200 text-[11px] font-semibold"
              >
                <span>{CITIES.find((c) => c.id === city)?.label || city}</span>
                <X className="w-3 h-3" />
              </button>
            )}
            {statusFilter && (
              <button
                type="button"
                onClick={() => setStatusFilter('')}
                className="shrink-0 inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-brand-50 text-brand-800 border border-brand-200 text-[11px] font-semibold"
              >
                <span>{STATUS_META[statusFilter]?.label || statusFilter}</span>
                <X className="w-3 h-3" />
              </button>
            )}
            {dateFrom && (
              <button
                type="button"
                onClick={() => setDateFrom('')}
                className="shrink-0 inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-brand-50 text-brand-800 border border-brand-200 text-[11px] font-semibold"
              >
                <span>Sejak {dateFrom}</span>
                <X className="w-3 h-3" />
              </button>
            )}
          </div>
        )}
      </div>

      {/* Hasil Pencarian */}
      <main className="flex-1 overflow-y-auto px-4 py-4 mobile-scroll">
        {loading ? (
          <SkeletonList count={4} />
        ) : filtered.length === 0 ? (
          <EmptyState
            icon={SearchX}
            title="Barang belum ditemukan"
            description="Coba ubah kata kunci, kurangi filter lokasi atau tanggal, atau buat laporan baru agar orang lain bisa membantu."
            action={
              <Button fullWidth variant="secondary" onClick={resetAllFilters}>
                Reset Semua Filter
              </Button>
            }
          />
        ) : layout === 'grid' ? (
          <div className="grid grid-cols-2 gap-3 pb-2">
            {filtered.map((item) => (
              <ItemCard key={item.id} item={item} layout="grid" showStatus />
            ))}
          </div>
        ) : (
          <div className="flex flex-col gap-2.5 pb-2">
            {filtered.map((item) => (
              <ItemCard key={item.id} item={item} layout="list" showStatus />
            ))}
          </div>
        )}
      </main>

      {/* Bottom Sheet Filter Lanjutan */}
      <BottomSheet
        open={filterOpen}
        onClose={() => setFilterOpen(false)}
        title="Filter & Urutkan"
        subtitle="Saring laporan agar lebih cepat menemukan barang."
        footer={
          <div className="grid grid-cols-2 gap-2.5">
            <Button variant="secondary" onClick={resetAllFilters}>
              Reset
            </Button>
            <Button onClick={applyFilter}>Terapkan Filter</Button>
          </div>
        }
      >
        <div className="space-y-4">
          <ListPicker
            id="filter-category"
            label="Kategori Barang"
            placeholder="Semua kategori"
            value={draft.category}
            onChange={(val) => setDraft((p) => ({ ...p, category: val }))}
            options={CATEGORIES.map((c) => ({ value: c.id, label: c.label }))}
          />
          <ListPicker
            id="filter-city"
            label="Kota / Wilayah"
            placeholder="Semua wilayah"
            value={draft.city}
            onChange={(val) => setDraft((p) => ({ ...p, city: val }))}
            options={CITIES.map((c) => ({ value: c.id, label: c.label }))}
          />
          <ListPicker
            id="filter-status"
            label="Status Laporan"
            placeholder="Semua status"
            value={draft.statusFilter}
            onChange={(val) => setDraft((p) => ({ ...p, statusFilter: val }))}
            options={[
              { value: 'diverifikasi', label: 'Diverifikasi (Tayang)' },
              { value: 'diklaim', label: 'Diklaim' },
              { value: 'dikembalikan', label: 'Dikembalikan' },
            ]}
          />
          <DatePicker
            id="filter-date-from"
            label="Dilaporkan Mulai Tanggal"
            value={draft.dateFrom}
            onChange={(val) => setDraft((p) => ({ ...p, dateFrom: val }))}
          />
          <ListPicker
            id="filter-sort"
            label="Urutkan Berdasarkan"
            placeholder=""
            value={draft.sortBy}
            onChange={(val) => setDraft((p) => ({ ...p, sortBy: val }))}
            options={[
              { value: 'terbaru', label: 'Terbaru' },
              { value: 'terlama', label: 'Terlama' },
              { value: 'judul', label: 'Nama (A – Z)' },
            ]}
          />
        </div>
      </BottomSheet>

      <BottomNav />
    </div>
  );
}
