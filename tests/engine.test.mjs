import test from 'node:test'; import assert from 'node:assert/strict';
import { IDS, rng, makeRound, isCorrect, nextLevel, score, dailyPlan, swap, streak, parseBackup } from '../js/engine.js';
test('her oyun her seviyede çözülebilir soru üretir', () => {
  for (let seed = 1; seed <= 300; seed++) { const r = rng(seed);
    for (let lv = 0; lv < 20; lv++) {
      const k = makeRound('kare', lv, r); assert.equal(new Set(k.answer).size, k.answer.length); assert.ok(k.answer.every(i => i < k.size ** 2)); assert.ok(isCorrect('kare', k, [...k.answer].reverse())); assert.ok(!isCorrect('kare', k, k.answer.slice(1)));
      const y = makeRound('yon', lv, r); assert.notEqual(y.points, y.place); assert.equal(y.answer, y.filled ? y.points : y.place);
      const t = makeRound('toplam', lv, r); let ok = false; for (let m = 1; m < 1 << t.nums.length; m++) if (isCorrect('toplam', t, t.nums.map((_, i) => i).filter(i => m >> i & 1))) ok = true; assert.ok(ok); assert.ok(!isCorrect('toplam', t, []));
    } }
});
test('bir önceki: cevap gerçekten önceki şekle göre', () => { const r = rng(5); let p = makeRound('onceki', 0, r), same = 0; for (let i = 0; i < 2000; i++) { const q = makeRound('onceki', 0, r, p); assert.equal(q.answer, q.shape === p.shape); same += q.answer; p = q; } assert.ok(same > 780 && same < 1020); });
test('zorluk iki doğruda artar, yanlışta düşer, sıfırın altına inmez', () => { let s = nextLevel({ level: 0, run: 0 }, false); assert.equal(s.level, 0); s = nextLevel(nextLevel(s, true), true); assert.equal(s.level, 1); assert.equal(nextLevel(s, false).level, 0); });
test('puan zorluğu ödüllendirir', () => assert.equal(score([{ ok: true, level: 0 }, { ok: true, level: 5 }, { ok: false, level: 9 }]), 30));
test('günlük tur sabit, gizlenen oyun gelmez, değiştirme çalışır', () => {
  assert.deepEqual(dailyPlan('2026-12-24'), dailyPlan('2026-12-24'));
  for (let d = 1; d < 29; d++) { const p = dailyPlan(`2026-02-${String(d).padStart(2, '0')}`, ['toplam']); assert.equal(p.length, 3); assert.ok(!p.includes('toplam')); }
  const p = dailyPlan('2026-12-24'), q = swap(p, 1); assert.notEqual(p[1], q[1]); assert.equal(new Set(q).size, 3); assert.ok(dailyPlan('2026-12-24', IDS).length);
});
test('seri: ay sonu, bugün oynanmamış, ara verilmiş', () => { assert.equal(streak(['2026-11-30', '2026-12-01'], '2026-12-02'), 2); assert.equal(streak(['2026-12-01', '2026-12-03'], '2026-12-03'), 1); assert.equal(streak(['2026-12-01'], '2026-12-05'), 0); });
test('bozuk yedek reddedilir', () => { const e = { game: 'kare', date: '2026-12-24', score: 5, level: 1, acc: 1 }; assert.equal(parseBackup(JSON.stringify({ v: 1, log: [e] })).log.length, 1); for (const b of ['x', '{}', JSON.stringify({ v: 1, log: [{ ...e, game: 'z' }] }), JSON.stringify({ v: 1, log: [{ ...e, score: 'a' }] })]) assert.throws(() => parseBackup(b)); });
