// Oyun mantığı: DOM yok, rastgelelik dışarıdan verilir (testte sabitlenir).
export function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const int = (r, n) => Math.floor(r() * n);
export function shuffle(a, r) { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = int(r, i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; }

export const GAMES = {
  kare: { name: 'Kare Hafızası', skill: 'Görsel bellek', how: 'Yanan karelere bak. Sönünce aynı karelere dokun.', rounds: 10 },
  yon: { name: 'Yön Değiştir', skill: 'Kural değiştirme', how: 'Dolu okta okun GÖSTERDİĞİ yöne, boş okta okun DURDUĞU tarafa bas.', rounds: 20 },
  onceki: { name: 'Bir Önceki', skill: 'Kısa süreli bellek', how: 'Bu şekil bir öncekiyle aynı mı?', rounds: 20 },
  toplam: { name: 'Tam Toplam', skill: 'Zihinden işlem', how: 'Seçtiğin sayıların toplamı hedefe eşit olsun.', rounds: 8 },
};
export const IDS = Object.keys(GAMES);
export const DIRS = ['yukarı', 'sağ', 'aşağı', 'sol'];
export const SHAPES = ['daire', 'kare', 'üçgen', 'yıldız', 'artı', 'ay'];

export function makeRound(id, level, r, prev) {
  if (id === 'kare') {
    const size = Math.min(6, 3 + Math.floor(level / 3)), count = Math.min(size * size - 3, 3 + Math.floor(level * 0.8));
    return { size, answer: shuffle([...Array(size * size).keys()], r).slice(0, count).sort((a, b) => a - b), showMs: 900 + count * 170 };
  }
  if (id === 'yon') {
    const points = int(r, 4), place = (points + 1 + int(r, 3)) % 4, filled = r() < 0.5; // iki yön hep farklı: şansla doğru olmasın
    return { points, place, filled, answer: filled ? points : place };
  }
  if (id === 'onceki') {
    if (!prev) return { shape: SHAPES[int(r, SHAPES.length)], answer: null };
    const same = r() < 0.45, others = SHAPES.filter(s => s !== prev.shape);
    return { shape: same ? prev.shape : others[int(r, others.length)], answer: same };
  }
  const n = Math.min(8, 5 + Math.floor(level / 3)), k = Math.min(4, 2 + Math.floor(level / 3)), max = 9 + level * 3;
  const nums = shuffle([...Array(max).keys()].map(x => x + 1), r).slice(0, n);
  return { nums: shuffle(nums, r), target: nums.slice(0, k).reduce((a, b) => a + b, 0) };
}
export function isCorrect(id, round, given) {
  if (id === 'kare') return given.length === round.answer.length && [...given].sort((a, b) => a - b).every((v, i) => v === round.answer[i]);
  if (id === 'toplam') return given.length > 0 && new Set(given).size === given.length && given.reduce((s, i) => s + round.nums[i], 0) === round.target;
  return given === round.answer;
}
/** İki doğru üst üste zorlaştırır, her yanlış kolaylaştırır. */
export function nextLevel({ level, run }, ok) {
  if (!ok) return { level: Math.max(0, level - 1), run: 0 };
  return run + 1 >= 2 ? { level: level + 1, run: 0 } : { level, run: run + 1 };
}
export const score = answers => Math.round(answers.reduce((s, a) => s + (a.ok ? 10 + a.level * 2 : 0), 0));

const dayNo = d => Math.floor(Date.UTC(...d.split('-').map((v, i) => i === 1 ? v - 1 : +v)) / 864e5);
/** Günün üç oyunu: istenmeyenler gelmez, günden güne değişir. */
export function dailyPlan(date, hidden = []) {
  const pool = IDS.filter(i => !hidden.includes(i)), list = pool.length ? pool : IDS;
  return shuffle(list, rng(dayNo(date) * 7919)).slice(0, 3);
}
export function swap(plan, index) {
  const others = IDS.filter(i => !plan.includes(i));
  return others.length ? plan.map((p, i) => i === index ? others[0] : p) : plan;
}
export function streak(dates, today) {
  const s = new Set(dates.map(dayNo)); let d = dayNo(today), n = 0;
  if (!s.has(d)) d--; // bugün henüz oynanmadıysa seri bozulmaz
  while (s.has(d)) { n++; d--; }
  return n;
}
/** Dışarıdan gelen yedeği denetler; bozuksa hata verir, mevcut kaydı ezmez. */
export function parseBackup(text) {
  const d = JSON.parse(text);
  const ok = d?.v === 1 && Array.isArray(d.log) && d.log.every(e => IDS.includes(e.game) && /^\d{4}-\d\d-\d\d$/.test(e.date) && Number.isFinite(e.score) && Number.isFinite(e.level) && Number.isFinite(e.acc));
  if (!ok) throw new Error('Bu dosya bir Zihin Turu yedeği değil.');
  return { v: 1, log: d.log.slice(-5000).map(({ game, date, score, level, acc }) => ({ game, date, score, level, acc })), hidden: IDS.filter(i => d.hidden?.includes(i)), big: !!d.big, calm: !!d.calm };
}
