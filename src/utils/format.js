const BULAN_ID = [
  'Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun',
  'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des',
];

const BULAN_PANJANG = [
  'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
  'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember',
];

export function formatDateShort(dateStr) {
  if (!dateStr) return '-';
  const d = new Date(dateStr.includes('T') ? dateStr : `${dateStr}T00:00:00`);
  if (Number.isNaN(d.getTime())) return dateStr;
  return `${d.getDate()} ${BULAN_ID[d.getMonth()]} ${d.getFullYear()}`;
}

export function formatDateLong(dateStr) {
  if (!dateStr) return '-';
  const d = new Date(dateStr.includes('T') ? dateStr : `${dateStr}T00:00:00`);
  if (Number.isNaN(d.getTime())) return dateStr;
  return `${d.getDate()} ${BULAN_PANJANG[d.getMonth()]} ${d.getFullYear()}`;
}

export function formatTimeAgo(isoStr) {
  if (!isoStr) return 'Baru saja';
  const date = new Date(isoStr);
  if (Number.isNaN(date.getTime())) return 'Baru saja';
  const diffMs = Date.now() - date.getTime();
  const mins = Math.floor(diffMs / 60000);
  if (mins < 1) return 'Baru saja';
  if (mins < 60) return `${mins} mnt lalu`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours} jam lalu`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days} hari lalu`;
  return formatDateShort(isoStr);
}

/**
 * Aturan Privasi: Masking nomor HP hingga klaim disetujui Admin.
 * Contoh: 081234567890 -> 0812-••••-7890
 */
export function maskPhoneNumber(phone) {
  const digits = normalizePhone(phone);
  if (digits.length < 8) return '08••-••••-••••';
  const start = digits.slice(0, 4);
  const end = digits.slice(-4);
  return `${start}-••••-${end}`;
}

/**
 * Hukum Postel: Normalisasi berbagai format input nomor HP (+62, spasi, strip)
 */
export function normalizePhone(value) {
  let clean = String(value || '').replace(/[^\d+]/g, '');
  if (clean.startsWith('+62')) clean = `0${clean.slice(3)}`;
  if (clean.startsWith('62') && clean.length >= 11) clean = `0${clean.slice(2)}`;
  return clean.replace(/\D/g, '');
}

export function formatPhoneReadable(value) {
  const d = normalizePhone(value);
  if (d.length < 9) return value || '-';
  if (d.length <= 12) return `${d.slice(0, 4)}-${d.slice(4, 8)}-${d.slice(8)}`;
  return `${d.slice(0, 4)}-${d.slice(4, 8)}-${d.slice(8, 12)}-${d.slice(12)}`;
}

/**
 * Hukum Postel: Pencarian toleran spasi berlebih & huruf besar/kecil
 */
export function normalizeQuery(str) {
  return String(str || '').toLowerCase().trim().replace(/\s+/g, ' ');
}

export function generateTicketCode(type) {
  const prefix = type === 'claim' ? 'KLM' : type === 'hilang' ? 'HLG' : 'TMN';
  const num = String(Math.floor(1000 + Math.random() * 9000));
  return `BLK-${prefix}-${num}`;
}

export function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email || '').trim());
}
