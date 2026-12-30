import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  UserRound,
  ShieldCheck,
  Users,
  Mail,
  Phone,
  MapPin,
  LogIn,
  LogOut,
  RotateCcw,
  Sparkles,
  ChevronRight,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { ROLES, ROLE_META } from '../data/constants';
import { formatPhoneReadable } from '../utils/format';
import { TopBar } from '../components/layout/TopBar';
import { BottomNav } from '../components/layout/BottomNav';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Checkbox } from '../components/ui/Inputs';
import { ModalDialog } from '../components/ui/Overlay';

export function ProfilePage() {
  const {
    role,
    currentUser,
    items,
    claims,
    notificationPrefs,
    switchRole,
    updateNotificationPrefs,
    reopenOnboarding,
    resetDemoData,
    logout,
  } = useApp();
  const navigate = useNavigate();
  const [resetModalOpen, setResetModalOpen] = useState(false);

  const stats = useMemo(() => {
    if (!currentUser) return { reports: 0, claims: 0, returned: 0 };
    return {
      reports: items.filter((i) => i.reporterId === currentUser.id).length,
      claims: claims.filter((c) => c.claimantId === currentUser.id).length,
      returned: items.filter(
        (i) => i.status === 'dikembalikan' && (i.reporterId === currentUser.id || role === ROLES.ADMIN)
      ).length,
    };
  }, [items, claims, currentUser, role]);

  return (
    <div className="flex-1 flex flex-col bg-surface overflow-hidden">
      <TopBar title="Profil & Pengaturan" showNotif />

      <main className="flex-1 overflow-y-auto px-4 py-4 space-y-4 mobile-scroll">
        {/* Kartu identitas */}
        <Card className="p-4">
          <div className="flex items-center gap-3.5">
            <div className="w-14 h-14 rounded-2xl bg-brand-700 text-white font-extrabold text-lg flex items-center justify-center shrink-0">
              {currentUser?.avatarInitials || 'TM'}
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2 flex-wrap">
                <h1 className="text-base font-extrabold text-slate-900 truncate">
                  {currentUser?.name || 'Pengunjung Guest'}
                </h1>
              </div>
              <span
                className={`inline-block mt-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${ROLE_META[role].badgeClass}`}
              >
                {ROLE_META[role].label} · {ROLE_META[role].shortLabel}
              </span>
              {currentUser?.campus && (
                <p className="text-[11px] text-slate-500 mt-1 flex items-center gap-1 truncate">
                  <MapPin className="w-3 h-3 shrink-0" />
                  <span>{currentUser.campus}</span>
                </p>
              )}
            </div>
          </div>

          {currentUser && (
            <div className="mt-4 pt-3 border-t border-slate-100 space-y-1.5 text-xs text-slate-600">
              <div className="flex items-center gap-2">
                <Mail className="w-3.5 h-3.5 text-slate-400" />
                <span className="truncate">{currentUser.email}</span>
              </div>
              <div className="flex items-center gap-2">
                <Phone className="w-3.5 h-3.5 text-slate-400" />
                <span className="font-mono">{formatPhoneReadable(currentUser.phone)}</span>
              </div>
            </div>
          )}

          {currentUser && (
            <div className="grid grid-cols-3 gap-2 mt-4 pt-3 border-t border-slate-100 text-center">
              <div className="p-2 rounded-xl bg-slate-50">
                <div className="text-base font-extrabold text-slate-900">{stats.reports}</div>
                <div className="text-[10px] text-slate-500 font-medium">Laporan</div>
              </div>
              <div className="p-2 rounded-xl bg-slate-50">
                <div className="text-base font-extrabold text-slate-900">{stats.claims}</div>
                <div className="text-[10px] text-slate-500 font-medium">Klaim</div>
              </div>
              <div className="p-2 rounded-xl bg-emerald-50">
                <div className="text-base font-extrabold text-emerald-700">{stats.returned}</div>
                <div className="text-[10px] text-emerald-700 font-medium">Kembali</div>
              </div>
            </div>
          )}
        </Card>

        {/* Ganti Peran untuk Demo */}
        <Card className="p-4 space-y-2.5">
          <div>
            <h2 className="text-xs font-extrabold text-slate-900">Ganti Peran Demo</h2>
            <p className="text-[11px] text-slate-500 mt-0.5">
              Uji hak akses Guest, Member, dan Admin secara instan.
            </p>
          </div>
          <div className="grid grid-cols-3 gap-2">
            {[
              { id: ROLES.GUEST, label: 'Guest', icon: Users },
              { id: ROLES.MEMBER, label: 'Member', icon: UserRound },
              { id: ROLES.ADMIN, label: 'Admin', icon: ShieldCheck },
            ].map((opt) => {
              const Icon = opt.icon;
              const active = role === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => {
                    switchRole(opt.id);
                    if (opt.id === ROLES.ADMIN) navigate('/admin');
                  }}
                  className={`flex flex-col items-center justify-center gap-1 py-3 rounded-xl border text-xs font-bold transition-all min-h-[64px] ${
                    active
                      ? 'bg-brand-700 text-white border-brand-700 shadow-sm'
                      : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  <Icon className="w-4.5 h-4.5" />
                  <span>{opt.label}</span>
                </button>
              );
            })}
          </div>
        </Card>

        {/* Pintasan Dashboard Admin bila peran Admin */}
        {role === ROLES.ADMIN && (
          <Card
            onClick={() => navigate('/admin')}
            className="p-3.5 bg-accent-50 border-accent-200 flex items-center justify-between"
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-accent-500 text-slate-950 flex items-center justify-center">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-xs font-extrabold text-slate-900">Buka Dashboard Admin</h2>
                <p className="text-[11px] text-accent-800">Verifikasi laporan &amp; klaim masuk</p>
              </div>
            </div>
            <ChevronRight className="w-4 h-4 text-accent-800" />
          </Card>
        )}

        {/* Preferensi Notifikasi */}
        <Card className="p-4 space-y-2.5">
          <h2 className="text-xs font-extrabold text-slate-900">Preferensi Notifikasi</h2>
          <Checkbox
            id="pref-match"
            checked={notificationPrefs.matchAlerts}
            onChange={(val) => updateNotificationPrefs({ matchAlerts: val })}
            label="Saran Barang yang Cocok"
            description="Beri tahu jika ada laporan serupa di sekitar Anda."
          />
          <Checkbox
            id="pref-status"
            checked={notificationPrefs.statusAlerts}
            onChange={(val) => updateNotificationPrefs({ statusAlerts: val })}
            label="Pembaruan Status & Klaim"
            description="Notifikasi saat laporan diverifikasi atau klaim ditinjau."
          />
        </Card>

        {/* Pengaturan Demo */}
        <Card className="p-2 space-y-1">
          <button
            type="button"
            onClick={() => {
              reopenOnboarding();
              navigate('/onboarding');
            }}
            className="w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-semibold text-slate-700 hover:bg-slate-100 min-h-[44px]"
          >
            <span className="flex items-center gap-2.5">
              <Sparkles className="w-4 h-4 text-accent-600" />
              <span>Putar Ulang Onboarding</span>
            </span>
            <ChevronRight className="w-4 h-4 text-slate-400" />
          </button>
          <button
            type="button"
            onClick={() => setResetModalOpen(true)}
            className="w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-semibold text-red-700 hover:bg-red-50 min-h-[44px]"
          >
            <span className="flex items-center gap-2.5">
              <RotateCcw className="w-4 h-4" />
              <span>Reset Data Demo</span>
            </span>
            <ChevronRight className="w-4 h-4 text-red-400" />
          </button>
        </Card>

        {/* Tombol Masuk / Keluar */}
        <div className="pb-2">
          {role === ROLES.GUEST ? (
            <Button fullWidth size="lg" onClick={() => navigate('/auth')}>
              <LogIn className="w-4 h-4" />
              <span>Masuk / Daftar Akun</span>
            </Button>
          ) : (
            <Button
              fullWidth
              variant="dangerOutline"
              size="md"
              onClick={() => {
                logout();
                navigate('/');
              }}
            >
              <LogOut className="w-4 h-4" />
              <span>Keluar ke Mode Guest</span>
            </Button>
          )}
        </div>
      </main>

      <ModalDialog
        open={resetModalOpen}
        onClose={() => setResetModalOpen(false)}
        title="Reset Data Demo?"
        footer={
          <>
            <Button variant="secondary" fullWidth onClick={() => setResetModalOpen(false)}>
              Batal
            </Button>
            <Button
              variant="danger"
              fullWidth
              onClick={() => {
                resetDemoData();
                setResetModalOpen(false);
                navigate('/');
              }}
            >
              Ya, Reset
            </Button>
          </>
        }
      >
        <p className="text-xs text-slate-600 leading-relaxed">
          Semua perubahan laporan, klaim, dan chat yang tersimpan di browser akan dikembalikan ke data awal (16 barang dummy).
        </p>
      </ModalDialog>

      <BottomNav />
    </div>
  );
}
