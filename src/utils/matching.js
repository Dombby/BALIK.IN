import { CATEGORY_MAP, CITIES } from '../data/constants';

const CITY_MAP = Object.fromEntries(CITIES.map((c) => [c.id, c.label]));

/**
 * Menentukan kedekatan geografis koridor Banjarmasin - Banjarbaru - Martapura.
 */
function getLocationScore(itemA, itemB) {
  if (!itemA.city || !itemB.city) return { score: 0, reason: '' };
  if (itemA.area && itemB.area && itemA.area === itemB.area) {
    return { score: 30, reason: `Area sama (${itemA.area})` };
  }
  if (itemA.city === itemB.city) {
    return { score: 24, reason: `Kota sama (${CITY_MAP[itemA.city] || itemA.city})` };
  }
  // Koridor berdekatan: Banjarmasin <-> Banjarbaru, Banjarbaru <-> Martapura
  const pair = [itemA.city, itemB.city].sort().join('-');
  if (pair === 'banjarbaru-martapura' || pair === 'banjarbaru-banjarmasin') {
    return { score: 15, reason: 'Lokasi berdekatan' };
  }
  return { score: 0, reason: '' };
}

function getDateProximity(dateA, dateB) {
  const a = new Date(`${dateA}T00:00:00`).getTime();
  const b = new Date(`${dateB}T00:00:00`).getTime();
  if (Number.isNaN(a) || Number.isNaN(b)) return { score: 0, diffDays: 99, reason: '' };
  const diffDays = Math.round(Math.abs(a - b) / (1000 * 60 * 60 * 24));
  if (diffDays <= 2) return { score: 25, diffDays, reason: `Selisih ${diffDays} hari` };
  if (diffDays <= 5) return { score: 18, diffDays, reason: `Selisih ${diffDays} hari` };
  if (diffDays <= 10) return { score: 10, diffDays, reason: `Selisih ${diffDays} hari` };
  return { score: 0, diffDays, reason: '' };
}

/**
 * Matching engine: Mencari pasangan Hilang <-> Ditemukan berdasarkan kategori, lokasi, dan tanggal.
 */
export function findMatchesForItem(target, allItems, minScore = 60) {
  if (!target) return [];
  const eligibleStatuses = ['dilaporkan', 'diverifikasi'];
  return allItems
    .filter((other) => {
      if (other.id === target.id) return false;
      if (other.type === target.type) return false;
      if (!eligibleStatuses.includes(other.status)) return false;
      return true;
    })
    .map((other) => {
      const reasons = [];
      let score = 0;

      if (other.category === target.category) {
        score += 45;
        reasons.push(`Kategori sama (${CATEGORY_MAP[other.category]?.shortLabel || other.category})`);
      }

      const loc = getLocationScore(target, other);
      if (loc.score > 0) {
        score += loc.score;
        reasons.push(loc.reason);
      }

      const dateInfo = getDateProximity(target.date, other.date);
      if (dateInfo.score > 0) {
        score += dateInfo.score;
        reasons.push(dateInfo.reason);
      }

      return {
        item: other,
        score: Math.min(100, score),
        reasons,
      };
    })
    .filter((m) => m.score >= minScore)
    .sort((a, b) => b.score - a.score);
}

/**
 * Menghasilkan daftar semua saran kecocokan unik di sistem (untuk halaman Notifikasi).
 */
export function getAllMatchSuggestions(items) {
  const lostItems = items.filter(
    (i) => i.type === 'hilang' && ['dilaporkan', 'diverifikasi'].includes(i.status)
  );
  const suggestions = [];
  const seenPairs = new Set();

  for (const lost of lostItems) {
    const matches = findMatchesForItem(lost, items, 65);
    for (const m of matches.slice(0, 2)) {
      const key = [lost.id, m.item.id].sort().join('__');
      if (seenPairs.has(key)) continue;
      seenPairs.add(key);
      suggestions.push({
        id: `match-${key}`,
        lostItem: lost,
        foundItem: m.item,
        score: m.score,
        reasons: m.reasons,
      });
    }
  }

  return suggestions.sort((a, b) => b.score - a.score);
}
