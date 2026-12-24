// @ts-nocheck: script de Node, fora do app (os tipos do Node não estão no projeto)
// Mede a força dos níveis do Modo livre contra o Stockfish do próprio app com o rating limitado (UCI_Elo, de 1320 para cima)
// e contra o nível vizinho. Uso: npx tsx scripts/free-calibrar.ts 900:sf1320 1500:1300 [N=20 partidas] · AS=judit escolhe o jeito · 5/120/0.05 = profundidade/engano/tropeço.
import { ChildProcess, spawn } from 'node:child_process';
import { Chess, Move } from 'chess.js';
import type { Line } from '../src/chess/engine';
import { BotId, searchMove, styleOf, trainCfg } from '../src/kids/arena';
import { rng } from '../src/kids/daily';
import { chooseLine, ENGINE, FREE_LINES, jsMove, Rating } from '../src/kids/free';

class Engine {
  p: ChildProcess; buf = ''; on: ((l: string) => void) | null = null;
  constructor(opts: Record<string, string | number>) {
    this.p = spawn('node', ['public/engine/stockfish-19-lite-single.js']); this.p.stderr!.resume();
    this.p.stdout!.on('data', d => { this.buf += d; let i; while ((i = this.buf.indexOf('\n')) >= 0) { const l = this.buf.slice(0, i).trim(); this.buf = this.buf.slice(i + 1); this.on?.(l); } });
    this.send('uci'); for (const k in opts) this.send(`setoption name ${k} value ${opts[k]}`);
  }
  send(s: string) { this.p.stdin!.write(s + '\n'); }
  go(fen: string, depth: number): Promise<{ lines: Line[]; best: string }> {
    return new Promise(res => {
      const lines = new Map<number, Line>();
      this.on = l => {
        const m = l.match(/ depth (\d+) .*multipv (\d+) score (cp|mate) (-?\d+)(?! \w+bound).* pv (.*)$/);
        if (m) { const x: Line = { mp: +m[2], depth: +m[1], pv: m[5].split(' ') }; if (m[3] === 'cp') x.cp = +m[4]; else x.mate = +m[4]; lines.set(x.mp, x); }
        else if (l.startsWith('bestmove')) { this.on = null; res({ lines: [...lines.values()].sort((a, b) => a.mp - b.mp), best: l.split(' ')[1] }); }
      };
      this.send('position fen ' + fen); this.send('go depth ' + depth);
    });
  }
}
const N = +(process.env.N ?? 20), AS = (process.env.AS ?? 'treino') as BotId; const rnd = rng('calibrar' + (process.env.SEED ?? ''));
const full = new Engine({ MultiPV: FREE_LINES }), judge = new Engine({}); const limited = new Map<number, Engine>();
type Side = (fen: string) => Promise<{ from: string; to: string; promotion?: string } | null>;
const side = (who: string): Side => {
  if (who.startsWith('sf')) { const elo = +who.slice(2); if (!limited.has(elo)) limited.set(elo, new Engine({ UCI_LimitStrength: 'true', UCI_Elo: elo })); return async fen => { const b = (await limited.get(elo)!.go(fen, 10)).best; return { from: b.slice(0, 2), to: b.slice(2, 4), promotion: b[4] }; }; }
  if (who.startsWith('js')) { const cfg = trainCfg(+who.slice(2)); return async fen => searchMove(new Chess(fen), AS, cfg, styleOf(AS), rnd); } // "js8" = nível 8 do Torneio sem fim
  const [d, n, x] = who.split('/').map(Number); // "5/120/0.05" testa uma força nova
  const cfg = n ? { depth: d, noise: n, blunder: x } : ENGINE[+who as Rating];
  return cfg ? async fen => chooseLine(fen, AS, (await full.go(fen, cfg.depth)).lines, cfg, rnd) : async fen => jsMove(fen, AS, +who, rnd);
};
const OPEN = ['e4 e5', 'd4 d5', 'e4 c5', 'd4 Nf6', 'e4 e6', 'c4 e5', 'Nf3 d5', 'e4 c6'];
async function game(w: Side, b: Side, open: string): Promise<number> {
  const c = new Chess(); for (const s of open.split(' ')) c.move(s);
  while (!c.isGameOver() && c.history().length < 160) { const m = await (c.turn() === 'w' ? w : b)(c.fen()); if (!m) break; c.move(m as Move); }
  if (c.isCheckmate()) return c.turn() === 'b' ? 1 : 0; if (c.isGameOver()) return 0.5;
  const l = (await judge.go(c.fen(), 10)).lines[0]; const cp = (c.turn() === 'w' ? 1 : -1) * (l.mate != null ? Math.sign(l.mate) * 9999 : l.cp ?? 0); return cp > 250 ? 1 : cp < -250 ? 0 : 0.5;
}
(async () => {
  for (const pair of process.argv.slice(2)) {
    const [a, b] = pair.split(':'); let s = 0; const t = Date.now();
    for (let i = 0; i < N; i++) { const o = OPEN[(i >> 1) % OPEN.length]; s += i % 2 ? 1 - (await game(side(b), side(a), o)) : await game(side(a), side(b), o); }
    const p = Math.min(0.98, Math.max(0.02, s / N)); console.log(`${AS} ${a} x ${b}: ${s}/${N} (${Math.round(400 * Math.log10(p / (1 - p)))} pontos, ${((Date.now() - t) / 1000).toFixed(0)} s)`);
  }
  process.exit(0);
})();
