import { Chess, Move } from 'chess.js';
import { LESSONS, Lesson } from '../data/lessons';

export type Line = { sans: string[]; fens: string[]; moves: Move[]; com: string[] };
const cache = new Map<string, Line>();

export function lineOf(txt: string, com: string[]): Line {
  const k = txt; const hit = cache.get(k); if (hit) return hit;
  const c = new Chess(); const sans: string[] = []; const fens = [c.fen()]; const moves: Move[] = [];
  for (const tok of txt.replace(/\d+\.(\.\.)?/g, ' ').split(/\s+/).filter(Boolean)) {
    let m: Move; try { m = c.move(tok); } catch { break; }
    sans.push(m.san); moves.push(m); fens.push(c.fen());
  }
  const l = { sans, fens, moves, com }; cache.set(k, l); return l;
}
export const mainLine = (L: Lesson) => lineOf(L.linha, L.com);
export const trapLine = (L: Lesson) => (L.trap ? lineOf(L.trap.linha, L.trap.com) : null);
export const lessonById = (id: string) => LESSONS.find(l => l.id === id);

/** Qual lição a partida segue por mais tempo (mínimo de 4 lances). */
export function matchLesson(sans: string[]) {
  let best: { L: Lesson; k: number; trap: boolean } | null = null;
  for (const L of LESSONS) for (const trap of [false, true]) {
    const ln = trap ? trapLine(L) : mainLine(L); if (!ln) continue;
    let k = 0; while (k < ln.sans.length && k < sans.length && ln.sans[k] === sans[k]) k++;
    if (k >= 4 && (!best || k > best.k)) best = { L, k, trap };
  }
  return best;
}
