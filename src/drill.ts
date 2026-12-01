// Treino de abertura contra o bot: escolha de lances do adversário pelo livro, nota da sessão e domínio por abertura.
import { Chess } from 'chess.js';
import { bookInfo } from './chess/core';
import { lessonById, mainLine } from './chess/lessons';
import { Cls } from './theme';
import { OPENINGS } from './data/openings';
import { LESSONS } from './data/lessons';

export const DRILL_MOVES = 12; // lances seus por sessão (a fase de abertura)
export type DrillMove = { ply: number; san: string; book: boolean; cls: Cls | 'book'; best?: string; why?: string };
export type DrillSession = { at: number; mode: 'help' | 'solo'; score: number; bookDepth: number; name: string; errors: number; moves: DrillMove[] };

export const family = (id: string) => lessonById(id)!.en.split(':')[0];

/** Próximos lances do livro a partir de `sans`, com peso = quantas linhas conhecidas seguem por ali. */
export function bookNext(sans: string[], fam?: string): Map<string, number> {
  const key = sans.join(' '); const out = new Map<string, number>();
  for (const [, name, line] of OPENINGS) {
    if (fam && !name.includes(fam)) continue;
    if (key && !line.startsWith(key + ' ')) continue;
    const parts = line.split(' '); if (parts.length <= sans.length) continue;
    if (!key && fam === undefined) continue;
    const nx = parts[sans.length]; out.set(nx, (out.get(nx) ?? 0) + 1);
  }
  return out;
}
const pickWeighted = (m: Map<string, number>) => { const all = [...m.entries()]; const tot = all.reduce((a, [, w]) => a + w, 0); let r = Math.random() * tot; for (const [k, w] of all) { if ((r -= w) <= 0) return k; } return all[0]?.[0]; };

/** Lance do adversário enquanto ainda há teoria: segue a lição na maior parte das vezes, às vezes uma variante do livro. */
export function botBookMove(lessonId: string, sans: string[]): string | null {
  const ln = mainLine(lessonById(lessonId)!).sans;
  const onMain = sans.every((s, i) => ln[i] === s) && ln.length > sans.length;
  const fam = bookNext(sans, family(lessonId));
  if (onMain && (Math.random() < 0.65 || !fam.size)) return ln[sans.length];
  if (fam.size) return pickWeighted(fam);
  const any = bookNext(sans);
  if (any.size && Math.random() < 0.6) return pickWeighted(any);
  return null;
}
export const inBook = (sans: string[]) => (bookInfo(sans)?.depth ?? 0) >= sans.length;

/** Pontos por lance: teoria e lances bons valem 100; erros pesam mais. */
const PTS: Record<string, number> = { book: 100, brilliant: 100, great: 100, best: 100, excellent: 100, good: 85, inaccuracy: 55, mistake: 25, miss: 10, blunder: 0 };
export const scoreOf = (ms: DrillMove[]) => (ms.length ? Math.round(ms.reduce((a, m) => a + (PTS[m.cls] ?? 70), 0) / ms.length) : 0);
export const gradeOf = (s: number) => (s >= 90 ? 'Dominou' : s >= 75 ? 'Muito bom' : s >= 55 ? 'Precisa treinar' : 'Revise a lição');

/** Domínio da abertura (0 a 100): sessões sem ajuda valem mais; com ajuda contam menos. */
export function masteryOf(sessions: DrillSession[] | undefined): number | null {
  if (!sessions?.length) return null;
  const solo = sessions.filter(s => s.mode === 'solo').slice(-3);
  const help = sessions.filter(s => s.mode === 'help').slice(-3);
  const avg = (a: DrillSession[]) => a.reduce((x, s) => x + s.score, 0) / a.length;
  if (solo.length) return Math.round(avg(solo) * (solo.length >= 3 ? 1 : 0.85 + solo.length * 0.05));
  return Math.round(avg(help) * 0.6);
}
export const masteryLabel = (m: number | null) => (m == null ? 'Não treinada' : m >= 85 ? 'Dominada' : m >= 70 ? 'Boa' : m >= 40 ? 'Em treino' : 'Começando');
export const DRILLABLE = LESSONS.map(l => l.id);
