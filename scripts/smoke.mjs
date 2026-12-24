// Teste de ponta a ponta: abre o site pronto (`dist/`) no Chrome, no tamanho de um celular, e usa o Xequinho como uma criança.
// Qualquer erro no console, tela em branco ou conteúdo mais largo que a tela reprova. Rode depois de `npm run build:web`:
//   npm run test:app            (todas as partes)
//   npm run test:app -- telas   (só as partes com esse nome) · SHOTS=pasta guarda uma foto de cada tela
import { createServer } from 'node:http';
import { existsSync, mkdirSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { extname, join } from 'node:path';
import { Chess } from 'chess.js';
import { chromium } from 'playwright-core';

const BASE = '/escola-de-xadrez/';
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.png': 'image/png', '.ttf': 'font/ttf', '.wasm': 'application/wasm', '.webmanifest': 'application/manifest+json', '.ico': 'image/x-icon' };
const server = createServer((req, res) => {
  const path = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  let f = path.startsWith(BASE) ? join('dist', path.slice(BASE.length)) : '';
  if (f && existsSync(f) && statSync(f).isDirectory()) f = join(f, 'index.html');
  if (!f || !existsSync(f)) { res.writeHead(404).end(); return; }
  res.writeHead(200, { 'content-type': TYPES[extname(f)] ?? 'application/octet-stream' }).end(readFileSync(f));
});
await new Promise(ok => server.listen(0, ok));
const URL_KIDS = `http://localhost:${server.address().port}${BASE}xequinho/`; const URL_ADULT = `http://localhost:${server.address().port}${BASE}`;
const PHONE = { width: 402, height: 714 };
const SHOTS = process.env.SHOTS; if (SHOTS) mkdirSync(SHOTS, { recursive: true });
const only = process.argv.slice(2);

const browser = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME, args: ['--no-sandbox'] } : { channel: 'chrome', args: ['--no-sandbox'] });
let bad = 0, n = 0;
async function part(name, { url = URL_KIDS, data = {}, size = PHONE, sw = 'block' } = {}, run) {
  if (only.length && !only.some(o => name.includes(o))) return;
  const ctx = await browser.newContext({ viewport: size, deviceScaleFactor: 2, hasTouch: true, locale: 'pt-BR', timezoneId: 'America/Sao_Paulo', serviceWorkers: sw });
  const page = await ctx.newPage(); const errors = [];
  page.on('pageerror', e => errors.push(String(e).slice(0, 200)));
  page.on('console', m => { if (m.type() === 'error' && !/Failed to load resource|ERR_INTERNET/.test(m.text())) errors.push(m.text().slice(0, 200)); });
  // Nada sai para a internet no teste (contador, Lichess, chess.com).
  if (sw === 'block') await page.route(u => !u.href.startsWith('http://localhost') && u.protocol.startsWith('http'), r => r.abort());
  await page.addInitScript(d => { if (!location.protocol.startsWith('http')) return; for (const k in d) if (localStorage.getItem(k) === null) localStorage.setItem(k, d[k]); }, data);
  const t0 = Date.now();
  const api = {
    page, ctx,
    tap: async (what, wait = 500) => { const el = typeof what === 'string' ? page.getByText(what, { exact: true }).last() : what; await el.click({ timeout: 8000 }); await page.waitForTimeout(wait); },
    label: (l, exact = true) => page.getByLabel(l, { exact }).first(),
    sees: async (t, ms = 8000) => { await page.getByText(t).first().waitFor({ state: 'visible', timeout: ms }).catch(() => { throw new Error(`não apareceu: ${t}`); }); },
    board: async () => { const b = await page.getByLabel('Tabuleiro', { exact: true }).first().boundingBox(); if (!b) throw new Error('sem tabuleiro'); return b; },
    shot: async id => { n++; if (SHOTS) await page.screenshot({ path: join(SHOTS, `${id}.png`) }); const w = await page.evaluate(() => document.documentElement.scrollWidth); if (w > size.width + 1) throw new Error(`${id}: conteúdo com ${w} de largura, tela com ${size.width}`); },
  };
  try {
    await page.goto(url); await page.locator('#splash').waitFor({ state: 'detached', timeout: 15000 });
    await run(api);
    if (errors.length) throw new Error('erros no console: ' + errors.join(' | '));
    console.log(`ok ${name} (${((Date.now() - t0) / 1000).toFixed(1)} s)`);
  } catch (e) { bad++; console.error(`FALHOU ${name}: ${String(e.message ?? e).split('\n')[0]}${errors.length ? ' · ' + errors[0] : ''}`); if (SHOTS) await page.screenshot({ path: join(SHOTS, `erro-${name.replace(/\W+/g, '-')}.png`) }).catch(() => {}); }
  await ctx.close();
}
const kid = (extra = {}) => ({ id: 'k1', name: 'Ana', avatar: 'n', age: 'medio', voice: false, sound: false, stars: {}, seen: ['historia'], minutes: {}, belts: [], created: 1, ...extra });
const kids = (...list) => ({ kids: JSON.stringify(list) });
/** Criança que já terminou tudo (o mesmo do modo teste). */
const FULL = JSON.parse(readFileSync('scripts/smoke-kid.json', 'utf8'));

