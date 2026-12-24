// Cada tipo de brincadeira que a criança alcança é jogado até o fim, mais a compra na Loja e o Jogar em casa.
// Fuga e quiz (`escape`, `quiz`) não estão em nenhum mundo desde a trilha curta (#34): se voltarem, ganham uma parte aqui.
// As jogadas saem das regras do
// próprio jogo (`engine.ts`, `data.ts`), e o que vale é o que ficou guardado no perfil, não o texto da tela de vitória.
import { tsImport } from 'tsx/esm/api';

/** O que a parte da Loja procura. Mudou a vitrine (nome, preço, texto do botão)? É só ajustar aqui. */
const SHOP = { id: 'gelo', name: 'Reino do Gelo', price: 90, buy: /^Comprar/, yes: /^Sim/, no: /^Agora não/, use: /^Usar/ };

export default async function ({ part, kids, FULL, Chess }) {
  const E = await tsImport('../../src/kids/engine.ts', import.meta.url);
  const { WORLDS } = await tsImport('../../src/kids/data.ts', import.meta.url);
  const esc = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const fail = m => { throw new Error(m); };

  /** Criança com tudo feito, menos a fase que vai ser jogada. */
  const except = id => kids({ ...FULL, calm: true, seen: [...FULL.seen, ...WORLDS.map(w => w.id)], stars: Object.fromEntries(Object.entries(FULL.stars).filter(([k]) => k !== id)) });
  const find = id => { for (const w of WORLDS) { const l = w.levels.find(x => x.id === id); if (l) return { w, l }; } return fail(`fase ${id} não existe`); };

  const saved = a => a.page.evaluate(() => JSON.parse(localStorage.getItem('kids'))[0]);
  const button = (a, name) => a.page.getByRole('button', { name }).first();
  const boardEl = a => a.page.getByLabel('Tabuleiro', { exact: true }).first();
  const attr = (a, name) => boardEl(a).getAttribute(name, { timeout: 8000 });
  /** Posição do tabuleiro grande (`null` enquanto ninguém pode mexer). */
  const fenNow = a => a.page.evaluate(() => document.querySelector('[data-fen]')?.getAttribute('data-fen') ?? null);
  /** Espera uma condição, passando pelo aviso "Seguir assim" se ele aparecer. */
  const until = async (a, what, cond, ms = 15000) => {
    const t0 = Date.now();
    while (!(await cond())) {
      if (Date.now() - t0 > ms) fail(what);
      const go = a.page.getByText('Seguir assim', { exact: true });
      if (await go.count()) await go.first().click();
      await a.page.waitForTimeout(150);
    }
  };
  /** Meio de uma casa num tabuleiro n×n com as brancas embaixo. */
  const spot = async (a, sq, n) => { const b = await a.board(); const q = b.width / n; return [b.x + ('abcdefgh'.indexOf(sq[0]) + 0.5) * q, b.y + (n - +sq.slice(1) + 0.5) * q]; };
  const click = async (a, sq, n = 8) => { await a.page.mouse.click(...await spot(a, sq, n)); await a.page.waitForTimeout(120); };
  const drag = async (a, from, to, n) => {
    const [x, y] = await spot(a, from, n), [X, Y] = await spot(a, to, n);
    await a.page.mouse.move(x, y); await a.page.mouse.down(); await a.page.mouse.move((x + X) / 2, (y + Y) / 2, { steps: 4 }); await a.page.mouse.move(X, Y, { steps: 4 }); await a.page.mouse.up(); await a.page.waitForTimeout(150);
  };
  /** Peças dos tabuleiros pequenos (`data-pos` do KidBoard: "c2wp c5bp"). */
  const read = async a => { const out = { w: [], b: [] }; for (const t of ((await attr(a, 'data-pos')) ?? '').split(' ').filter(Boolean)) { const m = t.match(/^([a-h]\d)([wb])(\w)$/); out[m[2]].push({ at: m[1], kind: m[3] }); } return out; };
  const key = p => ['w', 'b'].map(c => p[c].map(x => x.at + x.kind).sort().join()).join('|');

  /** Do mapa até a fase, pelo mundo dela. */
  const open = async (a, id) => {
    const { w, l } = find(id);
    await a.tap('Ana', 1200);
    const island = a.label(w.name);
    await a.tap((await island.count()) ? island : a.page.getByText(w.name, { exact: true }).first(), 900);
    await a.tap(a.page.getByLabel(new RegExp(`^${esc(l.name)}, `)).first(), 1200);
    return l;
  };
  /** A fase terminou: estrelas e moedas guardadas, e a tela de vitória deixa sair. */
  const won = async (a, id, stars, what) => {
    await until(a, `${what}: a fase não terminou`, async () => (await saved(a)).stars[id] > 0);
    const k = await saved(a);
    if (stars && k.stars[id] !== stars) fail(`${what}: ${k.stars[id]} estrelas, esperava ${stars}`);
    if (!(k.coins > FULL.coins)) fail(`${what}: não pagou moedas (${k.coins})`);
    await button(a, /Mapa/).waitFor({ timeout: 8000 }).catch(() => fail(`${what}: a tela de vitória não apareceu`));
  };
  /** Sorteio sempre igual, para o adversário das brincadeiras não mudar de um teste para o outro. */
  const fixRandom = async a => { await a.page.addInitScript(() => { Math.random = () => 0.45; }); await a.page.reload(); };

  /** Busca simples: a melhor jogada de quem tem a vez, olhando `depth` jogadas à frente. */
  const search = (moves, play, score) => {
    const best = (s, depth, a, b) => {
      const end = score(s, depth === 0); if (end !== null) return end;
      for (const m of moves(s)) { a = Math.max(a, -best(play(s, m), depth - 1, -b, -a)); if (a >= b) break; }
      return a;
    };
    return (s, depth) => { let top = -Infinity, pick = null; for (const m of moves(s)) { const v = -best(play(s, m), depth - 1, -Infinity, -top); if (v > top) { top = v; pick = m; } } return pick; };
  };
  const rank = at => +at.slice(1) - 1;
  const racePick = search(s => E.raceMoves(s, s.turn), E.racePlay, (s, leaf) => {
    const w = E.raceWinner(s); if (w) return w === s.turn ? 1000 : -1000;
    if (!leaf) return null;
    const v = (s.w.length - s.b.length) * 10 + s.w.reduce((n, p) => n + rank(p), 0) - s.b.reduce((n, p) => n + s.size - 1 - rank(p), 0);
    return s.turn === 'w' ? v : -v;
  });
  const material = ps => ps.reduce((n, p) => n + E.VALUE[p.kind], 0);
  const battlePick = search(s => E.battleMoves(s, s.turn), E.battlePlay, (s, leaf) => {
    const w = E.battleWinner(s, 99); if (w) return w === s.turn ? 1000 : -1000;
    if (!leaf) return null;
    // Avançar peão pesa muito: é o que ganha do adversário dentro das jogadas da partida.
    const adv = (ps, c) => ps.filter(p => p.kind === 'p').reduce((n, p) => n + (c === 'w' ? rank(p.at) : s.size - 1 - rank(p.at)) ** 2, 0);
    const v = (material(s.w) - material(s.b)) * 10 + 4 * (adv(s.w, 'w') - adv(s.b, 'b'));
    return s.turn === 'w' ? v : -v;
  });

  await part('coisas de criança: Guerra dos Peões até vencer', { data: except('p3') }, async a => {
    await fixRandom(a); const l = await open(a, 'p3');
    for (let n = 0; n < 20; n++) {
      const p = await read(a); const s = { size: l.size, w: p.w.map(x => x.at), b: p.b.map(x => x.at), turn: 'w' };
      if (E.raceWinner(s)) break;
      const m = racePick(s, 8);
      // A primeira jogada é arrastando o peão; as outras, tocando.
      if (n === 0) await drag(a, m.from, m.to, l.size); else { await click(a, m.from, l.size); await click(a, m.to, l.size); }
      const after = E.racePlay(s, m); const mine = key({ w: after.w.map(at => ({ at, kind: 'p' })), b: after.b.map(at => ({ at, kind: 'p' })) });
      await until(a, `Guerra dos Peões: a jogada ${m.from}-${m.to} não saiu`, async () => key(await read(a)) !== key(p), 4000);
      if (E.raceWinner(after)) break;
      await until(a, 'Guerra dos Peões: o adversário não jogou', async () => key(await read(a)) !== mine);
    }
    await won(a, 'p3', 3, 'Guerra dos Peões'); await a.shot('70-guerra');
  });

  await part('coisas de criança: mini-partida até o fim', { data: except('r8') }, async a => {
    await fixRandom(a); const l = await open(a, 'r8');
    for (let n = 0; n <= l.limit; n++) {
      const p = await read(a);
      const s = { size: l.size, ...p, turn: 'w', ply: n * 2, pts: { w: material(l.b) - material(p.b), b: material(l.w) - material(p.w) } };
      if (E.battleWinner(s, l.limit)) break;
      const m = battlePick(s, 3);
      await click(a, m.from, l.size); await click(a, m.to, l.size);
      const after = E.battlePlay(s, m);
      await until(a, `mini-partida: a jogada ${m.from}-${m.to} não saiu`, async () => key(await read(a)) !== key(p), 4000);
      if (E.battleWinner(after, l.limit)) break;
      await until(a, 'mini-partida: o adversário não jogou', async () => key(await read(a)) !== key(after));
    }
    await won(a, 'r8', 3, 'mini-partida'); await a.shot('71-mini');
  });

  /** Joga uma posição do tabuleiro grande: erra uma vez (se `miss`), acerta e confere que a peça andou. */
  const solve = async (a, fen, right, miss, what) => {
    const same = async () => ((await fenNow(a)) ?? '').split(' ')[0] === fen.split(' ')[0];
    await until(a, `${what}: a posição não apareceu`, same);
    const all = new Chess(fen).moves({ verbose: true });
    if (miss) {
      const bad = all.find(m => !right(m) && !m.promotion); await click(a, bad.from); await click(a, bad.to);
      // A posição volta sozinha; o erro contado aparece nas estrelas do fim.
      await a.page.waitForTimeout(2500);
    }
    const good = all.find(right); await click(a, good.from); await click(a, good.to);
  };

  await part('coisas de criança: xeque-mate em 1', { data: except('k7') }, async a => {
    const l = await open(a, 'k7');
    for (let i = 0; i < l.fens.length; i++) await solve(a, l.fens[i], m => m.san.endsWith('#'), i === 0, 'mate');
    await won(a, 'k7', 2, 'mate'); await a.shot('74-mate');
  });

  await part('coisas de criança: jogada certa', { data: except('e2') }, async a => {
    const l = await open(a, 'e2');
    for (let i = 0; i < l.items.length; i++) await solve(a, l.items[i].fen, m => l.items[i].accept.includes(m.san), i === 0, 'jogada certa');
    await won(a, 'e2', 2, 'jogada certa'); await a.shot('75-jogada-certa');
  });

  await part('Loja: desistir, comprar e usar', { data: kids({ ...FULL, calm: true, coins: 200, owned: [], skin: 'turma' }) }, async a => {
    await a.tap('Ana', 1200); await a.tap(a.label('Loja'), 1000);
    // O botão pode estar na própria lista ou dentro do conjunto aberto.
    const priced = button(a, new RegExp(`^Comprar por ${SHOP.price}\\b`));
    const card = a.page.getByLabel(new RegExp(`^${SHOP.name}`)).first(), title = a.page.getByText(SHOP.name, { exact: true }).first();
    const buy = async () => { if (!(await priced.count())) await a.tap((await card.count()) ? card : title, 900); await a.tap((await priced.count()) ? priced : button(a, SHOP.buy), 500); };
    const bag = async () => { const k = await saved(a); return [k.coins, (k.owned ?? []).includes(SHOP.id), k.skin]; };
    await buy(); await a.tap(button(a, SHOP.no), 500);
    if (String(await bag()) !== '200,false,turma') fail('Loja: desistir mexeu nas moedas: ' + await bag());
    await buy(); if ((await bag())[1]) fail('Loja: comprou sem perguntar');
    await a.tap(button(a, SHOP.yes), 900); await a.shot('76-loja');
    const [coins, mine] = await bag(); if (coins !== 200 - SHOP.price || !mine) fail(`Loja: compra não entregue (moedas ${coins}, tem ${mine})`);
    await a.tap(button(a, SHOP.use), 600); if ((await bag())[2] !== SHOP.id) fail('Loja: não deu para usar o que comprou');
  });

  await part('Jogar em casa: Guerra dos Peões e partida completa', { data: kids({ ...FULL, calm: true, home: { games: 0 } }) }, async a => {
    await a.tap('Ana', 1200); await a.tap(a.label('Jogar em casa'), 900); await a.tap(a.label('Guerra dos Peões'), 300); await a.tap('Começar!', 1200);
    const games = async () => (await saved(a)).home?.games ?? 0;
    let turn = 'w';
    for (let n = 0; n < 30; n++) {
      const p = await read(a); const s = { size: 6, ...p, turn, ply: n, pts: { w: 6 - p.b.length, b: 6 - p.w.length } };
      if (E.battleWinner(s, 15)) break;
      // Brancas jogam bem e pretas pegam a primeira jogada que houver.
      const m = turn === 'w' ? battlePick(s, 4) : E.battleMoves(s, 'b')[0];
      await click(a, m.from, 6); await click(a, m.to, 6);
      await until(a, `Jogar em casa: ${m.from}-${m.to} não saiu`, async () => key(await read(a)) !== key(p), 4000);
      const warned = a.page.getByText('Seguir assim', { exact: true }); if (await warned.count()) await warned.first().click();
      turn = turn === 'w' ? 'b' : 'w';
    }
    await until(a, 'Jogar em casa: a Guerra dos Peões não terminou', async () => (await games()) === 1);
    await a.sees(/ganhou!|Empate!/); await a.shot('77-casa-fim');
    await a.tap(button(a, /Outro jogo/), 900); await a.tap(a.label('Partida completa'), 300); await a.tap('Começar!', 1200);
    const fen = () => fenNow(a);
    for (const [from, to] of [['f2', 'f3'], ['e7', 'e5'], ['g2', 'g4'], ['d8', 'h4']]) {
      const f = await fen(); await click(a, from); await click(a, to);
      if (to !== 'h4') await until(a, `Jogar em casa: ${from}-${to} não saiu na partida completa`, async () => (await fen()) !== f, 4000);
      const warned = a.page.getByText('Seguir assim', { exact: true }); if (await warned.count()) await warned.first().click();
    }
    await until(a, 'Jogar em casa: o xeque-mate não encerrou a partida', async () => (await games()) === 2);
    await a.sees(/ganhou!/); await a.tap(button(a, /Revanche/), 900); await a.board();
  });
}
