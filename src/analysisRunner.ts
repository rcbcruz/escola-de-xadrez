import { Parsed } from './chess/game';
import { Analysis, analyzeGame } from './chess/review';

type Job = { id: string; i: number; n: number; fen: string; error?: string; done?: boolean };
let job: Job | null = null;
let stopFlag = false;
const subs = new Set<(j: Job | null) => void>();
const emit = () => subs.forEach(f => f(job ? { ...job } : null));

export function subscribe(f: (j: Job | null) => void) { subs.add(f); f(job ? { ...job } : null); return () => { subs.delete(f); }; }
export function currentJob() { return job; }
export function stopAnalysis() { stopFlag = true; }

export async function runAnalysis(p: Parsed, depth: number, save: (a: Analysis) => void) {
  if (job && !job.done && !job.error) { if (job.id === p.rec.id) return; stopFlag = true; await new Promise(r => setTimeout(r, 50)); }
  stopFlag = false;
  job = { id: p.rec.id, i: 0, n: p.fens.length, fen: p.fens[0] }; emit();
  try {
    const a = await analyzeGame(p, depth, (i, n) => { if (job) { job.i = i; job.n = n; job.fen = p.fens[Math.min(i, n - 1)]; emit(); } }, () => stopFlag);
    save(a);
    job = { ...job!, done: true }; emit();
  } catch (e: any) {
    job = { ...job!, error: e?.message === 'parado' ? 'Análise interrompida.' : 'O motor não respondeu. Confira a internet (o Stockfish é baixado na primeira vez) e tente de novo.' };
    emit();
  }
}
