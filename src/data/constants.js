export const ROLES = {
  GUEST: 'guest',
  MEMBER: 'member',
  ADMIN: 'admin',
};

export const ROLE_META = {
  guest: {
    id: 'guest',
    label: 'Guest',
    shortLabel: 'Tamu',
    description: 'Melihat dan mencari barang hilang atau temuan.',
    badgeClass: 'bg-slate-100 text-slate-700 border-slate-200',
  },
  member: {
    id: 'member',
    label: 'Member',
    shortLabel: 'Anggota',
    description: 'Melapor, mengklaim barang, chat, dan melihat riwayat.',
    badgeClass: 'bg-brand-50 text-brand-800 border-brand-200',
  },
  admin: {
    id: 'admin',
    label: 'Admin',
    shortLabel: 'Admin',
    description: 'Memverifikasi laporan, klaim, dan status pengembalian.',
    badgeClass: 'bg-accent-50 text-accent-800 border-accent-200',
  },
};

export const ITEM_TYPES = {
  HILANG: 'hilang',
  DITEMUKAN: 'ditemukan',
};

export const ITEM_STATUS = {
  DILAPORKAN: 'dilaporkan',
  DIVERIFIKASI: 'diverifikasi',
  DIKLAIM: 'diklaim',
  DIKEMBALIKAN: 'dikembalikan',
  DITOLAK: 'ditolak',
};

export const STATUS_META = {
  dilaporkan: {
    label: 'Dilaporkan',
    shortLabel: 'Menunggu',
    description: 'Menunggu verifikasi dari tim Admin.',
    dotClass: 'bg-amber-500',
    badgeClass: 'bg-amber-50 text-amber-800 border-amber-200',
    stepIndex: 0,
  },
  diverifikasi: {
    label: 'Diverifikasi',
    shortLabel: 'Tayang',
    description: 'Laporan telah lolos verifikasi dan tayang publik.',
    dotClass: 'bg-sky-500',
    badgeClass: 'bg-sky-50 text-sky-800 border-sky-200',
    stepIndex: 1,
  },
  diklaim: {
    label: 'Diklaim',
    shortLabel: 'Diklaim',
    description: 'Klaim disetujui. Menunggu serah terima barang.',
    dotClass: 'bg-brand-600',
    badgeClass: 'bg-brand-50 text-brand-800 border-brand-200',
    stepIndex: 2,
  },
  dikembalikan: {
    label: 'Dikembalikan',
    shortLabel: 'Selesai',
    description: 'Barang telah berhasil kembali ke pemiliknya.',
    dotClass: 'bg-emerald-600',
    badgeClass: 'bg-emerald-50 text-emerald-800 border-emerald-200',
    stepIndex: 3,
  },
  ditolak: {
    label: 'Ditolak',
    shortLabel: 'Ditolak',
    description: 'Laporan tidak lolos verifikasi Admin.',
    dotClass: 'bg-red-600',
    badgeClass: 'bg-red-50 text-red-800 border-red-200',
    stepIndex: -1,
  },
};

export const CLAIM_STATUS = {
  MENUNGGU: 'menunggu',
  DISETUJUI: 'disetujui',
  DITOLAK: 'ditolak',
};

export const CLAIM_STATUS_META = {
  menunggu: {
    label: 'Menunggu Verifikasi',
    badgeClass: 'bg-amber-50 text-amber-800 border-amber-200',
    dotClass: 'bg-amber-500',
  },
  disetujui: {
    label: 'Disetujui',
    badgeClass: 'bg-emerald-50 text-emerald-800 border-emerald-200',
    dotClass: 'bg-emerald-600',
  },
  ditolak: {
    label: 'Ditolak',
    badgeClass: 'bg-red-50 text-red-800 border-red-200',
    dotClass: 'bg-red-600',
  },
};

export const CATEGORIES = [
  { id: 'dompet-tas', label: 'Dompet & Tas', shortLabel: 'Dompet/Tas', icon: 'Wallet', tint: 'bg-amber-50 text-amber-700' },
  { id: 'elektronik', label: 'Elektronik', shortLabel: 'Elektronik', icon: 'Smartphone', tint: 'bg-sky-50 text-sky-700' },
  { id: 'kunci', label: 'Kunci', shortLabel: 'Kunci', icon: 'KeyRound', tint: 'bg-teal-50 text-teal-700' },
  { id: 'dokumen', label: 'Dokumen & KTM', shortLabel: 'Dokumen', icon: 'IdCard', tint: 'bg-indigo-50 text-indigo-700' },
  { id: 'aksesori', label: 'Aksesori', shortLabel: 'Aksesori', icon: 'Glasses', tint: 'bg-rose-50 text-rose-700' },
  { id: 'botol', label: 'Botol & Tumbler', shortLabel: 'Tumbler', icon: 'CupSoda', tint: 'bg-emerald-50 text-emerald-700' },
  { id: 'kendaraan', label: 'Helm & Kendaraan', shortLabel: 'Helm', icon: 'Bike', tint: 'bg-orange-50 text-orange-700' },
  { id: 'lainnya', label: 'Lainnya', shortLabel: 'Lainnya', icon: 'Package', tint: 'bg-slate-100 text-slate-700' },
];

export const CATEGORY_MAP = Object.fromEntries(CATEGORIES.map((c) => [c.id, c]));

export const CITIES = [
  {
    id: 'banjarmasin',
    label: 'Banjarmasin',
    areas: [
      'ULM Kayutangi',
      'Poliban Banjarmasin',
      'UNISKA Banjarmasin',
      'Taman Kamboja',
      'Siring Menara Pandang',
      'Halte BRT Kayutangi',
      'Duta Mall Banjarmasin',
    ],
  },
  {
    id: 'banjarbaru',
    label: 'Banjarbaru',
    areas: [
      'ULM Banjarbaru',
      'Q Mall Banjarbaru',
      'Lapangan Murjani',
      'Bandara Syamsudin Noor',
      'Perpustakaan Daerah BJB',
      'Kantin Kampus Teknik BJB',
    ],
  },
  {
    id: 'martapura',
    label: 'Martapura',
    areas: [
      'Alun-alun Ratu Zalecha',
      'Pasar Cahaya Bumi Selamat',
      'Masjid Agung Al-Karomah',
      'UNISKA Martapura',
      'Stasiun/Terminal Martapura',
    ],
  },
];

export const ALL_LOCATIONS = CITIES.flatMap((city) =>
  city.areas.map((area) => ({
    value: `${area}, ${city.label}`,
    city: city.id,
    cityLabel: city.label,
    area,
  }))
);

export const TIMELINE_STEPS = [
  { key: 'dilaporkan', label: 'Dilaporkan', desc: 'Laporan diterima sistem' },
  { key: 'diverifikasi', label: 'Diverifikasi', desc: 'Lolos tinjauan Admin' },
  { key: 'diklaim', label: 'Diklaim', desc: 'Klaim cocok & disetujui' },
  { key: 'dikembalikan', label: 'Dikembalikan', desc: 'Kembali ke pemilik' },
];
