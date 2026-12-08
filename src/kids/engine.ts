// Regras das peças para os minijogos infantis, em tabuleiros pequenos (4×4 a 6×6).
// Casas no formato do xadrez ('c3'); a fileira 1 fica embaixo. As peças da criança são brancas.
export type Kind = 'p' | 'r' | 'b' | 'n' | 'q' | 'k';
export type Piece = { kind: Kind; at: string };
export type Board = {
  size: number;
  hero: Piece;
  stars: string[];          // estrelas para pegar
  enemies: Piece[];         // peças pretas paradas que podem ser comidas
  rocks: string[];          // pedras: não dá para parar nem passar
  guards: Piece[];          // peças pretas que vigiam casas (não podem ser comidas)
  holes?: string[];         // buraco: quem para nele cai e volta para a casa de saída
  portals?: [string, string][]; // portal: quem para num sai no outro
  ice?: string[];           // gelo: a peça escorrega mais uma casa na mesma direção
  start?: string;           // casa de saída do herói (para onde volta quem cai no buraco)
  /** O que aconteceu no último lance por causa de uma armadilha (para a animação). */
  trap?: { kind: 'hole' | 'portal' | 'ice'; at: string; to: string } | null;
};

const FILES = 'abcdefgh';
export const xy = (s: string): [number, number] => [FILES.indexOf(s[0]), +s.slice(1) - 1];
export const sq = (x: number, y: number) => FILES[x] + (y + 1);
const inside = (n: number, x: number, y: number) => x >= 0 && y >= 0 && x < n && y < n;

const LINES: Record<'r' | 'b' | 'q' | 'k', [number, number][]> = {
  r: [[1, 0], [-1, 0], [0, 1], [0, -1]],
  b: [[1, 1], [1, -1], [-1, 1], [-1, -1]],
  q: [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]],
  k: [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]],
};
const JUMPS: [number, number][] = [[1, 2], [2, 1], [2, -1], [1, -2], [-1, -2], [-2, -1], [-2, 1], [-1, 2]];

/** Casas que uma peça ataca. `color` 'w' sobe, 'b' desce (só importa para o peão). `blocked` diz se uma casa trava linhas. */
export function attacks(p: Piece, color: 'w' | 'b', n: number, blocked: (s: string) => boolean): string[] {
  const [x, y] = xy(p.at); const out: string[] = [];
  if (p.kind === 'p') { const d = color === 'w' ? 1 : -1; for (const dx of [-1, 1]) if (inside(n, x + dx, y + d)) out.push(sq(x + dx, y + d)); return out; }
  if (p.kind === 'n') { for (const [a, b] of JUMPS) if (inside(n, x + a, y + b)) out.push(sq(x + a, y + b)); return out; }
  const one = p.kind === 'k';
  for (const [a, b] of LINES[p.kind]) {
    for (let k = 1; k < n; k++) {
      const nx = x + a * k, ny = y + b * k; if (!inside(n, nx, ny)) break;
      const s = sq(nx, ny); out.push(s);
      if (one || blocked(s)) break;
    }
  }
  return out;
}

/** Casas vigiadas pelas peças pretas (guardas e inimigos), com o herói fora do tabuleiro. */
export function danger(b: Board, without?: string): Set<string> {
  const occ = new Set([...b.rocks, ...b.enemies.map(e => e.at), ...b.guards.map(g => g.at)]);
  const out = new Set<string>();
  for (const p of [...b.guards, ...b.enemies.filter(e => e.at !== without)]) {
    for (const s of attacks(p, 'b', b.size, c => occ.has(c))) if (!b.rocks.includes(s)) out.add(s);
  }
  return out;
}

/** Para onde o herói pode ir. Estrelas e inimigos param a peça (dá para pousar, não para passar). */
export function heroMoves(b: Board): string[] {
  const { hero, size: n } = b;
  const [x, y] = xy(hero.at);
  const rock = (s: string) => b.rocks.includes(s) || b.guards.some(g => g.at === s);
  const enemy = (s: string) => b.enemies.some(e => e.at === s);
  const star = (s: string) => b.stars.includes(s);
  const out: string[] = [];
  if (hero.kind === 'p') {
    const f = sq(x, y + 1);
    if (inside(n, x, y + 1) && !rock(f) && !enemy(f)) {
      out.push(f);
      const f2 = sq(x, y + 2);
      if (y === 0 && inside(n, x, y + 2) && !star(f) && !rock(f2) && !enemy(f2)) out.push(f2);
    }
    for (const dx of [-1, 1]) if (inside(n, x + dx, y + 1) && enemy(sq(x + dx, y + 1))) out.push(sq(x + dx, y + 1));
    return out;
  }
  if (hero.kind === 'n') { for (const [a, c] of JUMPS) { const s = inside(n, x + a, y + c) ? sq(x + a, y + c) : null; if (s && !rock(s)) out.push(s); } return out; }
  const one = hero.kind === 'k';
  for (const [a, c] of LINES[hero.kind]) {
    for (let k = 1; k < n; k++) {
      const nx = x + a * k, ny = y + c * k; if (!inside(n, nx, ny)) break;
      const s = sq(nx, ny); if (rock(s)) break;
      out.push(s);
      if (one || enemy(s) || star(s)) break;
    }
  }
  return out;
}

