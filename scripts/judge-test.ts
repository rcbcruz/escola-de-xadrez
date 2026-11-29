import { setTransport, onEngineLine, evaluate } from '../src/chess/engine';
import { judgeMove } from '../src/chess/judge';
const S = require('stockfish/src/stockfish.asm.js'); const sf = S();
sf.onmessage = (l: any) => { if (typeof l === 'string') onEngineLine(l); };
setTransport(c => sf.postMessage(c));
(async () => {
  // Italiana: 1.e4 e5 2.Cf3 Cc6 3.Bc4 Cd4 — 4.Cxe5? cai na armadilha
  const fen = 'r1bqkbnr/pppp1ppp/8/4p3/2BnP3/5N2/PPPP1PPP/RNBQK2R w KQkq - 4 4';
  for (const m of ['Nxe5', 'Nxd4', 'O-O']) {
    const j = await judgeMove(fen, m, { ply: 6, depth: 11 });
    console.log(m, '→', j!.cls, '|', j!.ex.headline, '|', j!.ex.body);
  }
  // Peça pendurada: brancas jogam Bd5?? onde a dama pega
  const fen2 = 'rnbqkbnr/ppp2ppp/8/3pp3/4P3/5N2/PPPP1PPP/RNBQKB1R w KQkq - 0 3';
  const j2 = await judgeMove(fen2, 'Bb5+', { ply: 4, depth: 11 }); console.log('Bb5+ →', j2!.cls, '|', j2!.ex.body);
  const j3 = await judgeMove('r1bqkbnr/pppp1ppp/2n5/4p3/4P3/5N2/PPPP1PPP/RNBQKB1R w KQkq - 2 3', 'Bc4', { ply: 4, depth: 11 }); console.log('Bc4 →', j3!.cls, '|', j3!.ex.body);
  for (const [skill, depth] of [[0, 2], [11, 8], [20, 12]]) { const t = Date.now(); const r = await evaluate('r1bqkbnr/pppp1ppp/2n5/4p3/4P3/5N2/PPPP1PPP/RNBQKB1R w KQkq - 2 3', depth, 1, skill); console.log('skill', skill, 'depth', depth, '→', r.best, Date.now() - t, 'ms'); }
  process.exit(0);
})();
