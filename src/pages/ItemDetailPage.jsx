import { useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  MapPin,
  Calendar,
  Clock,
  Lock,
  Phone,
  MessageCircle,
  ShieldCheck,
  Sparkles,
  CheckCircle2,
  EyeOff,
  FileSearch,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { CATEGORY_MAP, CITIES, ROLES } from '../data/constants';
import { formatDateLong, formatPhoneReadable, maskPhoneNumber } from '../utils/format';
import { findMatchesForItem } from '../utils/matching';
import { TopBar } from '../components/layout/TopBar';
import { Badge, StatusIndicator, TypeBadge } from '../components/ui/Badge';
import { Breadcrumbs, EmptyState, StickyActionBar } from '../components/ui/Feedback';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { ModalDialog } from '../components/ui/Overlay';
import { SafeImage } from '../components/ui/SafeImage';
import { Timeline } from '../components/domain/Timeline';

export function ItemDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const {
    items,
    claims,
    role,
    currentUser,
    canViewPhoneForItem,
    canViewSecretForItem,
    ensureChatRoomForItem,
    markItemReturned,
  } = useApp();

  const [confirmReturnOpen, setConfirmReturnOpen] = useState(false);

  const item = useMemo(() => items.find((i) => i.id === id), [items, id]);

  const userClaim = useMemo(() => {
    if (!currentUser || !item) return null;
    return claims.find((c) => c.itemId === item.id && c.claimantId === currentUser.id) || null;
  }, [claims, currentUser, item]);

  const matches = useMemo(
    () => (item ? findMatchesForItem(item, items, 65).slice(0, 2) : []),
    [item, items]
  );

  if (!item) {
    return (
      <div className="flex-1 flex flex-col bg-surface">
        <TopBar title="Detail Barang" showBack showMenu={false} />
        <div className="p-5">
          <EmptyState
            icon={FileSearch}
            title="Laporan tidak ditemukan"
            description="Laporan mungkin telah dihapus atau tautan tidak valid."
            action={<Button fullWidth onClick={() => navigate('/search')}>Kembali ke Pencarian</Button>}
          />
        </div>
      </div>
    );
  }

  const cat = CATEGORY_MAP[item.category];
  const cityLabel = CITIES.find((c) => c.id === item.city)?.label || item.city;
  const phoneVisible = canViewPhoneForItem(item);
  const secretVisible = canViewSecretForItem(item);
  const isOwner = currentUser?.id === item.reporterId;
  const isApprovedClaimant = userClaim?.status === 'disetujui';
  const canMarkReturned =
    item.status === 'diklaim' && (role === ROLES.ADMIN || isOwner || isApprovedClaimant);

  const handleOpenChat = () => {
    if (role === ROLES.GUEST) {
      navigate('/auth', { state: { from: `/items/${item.id}` } });
      return;
    }
    const roomId = ensureChatRoomForItem(item.id);
    if (roomId) navigate(`/chat/${roomId}`, { state: { backTo: `/items/${item.id}` } });
  };

  return (
    <div className="flex-1 flex flex-col bg-surface overflow-hidden">
      <TopBar title="Detail Barang" subtitle={item.ticketCode} showBack showMenu={false} />

      <main className="flex-1 overflow-y-auto mobile-scroll">
        {/* Breadcrumbs */}
        <div className="px-4 py-2 bg-white border-b border-slate-100">
          <Breadcrumbs
            items={[
              { label: 'Beranda', to: '/' },
              { label: 'Cari', to: '/search' },
              { label: item.title },
            ]}
          />
        </div>

        {/* Foto Barang */}
        <div className="relative aspect-[4/3] bg-slate-200 overflow-hidden">
          <SafeImage src={item.image} alt={item.title} className="w-full h-full object-cover" />
          <div className="absolute top-3 left-3 flex items-center gap-2">
            <TypeBadge type={item.type} className="shadow-sm" />
            <StatusIndicator status={item.status} className="shadow-sm" />
          </div>
        </div>

        <div className="p-4 space-y-4">
          {/* Judul & Info Dasar */}
          <div>
            <div className="flex items-center gap-2 mb-1.5">
              <Badge variant="brand">{cat?.label || item.category}</Badge>
              <span className="text-[11px] font-medium text-slate-400">{item.ticketCode}</span>
            </div>
            <h1 className="text-lg font-extrabold text-slate-900 leading-snug">{item.title}</h1>
            <p className="text-xs text-slate-600 leading-relaxed mt-2">{item.generalDesc}</p>
          </div>

          {/* Kartu Lokasi & Waktu */}
          <Card className="p-3.5 space-y-2.5">
            <div className="flex items-start gap-2.5">
              <MapPin className="w-4 h-4 text-brand-700 mt-0.5 shrink-0" />
              <div className="text-xs">
                <p className="font-bold text-slate-800">
                  {item.area}, {cityLabel}
                </p>
                <p className="text-slate-500 mt-0.5">{item.locationDetail}</p>
              </div>
            </div>
            <div className="h-px bg-slate-100" />
            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="flex items-center gap-2">
                <Calendar className="w-4 h-4 text-slate-400 shrink-0" />
                <span className="font-medium text-slate-700">{formatDateLong(item.date)}</span>
              </div>
              <div className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-slate-400 shrink-0" />
                <span className="font-medium text-slate-700">Sekitar {item.time} WITA</span>
              </div>
            </div>
          </Card>

          {/* Kartu Privasi: Ciri Khusus & Kontak HP */}
          <Card className="p-3.5 border-brand-200 bg-brand-50/40 space-y-3">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-brand-700 shrink-0" />
              <h2 className="text-xs font-extrabold text-slate-900">Perlindungan Privasi</h2>
            </div>

            {/* Ciri Khusus */}
            <div className="p-3 rounded-xl bg-white border border-slate-200">
              <div className="flex items-center justify-between gap-2 mb-1">
                <span className="text-[11px] font-bold text-slate-700">Ciri Khusus Rahasia</span>
                <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-amber-800 bg-amber-50 px-2 py-0.5 rounded-full border border-amber-200">
                  {secretVisible ? <ShieldCheck className="w-3 h-3" /> : <EyeOff className="w-3 h-3" />}
                  {secretVisible ? (role === ROLES.ADMIN ? 'Khusus Admin' : 'Milik Anda') : 'Disembunyikan'}
                </span>
              </div>
              {secretVisible ? (
                <div className="space-y-1">
                  <p className="text-[11px] text-slate-500">Pertanyaan: {item.secretPrompt}</p>
                  <p className="text-xs font-semibold text-slate-900 bg-amber-50/70 p-2 rounded-lg border border-amber-100">
                    {item.secretAnswer}
                  </p>
                </div>
              ) : (
                <p className="text-[11px] text-slate-500 leading-relaxed">
                  Tidak ditampilkan ke publik. Hanya dipakai sebagai pertanyaan verifikasi saat proses klaim barang.
                </p>
              )}
            </div>

            {/* Nomor HP Pelapor */}
            <div className="p-3 rounded-xl bg-white border border-slate-200 flex items-center justify-between gap-2">
              <div className="min-w-0">
                <span className="text-[11px] font-bold text-slate-700 block">
                  Kontak Pelapor ({item.reporterName})
                </span>
                <span className="text-xs font-mono font-semibold text-slate-900 mt-0.5 block">
                  {phoneVisible ? formatPhoneReadable(item.reporterPhone) : maskPhoneNumber(item.reporterPhone)}
                </span>
                {!phoneVisible && (
                  <span className="text-[10px] text-slate-500">
                    Terbuka otomatis setelah klaim disetujui Admin
                  </span>
                )}
              </div>
              <div
                className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                  phoneVisible ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-400'
                }`}
              >
                {phoneVisible ? <Phone className="w-4 h-4" /> : <Lock className="w-4 h-4" />}
              </div>
            </div>
          </Card>

          {/* Status Klaim Pengguna jika sudah pernah mengklaim */}
          {userClaim && (
            <Card className="p-3.5 bg-sky-50 border-sky-200">
              <p className="text-xs font-bold text-sky-900">
                Status Klaim Anda: {userClaim.status === 'menunggu' ? 'Menunggu Verifikasi Admin' : userClaim.status === 'disetujui' ? 'Disetujui!' : 'Ditolak'}
              </p>
              {userClaim.adminNote && (
                <p className="text-[11px] text-sky-800 mt-1">Catatan: {userClaim.adminNote}</p>
              )}
            </Card>
          )}

          {/* Timeline Status */}
          <Card className="p-3.5">
            <h2 className="text-xs font-extrabold text-slate-900 mb-3">Progres Status Barang</h2>
            <Timeline item={item} />
          </Card>

          {/* Saran Kecocokan Terkait */}
          {matches.length > 0 && (
            <section className="pb-2">
              <div className="flex items-center gap-1.5 mb-2">
                <Sparkles className="w-4 h-4 text-accent-600" />
                <h2 className="text-xs font-extrabold text-slate-900">Potensi Barang yang Cocok</h2>
              </div>
              <div className="space-y-2">
                {matches.map((m) => (
                  <Card
                    key={m.item.id}
                    onClick={() => navigate(`/items/${m.item.id}`)}
                    className="p-2.5 flex items-center gap-3"
                  >
                    <img
                      src={m.item.image}
                      alt={m.item.title}
                      className="w-14 h-14 rounded-xl object-cover bg-slate-100 shrink-0"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5">
                        <Badge variant="accent" className="text-[10px] px-2 py-0.5">
                          Cocok {m.score}%
                        </Badge>
                      </div>
                      <p className="text-xs font-bold text-slate-900 truncate mt-1">
                        {m.item.title}
                      </p>
                      <p className="text-[10px] text-slate-500 truncate">
                        {m.reasons.join(' · ')}
                      </p>
                    </div>
                  </Card>
                ))}
              </div>
            </section>
          )}
        </div>
      </main>

      {/* Sticky Action Button di area thumb zone */}
      <StickyActionBar>
        {item.status === 'dikembalikan' ? (
          <div className="flex items-center justify-center gap-2 py-2.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold">
            <CheckCircle2 className="w-4 h-4" />
            <span>Barang sudah berhasil dikembalikan</span>
          </div>
        ) : canMarkReturned ? (
          <div className="grid grid-cols-2 gap-2.5">
            <Button variant="secondary" onClick={handleOpenChat}>
              <MessageCircle className="w-4 h-4" />
              <span>Chat</span>
            </Button>
            <Button onClick={() => setConfirmReturnOpen(true)}>
              <CheckCircle2 className="w-4 h-4" />
              <span>Tandai Kembali</span>
            </Button>
          </div>
        ) : role === ROLES.GUEST ? (
          <Button
            fullWidth
            size="lg"
            onClick={() => navigate('/auth', { state: { from: `/items/${item.id}` } })}
          >
            Masuk untuk Klaim atau Chat
          </Button>
        ) : isOwner ? (
          <div className="grid grid-cols-2 gap-2.5">
            <Button variant="secondary" onClick={() => navigate('/history')}>
              Lihat Riwayat
            </Button>
            <Button onClick={handleOpenChat}>
              <MessageCircle className="w-4 h-4" />
              <span>Buka Chat</span>
            </Button>
          </div>
        ) : item.status === 'diverifikasi' ? (
          <div className="grid grid-cols-2 gap-2.5">
            <Button variant="secondary" onClick={handleOpenChat}>
              <MessageCircle className="w-4 h-4" />
              <span>Tanya Pelapor</span>
            </Button>
            <Button
              id="btn-claim-item"
              disabled={Boolean(userClaim && userClaim.status === 'menunggu')}
              onClick={() => navigate(`/items/${item.id}/claim`)}
            >
              {userClaim?.status === 'menunggu'
                ? 'Klaim Diproses'
                : item.type === 'ditemukan'
                ? 'Klaim Barang Ini'
                : 'Saya Menemukan'}
            </Button>
          </div>
        ) : (
          <Button fullWidth variant="secondary" onClick={handleOpenChat}>
            <MessageCircle className="w-4 h-4" />
            <span>Buka Chat</span>
          </Button>
        )}
      </StickyActionBar>

      {/* Modal Konfirmasi Dikembalikan */}
      <ModalDialog
        open={confirmReturnOpen}
        onClose={() => setConfirmReturnOpen(false)}
        title="Konfirmasi Pengembalian"
        footer={
          <>
            <Button variant="secondary" fullWidth onClick={() => setConfirmReturnOpen(false)}>
              Batal
            </Button>
            <Button
              fullWidth
              onClick={() => {
                markItemReturned(item.id);
                setConfirmReturnOpen(false);
                navigate('/success', {
                  state: {
                    kind: 'returned',
                    title: 'Barang Berhasil Kembali!',
                    subtitle: `Terima kasih telah membantu mengembalikan "${item.title}".`,
                    ticketCode: item.ticketCode,
                    itemId: item.id,
                  },
                });
              }}
            >
              Ya, Sudah Kembali
            </Button>
          </>
        }
      >
        <p className="text-xs text-slate-600 leading-relaxed">
          Pastikan barang <strong>{item.title}</strong> benar-benar sudah diserahterimakan kepada pemiliknya. Status akan berubah menjadi <strong>Dikembalikan</strong>.
        </p>
      </ModalDialog>
    </div>
  );
}
