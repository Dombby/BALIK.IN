import React, { createContext, useContext, useEffect, useMemo, useState, useCallback } from 'react';
import {
  SEED_CHATS,
  SEED_CLAIMS,
  SEED_ITEMS,
  SEED_NOTIFICATIONS,
  SEED_USERS,
} from '../data/seedData';
import { ROLES } from '../data/constants';
import { clearState, loadState, saveState } from '../utils/storage';
import { generateTicketCode, normalizePhone } from '../utils/format';
import { findMatchesForItem, getAllMatchSuggestions } from '../utils/matching';

const AppContext = createContext(null);

function buildInitialState() {
  return {
    users: SEED_USERS,
    items: SEED_ITEMS,
    claims: SEED_CLAIMS,
    chats: SEED_CHATS,
    notifications: SEED_NOTIFICATIONS,
    role: ROLES.GUEST,
    currentUserId: null,
    onboardingDone: false,
    notificationPrefs: {
      matchAlerts: true,
      statusAlerts: true,
      chatAlerts: true,
    },
    readMatchIds: [],
  };
}

export function AppProvider({ children }) {
  const [state, setState] = useState(() => {
    const saved = loadState();
    return saved ? { ...buildInitialState(), ...saved } : buildInitialState();
  });

  const [toasts, setToasts] = useState([]);
  const [drawerOpen, setDrawerOpen] = useState(false);

  // Simpan otomatis setiap ada perubahan data
  useEffect(() => {
    saveState(state);
  }, [state]);

  const showToast = useCallback((message, type = 'info') => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev.slice(-2), { id, message, type }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3400);
  }, []);

  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const currentUser = useMemo(() => {
    if (state.role === ROLES.GUEST) return null;
    if (state.currentUserId) {
      return state.users.find((u) => u.id === state.currentUserId) || null;
    }
    if (state.role === ROLES.ADMIN) {
      return state.users.find((u) => u.role === ROLES.ADMIN) || state.users[1];
    }
    return state.users.find((u) => u.role === ROLES.MEMBER) || state.users[0];
  }, [state.role, state.currentUserId, state.users]);

  const matchSuggestions = useMemo(() => getAllMatchSuggestions(state.items), [state.items]);

  const unreadNotificationsCount = useMemo(() => {
    if (state.role === ROLES.GUEST) return 0;
    const statusUnread = state.notifications.filter(
      (n) => !n.read && (!n.targetRoles || n.targetRoles.includes(state.role))
    ).length;
    const matchUnread =
      state.notificationPrefs.matchAlerts && state.role !== ROLES.GUEST
        ? matchSuggestions.filter((m) => !state.readMatchIds.includes(m.id)).length
        : 0;
    return statusUnread + matchUnread;
  }, [state.notifications, state.role, state.notificationPrefs.matchAlerts, matchSuggestions, state.readMatchIds]);

  const pendingAdminCount = useMemo(() => {
    const pendingItems = state.items.filter((i) => i.status === 'dilaporkan').length;
    const pendingClaims = state.claims.filter((c) => c.status === 'menunggu').length;
    return pendingItems + pendingClaims;
  }, [state.items, state.claims]);

  // Helper privasi: apakah user saat ini boleh melihat nomor HP asli pemilik laporan
  const canViewPhoneForItem = useCallback(
    (item) => {
      if (!item) return false;
      if (state.role === ROLES.ADMIN) return true;
      if (!currentUser) return false;
      if (item.reporterId === currentUser.id) return true;
      const hasApprovedClaim = state.claims.some(
        (c) =>
          c.itemId === item.id &&
          c.claimantId === currentUser.id &&
          c.status === 'disetujui'
      );
      return hasApprovedClaim;
    },
    [state.role, currentUser, state.claims]
  );

  // Helper privasi: apakah user saat ini boleh melihat ciri khusus rahasia
  const canViewSecretForItem = useCallback(
    (item) => {
      if (!item) return false;
      if (state.role === ROLES.ADMIN) return true;
      if (!currentUser) return false;
      return item.reporterId === currentUser.id;
    },
    [state.role, currentUser]
  );

  const completeOnboarding = useCallback(() => {
    setState((prev) => ({ ...prev, onboardingDone: true }));
  }, []);

  const reopenOnboarding = useCallback(() => {
    setState((prev) => ({ ...prev, onboardingDone: false }));
  }, []);

  const switchRole = useCallback(
    (newRole) => {
      setState((prev) => {
        let userId = null;
        if (newRole === ROLES.MEMBER) {
          userId = prev.users.find((u) => u.id === 'user-member')?.id || prev.users[0]?.id;
        } else if (newRole === ROLES.ADMIN) {
          userId = prev.users.find((u) => u.id === 'user-admin')?.id || prev.users[1]?.id;
        }
        return { ...prev, role: newRole, currentUserId: userId, onboardingDone: true };
      });
      const label =
        newRole === ROLES.GUEST
          ? 'Guest (Tamu)'
          : newRole === ROLES.MEMBER
          ? 'Member (Nadia Rahmawati)'
          : 'Admin (Rizky Pratama)';
      showToast(`Peran demo diubah ke ${label}`, 'success');
    },
    [showToast]
  );

  const loginDemo = useCallback(
    (email) => {
      const matched = state.users.find(
        (u) => u.email.toLowerCase() === String(email || '').trim().toLowerCase()
      );
      const user = matched || state.users.find((u) => u.role === ROLES.MEMBER);
      setState((prev) => ({
        ...prev,
        role: user.role,
        currentUserId: user.id,
        onboardingDone: true,
      }));
      showToast(`Selamat datang kembali, ${user.name}!`, 'success');
      return user;
    },
    [state.users, showToast]
  );

  const registerUser = useCallback(
    ({ name, email, phone, campus }) => {
      const newUser = {
        id: `user-${Date.now()}`,
        name: name.trim(),
        email: email.trim().toLowerCase(),
        phone: normalizePhone(phone),
        campus: campus.trim() || 'Banjarmasin',
        role: ROLES.MEMBER,
        avatarInitials: name
          .trim()
          .split(/\s+/)
          .slice(0, 2)
          .map((s) => s[0]?.toUpperCase() || '')
          .join(''),
        joinedAt: new Date().toISOString().slice(0, 10),
      };
      setState((prev) => ({
        ...prev,
        users: [...prev.users, newUser],
        role: ROLES.MEMBER,
        currentUserId: newUser.id,
        onboardingDone: true,
      }));
      showToast(`Akun ${newUser.name} berhasil dibuat!`, 'success');
      return newUser;
    },
    [showToast]
  );

  const logout = useCallback(() => {
    setState((prev) => ({ ...prev, role: ROLES.GUEST, currentUserId: null }));
    showToast('Anda telah keluar ke mode Guest', 'info');
  }, [showToast]);

  const addItemReport = useCallback(
    (payload) => {
      const nowIso = new Date().toISOString();
      const ticketCode = generateTicketCode(payload.type);
      const newItem = {
        id: `item-${Date.now()}`,
        ticketCode,
        type: payload.type,
        status: 'dilaporkan',
        title: payload.title.trim(),
        category: payload.category,
        city: payload.city,
        area: payload.area,
        locationDetail: payload.locationDetail.trim(),
        date: payload.date,
        time: payload.time || '12:00',
        image: payload.image || '/images/wallet_alt.svg',
        generalDesc: payload.generalDesc.trim(),
        secretPrompt: payload.secretPrompt.trim(),
        secretAnswer: payload.secretAnswer.trim(),
        reporterId: currentUser?.id || 'user-member',
        reporterName: currentUser?.name || 'Nadia Rahmawati',
        reporterPhone: normalizePhone(payload.phone || currentUser?.phone || '081251234567'),
        createdAt: nowIso,
        timeline: [
          {
            status: 'dilaporkan',
            at: nowIso,
            note: `Laporan dikirim oleh ${currentUser?.name || 'Anggota'}. Menunggu verifikasi Admin.`,
          },
        ],
      };

      setState((prev) => {
        const matches = findMatchesForItem(newItem, prev.items, 65);
        const notifItems = [
          {
            id: `notif-${Date.now()}`,
            type: 'status',
            title: 'Laporan Baru Perlu Verifikasi',
            body: `${newItem.title} (${newItem.type === 'hilang' ? 'Hilang' : 'Ditemukan'}) dilaporkan oleh ${newItem.reporterName}.`,
            itemId: newItem.id,
            createdAt: nowIso,
            read: false,
            targetRoles: ['admin'],
          },
        ];
        if (matches.length > 0) {
          notifItems.push({
            id: `notif-m-${Date.now() + 1}`,
            type: 'match',
            title: 'Ada Saran Barang yang Cocok!',
            body: `Kami menemukan ${matches.length} laporan yang berpotensi cocok dengan "${newItem.title}".`,
            itemId: matches[0].item.id,
            createdAt: nowIso,
            read: false,
            targetRoles: ['member', 'admin'],
          });
        }
        return {
          ...prev,
          items: [newItem, ...prev.items],
          notifications: [...notifItems, ...prev.notifications],
        };
      });

      showToast(`Laporan ${ticketCode} berhasil dikirim!`, 'success');
      return newItem;
    },
    [currentUser, showToast]
  );

  const submitClaim = useCallback(
    ({ itemId, verificationAnswer, proofImage, notes, phone }) => {
      const nowIso = new Date().toISOString();
      const ticketCode = generateTicketCode('claim');
      const targetItem = state.items.find((i) => i.id === itemId);
      const claim = {
        id: `claim-${Date.now()}`,
        ticketCode,
        itemId,
        claimantId: currentUser?.id || 'user-member',
        claimantName: currentUser?.name || 'Nadia Rahmawati',
        claimantPhone: normalizePhone(phone || currentUser?.phone || '081251234567'),
        verificationAnswer: verificationAnswer.trim(),
        proofImage: proofImage || null,
        notes: (notes || '').trim(),
        status: 'menunggu',
        adminNote: '',
        createdAt: nowIso,
        reviewedAt: null,
      };

      setState((prev) => ({
        ...prev,
        claims: [claim, ...prev.claims],
        notifications: [
          {
            id: `notif-${Date.now()}`,
            type: 'status',
            title: 'Klaim Baru Menunggu Verifikasi',
            body: `${claim.claimantName} mengajukan klaim untuk "${targetItem?.title || 'Barang'}".`,
            itemId,
            createdAt: nowIso,
            read: false,
            targetRoles: ['admin'],
          },
          ...prev.notifications,
        ],
      }));

      showToast(`Klaim ${ticketCode} dikirim untuk diverifikasi`, 'success');
      return claim;
    },
    [currentUser, state.items, showToast]
  );

  const verifyItemReport = useCallback(
    (itemId, approved, reason = '') => {
      const nowIso = new Date().toISOString();
      setState((prev) => {
        const target = prev.items.find((i) => i.id === itemId);
        if (!target) return prev;
        const updatedItems = prev.items.map((item) => {
          if (item.id !== itemId) return item;
          const nextStatus = approved ? 'diverifikasi' : 'ditolak';
          return {
            ...item,
            status: nextStatus,
            verifiedAt: nowIso,
            rejectReason: approved ? '' : reason,
            timeline: [
              ...item.timeline,
              {
                status: nextStatus,
                at: nowIso,
                note: approved
                  ? 'Laporan lolos verifikasi Admin dan tayang publik.'
                  : `Laporan ditolak Admin: ${reason || 'Informasi kurang lengkap.'}`,
              },
            ],
          };
        });
        return {
          ...prev,
          items: updatedItems,
          notifications: [
            {
              id: `notif-${Date.now()}`,
              type: 'status',
              title: approved ? 'Laporan Disetujui & Tayang!' : 'Laporan Ditolak Admin',
              body: approved
                ? `"${target.title}" sudah diverifikasi dan dapat dilihat publik.`
                : `"${target.title}" ditolak. Alasan: ${reason || 'Perlu melengkapi informasi.'}`,
              itemId,
              createdAt: nowIso,
              read: false,
              targetRoles: ['member'],
            },
            ...prev.notifications,
          ],
        };
      });
      showToast(
        approved ? 'Laporan berhasil disetujui & ditayangkan' : 'Laporan ditolak',
        approved ? 'success' : 'info'
      );
    },
    [showToast]
  );

  const reviewClaim = useCallback(
    (claimId, approved, adminNote = '') => {
      const nowIso = new Date().toISOString();
      setState((prev) => {
        const claim = prev.claims.find((c) => c.id === claimId);
        if (!claim) return prev;
        const targetItem = prev.items.find((i) => i.id === claim.itemId);

        const updatedClaims = prev.claims.map((c) => {
          if (c.id !== claimId) return c;
          return {
            ...c,
            status: approved ? 'disetujui' : 'ditolak',
            adminNote: adminNote || (approved ? 'Ciri khusus cocok.' : 'Jawaban belum sesuai.'),
            reviewedAt: nowIso,
          };
        });

        const updatedItems = prev.items.map((item) => {
          if (item.id !== claim.itemId || !approved) return item;
          return {
            ...item,
            status: 'diklaim',
            claimedByUserId: claim.claimantId,
            timeline: [
              ...item.timeline,
              {
                status: 'diklaim',
                at: nowIso,
                note: `Klaim ${claim.claimantName} disetujui Admin. Nomor HP kini dibuka untuk serah terima.`,
              },
            ],
          };
        });

        // Buat ruang chat otomatis bila klaim disetujui
        let updatedChats = prev.chats;
        if (approved && targetItem) {
          const roomId = `room-${targetItem.id}`;
          const exists = prev.chats.some((r) => r.id === roomId);
          if (!exists) {
            updatedChats = [
              {
                id: roomId,
                itemId: targetItem.id,
                participants: [targetItem.reporterId, claim.claimantId],
                otherUserName: targetItem.reporterName,
                otherUserId: targetItem.reporterId,
                otherUserPhone: targetItem.reporterPhone,
                messages: [
                  {
                    id: `msg-sys-${Date.now()}`,
                    senderId: 'system',
                    text: 'Klaim telah disetujui Admin! Nomor HP kedua pihak kini terbuka. Silakan atur serah terima di area publik yang aman.',
                    at: nowIso,
                  },
                ],
              },
              ...prev.chats,
            ];
          }
        }

        return {
          ...prev,
          claims: updatedClaims,
          items: updatedItems,
          chats: updatedChats,
          notifications: [
            {
              id: `notif-${Date.now()}`,
              type: 'status',
              title: approved ? 'Klaim Disetujui!' : 'Klaim Belum Disetujui',
              body: approved
                ? `Klaim "${targetItem?.title || 'Barang'}" disetujui. Anda dapat chat & melihat nomor HP pelapor.`
                : `Klaim "${targetItem?.title || 'Barang'}" ditolak. Catatan: ${adminNote || 'Ciri khusus belum sesuai.'}`,
              itemId: claim.itemId,
              createdAt: nowIso,
              read: false,
              targetRoles: ['member'],
            },
            ...prev.notifications,
          ],
        };
      });

      showToast(
        approved ? 'Klaim disetujui! Nomor HP & chat dibuka.' : 'Klaim ditolak dengan catatan',
        approved ? 'success' : 'info'
      );
    },
    [showToast]
  );

  const markItemReturned = useCallback(
    (itemId, note = 'Serah terima selesai dan dikonfirmasi.') => {
      const nowIso = new Date().toISOString();
      setState((prev) => {
        const target = prev.items.find((i) => i.id === itemId);
        if (!target) return prev;
        return {
          ...prev,
          items: prev.items.map((item) =>
            item.id !== itemId
              ? item
              : {
                  ...item,
                  status: 'dikembalikan',
                  returnedAt: nowIso,
                  timeline: [
                    ...item.timeline,
                    {
                      status: 'dikembalikan',
                      at: nowIso,
                      note,
                    },
                  ],
                }
          ),
          notifications: [
            {
              id: `notif-${Date.now()}`,
              type: 'status',
              title: 'Alhamdulillah, Barang Kembali!',
              body: `"${target.title}" telah ditandai Dikembalikan. Terima kasih telah menggunakan Balik.in!`,
              itemId,
              createdAt: nowIso,
              read: false,
              targetRoles: ['member', 'admin'],
            },
            ...prev.notifications,
          ],
        };
      });
      showToast('Status diperbarui menjadi Dikembalikan', 'success');
    },
    [showToast]
  );

  const ensureChatRoomForItem = useCallback(
    (itemId) => {
      const item = state.items.find((i) => i.id === itemId);
      if (!item) return null;
      const roomId = `room-${itemId}`;
      const existing = state.chats.find((c) => c.id === roomId);
      if (existing) return roomId;

      const isReporter = currentUser?.id === item.reporterId;
      const otherName = isReporter ? 'Pengklaim Barang' : item.reporterName;
      const otherId = isReporter ? item.claimedByUserId || 'user-peer-1' : item.reporterId;
      const newRoom = {
        id: roomId,
        itemId,
        participants: [currentUser?.id || 'user-member', otherId],
        otherUserName: otherName,
        otherUserId: otherId,
        otherUserPhone: item.reporterPhone,
        messages: [
          {
            id: `msg-init-${Date.now()}`,
            senderId: 'system',
            text: 'Percakapan dimulai. Demi keamanan, hindari membagikan OTP atau mentransfer uang sebelum barang diterima.',
            at: new Date().toISOString(),
          },
        ],
      };
      setState((prev) => ({ ...prev, chats: [newRoom, ...prev.chats] }));
      return roomId;
    },
    [state.items, state.chats, currentUser]
  );

  const sendMessage = useCallback(
    (roomId, text) => {
      const trimmed = text.trim();
      if (!trimmed) return;
      const nowIso = new Date().toISOString();
      const senderId = currentUser?.id || 'user-member';

      setState((prev) => ({
        ...prev,
        chats: prev.chats.map((room) =>
          room.id !== roomId
            ? room
            : {
                ...room,
                messages: [
                  ...room.messages,
                  {
                    id: `msg-${Date.now()}`,
                    senderId,
                    text: trimmed,
                    at: nowIso,
                  },
                ],
              }
        ),
      }));

      // Balasan otomatis simulasi agar demo terasa hidup
      const autoReplies = [
        'Baik, terima kasih infonya! Saya bisa ketemuan di area kampus atau pos keamanan.',
        'Siap, nanti kabari saja jam berapa yang paling nyaman untuk serah terima ya.',
        'Noted! Jika sudah sampai lokasi titik temu, kabari lewat chat ini ya.',
      ];
      const replyText = autoReplies[Math.floor(Math.random() * autoReplies.length)];

      window.setTimeout(() => {
        setState((prev) => ({
          ...prev,
          chats: prev.chats.map((room) => {
            if (room.id !== roomId) return room;
            return {
              ...room,
              messages: [
                ...room.messages,
                {
                  id: `msg-auto-${Date.now()}`,
                  senderId: room.otherUserId || 'user-peer-1',
                  text: replyText,
                  at: new Date().toISOString(),
                },
              ],
            };
          }),
        }));
      }, 950);
    },
    [currentUser]
  );

  const markNotificationRead = useCallback((notifId) => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => (n.id === notifId ? { ...n, read: true } : n)),
    }));
  }, []);

  const markMatchRead = useCallback((matchId) => {
    setState((prev) => ({
      ...prev,
      readMatchIds: prev.readMatchIds.includes(matchId)
        ? prev.readMatchIds
        : [...prev.readMatchIds, matchId],
    }));
  }, []);

  const markAllNotificationsRead = useCallback(() => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => ({ ...n, read: true })),
      readMatchIds: matchSuggestions.map((m) => m.id),
    }));
    showToast('Semua notifikasi ditandai sudah dibaca', 'success');
  }, [matchSuggestions, showToast]);

  const updateNotificationPrefs = useCallback((prefs) => {
    setState((prev) => ({
      ...prev,
      notificationPrefs: { ...prev.notificationPrefs, ...prefs },
    }));
  }, []);

  const resetDemoData = useCallback(() => {
    clearState();
    const fresh = buildInitialState();
    fresh.onboardingDone = true;
    setState(fresh);
    showToast('Data demo dikembalikan ke kondisi awal', 'info');
  }, [showToast]);

  const value = {
    ...state,
    currentUser,
    toasts,
    drawerOpen,
    setDrawerOpen,
    matchSuggestions,
    unreadNotificationsCount,
    pendingAdminCount,
    showToast,
    dismissToast,
    canViewPhoneForItem,
    canViewSecretForItem,
    completeOnboarding,
    reopenOnboarding,
    switchRole,
    loginDemo,
    registerUser,
    logout,
    addItemReport,
    submitClaim,
    verifyItemReport,
    reviewClaim,
    markItemReturned,
    ensureChatRoomForItem,
    sendMessage,
    markNotificationRead,
    markMatchRead,
    markAllNotificationsRead,
    updateNotificationPrefs,
    resetDemoData,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp harus digunakan di dalam AppProvider');
  return ctx;
}
