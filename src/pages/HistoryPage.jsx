import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Clock, Lock, ChevronDown, ChevronUp, FileText } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { CLAIM_STATUS_META, ROLES } from '../data/constants';
import { formatDateShort } from '../utils/format';
import { TopBar } from '../components/layout/TopBar';
import { BottomNav } from '../components/layout/BottomNav';
import { SegmentedControl } from '../components/ui/SegmentedControl';
import { Card } from '../components/ui/Card';
import { StatusIndicator, TypeBadge } from '../components/ui/Badge';
import { EmptyState } from '../components/ui/Feedback';
import { Button } from '../components/ui/Button';
import { Timeline } from '../components/domain/Timeline';

export function HistoryPage() {
  const { items, claims, role, currentUser } = useApp();
  const navigate = useNavigate();
  const [tab, setTab] = useState('laporan');
  const [expandedId, setExpandedId] = useState(null);

  const myItems = useMemo(() => {
    if (role === ROLES.ADMIN) return items;
    if (!currentUser) return [];
    return items.filter((i) => i.reporterId === currentUser.id);
  }, [items, role, currentUser]);

  const myClaims = useMemo(() => {
    if (role === ROLES.ADMIN) return claims;
    if (!currentUser) return [];
    return claims.filter((c) => c.claimantId === currentUser.id);
  }, [claims, role, currentUser]);

  return (
    <div className="flex-1 flex flex-col bg-surface overflow-hidden">
      <TopBar
        title="Riwayat & Timeline"
        subtitle={role === ROLES.ADMIN ? 'Semua laporan & klaim' : 'Aktivitas akun Anda'}
        showNotif
      />

      {role === ROLES.GUEST ? (
        <div className="flex-1 flex items-center p-5">
          <EmptyState
            icon={Lock}
            title="Riwayat khusus Member"
            description="Masuk ke akun Member untuk melacak status laporan dan pengajuan klaim Anda."
            action={
              <Button fullWidth onClick={() => navigate('/auth', { state: { from: '/history' } })}>
                Masuk Sekarang
              </Button>
            }
          />
        </div>
      ) : (
        <>
          <div className="bg-white px-4 py-3 border-b border-slate-200 shrink-0">
            <SegmentedControl
              value={tab}
              onChange={setTab}
              options={[
                { value: 'laporan', label: 'Laporan Saya', count: myItems.length },
                { value: 'klaim', label: 'Klaim Saya', count: myClaims.length },
              ]}
            />
          </div>

          <main className="flex-1 overflow-y-auto px-4 py-4 space-y-3 mobile-scroll">
            {tab === 'laporan' ? (
              myItems.length === 0 ? (
                <EmptyState
                  icon={FileText}
                  title="Belum ada laporan"
                  description="Laporkan barang hilang atau temuan untuk mulai memantau progres pengembalian."
                  action={
                    <Button fullWidth onClick={() => navigate('/report')}>
                      Buat Laporan Pertama
                    </Button>
                  }
                />
              ) : (
                myItems.map((item) => {
                  const isOpen = expandedId === item.id;
                  return (
                    <Card key={item.id} className="overflow-hidden">
                      <div className="p-3 flex gap-3 items-start">
                        <img
                          src={item.image}
                          alt={item.title}
                          onClick={() => navigate(`/items/${item.id}`)}
                          className="w-16 h-16 rounded-xl object-cover bg-slate-100 shrink-0 cursor-pointer"
                        />
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-1.5 flex-wrap mb-1">
                            <TypeBadge type={item.type} className="px-2 py-0.5 text-[10px]" />
                            <StatusIndicator status={item.status} className="px-2 py-0.5 text-[10px]" />
                          </div>
                          <button
                            type="button"
                            onClick={() => navigate(`/items/${item.id}`)}
                            className="text-left text-[13px] font-bold text-slate-900 hover:text-brand-700 line-clamp-1"
                          >
                            {item.title}
                          </button>
                          <p className="text-[11px] text-slate-500 mt-0.5">
                            {item.ticketCode} · {formatDateShort(item.date)}
                          </p>
                        </div>
                      </div>

                      <div className="px-3 pb-3 flex items-center justify-between gap-2">
                        <button
                          type="button"
                          onClick={() => setExpandedId(isOpen ? null : item.id)}
                          className="inline-flex items-center gap-1 text-xs font-semibold text-brand-700 hover:underline min-h-[44px]"
                        >
                          <Clock className="w-3.5 h-3.5" />
                          <span>{isOpen ? 'Tutup Timeline' : 'Lihat Timeline Status'}</span>
                          {isOpen ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                        </button>
                        <button
                          type="button"
                          onClick={() => navigate(`/items/${item.id}`)}
                          className="text-xs font-semibold text-slate-600 hover:text-slate-900 min-h-[44px] px-2"
                        >
                          Detail
                        </button>
                      </div>

                      {isOpen && (
                        <div className="px-4 py-3 bg-slate-50 border-t border-slate-100 animate-fade-in">
                          <Timeline item={item} />
                        </div>
                      )}
                    </Card>
                  );
                })
              )
            ) : myClaims.length === 0 ? (
              <EmptyState
                icon={Clock}
                title="Belum ada pengajuan klaim"
                description="Cari barang yang cocok di halaman Pencarian lalu ajukan klaim kepemilikan."
                action={
                  <Button fullWidth variant="secondary" onClick={() => navigate('/search')}>
                    Cari Barang Sekarang
                  </Button>
                }
              />
            ) : (
              myClaims.map((claim) => {
                const targetItem = items.find((i) => i.id === claim.itemId);
                const meta = CLAIM_STATUS_META[claim.status] || CLAIM_STATUS_META.menunggu;
                return (
                  <Card
                    key={claim.id}
                    onClick={() => targetItem && navigate(`/items/${targetItem.id}`)}
                    className="p-3.5 space-y-2.5"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="text-[11px] font-mono text-slate-400">{claim.ticketCode}</p>
                        <h3 className="text-[13px] font-bold text-slate-900 truncate mt-0.5">
                          {targetItem?.title || 'Barang'}
                        </h3>
                      </div>
                      <span
                        className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold border shrink-0 ${meta.badgeClass}`}
                      >
                        <span className={`w-1.5 h-1.5 rounded-full ${meta.dotClass}`} />
                        {meta.label}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-600 line-clamp-2 bg-slate-50 p-2 rounded-lg">
                      Jawaban Anda: &ldquo;{claim.verificationAnswer}&rdquo;
                    </p>
                    {claim.adminNote && (
                      <p className="text-[11px] font-medium text-brand-800">
                        Catatan Admin: {claim.adminNote}
                      </p>
                    )}
                    {targetItem && (
                      <div className="pt-2 border-t border-slate-100">
                        <Timeline item={targetItem} />
                      </div>
                    )}
                  </Card>
                );
              })
            )}
          </main>
        </>
      )}

      <BottomNav />
    </div>
  );
}