// ---------- Guerra dos Peões ----------
export type Race = { size: number; w: string[]; b: string[]; turn: 'w' | 'b' };
export const raceStart = (size: number, files: string): Race => ({ size, w: files.split('').map(f => f + 2), b: files.split('').map(f => f + (size - 1)), turn: 'w' });

export function raceMoves(r: Race, c: 'w' | 'b'): { from: string; to: string; cap: boolean }[] {
  const mine = c === 'w' ? r.w : r.b, theirs = c === 'w' ? r.b : r.w, d = c === 'w' ? 1 : -1;
  const out: { from: string; to: string; cap: boolean }[] = [];
  for (const p of mine) {
    const [x, y] = xy(p);
    if (!inside(r.size, x, y + d)) continue;
    const f = sq(x, y + d);
    if (!mine.includes(f) && !theirs.includes(f)) out.push({ from: p, to: f, cap: false });
    for (const dx of [-1, 1]) { if (!inside(r.size, x + dx, y + d)) continue; const s = sq(x + dx, y + d); if (theirs.includes(s)) out.push({ from: p, to: s, cap: true }); }
  }
  return out;
}
export function racePlay(r: Race, m: { from: string; to: string }): Race {
  const w = r.turn === 'w';
  const mine = (w ? r.w : r.b).map(p => (p === m.from ? m.to : p));
  const theirs = (w ? r.b : r.w).filter(p => p !== m.to);
  return { size: r.size, w: w ? mine : theirs, b: w ? theirs : mine, turn: w ? 'b' : 'w' };
}
/** Quem venceu: chegou ao outro lado, comeu todos ou deixou o outro sem lance. */
export function raceWinner(r: Race): 'w' | 'b' | null {
  if (r.w.some(p => xy(p)[1] === r.size - 1) || !r.b.length) return 'w';
  if (r.b.some(p => xy(p)[1] === 0) || !r.w.length) return 'b';
  if (!raceMoves(r, r.turn).length) return r.turn === 'w' ? 'b' : 'w';
  return null;
}
/** Adversário simples: ganha se puder, come se puder, avança peão sem ser comido, senão qualquer lance. */
export function raceBot(r: Race): { from: string; to: string } | null {
  const ms = raceMoves(r, 'b'); if (!ms.length) return null;
  const rnd = <T,>(a: T[]) => a[Math.floor(Math.random() * a.length)];
  const win = ms.find(m => xy(m.to)[1] === 0); if (win) return win;
  // Se um peão branco vai chegar no próximo lance, tenta comê-lo.
  const caps = ms.filter(m => m.cap);
  const danger = caps.filter(m => xy(m.to)[1] <= 2);
  if (danger.length) return rnd(danger);
  if (caps.length && Math.random() < 0.85) return rnd(caps);
  const attackedByW = new Set(r.w.flatMap(p => { const [x, y] = xy(p); return [-1, 1].filter(dx => inside(r.size, x + dx, y + 1)).map(dx => sq(x + dx, y + 1)); }));
  const safe = ms.filter(m => !m.cap && !attackedByW.has(m.to));
  if (safe.length) return rnd(safe);
  return rnd(ms);
}

/** Faz o lance do herói: pega estrela, come inimigo e, se for peão na última fileira, vira rainha. */
export function afterMove(b: Board, to: string): Board {
  const from = b.hero.at;
  const land = (bb: Board, s: string): Board => {
    const promote = bb.hero.kind === 'p' && xy(s)[1] === bb.size - 1;
    return { ...bb, hero: { kind: promote ? 'q' : bb.hero.kind, at: s }, stars: bb.stars.filter(x => x !== s), enemies: bb.enemies.filter(e => e.at !== s) };
  };
  let nb = land({ ...b, trap: null }, to);
  // Gelo: escorrega mais uma casa na mesma direção (o cavalo pula, não escorrega).
  if (b.ice?.includes(to) && b.hero.kind !== 'n') {
    const [x0, y0] = xy(from), [x1, y1] = xy(to);
    const nx = x1 + Math.sign(x1 - x0), ny = y1 + Math.sign(y1 - y0);
    const s = inside(b.size, nx, ny) ? sq(nx, ny) : null;
    const blocked = (c: string) => b.rocks.includes(c) || b.guards.some(g => g.at === c) || nb.enemies.some(e => e.at === c);
    if (s && !blocked(s) && !(nb.hero.kind === 'p' && x1 !== nx)) { nb = { ...land(nb, s), trap: { kind: 'ice', at: to, to: s } }; to = s; }
  }
  const pair = b.portals?.find(p => p.includes(to));
  if (pair) {
    const out = pair[0] === to ? pair[1] : pair[0];
    if (!nb.enemies.some(e => e.at === out)) { nb = { ...land(nb, out), trap: { kind: 'portal', at: to, to: out } }; to = out; }
  }
  if (b.holes?.includes(to)) {
    const back = b.start ?? from;
    nb = { ...nb, hero: { ...nb.hero, at: back }, trap: { kind: 'hole', at: to, to: back } };
  }
  return nb;
}