await part('primeira vez: criar perfil, história e primeira jogada', {}, async a => {
  await a.shot('01-inicio'); await a.tap('Começar a aventura'); await a.shot('02-novo-jogador');
  await a.label('Nome da criança').fill('Ana'); await a.tap('Criar e começar', 1500);
  await a.shot('03-historia'); await a.tap('Pular', 1500); await a.sees('Ana'); await a.shot('04-mapa');
  await a.tap(a.page.getByLabel(/^Jogar: /).first(), 1200); await a.shot('05-mundo'); await a.tap('Pular', 1500); await a.sees('Passo a passo');
  const b = await a.board(); if (b.width < PHONE.width * 0.9) throw new Error(`tabuleiro pequeno: ${b.width}`);
  await a.shot('06-fase');
  const saved = await a.page.evaluate(() => JSON.parse(localStorage.getItem('kids') ?? '[]')); if (saved[0]?.name !== 'Ana') throw new Error('perfil não foi salvo');
});

await part('fase: jogar, ganhar estrelas e seguir', { data: kids(kid({ seen: ['historia', 'peao'] })) }, async a => {
  await a.tap('Ana', 1200); await a.tap(a.page.getByLabel(/^Jogar: /).first(), 2200);
  // Passo a passo: o peão sobe pegando as estrelas da coluna do meio (tabuleiro 5×5).
  const b = await a.board(); const q = b.width / 5;
  for (const row of [2, 3, 4]) { await a.page.mouse.click(b.x + 2.5 * q, b.y + (5.5 - row) * q); await a.page.waitForTimeout(900); }
  await a.page.getByText(/^Próxima: /).waitFor({ timeout: 8000 }); await a.shot('07-vitoria');
  const k = await a.page.evaluate(() => JSON.parse(localStorage.getItem('kids'))[0]); if (k.stars.p1 !== 3 || k.coins !== 3 || k.stats?.p1?.wins !== 1) throw new Error('estrelas não guardadas: ' + JSON.stringify([k.stars, k.coins, k.stats]));
  await a.tap(a.page.getByText(/^Próxima: /), 1500); await a.sees('Capturar na diagonal'); await a.board();
});

