import { useNavigate } from 'react-router-dom';
import {
  ShieldCheck,
  UserRound,
  Users,
  Bell,
  Clock,
  MessageCircle,
  RotateCcw,
  Sparkles,
  LogIn,
  LogOut,
  ShieldAlert,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { ROLES, ROLE_META } from '../../data/constants';
import { Drawer } from '../ui/Overlay';

export function AppDrawer() {
  const {
    drawerOpen,
    setDrawerOpen,
    role,
    currentUser,
    switchRole,
    logout,
    resetDemoData,
    reopenOnboarding,
    pendingAdminCount,
  } = useApp();
  const navigate = useNavigate();

  const go = (path) => {
    setDrawerOpen(false);
    navigate(path);
  };

  return (
    <Drawer open={drawerOpen} onClose={() => setDrawerOpen(false)} title="Menu Balik.in">
      {/* Info pengguna saat ini */}
      <div className="p-3.5 rounded-2xl bg-brand-50 border border-brand-100 mb-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-brand-700 text-white font-bold text-sm flex items-center justify-center shrink-0">
            {currentUser?.avatarInitials || 'TM'}
          </div>
          <div className="min-w-0">
            <p className="text-sm font-bold text-slate-900 truncate">
              {currentUser?.name || 'Pengunjung Tamu'}
            </p>
            <span
              className={`inline-block mt-0.5 px-2 py-0.5 rounded-full text-[10px] font-bold border ${ROLE_META[role].badgeClass}`}
            >
              Peran: {ROLE_META[role].label}
            </span>
          </div>
        </div>
      </div>

      {/* Ganti Peran untuk Demo */}
      <div className="mb-4">
        <p className="text-[11px] font-bold text-slate-500 uppercase tracking-wider px-1 mb-2">
          Ganti Peran Demo
        </p>
        <div className="grid grid-cols-3 gap-1.5">
          {[
            { id: ROLES.GUEST, label: 'Guest', icon: Users },
            { id: ROLES.MEMBER, label: 'Member', icon: UserRound },
            { id: ROLES.ADMIN, label: 'Admin', icon: ShieldCheck },
          ].map((r) => {
            const Icon = r.icon;
            const active = role === r.id;
            return (
              <button
                key={r.id}
                type="button"
                onClick={() => {
                  switchRole(r.id);
                  setDrawerOpen(false);
                  if (r.id === ROLES.ADMIN) navigate('/admin');
                }}
                className={`flex flex-col items-center justify-center gap-1 py-2.5 rounded-xl border text-[11px] font-semibold transition-colors min-h-[58px] ${
                  active
                    ? 'bg-brand-700 text-white border-brand-700'
                    : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{r.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Navigasi Cepat */}
      <div className="space-y-1 mb-4">
        <p className="text-[11px] font-bold text-slate-500 uppercase tracking-wider px-1 mb-1.5">
          Pintasan
        </p>
        <button
          type="button"
          onClick={() => go('/notifications')}
          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-slate-700 hover:bg-slate-100 min-h-[44px]"
        >
          <Bell className="w-4 h-4 text-slate-500" />
          <span>Notifikasi &amp; Kecocokan</span>
        </button>
        <button
          type="button"
          onClick={() => go('/history')}
          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-slate-700 hover:bg-slate-100 min-h-[44px]"
        >
          <Clock className="w-4 h-4 text-slate-500" />
          <span>Riwayat &amp; Timeline</span>
        </button>
        <button
          type="button"
          onClick={() => go('/chat')}
          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-slate-700 hover:bg-slate-100 min-h-[44px]"
        >
          <MessageCircle className="w-4 h-4 text-slate-500" />
          <span>Chat Penemu / Pemilik</span>
        </button>
        <button
          type="button"
          onClick={() => go('/profile')}
          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-slate-700 hover:bg-slate-100 min-h-[44px]"
        >
          <UserRound className="w-4 h-4 text-slate-500" />
          <span>Profil &amp; Pengaturan</span>
        </button>
        {role === ROLES.ADMIN && (
          <button
            type="button"
            onClick={() => go('/admin')}
            className="w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-sm font-semibold text-accent-800 bg-accent-50 hover:bg-accent-100 min-h-[44px]"
          >
            <span className="flex items-center gap-3">
              <ShieldCheck className="w-4 h-4" />
              <span>Dashboard Admin</span>
            </span>
            {pendingAdminCount > 0 && (
              <span className="px-2 py-0.5 rounded-full bg-accent-500 text-slate-950 text-[10px] font-bold">
                {pendingAdminCount}
              </span>
            )}
          </button>
        )}
      </div>

      {/* Tips Keamanan */}
      <div className="p-3 rounded-2xl bg-amber-50 border border-amber-200 mb-4">
        <div className="flex items-start gap-2">
          <ShieldAlert className="w-4 h-4 text-amber-700 mt-0.5 shrink-0" />
          <div className="text-[11px] text-amber-900 leading-relaxed">
            <strong className="block mb-0.5">Tips Serah Terima Aman</strong>
            Lakukan pertemuan di pos satpam kampus atau area publik ramai di Banjarmasin, Banjarbaru, atau Martapura.
          </div>
        </div>
      </div>

      {/* Aksi Sistem */}
      <div className="border-t border-slate-100 pt-3 space-y-1">
        <button
          type="button"
          onClick={() => {
            reopenOnboarding();
            go('/onboarding');
          }}
          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100 min-h-[44px]"
        >
          <Sparkles className="w-4 h-4 text-accent-600" />
          <span>Putar Ulang Onboarding</span>
        </button>
        <button
          type="button"
          onClick={() => {
            resetDemoData();
            go('/');
          }}
          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-semibold text-slate-600 hover:bg-red-50 hover:text-red-700 min-h-[44px]"
        >
          <RotateCcw className="w-4 h-4" />
          <span>Reset Data Demo</span>
        </button>
        {role === ROLES.GUEST ? (
          <button
            type="button"
            onClick={() => go('/auth')}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-bold text-brand-700 hover:bg-brand-50 min-h-[44px]"
          >
            <LogIn className="w-4 h-4" />
            <span>Masuk / Daftar Akun</span>
          </button>
        ) : (
          <button
            type="button"
            onClick={() => {
              logout();
              go('/');
            }}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-bold text-red-700 hover:bg-red-50 min-h-[44px]"
          >
            <LogOut className="w-4 h-4" />
            <span>Keluar ke Mode Guest</span>
          </button>
        )}
      </div>
    </Drawer>
  );
}