/** Primeiro lance do caminho mais curto para pegar tudo (usado pela dica da Faísca e pelo olhar do herói). */
export function bestStep(b: Board, maxDepth = 10): string | null {
  const key = (x: Board) => x.hero.kind + x.hero.at + '|' + x.stars.join() + '|' + x.enemies.map(e => e.at).join();
  type N = { b: Board; first: string };
  let frontier: N[] = [{ b, first: '' }]; const seen = new Set([key(b)]);
  for (let d = 0; d < maxDepth && frontier.length; d++) {
    const next: N[] = [];
    for (const n of frontier) for (const to of heroMoves(n.b)) {
      const nb = afterMove(n.b, to);
      if (nb.hero.kind === 'k' && danger(nb).has(nb.hero.at)) continue;
      const first = n.first || to;
      if (!nb.stars.length && !nb.enemies.length) return first;
      const k = key(nb); if (!seen.has(k)) { seen.add(k); next.push({ b: nb, first }); }
    }
    frontier = next;
  }
  return null;
}

// ---------- Mini-partidas (somando peças) ----------
// Sem rei e sem xeque: ganha quem levar um peão até o outro lado, capturar todas as peças do outro
// ou deixar o outro sem jogada. Se acabarem as jogadas (`limit` de cada lado), ganha quem tiver mais pontos.
export const VALUE: Record<Kind, number> = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 0 };
export type Battle = { size: number; w: Piece[]; b: Piece[]; turn: 'w' | 'b'; ply: number; pts: { w: number; b: number } };
export type BMove = { from: string; to: string; cap: Kind | null };
export const battleStart = (size: number, w: Piece[], b: Piece[]): Battle => ({ size, w: w.map(p => ({ ...p })), b: b.map(p => ({ ...p })), turn: 'w', ply: 0, pts: { w: 0, b: 0 } });

export function battleMoves(g: Battle, c: 'w' | 'b'): BMove[] {
  const mine = c === 'w' ? g.w : g.b, theirs = c === 'w' ? g.b : g.w, n = g.size, d = c === 'w' ? 1 : -1;
  const own = new Set(mine.map(p => p.at)); const enemy = new Map(theirs.map(p => [p.at, p.kind] as const));
  const out: BMove[] = [];
  for (const p of mine) {
    const [x, y] = xy(p.at);
    if (p.kind === 'p') {
      if (inside(n, x, y + d)) { const f = sq(x, y + d); if (!own.has(f) && !enemy.has(f)) out.push({ from: p.at, to: f, cap: null }); }
      for (const dx of [-1, 1]) { if (!inside(n, x + dx, y + d)) continue; const s = sq(x + dx, y + d); if (enemy.has(s)) out.push({ from: p.at, to: s, cap: enemy.get(s)! }); }
      continue;
    }
    for (const s of attacks(p, c, n, s2 => own.has(s2) || enemy.has(s2))) if (!own.has(s)) out.push({ from: p.at, to: s, cap: enemy.get(s) ?? null });
  }
  return out;
}
export function battlePlay(g: Battle, m: BMove): Battle {
  const w = g.turn === 'w';
  const mine = (w ? g.w : g.b).map(p => (p.at === m.from ? { ...p, at: m.to } : p));
  const theirs = (w ? g.b : g.w).filter(p => p.at !== m.to);
  const pts = { ...g.pts }; if (m.cap) pts[g.turn] += VALUE[m.cap];
  return { size: g.size, w: w ? mine : theirs, b: w ? theirs : mine, turn: w ? 'b' : 'w', ply: g.ply + 1, pts };
}
/** Quem venceu ('d' = empate nos pontos). `limit` = jogadas de cada lado. */
export function battleWinner(g: Battle, limit: number): 'w' | 'b' | 'd' | null {
  if (g.w.some(p => p.kind === 'p' && xy(p.at)[1] === g.size - 1) || !g.b.length) return 'w';
  if (g.b.some(p => p.kind === 'p' && xy(p.at)[1] === 0) || !g.w.length) return 'b';
  if (!battleMoves(g, g.turn).length) return g.turn === 'w' ? 'b' : 'w';
  if (g.ply >= limit * 2) return g.pts.w > g.pts.b ? 'w' : g.pts.b > g.pts.w ? 'b' : 'd';
  return null;
}
/** Placar do ponto de vista das pretas: pontos, peças no tabuleiro e peões avançando. */
function battleEval(g: Battle, limit: number): number {
  const win = battleWinner(g, limit);
  if (win === 'b') return 1000; if (win === 'w') return -1000; if (win === 'd') return 0;
  const mat = (ps: Piece[]) => ps.reduce((a, p) => a + VALUE[p.kind], 0);
  const adv = (ps: Piece[], c: 'w' | 'b') => ps.filter(p => p.kind === 'p').reduce((a, p) => a + (c === 'w' ? xy(p.at)[1] : g.size - 1 - xy(p.at)[1]), 0);
  return (mat(g.b) - mat(g.w)) * 10 + (adv(g.b, 'b') - adv(g.w, 'w')) * 1.5 + (g.pts.b - g.pts.w) * 2;
}
/** Adversário das mini-partidas: olha a própria jogada e a resposta da criança, e às vezes se distrai
 *  (`slip` = chance de jogar uma jogada qualquer que não perca na hora), para a criança conseguir ganhar. */
