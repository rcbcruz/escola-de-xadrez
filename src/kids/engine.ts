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
  const promote = b.hero.kind === 'p' && xy(to)[1] === b.size - 1;
  return { ...b, hero: { kind: promote ? 'q' : b.hero.kind, at: to }, stars: b.stars.filter(s => s !== to), enemies: b.enemies.filter(e => e.at !== to) };
}
