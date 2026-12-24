import { GAMES, IDS, DIRS, rng, makeRound, isCorrect, nextLevel, score, dailyPlan, swap, streak, parseBackup } from './engine.js';
const KEY = 'zihin-turu', main = document.querySelector('main');
const today = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
const load = () => { try { return parseBackup(localStorage.getItem(KEY)); } catch { return { v: 1, log: [], hidden: [], big: false, calm: false }; } };
let S = load(), plan = null, stop = () => {};
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch { say('Tarayıcı kaydı engelliyor, sonuçlar sayfa kapanınca silinir.'); } };
const say = t => { document.querySelector('#say').textContent = t; };
function h(tag, props = {}, ...kids) {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(props)) k.startsWith('on') ? e.addEventListener(k.slice(2), v) : k === 'class' ? e.className = v : k in e && k !== 'style' ? e[k] = v : e.setAttribute(k, v);
  e.append(...kids.flat().filter(k => k !== null && k !== undefined)); return e;
}
const show = (...k) => { say(''); stop(); stop = () => {}; main.replaceChildren(...k); window.scrollTo(0, 0); main.querySelector('[data-focus]')?.focus(); };
const applyPrefs = () => document.documentElement.classList.toggle('big', S.big);

function chart(id) {
  const v = S.log.filter(e => e.game === id).slice(-12).map(e => e.score);
  if (v.length < 2) return h('p', { class: 'dim' }, v.length ? `İlk puanın ${v[0]}. İkinci turdan sonra çizgi başlar.` : 'Henüz oynamadın.');
  const max = Math.max(...v, 1), NS = 'http://www.w3.org/2000/svg', svg = document.createElementNS(NS, 'svg');
  svg.setAttribute('viewBox', '0 0 220 60'); svg.setAttribute('role', 'img'); svg.setAttribute('aria-label', `Son puanlar: ${v.join(', ')}`);
  const xy = v.map((s, i) => [6 + i * 208 / (v.length - 1), 54 - s / max * 46]);
  const l = document.createElementNS(NS, 'polyline'); l.setAttribute('points', xy.map(p => p.join()).join(' ')); svg.append(l);
  const c = document.createElementNS(NS, 'circle'); c.setAttribute('cx', xy.at(-1)[0]); c.setAttribute('cy', xy.at(-1)[1]); c.setAttribute('r', 5); svg.append(c);
  return h('div', {}, svg, h('p', { class: 'dim' }, `Son ${v.at(-1)}, en iyi ${Math.max(...v)}`));
}

function home() {
  const t = today(); plan ??= dailyPlan(t, S.hidden);
  const done = id => S.log.some(e => e.date === t && e.game === id);
  const left = plan.filter(i => !done(i)), days = streak(S.log.map(e => e.date), t);
  show(
    h('section', { class: 'today' },
      h('h1', {}, left.length ? `Bugün ${left.length} oyun var` : 'Bugünkü tur bitti'),
      h('p', {}, days ? `${days} gündür oynuyorsun.` : 'Hesap yok, ücret yok. Bir oyun yaklaşık bir dakika.'),
      h('ol', { class: 'plan' }, plan.map((id, i) => h('li', { class: id },
        h('h2', {}, GAMES[id].name), h('p', {}, GAMES[id].skill),
        h('div', { class: 'row' }, h('button', { class: 'go', onclick: () => play(id) }, done(id) ? 'Yeniden oyna' : 'Oyna'),
          done(id) ? null : h('button', { class: 'ghost', onclick: () => { plan = swap(plan, i); home(); } }, 'Değiştir')))))),
    h('section', {}, h('h2', {}, 'Bütün oyunlar'),
      h('div', { class: 'all' }, IDS.map(id => h('article', {}, h('h3', {}, GAMES[id].name), chart(id),
        h('div', { class: 'row' }, h('button', { onclick: () => play(id) }, 'Oyna'),
          h('label', {}, h('input', { type: 'checkbox', checked: !S.hidden.includes(id), onchange: e => { S.hidden = e.target.checked ? S.hidden.filter(x => x !== id) : [...S.hidden, id]; save(); plan = null; home(); } }), ' Günlük tura gelsin')))))),
    h('section', { class: 'set' }, h('h2', {}, 'Ayarlar'),
      h('label', {}, h('input', { type: 'checkbox', checked: S.big, onchange: e => { S.big = e.target.checked; save(); applyPrefs(); } }), ' Büyük yazı ve düğme'),
      h('label', {}, h('input', { type: 'checkbox', checked: S.calm, onchange: e => { S.calm = e.target.checked; save(); } }), ' Sakin mod: ezberleme süresini ben bitireyim'),
      h('div', { class: 'row' }, h('button', { onclick: backup }, 'Yedeği indir'),
        h('label', { class: 'file' }, 'Yedek yükle', h('input', { type: 'file', accept: 'application/json', onchange: restore }))),
      h('p', { class: 'dim' }, 'Puanlar yalnızca bu tarayıcıda durur. Bu oyunlar bir tedavi değildir ve zekâ artırdığını iddia etmez; puan yalnızca oyundaki ilerlemeni gösterir.')));
}
function backup() {
  const a = h('a', { href: URL.createObjectURL(new Blob([JSON.stringify(S)], { type: 'application/json' })), download: `zihin-turu-${today()}.json` });
  a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}
