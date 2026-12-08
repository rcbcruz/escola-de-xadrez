// Ajudantes das fases de tática: as jogadas certas são calculadas (nunca escritas à mão).
// Garfo = uma peça ataca duas peças valiosas ao mesmo tempo; cravada = a peça da frente não pode sair sem expor
// uma mais valiosa (ou o rei) atrás; ataque duplo = uma jogada ameaça duas peças soltas (ou dá xeque e ameaça uma).
import { Chess, Move, Square } from 'chess.js';
import { freeCapture } from './arena';

const V: Record<string, number> = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 100 };
const FILES = 'abcdefgh';
const at = (f: number, r: number) => (f >= 0 && f < 8 && r >= 0 && r < 8 ? FILES[f] + (r + 1) : null);

/** Casas que a peça de `sq` ataca (com o tabuleiro de `c`). */
export function attacked(c: Chess, sq: string): string[] {
  const p = c.get(sq as Square); if (!p) return [];
  const f = FILES.indexOf(sq[0]), r = +sq[1] - 1; const out: string[] = [];
  const ray = (df: number, dr: number, one = false) => { for (let k = 1; k < 8; k++) { const s = at(f + df * k, r + dr * k); if (!s) break; out.push(s); if (one || c.get(s as Square)) break; } };
  if (p.type === 'p') { const d = p.color === 'w' ? 1 : -1; for (const df of [-1, 1]) { const s = at(f + df, r + d); if (s) out.push(s); } }
  if (p.type === 'n') for (const [a, b] of [[1, 2], [2, 1], [2, -1], [1, -2], [-1, -2], [-2, -1], [-2, 1], [-1, 2]]) { const s = at(f + a, r + b); if (s) out.push(s); }
  if (p.type === 'b' || p.type === 'q') for (const [a, b] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) ray(a, b);
  if (p.type === 'r' || p.type === 'q') for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) ray(a, b);
  if (p.type === 'k') for (const a of [-1, 0, 1]) for (const b of [-1, 0, 1]) if (a || b) ray(a, b, true);
  return out;
}
/** A peça que acabou de jogar fica segura (o adversário não a captura de graça)? */
function safeAfter(c: Chess, m: Move) {
  const t = freeCapture(c);
  return !t || t.to !== m.to || t.gain < 2;
}
/** Peças do adversário (a cor da vez em `c`) atacadas pela peça de `sq`. */
const targets = (c: Chess, sq: string) => attacked(c, sq).map(s => ({ s, p: c.get(s as Square) })).filter(x => x.p && x.p.color === c.turn());
const defended = (c: Chess, s: string) => { const d = new Chess(c.fen()); const p = d.get(s as Square)!; d.remove(s as Square); d.put({ type: 'p', color: p.color === 'w' ? 'b' : 'w' } as any, s as Square); return d.isAttacked(s as Square, p.color); };

/** Garfo: depois da jogada, a peça ataca duas peças que valem mais que ela (ou o rei e uma peça), e fica segura. */
export function forkMoves(fen: string): string[] {
  const c = new Chess(fen);
  return c.moves({ verbose: true }).filter(m => {
    c.move(m);
    const mine = V[m.piece]; const ts = targets(c, m.to).filter(t => t.p!.type === 'k' || V[t.p!.type] > mine || (V[t.p!.type] >= 3 && !defended(c, t.s)));
    const ok = ts.length >= 2 && safeAfter(c, m);
    c.undo(); return ok;
  }).map(m => m.san);
}
/** Cravada: depois da jogada, numa linha da peça há uma peça adversária e, atrás dela, uma mais valiosa (ou o rei). */
export function pinMoves(fen: string): string[] {
  const c = new Chess(fen);
  return c.moves({ verbose: true }).filter(m => {
    if (!'brq'.includes(m.piece)) return false;
    c.move(m);
    let ok = false;
    const f = FILES.indexOf(m.to[0]), r = +m.to[1] - 1;
    const dirs = [...(m.piece !== 'r' ? [[1, 1], [1, -1], [-1, 1], [-1, -1]] : []), ...(m.piece !== 'b' ? [[1, 0], [-1, 0], [0, 1], [0, -1]] : [])];
    for (const [a, b] of dirs) {
      const seen: { type: string; color: string }[] = [];
      for (let k = 1; k < 8 && seen.length < 2; k++) { const s = at(f + a * k, r + b * k); if (!s) break; const p = c.get(s as Square); if (p) seen.push(p); }
      if (seen.length === 2 && seen.every(p => p.color === c.turn()) && seen[0].type !== 'k' && V[seen[1].type] > V[seen[0].type] && V[seen[0].type] >= 3) ok = true;
    }
    ok = ok && safeAfter(c, m) && !m.captured;
    c.undo(); return ok;
  }).map(m => m.san);
}
/** Ataque duplo: a jogada ameaça duas peças soltas (sem proteção) ou dá xeque e ameaça uma peça solta. */
export function doubleMoves(fen: string): string[] {
  const c = new Chess(fen);
  return c.moves({ verbose: true }).filter(m => {
    if (m.captured) return false;
    c.move(m);
    const ts = targets(c, m.to).filter(t => t.p!.type === 'k' || (V[t.p!.type] >= 3 && !defended(c, t.s)));
    const ok = ts.length >= 2 && safeAfter(c, m);
    c.undo(); return ok;
  }).map(m => m.san);
}
