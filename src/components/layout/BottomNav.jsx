import { useLocation, useNavigate } from 'react-router-dom';
import {
  Home,
  Search,
  PlusCircle,
  Clock,
  UserRound,
  ShieldCheck,
  MessageCircle,
  Bell,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { ROLES } from '../../data/constants';

export function BottomNav() {
  const location = useLocation();
  const navigate = useNavigate();
  const { role, unreadNotificationsCount, pendingAdminCount } = useApp();

  const items =
    role === ROLES.ADMIN
      ? [
          { path: '/admin', label: 'Admin', icon: ShieldCheck, badge: pendingAdminCount },
          { path: '/search', label: 'Cari', icon: Search },
          { path: '/', label: 'Beranda', icon: Home },
          { path: '/notifications', label: 'Info', icon: Bell, badge: unreadNotificationsCount },
          { path: '/profile', label: 'Profil', icon: UserRound },
        ]
      : role === ROLES.MEMBER
      ? [
          { path: '/', label: 'Beranda', icon: Home },
          { path: '/search', label: 'Cari', icon: Search },
          { path: '/report', label: 'Lapor', icon: PlusCircle, highlight: true },
          { path: '/history', label: 'Riwayat', icon: Clock },
          { path: '/chat', label: 'Chat', icon: MessageCircle },
        ]
      : [
          { path: '/', label: 'Beranda', icon: Home },
          { path: '/search', label: 'Cari', icon: Search },
          { path: '/report', label: 'Lapor', icon: PlusCircle, highlight: true },
          { path: '/notifications', label: 'Info', icon: Bell },
          { path: '/profile', label: 'Akun', icon: UserRound },
        ];

  return (
    <nav
      aria-label="Navigasi utama bawah"
      className="shrink-0 bg-white border-t border-slate-200 px-1.5 pt-1.5 pb-safe z-20"
    >
      <div className="grid grid-cols-5 items-center">
        {items.map((item) => {
          const Icon = item.icon;
          const isActive =
            item.path === '/'
              ? location.pathname === '/'
              : location.pathname.startsWith(item.path);

          if (item.highlight) {
            return (
              <button
                key={item.path}
                type="button"
                onClick={() => navigate(item.path)}
                aria-label={item.label}
                className="flex flex-col items-center justify-center gap-0.5 py-1 touch-target"
              >
                <span className="w-10 h-10 -mt-3 rounded-2xl bg-brand-700 text-white shadow-md flex items-center justify-center border-2 border-white hover:bg-brand-800 transition-colors">
                  <Icon className="w-5 h-5" />
                </span>
                <span className="text-[10px] font-bold text-brand-800">{item.label}</span>
              </button>
            );
          }

          return (
            <button
              key={item.path}
              type="button"
              onClick={() => navigate(item.path)}
              aria-current={isActive ? 'page' : undefined}
              className={`relative flex flex-col items-center justify-center gap-0.5 py-1.5 rounded-xl transition-colors touch-target ${
                isActive ? 'text-brand-700' : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              <div className="relative">
                <Icon className={`w-5 h-5 ${isActive ? 'stroke-[2.5]' : 'stroke-[1.9]'}`} />
                {item.badge > 0 && (
                  <span className="absolute -top-1.5 -right-2 min-w-[16px] h-4 px-1 rounded-full bg-red-600 text-white text-[9px] font-bold flex items-center justify-center leading-none">
                    {item.badge > 9 ? '9+' : item.badge}
                  </span>
                )}
              </div>
              <span className={`text-[10px] ${isActive ? 'font-bold' : 'font-medium'}`}>
                {item.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
