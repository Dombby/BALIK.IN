import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Bell, Sparkles, CheckCheck, ArrowRight, Lock } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { ROLES } from '../data/constants';
import { formatTimeAgo } from '../utils/format';
import { TopBar } from '../components/layout/TopBar';
import { BottomNav } from '../components/layout/BottomNav';
import { SegmentedControl } from '../components/ui/SegmentedControl';
import { Card } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { EmptyState } from '../components/ui/Feedback';
import { Button } from '../components/ui/Button';

export function NotificationsPage() {
  const {
    notifications,
    matchSuggestions,
    readMatchIds,
    role,
    markNotificationRead,
    markMatchRead,
    markAllNotificationsRead,
  } = useApp();
  const navigate = useNavigate();
  const [tab, setTab] = useState('semua');

  const roleNotifs = useMemo(() => {
    if (role === ROLES.GUEST) return [];
    return notifications.filter((n) => !n.targetRoles || n.targetRoles.includes(role));
  }, [notifications, role]);

  const showMatches = tab === 'semua' || tab === 'cocok';
  const showStatus = tab === 'semua' || tab === 'status';

  return (
    <div className="flex-1 flex flex-col bg-surface overflow-hidden">
      <TopBar
        title="Notifikasi"
        subtitle="Status & saran barang cocok"
        showNotif={false}
        rightSlot={
          role !== ROLES.GUEST ? (
            <button
              type="button"
              onClick={markAllNotificationsRead}
              className="touch-target flex items-center gap-1 px-2.5 text-xs font-semibold text-brand-700 hover:bg-brand-50 rounded-xl"
            >
              <CheckCheck className="w-4 h-4" />
              <span className="hidden sm:inline">Baca semua</span>
            </button>
          ) : null
        }
      />

      {role === ROLES.GUEST ? (
        <div className="flex-1 flex items-center p-5">
          <EmptyState
            icon={Lock}
            title="Masuk untuk melihat notifikasi"
            description="Dapatkan saran kecocokan barang otomatis dan pembaruan status klaim Anda."
            action={
              <Button fullWidth onClick={() => navigate('/auth', { state: { from: '/notifications' } })}>
                Masuk Sekarang
              </Button>
            }
          />
        </div>
      ) : (
        <>
          <div className="bg-white px-4 py-3 border-b border-slate-200 shrink-0">
            <SegmentedControl
              size="sm"
              value={tab}
              onChange={setTab}
              options={[
                { value: 'semua', label: 'Semua' },
                { value: 'cocok', label: 'Cocok', count: matchSuggestions.length },
                { value: 'status', label: 'Status', count: roleNotifs.filter((n) => !n.read).length },
              ]}
            />
          </div>

          <main className="flex-1 overflow-y-auto px-4 py-4 space-y-4 mobile-scroll">
            {/* Saran Kecocokan Otomatis */}
            {showMatches && matchSuggestions.length > 0 && (
              <section className="space-y-2.5">
                <div className="flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4 text-accent-600" />
                  <h2 className="text-xs font-extrabold text-slate-900">
                    Saran Barang yang Cocok
                  </h2>
                </div>
                {matchSuggestions.map((match) => {
                  const isRead = readMatchIds.includes(match.id);
                  return (
                    <Card
                      key={match.id}
                      onClick={() => {
                        markMatchRead(match.id);
                        navigate(`/items/${match.foundItem.id}`);
                      }}
                      className={`p-3 space-y-2.5 ${
                        !isRead ? 'border-accent-300 bg-accent-50/40' : ''
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <Badge variant="accent">Cocok {match.score}%</Badge>
                        {!isRead && (
                          <span className="text-[10px] font-bold text-accent-800">Baru</span>
                        )}
                      </div>

                      <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-2">
                        <div className="flex items-center gap-2 min-w-0">
                          <img
                            src={match.lostItem.image}
                            alt={match.lostItem.title}
                            className="w-10 h-10 rounded-lg object-cover bg-slate-100 shrink-0"
                          />
                          <div className="min-w-0">
                            <span className="text-[9px] font-bold text-lost-text uppercase">Hilang</span>
                            <p className="text-[11px] font-bold text-slate-900 truncate">
                              {match.lostItem.title}
                            </p>
                          </div>
                        </div>
                        <ArrowRight className="w-4 h-4 text-slate-400 shrink-0" />
                        <div className="flex items-center gap-2 min-w-0">
                          <img
                            src={match.foundItem.image}
                            alt={match.foundItem.title}
                            className="w-10 h-10 rounded-lg object-cover bg-slate-100 shrink-0"
                          />
                          <div className="min-w-0">
                            <span className="text-[9px] font-bold text-found-text uppercase">Temuan</span>
                            <p className="text-[11px] font-bold text-slate-900 truncate">
                              {match.foundItem.title}
                            </p>
                          </div>
                        </div>
                      </div>

                      <p className="text-[11px] text-slate-600 bg-white/80 rounded-lg px-2.5 py-1.5 border border-slate-200/70">
                        Alasan: {match.reasons.join(' · ')}
                      </p>
                    </Card>
                  );
                })}
              </section>
            )}

            {/* Notifikasi Status */}
            {showStatus && (
              <section className="space-y-2.5">
                <h2 className="text-xs font-extrabold text-slate-900">Aktivitas &amp; Status</h2>
                {roleNotifs.length === 0 ? (
                  <EmptyState
                    icon={Bell}
                    title="Belum ada notifikasi status"
                    description="Perubahan status laporan dan klaim akan muncul di sini."
                  />
                ) : (
                  roleNotifs.map((n) => (
                    <Card
                      key={n.id}
                      onClick={() => {
                        markNotificationRead(n.id);
                        if (n.itemId) navigate(`/items/${n.itemId}`);
                      }}
                      className={`p-3.5 flex items-start gap-3 ${
                        !n.read ? 'border-brand-200 bg-brand-50/40' : ''
                      }`}
                    >
                      <div
                        className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                          !n.read ? 'bg-brand-700 text-white' : 'bg-slate-100 text-slate-500'
                        }`}
                      >
                        <Bell className="w-4 h-4" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-2">
                          <h3 className="text-xs font-bold text-slate-900 leading-snug">
                            {n.title}
                          </h3>
                          {!n.read && (
                            <span className="w-2 h-2 rounded-full bg-brand-700 shrink-0 mt-1" />
                          )}
                        </div>
                        <p className="text-[11px] text-slate-600 mt-0.5 leading-relaxed">
                          {n.body}
                        </p>
                        <span className="text-[10px] text-slate-400 mt-1 block">
                          {formatTimeAgo(n.createdAt)}
                        </span>
                      </div>
                    </Card>
                  ))
                )}
              </section>
            )}

            {showMatches && !showStatus && matchSuggestions.length === 0 && (
              <EmptyState
                icon={Sparkles}
                title="Belum ada pasangan cocok"
                description="Sistem akan otomatis memberi tahu jika ada barang serupa berdasarkan kategori, lokasi, dan tanggal."
              />
            )}
          </main>
        </>
      )}

      <BottomNav />
    </div>
  );
}
