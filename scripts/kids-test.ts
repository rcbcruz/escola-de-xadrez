// Confere as fases do Kids: par mínimo das coletas, rodadas de fuga possíveis, quiz e mates.
import { Chess } from 'chess.js';
import { acabou, esvaziar, Fila, pedir, SEM_FALA, trocarTela } from '../src/kids/falas';
import { CORE, TRAIL, WORLDS } from '../src/kids/data';
import { dailyLevel, rng } from '../src/kids/daily';
import { activeSeason, easter, SEASONS } from '../src/kids/season';
import { COINS, coinsOf, kidBoard, pathCoins, SKINS } from '../src/kids/skins';
import { boardById, BOARDS, marksAt } from '../src/kids/boards';
import { buyItem, phaseCoins, SHOP, toggleWish, wishOf } from '../src/kids/shop';
import { BODIES } from '../src/kids/bodies';
import { BOARD_SHAPES, boardPaint, lum } from '../src/kids/boardPieces';
import { fixTrash, fromTrash, purgeKid, restoreData, sweepTrash, toTrash, TRASH_DAYS } from '../src/kids/keep';
import { addCopy, fixKid, fixKids, mergeKid, packKid, unpackKid } from '../src/kids/safe';
import { stageOf } from '../src/kids/stage';
import { botById, botMove, isChampion, nextFoe } from '../src/kids/arena';
import { bars, notesOf, SONGS } from '../src/kids/songs';
import { MAX_RETRY, Played, replayOf } from '../src/kids/replay';
import { dropGame, findGame, openGame, playedOf, putGame, SAVED_MAX, SavedGame, savedList, timesHere } from '../src/kids/saved';
import { gradeMove, summary } from '../src/kids/analysis';
import { chooseLine, ENGINE, FOES, freeBot, jsMove, lastPick, RATINGS } from '../src/kids/free';
import { BADGE_COINS, BADGES, badgesOf, newBadges, takeBadges } from '../src/kids/badges';
import { unlockAll } from '../src/kids/testKid';
import { DROP_SLACK, nearSquare, TAP_SLACK } from '../src/components/snap';
import { islandMark, newIsland, nextGoal } from '../src/kids/goal';
import { script } from '../src/kids/roteiro';
import { finaleTale, partyTale, storyTale } from '../src/kids/tale';
import { countToday, dailyOf, firstGameDone, minutesLeft, MISSIONS, nextLevel, skipBasics, today } from '../src/kids/profiles';
import { afterMove, Battle, battleBot, battleMoves, battlePlay, battleStart, battleWinner, Board, danger, heroMoves, riskyMove, VALUE, warnAfter } from '../src/kids/engine';
let bad = 0; const fail = (m: string) => { console.log('ERRO', m); bad++; };
for (const w of WORLDS) for (const l of w.levels) {
  if (l.type === 'collect') {
    const start: Board = { size: l.size, hero: l.hero, stars: l.stars ?? [], enemies: l.enemies ?? [], rocks: l.rocks ?? [], guards: l.guards ?? [], holes: l.holes, portals: l.portals, ice: l.ice, start: l.hero.at };
    if (start.hero.kind === 'k' && danger(start).has(start.hero.at)) fail(l.id + ' rei começa atacado');
    const key = (b: Board) => b.hero.kind + b.hero.at + '|' + b.stars.join() + '|' + b.enemies.map(e => e.at).join();
    let frontier = [start]; const seen = new Set([key(start)]); let depth = 0; let best = -1;
    while (frontier.length && depth < 12 && best < 0) {
      depth++; const next: Board[] = [];
      for (const b of frontier) for (const to of heroMoves(b)) {
        const nb: Board = afterMove(b, to);
        if (nb.hero.kind === 'k' && danger(nb).has(to)) continue;
        if (!nb.stars.length && !nb.enemies.length) { best = depth; break; }
        const k = key(nb); if (!seen.has(k)) { seen.add(k); next.push(nb); }
      }
      frontier = next;
    }
    if (best < 0) fail(l.id + ' impossível'); else if (best !== l.par) fail(`${l.id} par ${l.par}, mínimo ${best}`); else console.log('ok', l.id, 'mínimo', best);
  }
  if (l.type === 'escape') l.rounds.forEach((r, i) => {
    const b: Board = { size: l.size, hero: r.hero, stars: [], enemies: r.enemies, rocks: r.rocks ?? [], guards: [] };
    if (!danger(b).has(r.hero.at)) fail(`${l.id}.${i} herói não está atacado`);
    const ms = heroMoves(b); const safe = ms.filter(to => !danger(b, to).has(to));
    if (!safe.length) fail(`${l.id}.${i} sem casa segura`); else console.log('ok', `${l.id}.${i}`, `${safe.length}/${ms.length} seguras`);
  });
  if (l.type === 'quiz') l.items.forEach((q, i) => { const c = new Chess(q.fen); if (c.inCheck() !== q.check) fail(`${l.id}.${i} resposta errada`); });
  if (l.type === 'move') l.items.forEach((q, i) => { const c = new Chess(q.fen); const ok = c.moves().filter(s => q.accept.includes(s)); if (!ok.length) fail(`${l.id}.${i} lance aceito não é legal`); else console.log('ok', `${l.id}.${i}`, ok.join(' ')); });
  if (l.type === 'mate') l.fens.forEach((f, i) => {
    const c = new Chess(f); const m = c.moves().filter(s => { const d = new Chess(f); d.move(s); return d.isCheckmate(); });
    if (!m.length) fail(`${l.id}.${i} sem mate`); else console.log('ok', `${l.id}.${i}`, m.join(' '));
  });
  if (l.type === 'battle') {
    // Mini-partidas: casas sem repetir, as duas cores com jogada, e uma criança cuidadosa (não deixa peça de graça)
    // ganha ou empata pelo menos metade das vezes, com o jogo acabando dentro do limite de jogadas.
    const all = [...l.w, ...l.b].map(p => p.at);
    if (new Set(all).size !== all.length) fail(`${l.id} duas peças na mesma casa`);
    const g0 = battleStart(l.size, l.w, l.b);
    if (!battleMoves(g0, 'w').length || !battleMoves({ ...g0, turn: 'b' }, 'b').length) fail(`${l.id} sem jogada no começo`);
    // Sorteio com semente: o teste dá sempre o mesmo resultado.
    let seed = 12345; const rnd = () => { seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
    const careful = (g: Battle) => {
      let best = battleMoves(g, 'w')[0], bs = -1e9;
      for (const m of battleMoves(g, 'w')) {
        const a = battlePlay(g, m); if (battleWinner(a, l.limit) === 'w') return m;
        const kind = g.w.find(p => p.at === m.from)!.kind; const hit = battleMoves(a, 'b').some(r => r.to === m.to);
        const sc = (m.cap ? VALUE[m.cap] : 0) - (hit ? VALUE[kind] : 0) + rnd() * 1.5;
        if (sc > bs) { bs = sc; best = m; }
      }
      return best;
    };
    let ok = 0; const N = 60;
    for (let i = 0; i < N; i++) {
      let g = battleStart(l.size, l.w, l.b), win = null, guard = 0;
      while (!(win = battleWinner(g, l.limit)) && guard++ < 200) g = battlePlay(g, g.turn === 'w' ? careful(g) : battleBot(g, l.limit, undefined, rnd)!);
      if (!win) { fail(`${l.id} partida sem fim`); break; }
      if (win !== 'b') ok++;
    }
    if (ok < N * 0.45) fail(`${l.id} difícil demais: criança cuidadosa ganhou ou empatou ${ok} de ${N}`); else console.log('ok', l.id, `criança cuidadosa ganhou ou empatou ${ok} de ${N}`);
  }
}
// Casas perigosas e aviso da Faísca nas mini-partidas.
{
  const P = (kind: any, at: string) => ({ kind, at });
  const g = battleStart(6, [P('r', 'a1'), P('p', 'd2'), P('p', 'c3')], [P('p', 'b5'), P('p', 'e5'), P('p', 'd6')]);
  const mv = (from: string, to: string) => battleMoves(g, 'w').find(m => m.from === from && m.to === to)!;
  if (!riskyMove(g, mv('a1', 'a4'))) fail('torre em a4 (peão b5 captura) devia ser arriscada');
  if (riskyMove(g, mv('a1', 'a3'))) fail('torre em a3 é segura');
  if (riskyMove(g, mv('d2', 'd3'))) fail('peão em d3 é seguro');
  if (warnAfter(g, mv('a1', 'a3'))) fail('a3 não devia ter aviso');
  const w = warnAfter(g, mv('a1', 'a4')); if (!w || w.kind !== 'r' || w.by !== 'p') fail('aviso de a4 devia ser torre atacada por peão');
  // Troca justa (peão protegido contra peão) não é arriscada.
  const t = battleStart(6, [P('p', 'c3'), P('p', 'b3')], [P('p', 'd5'), P('p', 'f6')]);
  if (riskyMove(t, battleMoves(t, 'w').find(m => m.from === 'c3' && m.to === 'c4')!)) fail('peão protegido em c4 não é arriscado');
  console.log('ok casas perigosas e aviso da Faísca');
}
// Escola de Táticas: toda posição tem resposta e nem toda jogada serve.
for (const w of WORLDS.filter(x => x.tactic)) for (const l of w.levels) if (l.type === 'move') l.items.forEach((q, i) => { const all = new Chess(q.fen).moves(); if (!q.accept.length || q.accept.length * 3 > all.length) fail(`${l.id}.${i} tática sem resposta ou fácil demais`); });
console.log('ok escola de táticas');
// Eventos da época: datas certas, Páscoa calculada e um conjunto de peças e um chefão para cada evento.
{
  const at = (y: number, m: number, d: number) => activeSeason(new Date(y, m - 1, d))?.id ?? null;
  const cases: [number, number, number, string | null][] = [[2026, 12, 8, 'natal'], [2027, 1, 6, 'natal'], [2027, 1, 7, 'ferias'], [2027, 3, 20, 'pascoa'], [2027, 6, 15, 'junina'], [2027, 10, 5, 'criancas'], [2027, 10, 31, 'saci'], [2027, 9, 1, null], [2027, 5, 10, null]];
  for (const [y, m, d, id] of cases) if (at(y, m, d) !== id) fail(`evento em ${d}/${m}/${y}: ${at(y, m, d)} (esperado ${id})`);
  const e = (y: number) => easter(y).toLocaleDateString('sv-SE');
  if (e(2025) !== '2025-04-20' || e(2026) !== '2026-04-05' || e(2027) !== '2027-03-28') fail('data da Páscoa');
  for (const s of SEASONS) { if (!SKINS.some(k => k.from === s.id && k.season === s.id)) fail(`evento ${s.id} sem peças`); if (botById(s.id).name !== s.boss) fail(`evento ${s.id} sem chefão`); }
  console.log('ok eventos da época');
}
// Rever a partida: acha a melhor jogada e as horas de tentar de novo, com respostas certas.
{
  const game = (moves: string) => { const c = new Chess(); const out: Played[] = []; for (const san of moves.split(' ')) { if (c.turn() === 'w') out.push({ pre: c.fen(), san }); c.move(san); } return out; };
  const mate = replayOf(game('e4 e5 Bc4 Nc6 Qh5 Nf6 Qxf7#')); if (mate.best?.san !== 'Qxf7#' || mate.retry.length) fail('mate do pastor mal revisto');
  // A rainha entra onde o peão captura: perdeu a rainha; antes disso, nada para rever.
  const lost = replayOf(game('e4 e5 Qh5 g6 Qg5 Nc6 Qg4 d5 Qxg6 hxg6 d3 d4')); if (!lost.retry.some(r => r.kind === 'perdeu' && r.ask.includes('a sua rainha')) || lost.retry.some(r => r.accept.includes('Qxg6'))) fail('rainha perdida não apareceu');
  const missed = replayOf(game('e4 e5 Bc4 Nc6 Qh5 Nf6 a3 a6 b3 b6')); if (missed.retry[0]?.kind !== 'mate' || !missed.retry[0].accept.includes('Qxf7#')) fail('xeque-mate perdido não apareceu');
  const free = replayOf(game('e4 e5 Nf3 Qg5 h3 h6 a3 a6')); if (free.retry[0]?.kind !== 'solta' || !free.retry[0].accept.includes('Nxg5')) fail('peça solta não apareceu');
  if (replayOf([]).best || replayOf([]).retry.length) fail('partida vazia');
  // Partidas inteiras: toda pergunta tem resposta válida, nem toda jogada serve e a própria jogada da partida nunca é a resposta.
  const r = rng('rever'); let asked = 0;
  for (let g = 0; g < 4; g++) {
    const c = new Chess(); const g1: Played[] = [];
    while (!c.isGameOver() && c.history().length < 80) { const pre = c.fen(); const m = botMove(pre, 'bip', r); if (!m) break; const mv = c.move(m); if (mv.color === 'w') g1.push({ pre, san: mv.san }); }
    const R = replayOf(g1); if (R.retry.length > MAX_RETRY || R.moves !== g1.length) fail('replay com perguntas demais');
    for (const q of R.retry) { asked++; const all = new Chess(q.fen).moves(); if (!q.accept.length || q.accept.length >= all.length || q.accept.some(a => !all.includes(a)) || q.accept.includes(g1[q.n].san) || !q.ask || !q.why || !q.wrong) fail(`pergunta ruim no replay: ${q.fen} ${q.kind} ${q.accept}`); }
  }
  console.log(`ok rever a partida (${asked} perguntas em 4 partidas)`);
}
const fenOf = (moves: string) => { const c = new Chess(); for (const m of moves.split(' ')) c.move(m); return c.fen(); };
// Modo livre: escolhas, adversário e a escolha da jogada entre as do motor.
{
  const blank: any = { id: 'x', name: 'T', avatar: 'p', age: 'medio', voice: false, stars: {}, seen: [], minutes: {}, belts: [], created: 0 };
  if (RATINGS.some((r, i) => i && r <= RATINGS[i - 1])) fail('ratings fora de ordem');
  for (const r of RATINGS) if ((r >= 900) !== !!ENGINE[r]) fail(`força do rating ${r}`);
  for (const foe of FOES) { const b = freeBot({ foe, rating: 900, help: false }); if (b.rating !== 900 || b.boss || b.coach || !b.short || /Mestre/.test(b.taunts.defeated)) fail(`adversário livre ${foe}`); }
  const p0 = lastPick({ ...blank } as any); if (p0.rating !== 400 || !p0.help || p0.skin !== 'turma') fail('começo do Modo livre');
  const p1 = lastPick({ ...blank, free: { foe: 'xx', rating: 123, skin: 'nada' } } as any); if (p1.foe !== 'bip' || p1.rating !== 400 || p1.skin !== 'turma') fail('escolha estragada do Modo livre');
  const fixed = fixKid({ ...blank, free: { foe: 'judit', beat: { judit: 900, magnus: 'x' } } }) as any; if (fixed.free.beat.judit !== 900 || 'magnus' in fixed.free.beat) fail('vitórias do Modo livre');
  const two = mergeKid({ ...blank, free: { foe: 'bip', rating: 400, beat: { judit: 550 } } } as any, { ...blank, free: { foe: 'magnus', rating: 2000, beat: { judit: 900, bop: 700 } } } as any).free!; if (two.foe !== 'bip' || two.rating !== 400 || two.beat!.judit !== 900 || two.beat!.bop !== 700) fail('juntar o Modo livre');
  const exact = { depth: 1, noise: 0, blunder: 0 }; const L = (...x: [string, number][]) => x.map(([u, cp], i) => ({ mp: i + 1, depth: 1, cp, pv: [u] }));
  const pos = fenOf('e4 e5 Nf3'); if (chooseLine(pos, 'bip', L(['b8c6', 10], ['a7a6', -200]), exact)?.san !== 'Nc6') fail('sem engano, joga a melhor');
  if (chooseLine(fenOf('f3 e5 g4'), 'bip', L(['b8c6', 10]), exact)?.san !== 'Qh4#') fail('robô não viu o xeque-mate');
  if (chooseLine(fenOf('e4'), 'magnus', L(['c7c5', 10]), exact)?.san !== 'e5') fail('abertura do mestre no Modo livre');
  const rr = rng('livre'); for (const foe of FOES) for (const r of [250, 700]) { const m = jsMove(pos, foe, r, rr); if (!m || !new Chess(pos).moves().includes(m.san)) fail(`jogada de ${foe} no ${r}`); }
  console.log('ok modo livre');
}
// Análise: nota e texto de cada jogada.
{
  const ev = (best: string | null, x: { cp?: number; mate?: number }) => ({ best, lines: [{ mp: 1, depth: 12, pv: best ? [best] : [], ...x }] });
  const at = (moves: string, san: string) => ({ pre: fenOf(moves), san });
  const same = gradeMove(at('e4 e5', 'Nf3'), ev('g1f3', { cp: 30 }), ev('b8c6', { cp: 60 })); if (same.grade !== 'otima' || same.best) fail('a melhor jogada é sempre ótima');
  const slip = gradeMove(at('e4 e5 Qh5 Nc6', 'Qxe5+'), ev('f1c4', { cp: 20 }), ev('c6e5', { cp: 900 })); if (slip.grade !== 'escorregao' || !/a sua rainha \(9\)/.test(slip.text) || slip.best?.san !== 'Bc4') fail(`rainha entregue: ${slip.text}`);
  const mate = gradeMove(at('e4 e5 Bc4 Nc6 Qh5 Nf6', 'd3'), ev('h5f7', { mate: 1 }), ev('f6h5', { cp: 900 })); if (mate.grade !== 'escorregao' || !/xeque-mate/.test(mate.text)) fail(`mate perdido: ${mate.text}`);
  const danger = gradeMove(at('f3 e5', 'g4'), ev('e2e4', { cp: -80 }), ev('d8h4', { mate: 1 })); if (danger.grade !== 'escorregao' || !/perigo de xeque-mate/.test(danger.text)) fail(`mate do louco: ${danger.text}`);
  const win = gradeMove(at('e4 e5 Bc4 Nc6 Qh5 Nf6', 'Qxf7#'), ev('h5f7', { mate: 1 }), null); if (win.grade !== 'otima' || win.after !== 1 || win.best) fail('xeque-mate dado');
  const s = summary([same, slip, win]); if (s.counts.otima !== 2 || s.counts.escorregao !== 1 || s.score < 50 || s.score > 90 || summary([]).score !== 0) fail(`resumo da análise: ${s.score}`);
  if ([same, slip, mate, danger, win].some(x => /lance|comer|undefined/.test(x.text))) fail('texto da análise');
  console.log('ok análise da partida');
}
// Músicas dos eventos: compassos certos, um acorde por compasso, notas numa altura boa para sininho e volume que cabe.
for (const [id, list] of Object.entries(SONGS)) for (const s of list!) {
  const b = bars(s); const cs = s.chords.split(' '); if (cs.length !== b.length) fail(`${id}/${s.name}: ${cs.length} acordes em ${b.length} compassos`);
  b.forEach((x, i) => { const n = x.reduce((a, y) => a + y[1], 0); if (n !== s.bar) fail(`${id}/${s.name}: compasso ${i + 1} com ${n} batidas`); });
  if (b.flat().some(([m]) => m !== null && (m < 60 || m > 86))) fail(`${s.name}: nota fora da altura`);
  const { notes, length } = notesOf(s); if (length < 20 || length > 60 || notes.some((n, i) => n.t < 0 || n.t >= length || (i && n.t < notes[i - 1].t))) fail(`${s.name}: notas fora de ordem`);
  console.log(`ok música ${s.name} (${Math.round(length)} s)`);
}
// Mira com folga: perto da casa certa vale; longe, ou no meio de duas, não.
{
  const T = [{ x: 2, y: 2 }, { x: 4, y: 2 }]; const hit = (x: number, y: number, max: number) => nearSquare(x, y, T, max);
  if (hit(2.5, 1.9, TAP_SLACK) !== T[0] || hit(4.5, 3.15, TAP_SLACK) !== T[1]) fail('toque pertinho da casa não valeu');
  if (hit(2.5, 1.5, TAP_SLACK) || hit(0.4, 0.4, TAP_SLACK)) fail('toque longe da casa valeu');
  if (hit(2.5, 1.6, DROP_SLACK) !== T[0] || hit(2.5, 1.4, DROP_SLACK)) fail('peça solta: folga errada');
  if (nearSquare(3.5, 2.5, [{ x: 2, y: 2 }, { x: 4, y: 2 }], 1.2)) fail('escolheu entre duas casas à mesma distância');
  const k: any = { minutes: { [today()]: 25 } };
  if (minutesLeft(k) !== null || minutesLeft({ ...k, limit: 30 }) !== 5 || minutesLeft({ ...k, limit: 20 }) !== 0 || minutesLeft({ ...k, limit: 20, extra: { [today()]: 15 } }) !== 10 || minutesLeft({ ...k, limit: 20, minutes: { '2020-01-01': 90 } }) !== 20) fail('tempo combinado');
  console.log('ok mira com folga e tempo combinado');
}
// Progresso protegido: a cópia volta igual, perfil estragado não derruba o app e juntar duas cópias nunca tira nada.
{
  const base: any = { id: 'k1', name: 'Ana', avatar: 'n', age: 'medio', voice: true, stars: { p1: 3 }, seen: ['historia'], minutes: {}, belts: [], created: 5 };
  const full: any = unlockAll(base); const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);
  const back = unpackKid(`Olha o perfil:\n${packKid(full).replace(/(.{70})/g, '$1\n ')}`);
  if (!back || !same({ ...full, daily: undefined }, back)) fail('cópia do perfil não volta igual');
  if (packKid(full).length > 1800) fail(`link da cópia comprido demais: ${packKid(full).length}`);
  for (const t of ['', 'oi', 'XQ1.', 'XQ1.abc', packKid(full).slice(0, 80)]) if (unpackKid(t)) fail(`aceitou um código errado: ${t.slice(0, 20)}`);
  if (fixKid(full) !== full) fail('perfil em ordem foi mexido');
  for (const x of [null, 3, 'x', [], {}, { id: 3 }]) if (fixKid(x)) fail('aceitou um perfil sem pé nem cabeça');
  const odd: any = fixKid({ id: 'k2', stars: { p1: 'a', p2: 9, p3: 2 }, belts: [null, { name: 'x' }], train: 4, arena: { bip: 1, bop: { wins: 1, games: 2, stars: 3 } }, coins: 'muitas' });
  if (!odd || !same(odd.stars, { p3: 2 }) || odd.belts.length !== 1 || odd.train || odd.coins !== undefined || !same(Object.keys(odd.arena), ['bop']) || !odd.name) fail('perfil estragado mal corrigido');
  if (!firstGameDone(full) || nextLevel(odd) === null) fail('perfil corrigido não abre o mapa');
  if (fixKids([base, base, 7]).length !== 1 || fixKids('x').length) fail('lista de perfis mal conferida');
  const a: any = { ...base, stars: { p1: 1, p2: 3 }, coins: 5, name: 'Aninha', owned: ['gelo'], limit: 20, arena: { bip: { wins: 2, games: 3, stars: 1 } } }, b: any = { ...base, stars: { p1: 3, r1: 2 }, coins: 40, owned: ['gelo', 'espaco'], arena: { bip: { wins: 1, games: 9, stars: 3 } } };
  const m: any = mergeKid(a, b);
  if (!same(m.stars, { p1: 3, p2: 3, r1: 2 }) || m.coins !== 40 || m.name !== 'Aninha' || m.owned.length !== 2 || m.limit !== 20 || !same(m.arena.bip, { wins: 2, games: 9, stars: 3 })) fail('juntar cópias perdeu alguma coisa');
  if (addCopy([a], b).length !== 1 || addCopy([a], { ...b, id: 'k9' }).length !== 2) fail('cópia entrou errado na lista');
  console.log('ok progresso protegido');
}
// Peças do tabuleiro ("Fáceis de ver"): a parte de cima (que diz qual é a peça) não pode se parecer com a de outra, as alturas
// seguem a ordem do xadrez e, em todo conjunto, as claras são bem claras e as escuras bem escuras.
{
  const N = 100; const KINDS = ['p', 'n', 'b', 'r', 'q', 'k'] as const;
  const poly = (d: string) => {
    const t = d.match(/[MLHVCQZ]|-?\d+(?:\.\d+)?/g)!; if (/[a-z]|[AST]/.test(d)) fail(`comando não aceito em boardPieces: ${d}`);
    const out: [number, number][] = []; let i = 0, c = '', x = 0, y = 0; const num = () => +t[i++];
    while (i < t.length) {
      if (/[A-Z]/.test(t[i])) c = t[i++]; if (c === 'Z') continue;
      if (c === 'H') x = num(); else if (c === 'V') y = num();
      else if (c === 'C' || c === 'Q') {
        const p = [[x, y]]; for (let k = 0; k < (c === 'C' ? 3 : 2); k++) p.push([num(), num()]);
        for (let s = 1; s <= 8; s++) { let q = p; const u = s / 8; while (q.length > 1) q = q.slice(1).map((b, k) => [q[k][0] + (b[0] - q[k][0]) * u, q[k][1] + (b[1] - q[k][1]) * u]); out.push([q[0][0], q[0][1]]); }
        [x, y] = p[p.length - 1]; continue;
      } else { x = num(); y = num(); }
      out.push([x, y]);
    }
    return out;
  };
  const inside = (P: [number, number][], x: number, y: number) => { let r = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) if (P[i][1] > y !== P[j][1] > y && x < ((P[j][0] - P[i][0]) * (y - P[i][1])) / (P[j][1] - P[i][1]) + P[i][0]) r = !r; return r; };
  const mask = Object.fromEntries(KINDS.map(k => { const ps = BOARD_SHAPES[k].parts.filter(q => !q.line).map(q => poly(q.d)); return [k, Array.from({ length: N * N }, (_, i) => ps.some(P => inside(P, (i % N) + 0.5, Math.floor(i / N) + 0.5)))]; })) as Record<string, boolean[]>;
  const height = (k: string) => N - Math.floor(mask[k].indexOf(true) / N);
  if (!(height('p') < height('r') && height('r') < height('n') && height('n') <= height('q') + 3 && height('p') < height('k') * 0.8)) fail('alturas das peças do tabuleiro');
  for (const a of KINDS) for (const b of KINDS) if (a < b) {
    let and = 0, or = 0; for (let i = 0; i < N * 56; i++) { if (mask[a][i] && mask[b][i]) and++; if (mask[a][i] || mask[b][i]) or++; }
    if (process.env.VER) console.log(a, b, (and / or).toFixed(2)); if (and / or > 0.72) fail(`peças parecidas demais no tabuleiro: ${a} e ${b} (${(and / or).toFixed(2)})`);
  }
  for (const s of SKINS) { const w = lum(boardPaint(s.w, true).body), b = lum(boardPaint(s.b, false).body); if (w < 0.9 || b > 0.28) fail(`cores do tabuleiro em ${s.id}: clara ${w.toFixed(2)}, escura ${b.toFixed(2)}`); }
  console.log('ok peças do tabuleiro');
}
// Conjuntos: as 6 peças com corpo próprio (só a Turma usa o desenho original), com caminhos SVG sem número quebrado.
{
  for (const s of SKINS) for (const k of ['p', 'n', 'b', 'r', 'q', 'k'] as const) {
    if (s.id === 'turma') continue;
    const f = BODIES[s.id]?.[k]; if (!f) { fail(`conjunto ${s.id} sem corpo próprio para ${k}`); continue; }
    for (const white of [true, false]) { const b = f(white ? s.w : s.b, white); for (const q of [...(b.back ?? []), ...b.shapes]) if (!q.d.startsWith('M') || /NaN|undefined/.test(q.d) || !/^(none|#[0-9a-f]{6})$/i.test(q.fill)) fail(`desenho inválido em ${s.id}/${k}: ${q.d.slice(0, 40)} ${q.fill}`); }
  }
  console.log('ok conjuntos completos');
}
// Palco das capturas: a peça arremessada nunca sai do tabuleiro nem fica em cima de quem capturou.
{
  for (const n of [4, 5, 6, 8]) for (let x = 0; x < n; x++) for (let y = 0; y < n; y++) for (const dir of [-1, 0, 1]) {
    const [ox, oy] = stageOf(x, y, n, dir); const X = x + ox, Y = y + oy;
    if (X < -0.1 || X > n - 0.9 || Y < -0.1 || Y > n - 0.9) fail(`palco fora do tabuleiro ${n}x${n} em ${x},${y} (${dir}): ${X},${Y}`);
    if (Math.hypot(ox, oy) < 0.9) fail(`palco em cima de quem capturou em ${x},${y}`);
  }
  console.log('ok palco das capturas');
}
// Conquistas: ids únicos, perfil novo sem nenhuma, perfil com tudo liberado com as de fases, Liga, táticas, evento e mestre.
{
  const blank: any = { id: 'x', name: 'T', avatar: 'p', age: 'medio', voice: false, stars: {}, seen: [], minutes: {}, belts: [], created: 0 };
  if (new Set(BADGES.map(b => b.id)).size !== BADGES.length) fail('conquistas com id repetido');
  if (badgesOf(blank).length) fail('perfil novo já tem conquista');
  const all = badgesOf(unlockAll(blank)).map(b => b.id);
  for (const id of ['primeira', 'trilha', 'tres10', 'liga1', 'chefoes', 'taticas', 'evento', 'mestre']) if (!all.includes(id)) fail(`conquista ${id} não sai com tudo liberado`);
  console.log('ok conquistas:', BADGES.length);
}
// Desafio do dia: 60 dias seguidos, cada problema com resposta e sem aceitar qualquer jogada.
{
  const d0 = new Date(2026, 11, 8); let n = 0;
  for (let i = 0; i < 60; i++) {
    const d = new Date(d0); d.setDate(d0.getDate() + i); const day = d.toLocaleDateString('sv-SE');
    for (const it of dailyLevel(day).items) { const all = new Chess(it.fen).moves(); if (!it.accept.length || it.accept.some(m => !all.includes(m)) || it.accept.length >= all.length) fail(`desafio ${day}: ${it.fen}`); n++; }
  }
  console.log('ok desafio do dia:', n, 'problemas');
}
// Já sabe jogar: 'pecas' começa pela Guerra dos Peões (mini-partidas e mate ficam), 'joga' já abre a Liga; 'zero' não muda nada.
{
  const blank: any = { id: 'x', name: 'T', avatar: 'p', age: 'medio', voice: false, stars: {}, seen: [], minutes: {}, belts: [], created: 0 };
  if (nextLevel(skipBasics(blank, 'zero'))?.id !== 'p1') fail('começar do zero não começa em p1');
  const p = skipBasics(blank, 'pecas');
  if (nextLevel(p)?.id !== 'p3' || firstGameDone(p) || p.stars.k7 || p.stars.r8) fail('já sabe as peças: ' + nextLevel(p)?.id);
  const j = skipBasics(blank, 'joga');
  if (!firstGameDone(j) || j.coins !== 0) fail('já joga: a Liga não abriu');
  console.log('ok já sabe jogar');
}
// Partida guardada: vai e volta igual (com histórico, dicas e voltas), a que acabou não volta e dado estragado não derruba.
{
  const at = (line: string) => { const c = new Chess(); line.split(' ').forEach(m => c.move(m)); return c; };
  const g = (line: string, extra: Partial<SavedGame> = {}): SavedGame => ({ kind: 'liga', foe: 'bop', color: 'w', moves: line.split(' '), hints: 1, undos: 2, ...extra });
  const c = at('e4 e5 Nf3 Nc6 Bb5'); const saved = savedList(JSON.parse(JSON.stringify(putGame([], g(c.history().join(' ')))))); const o = openGame(saved[0]);
  if (o?.fen() !== c.fen() || saved[0].hints !== 1 || saved[0].undos !== 2) fail('partida guardada não voltou igual');
  if (JSON.stringify(playedOf(o!)) !== JSON.stringify([{ pre: new Chess().fen(), san: 'e4' }, { pre: at('e4 e5').fen(), san: 'Nf3' }, { pre: at('e4 e5 Nf3 Nc6').fen(), san: 'Bb5' }])) fail('jogadas da criança da partida guardada');
  // Voltar jogada depois de continuar: as duas últimas saem, como se nunca tivesse saído.
  const u = openGame(g('e4 e5 Nf3 Nc6'))!; do u.undo(); while (u.turn() !== 'w'); if (u.fen() !== at('e4 e5').fen()) fail('voltar jogada na partida continuada');
  for (const [why, x] of [['mate', g('f3 e5 g4 Qh4#')], ['jogada impossível', g('e4 e4')], ['vazia', g('', { moves: [] })], ['empate já feito', g('Nf3 Nf6 Ng1 Ng8 Nf3 Nf6 Ng1 Ng8')]] as const) if (openGame(x)) fail('partida que não continua voltou: ' + why);
  for (const x of [null, 7, 'x', {}, [null], [{ kind: 'liga' }], [{ ...g('e4'), moves: [1] }], [{ ...g('e4'), hints: 'x' }], [{ ...g('e4'), kind: 'livre' }], [{ ...g('e4'), kind: 'torneio' }]]) if (savedList(x).length) fail('dado estragado passou: ' + JSON.stringify(x));
  // Uma por adversário, a última na frente, no máximo SAVED_MAX; terminou, some só ela.
  let l: SavedGame[] = []; for (const foe of ['bip', 'bop', 'ferrugem', 'dragao']) l = putGame(l, g('e4', { foe })); l = putGame(l, g('d4', { foe: 'bop' }));
  if (l.map(x => x.foe).join() !== 'bop,dragao,ferrugem' || l.length !== SAVED_MAX || l[0].moves[0] !== 'd4') fail('lista de partidas guardadas: ' + l.map(x => x.foe));
  if (dropGame(l, { kind: 'liga', foe: 'bop' }).length !== 2 || findGame(l, { kind: 'mestre', foe: 'bop' })) fail('apagar a partida guardada');
  // Repetição: só existe com o histórico (a partida recriada pela posição nunca empata).
  const r = at('e4 e5 Nf3 Nf6 Ng1 Ng8'); if (timesHere(r) !== 2 || r.isGameOver()) fail('segunda vez na mesma posição'); for (const m of ['Nf3', 'Nf6', 'Ng1', 'Ng8']) r.move(m);
  if (timesHere(r) !== 3 || !r.isThreefoldRepetition() || r.history().length !== 10 || new Chess(r.fen()).isGameOver()) fail('terceira vez na mesma posição');
  console.log('ok partida guardada');
}
// Trilha: cada mundo com as fases do CORE, terminando na partida completa.
for (const w of TRAIL) { const ids = w.levels.filter(l => !l.bonus).map(l => l.id).join(); if (ids !== (CORE[w.id] ?? []).join()) fail(`trilha de ${w.id}: ${ids}`); }
if (TRAIL[TRAIL.length - 1]?.id !== 'amigo') fail('a trilha não termina na partida completa');
console.log('trilha:', TRAIL.map(w => `${w.id}(${w.levels.filter(l => !l.bonus).length})`).join(' → '), '=', TRAIL.reduce((a, w) => a + w.levels.filter(l => !l.bonus).length, 0), 'fases');
// Fila de falas: a instrução não é cortada, só o último recado espera, pergunta fura e troca de tela limpa.
{
  const is = (p: { tocar: string | null; parar: boolean; fila: Fila }, want: unknown[], what: string) => { const got = [p.tocar, p.parar, p.fila.now?.t ?? null, p.fila.next?.t ?? null]; if (JSON.stringify(got) !== JSON.stringify(want)) fail(`fila de falas, ${what}: ${JSON.stringify(got)}`); return p.fila; };
  let f = is(pedir(SEM_FALA, 'instrução', false, 0), ['instrução', false, 'instrução', null], 'primeira sai na hora');
  f = is(pedir(f, 'recado velho', false, 10), [null, false, 'instrução', 'recado velho'], 'recado espera');
  f = is(pedir(f, 'recado novo', false, 500), [null, false, 'instrução', 'recado novo'], 'só o último espera');
  f = is(pedir(f, 'instrução', false, 600), [null, false, 'instrução', 'recado novo'], 'a mesma fala não repete');
  is(acabou(f), ['recado novo', false, 'recado novo', null], 'o recado vem depois');
  is(pedir(f, 'Quer voltar a jogada?', true, 700), ['Quer voltar a jogada?', true, 'Quer voltar a jogada?', null], 'pergunta fura a fila');
  is(esvaziar(), [null, true, null, null], 'toque na peça cala');
  is(trocarTela(f, 5000), [null, true, null, null], 'troca de tela cala a tela anterior');
  is(trocarTela(pedir(f, 'enunciado', true, 5000).fila, 5001), [null, false, 'enunciado', null], 'o enunciado pedido no mesmo toque continua');
  is(trocarTela(pedir(f, 'nova', false, 5000).fila, 5001), ['nova', true, 'nova', null], 'o recado do mesmo toque toma o lugar da tela velha');
  console.log('ok fila de falas');
}
// Festa: medalha só de quem jogou, paga uma vez; missões, Caminho do Mestre e quem vem depois da vitória.
{
  const blank: any = { id: 'x', name: 'T', avatar: 'p', age: 'medio', voice: false, stars: {}, seen: [], minutes: {}, belts: [], created: 0 };
  // Pular o começo dá estrelas para abrir o caminho, nunca medalha.
  for (const st of ['zero', 'pecas', 'joga'] as const) { const got = badgesOf(skipBasics(blank, st)).map(b => b.id); if (got.length) fail(`começar por "${st}" já dá medalha: ${got}`); }
  const j = skipBasics(blank, 'joga'); const has = (k: any, id: string) => badgesOf(k).some(b => b.id === id);
  if (!has({ ...j, stats: { p1: { plays: 1, wins: 1, quits: 0, ms: 1 } } }, 'primeira')) fail('fase pulada e depois jogada (1 estrela) não vale medalha');
  if (!has({ ...j, stars: { ...j.stars, p1: 3 } }, 'primeira')) fail('fase pulada e melhorada não vale medalha');
  if (!has({ ...j, badges: ['trilha'] }, 'trilha')) fail('medalha já pega sumiu do álbum');
  // Pegar todas de uma vez paga cada uma só uma vez.
  const w = { ...blank, coins: 7, stars: { p1: 3 }, arena: { bip: { wins: 1, games: 1, stars: 3 } } }; const t = takeBadges(w);
  if (newBadges(w).map(b => b.id).join() !== 'primeira,liga1' || t.coins !== 7 + 2 * BADGE_COINS || t.badges?.join() !== 'primeira,liga1') fail('pegar conquistas: ' + JSON.stringify([t.coins, t.badges]));
  if (takeBadges(t) !== t || newBadges(t).length) fail('a mesma conquista pagou duas vezes');
  // Missões: desafio, Torneio e partida perdida contam; contador que falta não estraga a conta.
  const d2 = countToday(countToday(blank, 3)); const ms = MISSIONS(dailyOf(d2)); if (!ms[0].done || ms[1].n !== 3) fail('missões não contam: ' + JSON.stringify(d2.daily));
  const odd = dailyOf(countToday({ ...blank, daily: { day: today(), tickle: true, claimed: false } }, 2)); if (odd.levels !== 1 || odd.stars !== 2 || !odd.tickle) fail('missão com contador faltando: ' + JSON.stringify(odd));
  // Caminho do Mestre: só estrela nova paga; o desafio final, uma vez.
  const p = { ...blank, path: { judit1: 2 } };
  const pay = [pathCoins(p, 'judit2', 3), pathCoins(p, 'judit1', 3), pathCoins(p, 'judit1', 2), pathCoins(p, 'judit1', 1), pathCoins(p, 'judit5', 1), pathCoins({ ...p, path: { judit5: 1 } }, 'judit5', 3), pathCoins({ ...p, masters: ['judit'] }, 'judit5', 3)];
  if (pay.join() !== [3 * COINS.step, COINS.step, 0, 0, COINS.duel, 0, 0].join()) fail('moedas do Caminho do Mestre: ' + pay);
  // Chefão de evento não dá o título da Liga e leva ao robô que falta.
  if (isChampion('natal') || !isChampion('bagunca') || isChampion('bip')) fail('título da Liga para quem não venceu o último robô');
  if (nextFoe('bip')?.id !== 'bop' || nextFoe('bagunca') || nextFoe('natal', { bip: { wins: 2 } })?.id !== 'bop' || nextFoe('natal', unlockAll(blank).arena as any)) fail('próximo adversário errado');
  console.log('ok festa');
}
// Tabuleiros da Loja: as duas cores bem separadas e todo aviso à vista nas claras e nas escuras (perigo, também no modo daltônico;
// peça escolhida nos dois tabuleiros; última jogada; xeque; bolinha). A distância é a de cor do olho (Lab): 0 = igual.
{
  const rgb = (c: string) => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16));
  const lab = (c: number[]) => { const [r, g, b] = c.map(v => { v /= 255; return v > 0.04045 ? ((v + 0.055) / 1.055) ** 2.4 : v / 12.92; }); const f = (t: number) => (t > 0.008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116);
    const X = f((r * 0.4124 + g * 0.3576 + b * 0.1805) / 0.95047), Y = f(r * 0.2126 + g * 0.7152 + b * 0.0722), Z = f((r * 0.0193 + g * 0.1192 + b * 0.9505) / 1.08883); return [116 * Y - 16, 500 * (X - Y), 200 * (Y - Z)]; };
  const far = (a: number[], b: number[]) => { const A = lab(a), B = lab(b); return Math.hypot(A[0] - B[0], A[1] - B[1], A[2] - B[2]); };
  const SIGNS: [string, number[], number, number][] = [['perigo', [255, 107, 107], 0.5, 20], ['perigo no modo daltônico', [224, 138, 0], 0.55, 25], ['escolhida', [124, 200, 255], 0.45, 14], ['escolhida no tabuleiro grande', [56, 160, 255], 0.78, 30], ['última jogada', [255, 200, 60], 0.55, 28], ['xeque', [255, 90, 90], 0.75, 35], ['bolinha', [255, 201, 60], 1, 50]];
  const missing = (light: string, dark: string) => SIGNS.filter(([, c, a, min]) => [light, dark].some(q => far(rgb(q), rgb(q).map((v, i) => v * (1 - a) + c[i] * a)) < min)).map(x => x[0]);
  // A régua precisa reprovar casa escura vermelha, amarela e azul forte.
  if (!missing('#fff4dc', '#d9473f').includes('perigo') || !missing('#fff4dc', '#ffc93c').includes('bolinha') || !missing('#fff4dc', '#5ab0ff').includes('escolhida no tabuleiro grande')) fail('a régua de cor dos tabuleiros não reprova o que devia');
  for (const b of BOARDS) {
    const { light, dark } = b.board; const m = missing(light, dark); if (m.length) fail(`tabuleiro ${b.id}: some ${m.join(', ')}`);
    if (far(rgb(light), rgb(dark)) < 35) fail(`tabuleiro ${b.id}: casas claras e escuras parecidas`);
    for (const o of [...SKINS, ...BOARDS.filter(x => x !== b)]) if (far(rgb(dark), rgb(o.board.dark)) < 14) fail(`tabuleiro ${b.id} parecido demais com ${o.id}`);
    for (const x of [0, 1, 2, 3]) for (const y of [0, 1]) if (!marksAt(b, x, y, (x + y) % 2 === 0)?.length) fail(`tabuleiro ${b.id} sem desenho na casa`);
    if ([...b.dark, ...b.light].flat().some(k => !/^M[-MmLlHhVvCcQqTtAaZz0-9 .,]+$/.test(k.d) || k.o > 1)) fail(`desenho estragado em ${b.id}`);
  }
  const ids = [...SKINS.map(s => s.id), ...BOARDS.map(b => b.id)]; if (new Set(ids).size !== ids.length) fail('conjunto e tabuleiro com o mesmo nome (id)');
  const total = BOARDS.reduce((a, b) => a + b.price, 0); if (BOARDS.some(b => b.price < 40 || b.price > 200)) fail('preço de tabuleiro fora de 40 a 200');
  console.log('ok tabuleiros da Loja:', BOARDS.length, 'somam', total, 'moedas');
}
// Loja: comprar não cobra duas vezes nem fica devendo; o desejo some quando ela compra; o tabuleiro só vale se for dela.
{
  const k: any = { id: 'x', name: 'T', avatar: 'p', age: 'medio', voice: false, stars: { p1: 2 }, seen: [], minutes: {}, belts: [], created: 0, coins: 100 }; const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);
  const w = toggleWish(k, 'mar'); if (wishOf(w)?.id !== 'mar' || wishOf(toggleWish(w, 'mar')) || wishOf(toggleWish(k, 'nada')) || toggleWish(w, 'gelo').wish !== 'gelo') fail('Quero este: marcar e desmarcar');
  const one = buyItem(w, 'mar'); if (one.coins !== 30 || !same(one.owned, ['mar']) || one.wish || wishOf({ ...one, wish: 'mar' })) fail('compra do tabuleiro');
  if (buyItem(one, 'mar') !== one || buyItem(one, 'salao') !== one || buyItem(one, 'turma') !== one || buyItem(one, 'nada') !== one) fail('compra repetida, sem moeda ou do que não se vende');
  if (kidBoard(one) !== 'turma' || kidBoard({ ...one, board: 'mar' }) !== 'mar' || kidBoard({ ...k, board: 'mar' }) !== 'turma' || kidBoard({ ...one, board: 'pecas' }) !== 'turma' || kidBoard({ ...one, board: 'mar' }, 'gelo') !== 'mar' || kidBoard(one, 'gelo') !== 'gelo') fail('tabuleiro da criança');
  // Perfil: guarda, copia e junta. Na escolha vale a deste aparelho; o que foi comprado nos dois se soma.
  const here: any = { ...one, board: 'mar' }, copy: any = { ...k, owned: ['lua'], board: 'lua', wish: 'mar' }; const m = mergeKid(here, copy);
  if (m.board !== 'mar' || !same(m.owned, ['mar', 'lua']) || wishOf(m)) fail('juntar cópias: tabuleiro ou desejo');
  const back = unpackKid(packKid({ ...here, wish: 'gelo' }))!; if (back.board !== 'mar' || back.wish !== 'gelo') fail('a cópia perdeu o tabuleiro ou o desejo');
  const odd: any = fixKid({ ...here, board: 7, wish: ['mar'] }); if (odd.board !== undefined || odd.wish !== undefined || !same(odd.owned, ['mar'])) fail('tabuleiro ou desejo estragado');
  const all = unlockAll(k); if (SHOP.some(i => !all.owned!.includes(i.id))) fail('modo teste sem tudo da Loja');
  // Fase: só estrela nova paga; jogar de novo dá uma moedinha, com teto por dia.
  const day = (again?: any, d = today()) => ({ ...k, daily: { day: d, levels: 0, stars: 0, tickle: false, claimed: false, again } });
  const pay = (kid: any, id: string, s: number) => { const p = phaseCoins(kid, id, s); return `${p.coins}/${p.again}`; };
  if (pay(k, 'p2', 3) !== '3/0' || pay(k, 'p1', 2) !== '1/1' || pay(k, 'p1', 3) !== '2/1' || pay(day(COINS.againMax), 'p1', 2) !== `0/${COINS.againMax}` || pay(day(COINS.againMax), 'p1', 3) !== `1/${COINS.againMax}` || pay(day(COINS.againMax, '2020-01-01'), 'p1', 2) !== '1/1' || pay(day('x'), 'p1', 1) !== '1/1') fail('moedas da fase repetida');
  let r: any = k, sum = 0; for (let i = 0; i < 40; i++) { const p = phaseCoins(r, 'p1', 2); sum += p.coins; r = day(p.again); } if (sum !== COINS.againMax || coinsOf(k) !== 100) fail(`repetir 40 vezes pagou ${sum}`);
  if (boardById('mar')!.price !== 70) fail('preço do mar mudou: ajuste o teste do app');
  console.log('ok Loja:', SHOP.length, 'itens');
}
// Restaurar o backup do adulto nunca apaga criança nem estrela.
{
  const k = (id: string, name: string, stars: Record<string, number>) => fixKid({ id, name, stars, created: 1 })!;
  const here = { kids: JSON.stringify([k('n', 'Nina', { p1: 3 })]), 'partida:n': '{}', naoContar: '1', games: '[1]', 'an:x': '{}' };
  const files: Record<string, string>[] = [{ profile: '{}' }, { kids: '[]' }, { kids: '[{"id":' }, { kids: '7' }, { kids: JSON.stringify([{ id: 'n', stars: { p1: 1, p2: 2 } }]) }];
  for (const file of files) {
    const out = restoreData(here, file); const nina = JSON.parse(out.kids ?? '[]')[0];
    if (nina?.name !== 'Nina' || nina.stars.p1 !== 3 || out['kids.bak'] !== out.kids || !out['partida:n'] || out.naoContar !== '1') fail('backup apagou a Nina: ' + JSON.stringify([file, out]));
    if (out.games || out['an:x']) fail('backup: o progresso do adulto não foi substituído');
  }
  const two = JSON.parse(restoreData(here, { kids: JSON.stringify([k('b', 'Beto', { p1: 2 })]), games: '[2]' }).kids);
  if (two.map((x: any) => x.name).join() !== 'Nina,Beto') fail('backup não juntou as crianças: ' + JSON.stringify(two));
  // Lista estragada no aparelho: vale a reserva. Sem reserva e sem crianças no arquivo, o texto fica como está.
  if (!restoreData({ kids: '[{', 'kids.bak': here.kids }, {}).kids.includes('Nina')) fail('backup ignorou a reserva');
  if (restoreData({ kids: '[{' }, {}).kids !== '[{') fail('backup apagou o que não soube ler');
  console.log('ok restaurar backup');
}
// Lixeira: apagar e voltar sem perder estrela; vencido o prazo (ou "Apagar de vez"), some de todo lugar, menos os irmãos.
{
  const k = (id: string, name: string) => fixKid({ id, name, stars: { p1: 3 }, created: 1 })!;
  const all = [k('n', 'Nina'), k('b', 'Beto')]; const day = 86400000;
  const gone = toTrash(all, [], 'n', 1000);
  if (gone.kids.length !== 1 || gone.trash[0]?.kid.name !== 'Nina') fail('apagar não foi para a lixeira');
  const back = fromTrash(gone.kids, gone.trash, 'n');
  if (back.trash.length || back.kids.find(x => x.id === 'n')?.stars.p1 !== 3) fail('não voltou com as estrelas');
  const data = { kids: JSON.stringify(gone.kids), 'kids.bak': JSON.stringify(all), 'estragado:kids': '[{"name":"Nina","id":"n"', lixeira: JSON.stringify(gone.trash), 'partida:n': '{}', 'partida:b': '{}' };
  if (sweepTrash(data, 1000 + (TRASH_DAYS - 1) * day) !== data) fail('saiu da lixeira antes do prazo');
  for (const out of [sweepTrash(data, 1000 + TRASH_DAYS * day), purgeKid(data, 'n')]) {
    if (/Nina/.test(JSON.stringify(out)) || out['partida:n'] || fixTrash(JSON.parse(out.lixeira)).length) fail('sobrou a Nina: ' + JSON.stringify(out));
    if (!out.kids.includes('Beto') || !out['kids.bak'].includes('Beto') || !out['partida:b']) fail('apagar de vez mexeu no irmão: ' + JSON.stringify(out));
  }
  const only = purgeKid({ kids: '[]', 'kids.bak': JSON.stringify([k('n', 'Nina')]) }, 'n');
  if (only['kids.bak'] !== undefined) fail('a reserva guardou o último perfil apagado');
  console.log('ok lixeira');
}
// O fio da aventura (JOGAR): um perfil em cada capítulo, e ninguém volta atrás.
{
  const blank: any = { id: 'x', name: 'T', avatar: 'p', age: 'medio', voice: false, stars: {}, seen: [], minutes: {}, belts: [], created: 0 };
  const done = skipBasics(blank, 'joga'); const trail = { ...done, start: undefined };
  const seen = { ...trail, seen: ['coroacao'] }; const champ = { ...seen, mentor: 'judit' };
  const beat = (...ids: string[]) => Object.fromEntries(ids.map(id => [id, { wins: 1, games: 1, stars: 1 }]));
  const is = (name: string, k: any, want: string) => {
    const g = nextGoal(k); const got = g.k === 'level' ? `level ${g.l.id}` : g.k === 'bot' ? `bot ${g.bot.id}` : g.k === 'train' ? `train ${g.bot.level}` : g.k;
    if (got !== want) fail(`JOGAR (${name}): ${got}, esperado ${want}`);
  };
  is('perfil novo', blank, 'level p1');
  is('sabe as peças', skipBasics(blank, 'pecas'), 'level p3');
  is('trilha feita', trail, 'party');
  is('mestre antigo, sem a Festa', { ...trail, mentor: 'judit' }, 'party');
  is('já joga', done, 'pick');
  is('já joga, com mestre', { ...done, mentor: 'judit' }, 'bot bip');
  is('depois da Festa', seen, 'pick');
  is('com campeão', champ, 'bot bip');
  is('venceu o Bip', { ...champ, arena: beat('bip') }, 'bot bop');
  is('chefão', { ...champ, arena: beat('bip', 'bop') }, 'bot ferrugem');
  is('chefão final', { ...champ, arena: beat('bip', 'bop', 'ferrugem', 'dragao') }, 'bot bagunca');
  is('perdeu, não venceu', { ...champ, arena: { bip: { wins: 0, games: 3, stars: 0 } } }, 'bot bip');
  is('venceu tudo', { ...champ, arena: beat('bip', 'bop', 'ferrugem', 'dragao', 'bagunca') }, 'train 3');
  is('torneio em andamento', { ...champ, arena: beat('bagunca'), train: { level: 9, games: 9, wins: 7, best: 9 } }, 'train 9');
  is('veterano sem Festa não volta', { ...trail, mentor: 'judit', arena: beat('bip') }, 'bot bop');
  is('veterano sem mestre', { ...trail, arena: beat('bip') }, 'pick');
  is('veterano com mundo faltando não volta', { ...champ, stars: { g1: 1 }, arena: beat('bip') }, 'bot bop');
  // A ilha que abre no mapa: só a próxima da trilha, uma vez, e nunca uma em que a criança já jogou.
  const isle = (name: string, k: any, want: string | null) => { if (newIsland(k) !== want) fail(`ilha nova (${name}): ${newIsland(k)}, esperado ${want}`); };
  const village = { ...blank, stars: { p1: 1, p2: 1, p3: 1 } };
  isle('perfil novo', blank, null); isle('terminou a vila', village, 'torre'); isle('já viu abrir', { ...village, seen: [islandMark('torre')] }, null);
  isle('já jogou na torre', { ...village, stars: { ...village.stars, r1: 2 } }, null); isle('trilha feita', trail, null);
  const knows = skipBasics(blank, 'pecas'); isle('sabe as peças', knows, null); isle('sabe as peças e fez a vila', { ...knows, stars: { ...knows.stars, p3: 1 } }, 'torre');
  console.log('ok fio da aventura');
}
// A história: cada mundo da trilha termina com uma fala do herói, curta e no roteiro de gravação.
{
  const say = new Set(script().map(l => l.text));
  for (const w of TRAIL) { if (!w.outro) fail(w.id + ' sem a fala de mundo completo'); else { if (w.outro.length > 95) fail(w.id + ': fala de mundo completo comprida'); if (!say.has(w.outro)) fail(w.id + ': fala fora do roteiro'); } }
  // Os filmes entram no roteiro, menos as falas com o nome da criança; a Festa só tem o desafio enquanto o Lorde não perdeu.
  for (const l of [...storyTale('Ana'), ...partyTale('Ana', 'Vamos!'), ...finaleTale('Ana')]) if (say.has(l.text) === l.text.includes('Ana')) fail('roteiro errado: ' + l.text);
  if (![...say].some(t => t.includes('Lorde Bagunça'))) fail('o desafio do Lorde não está no roteiro');
  if (partyTale('Ana').some(l => l.who === 'lorde')) fail('a Festa tem o Lorde mesmo depois de vencido');
  console.log('ok história');
}
console.log(bad ? `${bad} problema(s)` : 'tudo certo'); process.exit(bad ? 1 : 0);
