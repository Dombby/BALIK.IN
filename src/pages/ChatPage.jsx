import { useEffect, useMemo, useRef, useState } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import {
  MessageCircle,
  Send,
  Lock,
  Phone,
  ShieldAlert,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { ROLES } from '../data/constants';
import { formatPhoneReadable, formatTimeAgo, maskPhoneNumber } from '../utils/format';
import { TopBar } from '../components/layout/TopBar';
import { BottomNav } from '../components/layout/BottomNav';
import { Card } from '../components/ui/Card';
import { EmptyState } from '../components/ui/Feedback';
import { Button } from '../components/ui/Button';
import { SafeImage } from '../components/ui/SafeImage';

export function ChatPage() {
  const { roomId } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const { chats, items, role, currentUser, canViewPhoneForItem, sendMessage } = useApp();

  const [draft, setDraft] = useState('');
  const endRef = useRef(null);

  const activeRoom = useMemo(
    () => (roomId ? chats.find((c) => c.id === roomId) : null),
    [chats, roomId]
  );

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [activeRoom?.messages?.length]);

  if (role === ROLES.GUEST) {
    return (
      <div className="flex-1 flex flex-col bg-surface overflow-hidden">
        <TopBar title="Chat" showNotif />
        <div className="flex-1 flex items-center p-5">
          <EmptyState
            icon={Lock}
            title="Chat khusus Member"
            description="Masuk untuk menghubungi penemu atau pemilik barang secara aman tanpa membocorkan nomor HP sebelum klaim disetujui."
            action={
              <Button fullWidth onClick={() => navigate('/auth', { state: { from: '/chat' } })}>
                Masuk Sekarang
              </Button>
            }
          />
        </div>
        <BottomNav />
      </div>
    );
  }

  // Tampilan ruang percakapan aktif
  if (roomId && activeRoom) {
    const item = items.find((i) => i.id === activeRoom.itemId);
    const phoneUnlocked = item ? canViewPhoneForItem(item) : false;

    const handleSend = (e) => {
      e.preventDefault();
      if (!draft.trim()) return;
      sendMessage(activeRoom.id, draft);
      setDraft('');
    };

    return (
      <div className="flex-1 flex flex-col bg-surface overflow-hidden">
        <TopBar
          title={activeRoom.otherUserName}
          subtitle={item?.title || 'Percakapan barang'}
          showBack
          showMenu={false}
          onBack={() => navigate(location.state?.backTo || '/chat')}
        />

        {/* Banner status privasi nomor HP */}
        <div
          className={`px-4 py-2 border-b text-[11px] flex items-center justify-between gap-2 shrink-0 ${
            phoneUnlocked
              ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
              : 'bg-amber-50 border-amber-200 text-amber-900'
          }`}
        >
          <span className="flex items-center gap-1.5 font-semibold truncate">
            {phoneUnlocked ? <Phone className="w-3.5 h-3.5 shrink-0" /> : <Lock className="w-3.5 h-3.5 shrink-0" />}
            <span>
              {phoneUnlocked
                ? `HP Terbuka: ${formatPhoneReadable(activeRoom.otherUserPhone)}`
                : `HP Disamarkan: ${maskPhoneNumber(activeRoom.otherUserPhone)}`}
            </span>
          </span>
          {item && (
            <button
              type="button"
              onClick={() => navigate(`/items/${item.id}`)}
              className="font-bold underline shrink-0"
            >
              Lihat
            </button>
          )}
        </div>

        {/* Pesan */}
        <main className="flex-1 overflow-y-auto px-4 py-3 space-y-2.5 mobile-scroll">
          <div className="p-2.5 rounded-xl bg-white border border-slate-200 flex items-start gap-2 text-[10px] text-slate-600">
            <ShieldAlert className="w-3.5 h-3.5 text-amber-600 shrink-0 mt-0.5" />
            <span>Simulasi chat demo: balasan dikirim otomatis. Selalu atur titik temu di area publik yang aman.</span>
          </div>

          {activeRoom.messages.map((msg) => {
            if (msg.senderId === 'system') {
              return (
                <div key={msg.id} className="flex justify-center">
                  <span className="px-3 py-1.5 rounded-xl bg-slate-200/70 text-[10px] text-slate-600 text-center max-w-[88%] leading-relaxed">
                    {msg.text}
                  </span>
                </div>
              );
            }
            const isMine = msg.senderId === currentUser?.id;
            return (
              <div key={msg.id} className={`flex ${isMine ? 'justify-end' : 'justify-start'}`}>
                <div
                  className={`max-w-[82%] px-3.5 py-2.5 rounded-2xl text-xs leading-relaxed shadow-sm ${
                    isMine
                      ? 'bg-brand-700 text-white rounded-br-sm'
                      : 'bg-white text-slate-800 border border-slate-200 rounded-bl-sm'
                  }`}
                >
                  <p>{msg.text}</p>
                  <span
                    className={`block text-[9px] mt-1 text-right ${
                      isMine ? 'text-brand-200' : 'text-slate-400'
                    }`}
                  >
                    {formatTimeAgo(msg.at)}
                  </span>
                </div>
              </div>
            );
          })}
          <div ref={endRef} />
        </main>

        {/* Input pesan */}
        <form
          onSubmit={handleSend}
          className="shrink-0 bg-white border-t border-slate-200 px-3 pt-2.5 pb-safe flex items-center gap-2"
        >
          <input
            type="text"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder="Tulis pesan..."
            aria-label="Tulis pesan"
            className="flex-1 min-h-[44px] px-3.5 rounded-xl border border-slate-300 bg-slate-50 text-xs text-slate-900 placeholder:text-slate-400 focus:border-brand-700 focus:bg-white"
          />
          <button
            type="submit"
            disabled={!draft.trim()}
            aria-label="Kirim pesan"
            className="touch-target flex items-center justify-center rounded-xl bg-brand-700 hover:bg-brand-800 text-white disabled:opacity-40 transition-colors"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
      </div>
    );
  }

  // Daftar ruang chat
  return (
    <div className="flex-1 flex flex-col bg-surface overflow-hidden">
      <TopBar title="Chat Penemu & Pemilik" subtitle={`${chats.length} percakapan`} showNotif />

      <main className="flex-1 overflow-y-auto px-4 py-4 space-y-2.5 mobile-scroll">
        {chats.length === 0 ? (
          <EmptyState
            icon={MessageCircle}
            title="Belum ada percakapan"
            description="Mulai chat dari halaman Detail Barang atau setelah klaim Anda disetujui Admin."
            action={
              <Button fullWidth variant="secondary" onClick={() => navigate('/search')}>
                Jelajahi Barang
              </Button>
            }
          />
        ) : (
          chats.map((room) => {
            const item = items.find((i) => i.id === room.itemId);
            const lastMsg = room.messages[room.messages.length - 1];
            return (
              <Card
                key={room.id}
                onClick={() => navigate(`/chat/${room.id}`)}
                className="p-3 flex items-center gap-3"
              >
                <SafeImage
                  src={item?.image || '/images/wallet_alt.svg'}
                  alt={item?.title || 'Barang'}
                  className="w-12 h-12 rounded-xl object-cover bg-slate-100 shrink-0"
                />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <h2 className="text-xs font-extrabold text-slate-900 truncate">
                      {room.otherUserName}
                    </h2>
                    <span className="text-[10px] text-slate-400 shrink-0">
                      {formatTimeAgo(lastMsg?.at)}
                    </span>
                  </div>
                  <p className="text-[10px] font-semibold text-brand-700 truncate">
                    {item?.title || 'Barang terkait'}
                  </p>
                  <p className="text-[11px] text-slate-500 truncate mt-0.5">
                    {lastMsg?.text || 'Belum ada pesan'}
                  </p>
                </div>
              </Card>
            );
          })
        )}
      </main>

      <BottomNav />
    </div>
  );
}
