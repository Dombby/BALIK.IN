import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ShieldCheck,
  CheckCircle2,
  XCircle,
  PackageCheck,
  Lock,
  ClipboardCheck,
  AlertCircle,
  Eye,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { ROLES, CATEGORY_MAP, CITIES } from '../data/constants';
import { formatDateShort, formatPhoneReadable } from '../utils/format';
import { TopBar } from '../components/layout/TopBar';
import { BottomNav } from '../components/layout/BottomNav';
import { Breadcrumbs, EmptyState } from '../components/ui/Feedback';
import { Card } from '../components/ui/Card';
import { SegmentedControl } from '../components/ui/SegmentedControl';
import { Button } from '../components/ui/Button';
import { Badge, StatusIndicator, TypeBadge } from '../components/ui/Badge';
import { ModalDialog } from '../components/ui/Overlay';
import { TextArea } from '../components/ui/Inputs';

export function AdminDashboardPage() {
  const {
    items,
    claims,
    role,
    switchRole,
    verifyItemReport,
    reviewClaim,
    markItemReturned,
  } = useApp();
  const navigate = useNavigate();

  const [tab, setTab] = useState('laporan');
  const [rejectModal, setRejectModal] = useState({ open: false, kind: 'item', id: null, title: '' });
  const [rejectReason, setRejectReason] = useState('');
  const [rejectError, setRejectError] = useState('');

  const pendingReports = useMemo(() => items.filter((i) => i.status === 'dilaporkan'), [items]);
  const pendingClaims = useMemo(() => claims.filter((c) => c.status === 'menunggu'), [claims]);
  const claimedItems = useMemo(() => items.filter((i) => i.status === 'diklaim'), [items]);
  const returnedItems = useMemo(() => items.filter((i) => i.status === 'dikembalikan'), [items]);

  if (role !== ROLES.ADMIN) {
    return (
      <div className="flex-1 flex flex-col bg-surface overflow-hidden">
        <TopBar title="Dashboard Admin" showNotif />
        <div className="flex-1 flex items-center p-5">
          <EmptyState
            icon={Lock}
            title="Akses khusus Admin"
            description="Halaman ini digunakan Admin untuk memverifikasi laporan baru dan mencocokkan ciri khusus klaim."
            action={
              <Button fullWidth variant="accent" onClick={() => switchRole(ROLES.ADMIN)}>
                <ShieldCheck className="w-4 h-4" />
                <span>Masuk sebagai Admin (Demo)</span>
              </Button>
            }
          />
        </div>
        <BottomNav />
      </div>
    );
  }

  const openReject = (kind, id, title) => {
    setRejectReason('');
    setRejectError('');
    setRejectModal({ open: true, kind, id, title });
  };

  const confirmReject = () => {
    if (rejectReason.trim().length < 5) {
      setRejectError('Tuliskan alasan penolakan minimal 5 karakter.');
      return;
    }
    if (rejectModal.kind === 'item') {
      verifyItemReport(rejectModal.id, false, rejectReason.trim());
    } else {
      reviewClaim(rejectModal.id, false, rejectReason.trim());
    }
    setRejectModal({ open: false, kind: 'item', id: null, title: '' });
  };

  return (
    <div className="flex-1 flex flex-col bg-surface overflow-hidden">
      <TopBar title="Dashboard Admin" subtitle="Verifikasi laporan & klaim" showNotif />

      <main className="flex-1 overflow-y-auto px-4 py-3 space-y-4 mobile-scroll">
        <Breadcrumbs items={[{ label: 'Beranda', to: '/' }, { label: 'Dashboard Admin' }]} />

        {/* Statistik Ringkas (4 KPI) */}
        <section aria-label="Statistik ringkas" className="grid grid-cols-2 gap-2.5">
          <Card className="p-3 bg-white">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-semibold text-slate-500">Total Laporan</span>
              <ClipboardCheck className="w-4 h-4 text-brand-700" />
            </div>
            <div className="text-2xl font-extrabold text-slate-900 mt-1">{items.length}</div>
          </Card>
          <Card className="p-3 bg-amber-50 border-amber-200">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-semibold text-amber-900">Perlu Verifikasi</span>
              <AlertCircle className="w-4 h-4 text-amber-700" />
            </div>
            <div className="text-2xl font-extrabold text-amber-900 mt-1">
              {pendingReports.length + pendingClaims.length}
            </div>
          </Card>
          <Card className="p-3 bg-sky-50 border-sky-200">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-semibold text-sky-900">Klaim Aktif</span>
              <ShieldCheck className="w-4 h-4 text-sky-700" />
            </div>
            <div className="text-2xl font-extrabold text-sky-900 mt-1">{claimedItems.length}</div>
          </Card>
          <Card className="p-3 bg-emerald-50 border-emerald-200">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-semibold text-emerald-900">Dikembalikan</span>
              <PackageCheck className="w-4 h-4 text-emerald-700" />
            </div>
            <div className="text-2xl font-extrabold text-emerald-900 mt-1">{returnedItems.length}</div>
          </Card>
        </section>

        {/* Tab Antrean Admin */}
        <SegmentedControl
          size="sm"
          value={tab}
          onChange={setTab}
          options={[
            { value: 'laporan', label: 'Laporan', count: pendingReports.length },
            { value: 'klaim', label: 'Klaim', count: pendingClaims.length },
            { value: 'selesai', label: 'Serah Terima', count: claimedItems.length },
          ]}
        />

        {/* Tab 1: Verifikasi Laporan Baru */}
        {tab === 'laporan' && (
          <section className="space-y-3 pb-3">
            {pendingReports.length === 0 ? (
              <EmptyState
                icon={CheckCircle2}
                title="Semua laporan sudah ditinjau"
                description="Tidak ada laporan baru yang menunggu verifikasi saat ini."
              />
            ) : (
              pendingReports.map((item) => {
                const cityLabel = CITIES.find((c) => c.id === item.city)?.label || item.city;
                return (
                  <Card key={item.id} className="overflow-hidden">
                    <div className="p-3.5 space-y-3">
                      <div className="flex gap-3">
                        <img
                          src={item.image}
                          alt={item.title}
                          className="w-20 h-20 rounded-xl object-cover bg-slate-100 shrink-0"
                        />
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-1.5 flex-wrap mb-1">
                            <TypeBadge type={item.type} className="px-2 py-0.5 text-[10px]" />
                            <Badge variant="brand" className="px-2 py-0.5 text-[10px]">
                              {CATEGORY_MAP[item.category]?.shortLabel}
                            </Badge>
                          </div>
                          <h3 className="text-xs font-extrabold text-slate-900 line-clamp-1">
                            {item.title}
                          </h3>
                          <p className="text-[11px] text-slate-500 mt-0.5">
                            {item.area}, {cityLabel} · {formatDateShort(item.date)}
                          </p>
                          <p className="text-[10px] text-slate-500 mt-0.5">
                            Pelapor: {item.reporterName} ({formatPhoneReadable(item.reporterPhone)})
                          </p>
                        </div>
                      </div>

                      <p className="text-[11px] text-slate-600 leading-relaxed">
                        {item.generalDesc}
                      </p>

                      <div className="p-2.5 rounded-xl bg-amber-50 border border-amber-200 text-[11px] text-amber-950">
                        <strong className="block text-[10px] uppercase tracking-wide text-amber-800 mb-0.5">
                          Ciri Khusus Rahasia (Hanya Admin)
                        </strong>
                        {item.secretAnswer}
                      </div>

                      <div className="grid grid-cols-2 gap-2">
                        <Button
                          variant="dangerOutline"
                          size="sm"
                          onClick={() => openReject('item', item.id, item.title)}
                        >
                          <XCircle className="w-4 h-4" />
                          <span>Tolak</span>
                        </Button>
                        <Button
                          size="sm"
                          onClick={() => verifyItemReport(item.id, true)}
                        >
                          <CheckCircle2 className="w-4 h-4" />
                          <span>Setujui</span>
                        </Button>
                      </div>
                    </div>
                  </Card>
                );
              })
            )}
          </section>
        )}

        {/* Tab 2: Verifikasi Klaim */}
        {tab === 'klaim' && (
          <section className="space-y-3 pb-3">
            {pendingClaims.length === 0 ? (
              <EmptyState
                icon={CheckCircle2}
                title="Tidak ada klaim menunggu"
                description="Semua pengajuan klaim sudah selesai diverifikasi."
              />
            ) : (
              pendingClaims.map((claim) => {
                const targetItem = items.find((i) => i.id === claim.itemId);
                return (
                  <Card key={claim.id} className="p-3.5 space-y-3">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <span className="text-[10px] font-mono text-slate-400">
                          {claim.ticketCode}
                        </span>
                        <h3 className="text-xs font-extrabold text-slate-900 truncate">
                          {targetItem?.title || 'Barang'}
                        </h3>
                        <p className="text-[11px] text-slate-500">
                          Pengklaim: <strong>{claim.claimantName}</strong>
                        </p>
                      </div>
                      {targetItem && (
                        <button
                          type="button"
                          onClick={() => navigate(`/items/${targetItem.id}`)}
                          className="inline-flex items-center gap-1 text-[11px] font-semibold text-brand-700 hover:underline min-h-[44px] shrink-0"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          <span>Detail</span>
                        </button>
                      )}
                    </div>

                    {/* Perbandingan Rahasia vs Jawaban Pengklaim */}
                    <div className="grid grid-cols-1 gap-2 text-[11px]">
                      <div className="p-2.5 rounded-xl bg-amber-50 border border-amber-200">
                        <span className="block font-bold text-amber-900 text-[10px] uppercase mb-0.5">
                          Kunci Ciri Khusus Pelapor
                        </span>
                        <span className="text-amber-950">
                          {targetItem?.secretAnswer || '-'}
                        </span>
                      </div>
                      <div className="p-2.5 rounded-xl bg-sky-50 border border-sky-200">
                        <span className="block font-bold text-sky-900 text-[10px] uppercase mb-0.5">
                          Jawaban Pengklaim
                        </span>
                        <span className="text-sky-950">{claim.verificationAnswer}</span>
                      </div>
                    </div>

                    {claim.proofImage && (
                      <div>
                        <span className="text-[10px] font-bold text-slate-500 block mb-1">
                          Bukti Foto Terlampir
                        </span>
                        <img
                          src={claim.proofImage}
                          alt="Bukti klaim"
                          className="w-full h-32 object-cover rounded-xl border border-slate-200"
                        />
                      </div>
                    )}

                    <div className="grid grid-cols-2 gap-2">
                      <Button
                        variant="dangerOutline"
                        size="sm"
                        onClick={() => openReject('claim', claim.id, targetItem?.title || 'Klaim')}
                      >
                        <XCircle className="w-4 h-4" />
                        <span>Tolak Klaim</span>
                      </Button>
                      <Button
                        size="sm"
                        onClick={() => reviewClaim(claim.id, true, 'Ciri khusus sesuai dengan data pelapor.')}
                      >
                        <CheckCircle2 className="w-4 h-4" />
                        <span>Setujui Klaim</span>
                      </Button>
                    </div>
                  </Card>
                );
              })
            )}
          </section>
        )}

        {/* Tab 3: Serah Terima / Dikembalikan */}
        {tab === 'selesai' && (
          <section className="space-y-3 pb-3">
            {claimedItems.length === 0 ? (
              <EmptyState
                icon={PackageCheck}
                title="Belum ada barang menunggu serah terima"
                description="Barang dengan klaim yang disetujui akan muncul di sini hingga ditandai Dikembalikan."
              />
            ) : (
              claimedItems.map((item) => (
                <Card key={item.id} className="p-3.5 space-y-3">
                  <div className="flex gap-3 items-center">
                    <img
                      src={item.image}
                      alt={item.title}
                      className="w-16 h-16 rounded-xl object-cover bg-slate-100 shrink-0"
                    />
                    <div className="min-w-0 flex-1">
                      <StatusIndicator status={item.status} className="mb-1" />
                      <h3 className="text-xs font-extrabold text-slate-900 truncate">
                        {item.title}
                      </h3>
                      <p className="text-[11px] text-slate-500">
                        Pelapor: {item.reporterName} · {formatPhoneReadable(item.reporterPhone)}
                      </p>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <Button variant="secondary" size="sm" onClick={() => navigate(`/items/${item.id}`)}>
                      Lihat Detail
                    </Button>
                    <Button
                      size="sm"
                      onClick={() =>
                        markItemReturned(item.id, 'Serah terima dikonfirmasi oleh Admin.')
                      }
                    >
                      <PackageCheck className="w-4 h-4" />
                      <span>Dikembalikan</span>
                    </Button>
                  </div>
                </Card>
              ))
            )}
          </section>
        )}
      </main>

      {/* Modal Alasan Penolakan */}
      <ModalDialog
        open={rejectModal.open}
        onClose={() => setRejectModal((p) => ({ ...p, open: false }))}
        title={rejectModal.kind === 'item' ? 'Tolak Laporan' : 'Tolak Klaim'}
        footer={
          <>
            <Button
              variant="secondary"
              fullWidth
              onClick={() => setRejectModal((p) => ({ ...p, open: false }))}
            >
              Batal
            </Button>
            <Button variant="danger" fullWidth onClick={confirmReject}>
              Konfirmasi Tolak
            </Button>
          </>
        }
      >
        <div className="space-y-3">
          <p className="text-xs text-slate-600">
            Masukkan alasan penolakan untuk <strong>{rejectModal.title}</strong> agar pelapor dapat memperbaikinya.
          </p>
          <TextArea
            id="reject-reason"
            label="Alasan Penolakan"
            required
            rows={3}
            placeholder="Contoh: Foto buram atau jawaban ciri khusus belum sesuai."
            value={rejectReason}
            onChange={(e) => {
              setRejectReason(e.target.value);
              if (rejectError) setRejectError('');
            }}
            error={rejectError}
          />
        </div>
      </ModalDialog>

      <BottomNav />
    </div>
  );
}
