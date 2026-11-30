import { useCallback } from 'react';
import { useStore } from './store';

/** Contadores de estudo por dia (chave AAAA-MM-DD, horário local). */
export type DayLog = { puzzles?: number; puzzlesOk?: number; tactics?: number; tacticsOk?: number; tests?: number; testQ?: number; testOk?: number; lessons?: number; botGames?: number; reviews?: number; endgames?: number; endgamesWon?: number };
export type Activity = Record<string, DayLog>;
export type TestResult = { at: number; lessonId: string | null; score: number; total: number };
export type BotResult = { at: number; level: number; result: 'win' | 'loss' | 'draw'; color: 'w' | 'b'; coach?: boolean; blunders?: number; moves?: number };

export const dayKey = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

export function useLog() {
  const { getJSON, setJSON } = useStore();
  return useCallback((add: DayLog) => {
    const act = getJSON<Activity>('activity', {});
    const k = dayKey(); const cur = { ...(act[k] || {}) } as any;
    for (const [f, v] of Object.entries(add)) cur[f] = (cur[f] || 0) + (v as number);
    setJSON('activity', { ...act, [k]: cur });
  }, [getJSON, setJSON]);
}

export function dayTotal(d?: DayLog) {
  if (!d) return 0;
  return (d.puzzles || 0) + (d.tactics || 0) + (d.testQ || 0) + (d.lessons || 0) * 3 + (d.botGames || 0) * 3 + (d.reviews || 0) * 3 + (d.endgames || 0) * 2;
}

/** Dias seguidos com estudo, contando hoje (ou ontem, se hoje ainda não teve). */
export function streak(act: Activity): number {
  let n = 0; const d = new Date();
  if (!dayTotal(act[dayKey(d)])) d.setDate(d.getDate() - 1);
  while (dayTotal(act[dayKey(d)]) > 0) { n++; d.setDate(d.getDate() - 1); }
  return n;
}