await part('telas: todas abrem', { data: kids(FULL) }, async a => {
  await a.tap('Ana', 1200); await a.shot('10-mapa');
  const back = async () => { await a.tap(a.label('Voltar'), 700); };
  for (const [name, id] of [['Liga', '11-liga'], ['Peças', '12-colecao'], ['Loja', '13-loja'], ['Álbum', '14-album'], ['Estilo', '15-estilo']]) { await a.tap(name, 1000); await a.shot(id); await back(); await a.sees('Ana'); }
  await a.tap('Estilo', 700); await a.tap(a.page.getByText('Caminho do Mestre').last(), 900); await a.shot('16-caminho'); await back(); await back();
  await a.tap('Desafio do dia', 1200); await a.board(); await a.shot('17-desafio'); await back();
  await a.tap('Jogar em casa', 900); await a.shot('18-casa'); await back();
  await a.tap(a.label('Ajustes'), 700); await a.shot('19-ajustes');
});

await part('partida: jogar contra o Bip', { data: kids(FULL) }, async a => {
  await a.tap('Ana', 1000); await a.tap('Liga', 900); await a.tap(a.page.getByText('Bip', { exact: true }).first(), 1200);
  const b = await a.board(); const q = b.width / 8; const at = s => [b.x + ('abcdefgh'.indexOf(s[0]) + 0.5) * q, b.y + (8.5 - +s[1]) * q];
  // Lê direto da página: com o robô pensando o `data-fen` some, e esperar por ele esconderia o motivo da falha.
  const fen = () => a.page.evaluate(() => document.querySelector('[data-fen]')?.getAttribute('data-fen') ?? null);
  /** A peça saiu da casa e o robô devolveu a vez (`n` = número da jogada que vem). O robô pode ter capturado a peça. */
  const answered = async (from, n) => {
    const t0 = Date.now(); let f;
    do {
      await a.page.waitForTimeout(200); f = await fen();
      const warned = a.page.getByText('Seguir assim', { exact: true }); if (await warned.count()) await warned.first().click();
      if (Date.now() - t0 > 12000) throw new Error(f && new Chess(f).get(from) ? `a peça não saiu da ${from}: ${f}` : `o robô não devolveu a vez depois da jogada da ${from}`);
    } while (!(f && f.split(' ')[1] === 'w' && +f.split(' ')[5] === n && !new Chess(f).get(from)));
  };
  await a.page.mouse.click(...at('e2')); await a.sees('Peão'); await a.shot('20-escolhida');
  // Toque um pouco fora da casa certa (na e5, encostado na e4) também vale.
  await a.page.mouse.click(at('e4')[0], at('e4')[1] - q * 0.62); await answered('e2', 2); await a.shot('21-partida');
  // Arrastar também vale.
  const [x, y] = at('d2'), [X, Y] = at('d4'); await a.page.mouse.move(x, y); await a.page.mouse.down(); await a.page.mouse.move((x + X) / 2, (y + Y) / 2, { steps: 4 }); await a.page.mouse.move(X, Y, { steps: 4 }); await a.page.mouse.up(); await answered('d2', 3); await a.shot('22-arrastou');
});