async function restore(e) { try { S = parseBackup(await e.target.files[0].text()); save(); plan = null; applyPrefs(); home(); say('Yedek yüklendi.'); } catch { say('Dosya okunamadı. Kaydın değişmedi.'); } }

function play(id) {
  const G = GAMES[id], last = S.log.filter(e => e.game === id).at(-1);
  let st = { level: Math.max(0, (last?.level ?? 1) - 1), run: 0 }, n = 0, prev = null, alive = true;
  const r = rng(Number(new URLSearchParams(location.search).get('tohum')) || crypto.getRandomValues(new Uint32Array(1))[0]);
  const answers = [], timers = [], later = (f, ms) => timers.push(setTimeout(() => alive && f(), ms));
  let onKey = null; const key = e => onKey?.(e); addEventListener('keydown', key);
  const clean = () => { alive = false; timers.forEach(clearTimeout); removeEventListener('keydown', key); };
  const board = h('div', { class: 'board' }), bar = h('progress', { max: G.rounds, value: 0, 'aria-label': 'İlerleme' }), msg = h('p', { class: 'msg', role: 'status' });
  const quit = h('button', { class: 'ghost', onclick: home }, 'Çık');
  const intro = h('div', { class: 'intro' }, h('p', {}, G.how), h('button', { class: 'go', 'data-focus': '', onclick: next }, 'Başla'));
  show(h('section', { class: `game ${id}` }, h('header', {}, h('h1', {}, G.name), quit), bar, msg, board)); board.append(intro); stop = clean; intro.querySelector('button').focus();

  function answer(round, given, reveal) {
    onKey = null; const ok = isCorrect(id, round, given);
    answers.push({ ok, level: st.level }); st = nextLevel(st, ok); n++; bar.value = n;
    msg.textContent = ok ? '✓ Doğru' : '✗ Olmadı'; msg.dataset.ok = ok; reveal?.(ok);
    later(n >= G.rounds ? finish : next, ok ? 450 : 1200);
  }
  function next() {
    const round = makeRound(id, st.level, r, prev); prev = round; msg.textContent = ''; delete msg.dataset.ok;
    ({ kare, yon, onceki, toplam })[id](round);
  }
  function kare(q) {
    const cells = [...Array(q.size ** 2).keys()].map(i => h('button', { class: 'cell', disabled: true, 'aria-label': `Kare ${i + 1}` })), picked = new Set();
    const grid = h('div', { class: 'grid', style: `--n:${q.size}` }, cells); q.answer.forEach(i => cells[i].classList.add('on'));
    const hide = () => { ready?.remove(); msg.textContent = `${q.answer.length} kare seç`;
      cells.forEach((c, i) => { c.classList.remove('on'); c.disabled = false; c.onclick = () => {
        if (picked.has(i)) { picked.delete(i); c.classList.remove('pick'); return; }
        picked.add(i); c.classList.add('pick');
        if (picked.size === q.answer.length) { cells.forEach(x => { x.disabled = true; }); answer(q, [...picked], () => cells.forEach((x, j) => { if (q.answer.includes(j)) x.classList.add('on'); else if (picked.has(j)) x.classList.add('bad'); })); }
      }; }); cells[0].focus({ preventScroll: true }); };
    const ready = S.calm ? h('button', { class: 'go', onclick: hide }, 'Ezberledim') : null;
    board.replaceChildren(grid, ...(ready ? [ready] : [])); if (!ready) later(hide, q.showMs);
  }
  function yon(q) {
    const arrow = h('span', { class: `arrow p${q.place} ${q.filled ? 'full' : 'empty'}`, role: 'img', 'aria-label': `${q.filled ? 'Dolu' : 'Boş'} ok, ${DIRS[q.points]} gösteriyor, ${DIRS[q.place]} tarafta duruyor` });
    arrow.innerHTML = `<svg viewBox="0 0 40 40" style="transform:rotate(${q.points * 90}deg)"><path d="M20 4 36 22H26V36H14V22H4Z"/></svg>`;
    const pick = i => { btns.forEach(b => { b.disabled = true; }); answer(q, i, ok => { if (!ok) btns[q.answer].classList.add('was'); }); };
    const btns = DIRS.map((d, i) => h('button', { class: `dir d${i}`, 'aria-label': d, onclick: () => pick(i) }, ['↑', '→', '↓', '←'][i]));
    board.replaceChildren(h('div', { class: 'field' }, arrow), h('p', { class: 'rule' }, q.filled ? 'Dolu: gösterdiği yön' : 'Boş: durduğu taraf'), h('div', { class: 'pad' }, btns));
    onKey = e => { const i = ['ArrowUp', 'ArrowRight', 'ArrowDown', 'ArrowLeft'].indexOf(e.key); if (i >= 0) { e.preventDefault(); pick(i); } };
  }
  const PATH = { daire: 'M20 5a15 15 0 1 0 .01 0Z', kare: 'M6 6H34V34H6Z', üçgen: 'M20 4 37 35H3Z', yıldız: 'M20 3 25 15 38 16 28 25 31 38 20 31 9 38 12 25 2 16 15 15Z', artı: 'M15 4H25V15H36V25H25V36H15V25H4V15H15Z', ay: 'M27 5A16 16 0 1 0 27 35 13 13 0 1 1 27 5Z' };
  function onceki(q) {
    const s = h('div', { class: 'shape', role: 'img', 'aria-label': q.shape }); s.innerHTML = `<svg viewBox="0 0 40 40"><path d="${PATH[q.shape]}"/></svg>`;
    if (q.answer === null) { msg.textContent = 'Bunu aklında tut'; board.replaceChildren(s, h('div', { class: 'row mid' }, h('button', { class: 'go', 'data-focus': '', onclick: next }, 'Tamam'))); board.querySelector('.go').focus(); return; }
    const pick = v => { [a, b].forEach(x => { x.disabled = true; }); answer(q, v); };
    const a = h('button', { class: 'go', onclick: () => pick(true) }, 'Aynı'), b = h('button', { class: 'go', onclick: () => pick(false) }, 'Farklı');
    board.replaceChildren(s, h('div', { class: 'row mid' }, a, b));
    onKey = e => { if (e.key === 'ArrowLeft') pick(true); if (e.key === 'ArrowRight') pick(false); };
  }
  function toplam(q) {
    const picked = new Set(), sum = h('p', { class: 'sum' }, 'Toplam 0');
    const btns = q.nums.map((v, i) => h('button', { class: 'num', 'aria-pressed': 'false', onclick: e => {
      picked.has(i) ? picked.delete(i) : picked.add(i); e.currentTarget.setAttribute('aria-pressed', picked.has(i));
      sum.textContent = `Toplam ${[...picked].reduce((s, j) => s + q.nums[j], 0)}`; } }, String(v)));
    const check = h('button', { class: 'go', onclick: () => { if (!picked.size) return; [...btns, check].forEach(b => { b.disabled = true; }); answer(q, [...picked]); } }, 'Kontrol et');
    board.replaceChildren(h('p', { class: 'target' }, `Hedef ${q.target}`), h('div', { class: 'nums' }, btns), sum, check);
  }
  function finish() {
    const pts = score(answers), acc = answers.filter(a => a.ok).length / answers.length, best = Math.max(0, ...S.log.filter(e => e.game === id).map(e => e.score));
    S.log.push({ game: id, date: today(), score: pts, level: st.level, acc }); save();
    const rest = (plan ?? []).find(i => !S.log.some(e => e.date === today() && e.game === i));
    show(h('section', { class: `end ${id}` }, h('h1', {}, `${pts} puan`), h('p', {}, `${answers.length} sorunun ${answers.filter(a => a.ok).length} tanesi doğru. ${best && pts > best ? 'Yeni en iyi puanın.' : best ? `En iyi puanın ${best}.` : 'İlk puanın kaydedildi.'}`), chart(id),
      h('div', { class: 'row' }, rest ? h('button', { class: 'go', 'data-focus': '', onclick: () => play(rest) }, `Sıradaki: ${GAMES[rest].name}`) : null, h('button', { onclick: home }, 'Ana sayfa'))));
  }
}
applyPrefs(); home();
if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js');
