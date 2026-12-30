import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Bell, Menu, Compass } from 'lucide-react';
import { useApp } from '../../context/AppContext';

export function TopBar({
  title,
  subtitle,
  showBack = false,
  showBrand = false,
  showMenu = true,
  showNotif = false,
  rightSlot = null,
  onBack,
}) {
  const navigate = useNavigate();
  const { setDrawerOpen, unreadNotificationsCount } = useApp();

  return (
    <header className="shrink-0 bg-white border-b border-slate-200/80 px-3 py-2 flex items-center justify-between gap-2 min-h-[58px] z-20">
      <div className="flex items-center gap-1.5 min-w-0">
        {showBack ? (
          <button
            type="button"
            onClick={() => (onBack ? onBack() : navigate(-1))}
            aria-label="Kembali"
            className="touch-target flex items-center justify-center rounded-xl text-slate-700 hover:bg-slate-100 -ml-1"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
        ) : showMenu ? (
          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            aria-label="Buka menu navigasi"
            className="touch-target flex items-center justify-center rounded-xl text-slate-700 hover:bg-slate-100 -ml-1"
          >
            <Menu className="w-5 h-5" />
          </button>
        ) : null}

        {showBrand ? (
          <div className="flex items-center gap-2 min-w-0">
            <div className="w-8 h-8 rounded-xl bg-brand-700 text-white flex items-center justify-center shrink-0">
              <Compass className="w-4.5 h-4.5" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <div className="text-[15px] font-extrabold text-slate-900 leading-none tracking-tight">
                Balik<span className="text-brand-700">.in</span>
              </div>
              <div className="text-[10px] font-medium text-slate-500 mt-0.5 truncate">
                Banjarmasin · BJB · Martapura
              </div>
            </div>
          </div>
        ) : (
          <div className="min-w-0">
            <h1 className="text-[15px] font-bold text-slate-900 truncate leading-tight">
              {title}
            </h1>
            {subtitle && (
              <p className="text-[11px] text-slate-500 truncate mt-0.5">{subtitle}</p>
            )}
          </div>
        )}
      </div>

      <div className="flex items-center gap-1 shrink-0">
        {rightSlot}
        {showNotif && (
          <button
            type="button"
            onClick={() => navigate('/notifications')}
            aria-label="Buka notifikasi"
            className="relative touch-target flex items-center justify-center rounded-xl text-slate-700 hover:bg-slate-100"
          >
            <Bell className="w-5 h-5" />
            {unreadNotificationsCount > 0 && (
              <span className="absolute top-2 right-2 min-w-[16px] h-4 px-1 rounded-full bg-red-600 text-white text-[9px] font-bold flex items-center justify-center leading-none border-2 border-white">
                {unreadNotificationsCount > 9 ? '9+' : unreadNotificationsCount}
              </span>
            )}
          </button>
        )}
      </div>
    </header>
  );
}
