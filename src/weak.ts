// Pontos fracos: junta o desempenho nas táticas do Lichess (por tema) com os motivos dos seus erros nas partidas.
import { useMemo } from 'react';
import { explain } from './chess/explain';
import { parseGame, sideOf } from './chess/game';
import { buildReview } from './chess/review';
import { THEMES } from './plan';
import { useStore } from './store';

export type TacStats = Record<string, { n: number; ok: number }>;
export type Weak = { key: string; label: string; n: number; ok: number; games: number; score: number };

// Temas que fazem sentido como "ponto fraco" (abertura, final e mistura ficam de fora).
const CANDIDATES = THEMES.filter(t => !['mix', 'opening', 'endgame'].includes(t.key));

/** Lê a explicação de um erro seu e diz que tema tático ele envolveu. */
export function motifOf(text: string): string | null {
  if (/garfo/i.test(text)) return 'fork';
  const m = text.match(/xeque-mate em (\d+)/i);
  if (m) return +m[1] <= 1 ? 'mateIn1' : +m[1] === 2 ? 'mateIn2' : 'mateIn3';
  if (/sem defesa/i.test(text)) return 'hangingPiece';
  return null;
}

export function recordTactic(stats: TacStats, themes: string[], ok: boolean): TacStats {
  const n = { ...stats };
  for (const k of themes) if (CANDIDATES.some(c => c.key === k)) { const o = n[k] ?? { n: 0, ok: 0 }; n[k] = { n: o.n + 1, ok: o.ok + (ok ? 1 : 0) }; }
  return n;
}

export function useWeakThemes(): Weak[] {
  const { games, settings, getAnalysis, analysisVersion, getJSON } = useStore();
  const stats = getJSON<TacStats>('tacticStats', {});
  const fromGames = useMemo(() => {
    const cnt: Record<string, number> = {};
    for (const g of games.slice(0, 60)) {
      const side = sideOf(g, settings.user); const an = getAnalysis(g.id); if (!side || !an) continue;
      const p = parseGame(g); if (!p) continue;
      const r = buildReview(p, an);
      r.moves.forEach((m, i) => {
        if (m.color !== side || !['mistake', 'blunder', 'miss'].includes(m.cls)) return;
        try { const k = motifOf(explain(p, r, i).body); if (k) cnt[k] = (cnt[k] ?? 0) + 1; } catch {}
      });
    }
    return cnt;
  }, [games, settings.user, analysisVersion]);

  return useMemo(() => {
    const out: Weak[] = CANDIDATES.map(c => {
      const s = stats[c.key] ?? { n: 0, ok: 0 }; const gm = fromGames[c.key] ?? 0;
      // Taxa de erro com suavização (2 tentativas imaginárias, 1 acerto) + peso dos erros nas partidas.
      const miss = 1 - (s.ok + 1) / (s.n + 2);
      return { key: c.key, label: c.label, n: s.n, ok: s.ok, games: gm, score: miss + Math.min(0.4, gm * 0.08) };
    }).filter(w => w.n >= 3 || w.games >= 1);
    return out.sort((a, b) => b.score - a.score);
  }, [stats, fromGames]);
}