export function battleBot(g: Battle, limit: number, slip = 0.5, rnd = Math.random): BMove | null {
  const ms = battleMoves(g, 'b'); if (!ms.length) return null;
  const scored = ms.map(m => {
    const a = battlePlay(g, m);
    if (battleWinner(a, limit) === 'b') return { m, s: 2000 };
    const replies = battleMoves(a, 'w');
    let worst = battleEval(a, limit);
    for (const r of replies) worst = Math.min(worst, battleEval(battlePlay(a, r), limit));
    return { m, s: worst + rnd() * 3 };
  }).sort((x, y) => y.s - x.s);
  if (scored[0].s < 1000 && rnd() < slip) {
    const ok = scored.filter(x => x.s > -500);
    if (ok.length) return ok[Math.floor(rnd() * ok.length)].m;
  }
  return scored[0].m;
}

/** Tipos das peças de `by` que atacam a casa `at` (peão ataca na diagonal, linhas param em qualquer peça). */
export function attackersOf(g: Battle, at: string, by: 'w' | 'b'): Kind[] {
  const occ = new Set([...g.w, ...g.b].map(p => p.at));
  return (by === 'w' ? g.w : g.b).filter(p => p.at !== at && attacks(p, by, g.size, s => occ.has(s)).includes(at)).map(p => p.kind);
}
/** Quanto a cor `c` perde se o outro capturar a peça da casa `at` (0 = segura ou troca justa). */
export function lossAt(g: Battle, at: string, c: 'w' | 'b'): { loss: number; by: Kind | null } {
  const p = (c === 'w' ? g.w : g.b).find(x => x.at === at); if (!p) return { loss: 0, by: null };
  const att = attackersOf(g, at, c === 'w' ? 'b' : 'w'); if (!att.length) return { loss: 0, by: null };
  const by = att.reduce((a, k) => (VALUE[k] < VALUE[a] ? k : a));
  const defended = attackersOf(g, at, c).length > 0;
  const loss = defended ? Math.max(0, VALUE[p.kind] - VALUE[by]) : VALUE[p.kind];
  return { loss, by: loss ? by : null };
}
/** Jogada arriscada: depois dela, o outro captura e a criança sai perdendo pontos (já descontando o que ela capturou). */
export function riskyMove(g: Battle, m: BMove): boolean {
  const a = battlePlay(g, m);
  if (battleWinner(a, Infinity) === g.turn) return false;
  return lossAt(a, m.to, g.turn).loss > (m.cap ? VALUE[m.cap] : 0);
}
/** O aviso da Faísca depois da jogada: a peça que ficou em perigo (a que mexeu ou outra que ficou desprotegida). */
export function warnAfter(g: Battle, m: BMove): { at: string; kind: Kind; by: Kind } | null {
  const c = g.turn, a = battlePlay(g, m);
  if (battleWinner(a, Infinity) === c) return null;
  const gain = m.cap ? VALUE[m.cap] : 0;
  let worst: { at: string; kind: Kind; by: Kind; loss: number } | null = null;
  for (const p of c === 'w' ? a.w : a.b) {
    const { loss, by } = lossAt(a, p.at, c);
    if (!by || loss <= gain) continue;
    // Peça que já estava em perigo antes da jogada não é culpa desta jogada.
    if (p.at !== m.to && lossAt(g, p.at, c).loss >= loss) continue;
    if (!worst || loss > worst.loss) worst = { at: p.at, kind: p.kind, by, loss };
  }
  return worst ? { at: worst.at, kind: worst.kind, by: worst.by } : null;
}