/** Uma criança cuidadosa: dá o mate se tiver, captura o que ganha pontos e não deixa peça de graça. Com `missMate`, não vê o xeque-mate. */
const VAL = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 0 };
function childMove(fen, missMate = false) {
  const c = new Chess(fen); let best = null, top = -1e9;
  for (const m of c.moves({ verbose: true })) {
    c.move(m); let s = (m.captured ? VAL[m.captured] : 0) + (m.promotion === 'q' ? 8 : m.promotion ? -5 : 0) + (m.san.includes('+') ? 0.3 : 0) + (m.piece === 'p' ? 0.12 : 0) + 'abcdefgh'.indexOf(m.to[0]) * 0.001;
    if (c.isCheckmate()) s = missMate ? -1e6 : 1e6; else if (c.isDraw()) s = -50;
    else { let risk = 0; for (const r of c.moves({ verbose: true })) { if (r.san.includes('#')) risk = 100; if (r.captured) { const back = c.isAttacked(r.to, 'w') && c.get(r.to)?.color === 'w' ? VAL[r.piece] : 0; c.move(r); const again = c.moves({ verbose: true }).some(x => x.to === r.to); c.undo(); risk = Math.max(risk, VAL[r.captured] - (again ? back || VAL[r.piece] : 0)); } } s -= risk; }
    c.undo(); if (s > top) { top = s; best = m; }
  }
  return best;
}
/** Todas as conquistas já pegas: a medalha nova não cobre a tela da vitória. */
const BADGE_IDS = [...readFileSync('src/kids/badges.ts', 'utf8').matchAll(/\{ id: '(\w+)', name/g)].map(m => m[1]);
await part('rever a partida: jogar até o fim, rever e tentar de novo', { data: kids({ ...FULL, calm: true, coins: 100, reviews: 0, badges: BADGE_IDS }) }, async a => {
  await a.tap('Ana', 1000); await a.tap('Liga', 900); await a.tap(a.page.getByText('Bip', { exact: true }).first(), 1200);
  const seen = t => a.page.getByText(t, { exact: true }).count(); const fen = () => a.page.getByLabel('Tabuleiro', { exact: true }).first().getAttribute('data-fen').catch(() => null);
  const click = async sq => { const b = await a.board(); const q = b.width / 8; await a.page.mouse.click(b.x + ('abcdefgh'.indexOf(sq[0]) + 0.5) * q, b.y + (8.5 - +sq[1]) * q); };
  let t0 = Date.now(), moves = 0, missed = false; // o primeiro xeque-mate passa batido, para a revisão mostrar
  while (!(await seen('Rever a partida'))) {
    if (Date.now() - t0 > 30000) throw new Error(`a partida travou na jogada ${moves}: ${await fen()}`);
    if (moves > 90) throw new Error(`partida comprida demais (${moves} jogadas): a revisão ficaria sem teste`);
    if (await seen('Seguir assim')) { await a.tap('Seguir assim', 200); continue; }
    const f = await fen(); if (!f || f.split(' ')[1] !== 'w' || new Chess(f).isGameOver()) { await a.page.waitForTimeout(150); continue; }
    let m = childMove(f); if (!missed && m.san.includes('#')) { m = childMove(f, true); missed = !m.san.includes('#'); } await click(m.from); await a.page.waitForTimeout(80); await click(m.to); await a.page.waitForTimeout(150);
    if (m.promotion) { const p = a.page.getByLabel('Rainha', { exact: true }); if (await p.count()) await p.first().click(); }
    if ((await fen()) !== f) { moves++; t0 = Date.now(); } else await a.page.waitForTimeout(200);
  }
  await a.shot('23-fim'); await a.tap('Rever a partida', 300); await a.shot('24-olhando');
  await a.sees(/Sua melhor jogada|Sua partida/, 20000); await a.page.waitForTimeout(2500); await a.shot('25-melhor-jogada');
  let asked = 0; t0 = Date.now();
  if (await seen('Agora é com você!')) {
    await a.tap('Agora é com você!', 900); await a.shot('26-tente');
    // Responde às perguntas tentando as jogadas, da melhor para as outras.
    const tried = new Set();
    while (!(await a.page.getByText('+5 moedas').count())) {
      if (Date.now() - t0 > 90000) throw new Error('a revisão não acabou');
      const f = await fen(); if (!f || f.split(' ')[1] !== 'w') { await a.page.waitForTimeout(200); continue; }
      const m = [childMove(f), ...new Chess(f).moves({ verbose: true })].find(x => !tried.has(f + x.from + x.to)); if (!m) throw new Error('nenhuma jogada foi aceita');
      tried.add(f + m.from + m.to); await click(m.from); await a.page.waitForTimeout(60); await click(m.to); await a.page.waitForTimeout(450); asked++;
    }
  } else if (missed) throw new Error('o xeque-mate perdido não apareceu na revisão'); else await a.tap('Terminar', 600);
  await a.sees('+5 moedas'); await a.shot('27-reviu');
  const k = await a.page.evaluate(() => JSON.parse(localStorage.getItem('kids'))[0]); if (k.reviews !== 1) throw new Error('revisão não foi contada');
  console.log(`   (${moves} jogadas, ${asked} tentativas na revisão)`); await a.tap('Voltar para a Liga', 900); await a.sees('Bip');
});

await part('modo livre: escolher tudo, perder do rating 2000 e ver a análise', { data: kids({ ...FULL, calm: true }) }, async a => {
  await a.tap('Ana', 1000); await a.tap(a.label('Modo livre'), 900); await a.shot('28-livre');
  await a.tap(a.label('Jogar contra Fischer'), 200); await a.tap(a.label('Rating 2000'), 200); await a.tap(a.label('Peças Turma do Xequinho'), 200); await a.tap(a.label('Ajuda da Faísca'), 300);
  await a.tap('Jogar contra Fischer!', 1200); await a.sees('Robô Fischer · 2000'); if (await a.page.getByText('Dica', { exact: true }).count()) throw new Error('dica com a ajuda desligada');
  const fen = () => a.page.evaluate(() => document.querySelector('[data-fen]')?.getAttribute('data-fen') ?? null);
  const click = async sq => { const b = await a.board(); const q = b.width / 8; await a.page.mouse.click(b.x + ('abcdefgh'.indexOf(sq[0]) + 0.5) * q, b.y + (8.5 - +sq[1]) * q); };
  // Joga mal de propósito: abre o caminho até o rei e passeia com ele.
  const worst = f => { const c = new Chess(f); let best = null, top = -1e9; for (const m of c.moves({ verbose: true })) { c.move(m); const s = c.isCheckmate() ? -99 : (c.moves().some(x => x.endsWith('#')) ? 50 : 0) + (m.piece === 'k' ? 2 : 0) + (['f3', 'g4'].includes(m.san) ? 6 : 0) + m.to.charCodeAt(0) * 0.001; c.undo(); if (s > top) { top = s; best = m; } } return best; };
  let t0 = Date.now(), n = 0;
  while (!(await a.page.getByText('Revanche', { exact: true }).count())) {
    if (Date.now() - t0 > 30000) throw new Error(`o Modo livre travou na jogada ${n}: ${await fen()}`);
    const f = await fen(); if (!f || f.split(' ')[1] !== 'w' || new Chess(f).isGameOver()) { await a.page.waitForTimeout(150); continue; }
    const m = worst(f); await click(m.from); await a.page.waitForTimeout(80); await click(m.to); await a.page.waitForTimeout(200); if ((await fen()) !== f) { n++; t0 = Date.now(); }
  }
  await a.page.waitForTimeout(600); await a.shot('29-livre-fim'); await a.tap('Ver a análise', 300); await a.sees(/^Acerto: \d+%/, 40000); await a.page.waitForTimeout(400); await a.shot('29b-analise');
  await a.tap('Anterior', 300); await a.tap('Próxima', 300); await a.tap(a.label('Voltar'), 700); await a.tap('Mudar a partida', 700); await a.sees('Rating');
  const k = await a.page.evaluate(() => JSON.parse(localStorage.getItem('kids'))[0]); if (k.free?.foe !== 'fischer' || k.free?.rating !== 2000 || k.free?.help !== false || k.free?.games !== 1 || k.coins !== FULL.coins) throw new Error('Modo livre não guardou a escolha: ' + JSON.stringify([k.free, k.coins]));
  console.log(`   (${n} jogadas)`);
});

await part('celular pequeno e tablet', { data: kids(FULL), size: { width: 360, height: 600 } }, async a => {
  await a.tap('Ana', 1000); await a.sees('Ana'); await a.shot('30-pequeno-mapa'); await a.tap('Desafio do dia', 1200); await a.shot('31-pequeno-desafio');
  await a.page.setViewportSize({ width: 820, height: 1100 }); await a.page.waitForTimeout(600); await a.board();
});

await part('dados estragados: abre com a reserva', { data: { kids: '[{"id":"k1","name":', 'kids.bak': JSON.stringify([kid({ name: 'Beto' })]) } }, async a => { await a.sees('Beto'); });
await part('perfil com campos quebrados: não derruba o app', { data: kids({ id: 'k9', name: 'Lia', stars: { p1: 'x', p2: 3 }, train: 7, arena: { bip: null }, seen: null, belts: 'nada' }) }, async a => { await a.tap('Lia', 1500); await a.shot('40-perfil-quebrado'); if (await a.page.getByText('Ops! As peças tropeçaram.').count()) throw new Error('caiu na tela de erro'); });

await part('cópia: levar o perfil para outro aparelho', { data: kids(kid({ name: 'Caio', stars: { p1: 3, p2: 2 } })) }, async a => {
  await a.ctx.grantPermissions(['clipboard-read', 'clipboard-write']);
  await a.page.evaluate(() => { delete Navigator.prototype.share; });
  await a.tap('Área dos pais', 900); await a.tap('Guardar cópia de Caio', 600); await a.shot('50-area-dos-pais');
  const link = await a.page.evaluate(() => navigator.clipboard.readText()); if (!/xequinho\/#XQ1\./.test(link)) throw new Error('link sem o perfil: ' + link.slice(0, 80));
  await a.page.evaluate(() => localStorage.setItem('kids', '[]')); await a.page.goto('about:blank'); await a.page.goto(link); await a.sees('Chegou o perfil de Caio!'); await a.shot('51-chegou');
  await a.tap('Guardar neste aparelho', 600); const k = await a.page.evaluate(() => [JSON.parse(localStorage.getItem('kids'))[0]?.stars, location.hash]); if (k[0]?.p1 !== 3 || k[1]) throw new Error('perfil não chegou inteiro: ' + JSON.stringify(k));
});

await part('tempo combinado: avisa, encerra e um adulto libera mais', { data: kids(kid({ name: 'Nina', stars: { p1: 3 }, limit: 20, minutes: { [new Date().toLocaleDateString('sv-SE', { timeZone: 'America/Sao_Paulo' })]: 20 } })) }, async a => {
  await a.tap('Nina', 1500); await a.sees('Por hoje chega!'); await a.shot('52-tempo'); await a.tap('Um adulto deixou mais 10 minutos', 600);
  const [x, y] = (await a.page.getByText(/quanto é \d+ × \d+/).textContent()).match(/\d+/g).map(Number); await a.tap(String(x * y), 900); await a.sees('Faltam 10 minutos hoje'); await a.shot('53-mais-tempo');
});
await part('para os pais: ajustes, tempo e privacidade', { data: kids(kid({ name: 'Nina', stars: { p1: 3 }, minutes: { '2026-12-20': 12 } })) }, async a => {
  await a.tap('Área dos pais', 900); await a.shot('54-pais'); await a.tap(a.page.getByLabel('30', { exact: true }), 500); await a.sees('Hoje ainda faltam 30 minutos'); await a.tap('Ajustes de Nina', 500); await a.shot('55-pais-ajustes');
  if ((await a.page.evaluate(() => JSON.parse(localStorage.getItem('kids'))[0].limit)) !== 30) throw new Error('tempo combinado não foi salvo');
  await a.tap('Privacidade e segurança', 700); await a.shot('56-privacidade'); await a.tap(a.page.getByLabel('Não contar'), 300); if ((await a.page.evaluate(() => localStorage.getItem('naoContar'))) !== '1') throw new Error('contagem não desligou');
});

await part('modo teste: 5 toques no logo e entrar com tudo liberado', {}, async a => {
  if (await a.page.getByText('Entrar com tudo liberado').count()) throw new Error('modo teste à vista sem pedir');
  const b = await a.page.getByLabel('Xequinho', { exact: true }).first().boundingBox(); for (let i = 0; i < 5; i++) { await a.page.mouse.click(b.x + b.width / 2, b.y + b.height / 2); await a.page.waitForTimeout(80); }
  await a.sees('Entrar com tudo liberado'); await a.shot('57-teste'); await a.tap('Entrar com tudo liberado', 1500); await a.sees('Modo livre'); await a.sees('9999');
  await a.page.reload(); await a.sees('Entrar com tudo liberado'); await a.tap('Área dos pais', 800); await a.tap('Esconder o modo teste', 400); await a.tap('Voltar', 800); if (await a.page.getByText('Entrar com tudo liberado').count()) throw new Error('modo teste não escondeu'); await a.sees('Teste');
});
await part('música de Natal: toca no mapa, para na partida e desliga', { data: kids({ ...FULL, sound: true }) }, async a => {
  // Dia de Natal, qualquer que seja a data do teste. Conta as notas criadas pelo aparelho de som.
  await a.page.clock.setFixedTime(new Date('2026-12-24T15:00:00-03:00'));
  await a.page.addInitScript(() => { window.__notas = 0; const f = AudioContext.prototype.createOscillator; AudioContext.prototype.createOscillator = function () { window.__notas++; return f.call(this); }; });
  await a.page.reload(); await a.tap('Ana', 1500);
  const count = async ms => { const n = await a.page.evaluate(() => window.__notas); await a.page.waitForTimeout(ms); return (await a.page.evaluate(() => window.__notas)) - n; };
  if ((await count(2500)) < 10) throw new Error('a música não tocou no mapa');
  await a.tap('Liga', 700); if ((await count(2500)) < 10) throw new Error('a música parou na Liga');
  await a.tap(a.page.getByText('Bip', { exact: true }).first(), 1500); if ((await count(2000)) > 0) throw new Error('a música continuou na partida');
  await a.tap(a.label('Voltar'), 700); await a.tap(a.label('Voltar'), 900); await a.tap(a.label('Ajustes'), 600); await a.sees('Música da festa'); await a.shot('58-musica'); await a.tap('Música da festa', 1500); if ((await count(2000)) > 0) throw new Error('a música não desligou');
  if ((await a.page.evaluate(() => JSON.parse(localStorage.getItem('kids'))[0].music)) !== false) throw new Error('a escolha não foi guardada');
});
await part('sem internet: abre do aparelho', { data: kids(FULL), sw: 'allow' }, async a => {
  await a.page.waitForFunction(() => navigator.serviceWorker?.controller, null, { timeout: 30000 });
  await a.ctx.setOffline(true); await a.page.reload(); await a.page.locator('#splash').waitFor({ state: 'detached', timeout: 15000 });
  await a.tap('Ana', 1200); await a.sees('Liga'); await a.ctx.setOffline(false);
});

await part('app adulto: abre separado', { url: URL_ADULT, data: { profile: JSON.stringify({ name: 'Rodrigo' }) } }, async a => {
  await a.tap('Rodrigo', 1500); await a.sees('Aberturas'); await a.shot('60-adulto');
  for (const t of ['Treinar', 'Jogar', 'Revisar', 'Aberturas', 'Plano']) { await a.tap(a.page.getByRole('tab', { name: t }), 900); }
});

// Partes em arquivos próprios (`scripts/smoke/*.mjs`): cada uma exporta uma função que recebe as ferramentas abaixo.
// Assim cada novidade traz a sua conferência sem mexer neste arquivo.
const tools = { part, kid, kids, FULL, URL_KIDS, URL_ADULT, PHONE, childMove, Chess };
if (existsSync('scripts/smoke')) for (const f of readdirSync('scripts/smoke').filter(f => f.endsWith('.mjs')).sort()) await (await import(new URL(`./smoke/${f}`, import.meta.url).href)).default(tools);

await browser.close(); server.close();
console.log(bad ? `${bad} ${bad === 1 ? 'parte falhou' : 'partes falharam'}` : `tudo certo (${n} telas)`);
process.exit(bad ? 1 : 0);
