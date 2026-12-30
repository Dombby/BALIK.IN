import { RotateCcw, ShieldCheck, UserRound, Users, Sparkles, Compass } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import { ROLES, ROLE_META } from '../../data/constants';
import { ToastContainer } from '../ui/Overlay';
import { AppDrawer } from './AppDrawer';

export function MobileFrame({ children }) {
  const { role, switchRole, resetDemoData, toasts, dismissToast, pendingAdminCount, reopenOnboarding } = useApp();
  const navigate = useNavigate();

  const roleButtons = [
    { id: ROLES.GUEST, icon: Users, label: 'Guest', sub: 'Lihat & cari' },
    { id: ROLES.MEMBER, icon: UserRound, label: 'Member', sub: 'Lapor, klaim, chat' },
    { id: ROLES.ADMIN, icon: ShieldCheck, label: 'Admin', sub: `Verifikasi (${pendingAdminCount})` },
  ];

  const handleSwitch = (newRole) => {
    switchRole(newRole);
    if (newRole === ROLES.ADMIN) navigate('/admin');
  };

  return (
    <div className="min-h-screen w-full bg-gradient-to-br from-slate-100 via-slate-100 to-brand-50/60 md:h-screen md:flex md:items-center md:justify-center md:gap-8 md:p-4 md:overflow-hidden">
      {/* Panel Samping Demo (hanya tampil di desktop) */}
      <aside className="hidden lg:flex flex-col w-[264px] shrink-0 gap-4">
        <div className="bg-white rounded-3xl p-5 border border-slate-200/80 shadow-card">
          <div className="flex items-center gap-2.5 mb-2">
            <div className="w-10 h-10 rounded-2xl bg-brand-700 text-white flex items-center justify-center shadow-sm">
              <Compass className="w-5 h-5" aria-hidden="true" />
            </div>
            <div>
              <h2 className="text-base font-extrabold text-slate-900 leading-tight">Balik.in</h2>
              <p className="text-[11px] font-medium text-brand-700">Lost & Found System</p>
            </div>
          </div>
          <p className="text-xs text-slate-600 leading-relaxed mt-2">
            &ldquo;Yang hilang, bisa balik.&rdquo; Platform barang hilang &amp; temuan area kampus Banjarmasin, Banjarbaru, dan Martapura.
          </p>
        </div>

        <div className="bg-white rounded-3xl p-5 border border-slate-200/80 shadow-card">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold text-slate-800 uppercase tracking-wide">
              Demo Ganti Peran
            </span>
            <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${ROLE_META[role].badgeClass}`}>
              {ROLE_META[role].label}
            </span>
          </div>
          <div className="flex flex-col gap-2">
            {roleButtons.map((btn) => {
              const Icon = btn.icon;
              const active = role === btn.id;
              return (
                <button
                  key={btn.id}
                  type="button"
                  onClick={() => handleSwitch(btn.id)}
                  className={`w-full flex items-center gap-3 p-2.5 rounded-2xl border text-left transition-all min-h-[48px] ${
                    active
                      ? 'bg-brand-700 text-white border-brand-700 shadow-sm'
                      : 'bg-slate-50 hover:bg-slate-100 text-slate-800 border-slate-200'
                  }`}
                >
                  <div
                    className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${
                      active ? 'bg-white/20 text-white' : 'bg-white text-brand-700 border border-slate-200'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-xs font-bold">{btn.label}</div>
                    <div className={`text-[10px] truncate ${active ? 'text-brand-100' : 'text-slate-500'}`}>
                      {btn.sub}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        <div className="bg-white rounded-3xl p-4 border border-slate-200/80 shadow-card flex flex-col gap-2">
          <button
            type="button"
            onClick={() => {
              reopenOnboarding();
              navigate('/onboarding');
            }}
            className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-xs font-semibold text-slate-700 hover:bg-slate-100 transition-colors min-h-[44px]"
          >
            <Sparkles className="w-4 h-4 text-accent-600" />
            <span>Putar Ulang Onboarding</span>
          </button>
          <button
            type="button"
            onClick={() => {
              resetDemoData();
              navigate('/');
            }}
            className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-xs font-semibold text-slate-700 hover:bg-red-50 hover:text-red-700 transition-colors min-h-[44px]"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Reset Data Demo</span>
          </button>
        </div>
      </aside>

      {/* Bingkai Ponsel Mobile-First (Container Utama) */}
      <div
        id="mobile-shell"
        className="relative w-full min-h-screen bg-surface md:w-[404px] md:min-h-0 md:h-[min(820px,calc(100vh-2rem))] md:rounded-[36px] md:border-[8px] md:border-slate-900 md:shadow-frame flex flex-col overflow-hidden"
      >
        {/* Notch dekoratif khusus desktop */}
        <div className="hidden md:flex items-center justify-center bg-white pt-2 pb-1 shrink-0 select-none">
          <div className="w-24 h-4 rounded-full bg-slate-900" aria-hidden="true" />
        </div>

        <ToastContainer toasts={toasts} onDismiss={dismissToast} />
        <AppDrawer />

        <div className="flex-1 flex flex-col overflow-hidden relative">{children}</div>
      </div>
    </div>
  );
}
