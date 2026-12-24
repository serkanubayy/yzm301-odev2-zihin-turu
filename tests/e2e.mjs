// Dört oyunu tarayıcıda baştan sona oynar. node tests/e2e.mjs [ekran görüntüsü klasörü]; BASE=canlı adres
import { createRequire } from 'node:module'; import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import assert from 'node:assert/strict'; import { fileURLToPath } from 'node:url';
import { isCorrect } from '../js/engine.js';
const root = fileURLToPath(new URL('..', import.meta.url)), shots = process.argv[2];
const { chromium } = createRequire(process.env.PW_FROM ?? import.meta.url)('playwright');
const T = { js: 'text/javascript', css: 'text/css', html: 'text/html', svg: 'image/svg+xml', webmanifest: 'application/json' };
const srv = http.createServer((q, r) => { const f = path.join(root, q.url.split('?')[0].replace(/\/$/, '/index.html')); if (!f.startsWith(root) || !fs.existsSync(f)) { r.writeHead(404); return r.end(); } r.setHeader('content-type', T[f.split('.').pop()] + ';charset=utf-8'); r.end(fs.readFileSync(f)); }).listen(0);
const base = process.env.BASE ?? `http://localhost:${srv.address().port}/`;
const b = await chromium.launch(), errors = [];
const open = async (vp = { width: 1200, height: 800 }) => { const c = await b.newContext({ viewport: vp }), p = await c.newPage(); p.on('pageerror', e => errors.push(e.message)); p.on('console', m => m.type() === 'error' && errors.push(m.text())); await p.goto(base + '?tohum=7'); return p; };
const shot = (p, n) => shots && p.screenshot({ path: path.join(shots, `zt-${n}.png`) });
const start = async (p, name) => { await p.locator('article', { hasText: name }).getByRole('button', { name: 'Oyna' }).click(); await p.getByRole('button', { name: 'Başla' }).click(); };
const wait = (p, n) => p.waitForFunction(v => document.querySelector('.end') || document.querySelector('progress')?.value === v && !document.querySelector('[data-ok]'), n);
const plays = {
  async kare(p) { await start(p, 'Kare Hafızası'); for (let n = 0; n < 10; n++) { await wait(p, n); await p.waitForSelector('.cell.on'); const on = await p.$$eval('.cell', c => c.flatMap((x, i) => x.classList.contains('on') ? [i] : [])); if (n === 4) await shot(p, 'kare'); await p.waitForSelector('.cell:not(:disabled)'); for (const i of on) await p.locator('.cell').nth(i).click(); } },
  async yon(p) { await start(p, 'Yön Değiştir'); for (let n = 0; n < 20; n++) { await wait(p, n); const l = await p.locator('.arrow').getAttribute('aria-label'); const [, f, g, d] = l.match(/^(\S+) ok, (\S+) gösteriyor, (\S+) tarafta/); if (n === 3) await shot(p, 'yon'); if (n % 2) await p.keyboard.press({ yukarı: 'ArrowUp', sağ: 'ArrowRight', aşağı: 'ArrowDown', sol: 'ArrowLeft' }[f === 'Dolu' ? g : d]); else await p.getByRole('button', { name: f === 'Dolu' ? g : d, exact: true }).click(); } },
  async onceki(p) { await start(p, 'Bir Önceki'); let prev = await p.locator('.shape').getAttribute('aria-label'); await p.getByRole('button', { name: 'Tamam' }).click(); for (let n = 0; n < 20; n++) { await wait(p, n); const s = await p.locator('.shape').getAttribute('aria-label'); if (n === 2) await shot(p, 'onceki'); await p.getByRole('button', { name: s === prev ? 'Aynı' : 'Farklı' }).click(); prev = s; } },
  async toplam(p) { await start(p, 'Tam Toplam'); for (let n = 0; n < 8; n++) { await wait(p, n); const nums = (await p.locator('.num').allInnerTexts()).map(Number), target = +(await p.locator('.target').innerText()).slice(6); let pick; for (let m = 1; !pick; m++) { const c = nums.map((_, i) => i).filter(i => m >> i & 1); if (isCorrect('toplam', { nums, target }, c)) pick = c; } for (const i of pick) await p.locator('.num').nth(i).click(); if (n === 5) await shot(p, 'toplam'); await p.getByRole('button', { name: 'Kontrol et' }).click(); } },
};
try {
  await Promise.all([
    ...Object.entries(plays).map(async ([id, f]) => { const p = await open(); await f(p); await p.waitForSelector('.end'); const t = await p.locator('.end').innerText(); assert.match(t, /(\d+) sorunun \1 tanesi doğru/, id); await p.reload(); const log = await p.evaluate(() => JSON.parse(localStorage['zihin-turu']).log); assert.equal(log.length, 1); assert.equal(log[0].game, id); if (id === 'yon') await shot(p, 'sonra'); }),
    (async () => { // günlük tur, gizleme, sakin mod, bozuk yedek, telefon taşması
      const p = await open({ width: 390, height: 800 }); await shot(p, 'mobil');
      assert.equal(await p.locator('.plan li').count(), 3);
      const first = await p.locator('.plan h2').first().innerText(); await p.getByRole('button', { name: 'Değiştir' }).first().click(); assert.notEqual(await p.locator('.plan h2').first().innerText(), first);
      await p.locator('article', { hasText: 'Tam Toplam' }).getByRole('checkbox').uncheck(); assert.ok(!(await p.locator('.plan').innerText()).includes('Tam Toplam'));
      await p.getByLabel('Büyük yazı').check(); assert.ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'yatay taşma');
      await p.getByLabel('Sakin mod').check(); await p.setInputFiles('input[type=file]', { name: 'x.json', mimeType: 'application/json', buffer: Buffer.from('{}') }); await p.getByText('Kaydın değişmedi').waitFor();
      await start(p, 'Kare Hafızası'); await p.waitForTimeout(2500); assert.ok(await p.locator('.cell.on').count(), 'sakin modda kareler kaybolmamalı'); await p.getByRole('button', { name: 'Ezberledim' }).click(); assert.equal(await p.locator('.cell.on').count(), 0); await shot(p, 'sakin');
      await p.getByRole('button', { name: 'Çık' }).click(); await p.locator('.plan').waitFor();
    })(),
    (async () => { if (!process.env.BASE) return; const p = await open(); await p.evaluate(() => navigator.serviceWorker.ready); await p.waitForTimeout(500); await p.context().setOffline(true); await p.reload(); assert.equal(await p.locator('.plan li').count(), 3); errors.splice(0, errors.length, ...errors.filter(e => !/ERR_INTERNET/.test(e))); console.log('çevrimdışı açıldı'); })(),
  ]);
  assert.deepEqual(errors, []); console.log('e2e: 4 oyun tam puanla bitti, ayarlar ve telefon görünümü geçti');
} finally { await b.close(); srv.close(); }
