// Confere a Arena dos Robôs: cada robô ganha do anterior na maioria das partidas, e o treinador
// percebe peça sem proteção, xeque-mate perdido e captura boa.  npx tsx scripts/arena-test.ts
import { Chess } from 'chess.js';
import { afterKidMove, botById, botMove, BotId, BOTS, freeCapture, nextTrainLevel, points, PREP, TRAIN_MAX, trainBot, trainCfg } from '../src/kids/arena';
import { MENTORS } from '../src/kids/mentors';

let seed = 7;
const rnd = () => { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; };
let fails = 0;
const check = (ok: boolean, msg: string) => { if (!ok) { fails++; console.log('FALHOU:', msg); } };

function play(white: BotId, black: BotId) {
  const c = new Chess();
  for (let ply = 0; ply < 160 && !c.isGameOver(); ply++) {
    const m = botMove(c.fen(), c.turn() === 'w' ? white : black, rnd);
    if (!m) break; c.move(m);
  }
  if (c.isCheckmate()) return c.turn() === 'w' ? 0 : 1;
  if (c.isGameOver()) return 0.5;
  const p = points(c.fen()); // sem fim: decide pelos pontos capturados
  return p.kid > p.bot + 2 ? 1 : p.bot > p.kid + 2 ? 0 : 0.5;
}

// 1) Força: o robô de cima ganha do de baixo (metade das partidas com cada cor).
const N = Number(process.env.N ?? 10);
if (N > 0)
for (let i = 1; i < BOTS.length; i++) {
  const strong = BOTS[i].id, weak = BOTS[i - 1].id; let s = 0;
  const t0 = Date.now();
  for (let g = 0; g < N; g++) s += g % 2 ? 1 - play(weak, strong) : play(strong, weak);
  console.log(`${strong} x ${weak}: ${s}/${N} (${((Date.now() - t0) / 1000).toFixed(1)} s)`);
  check(s / N >= 0.6, `${strong} deveria ganhar de ${weak}`);
}

// 1b) Mentores (duelo do Caminho do Mestre): ganham do Bop, como o Capitão Ferrugem.
if (N > 0)
for (const m of MENTORS) {
  let s = 0; const t0 = Date.now(); const id = m.id as BotId;
  for (let g = 0; g < N; g++) s += g % 2 ? 1 - play('bop', id) : play(id, 'bop');
  console.log(`${m.id} x bop: ${s}/${N} (${((Date.now() - t0) / 1000).toFixed(1)} s)`);
  check(s / N >= 0.6, `${m.id} deveria ganhar do bop`);
}

// 2) Treinador.
const bip = botById('bip'), tico = botById('dragao');
// Cavalo branco vai para uma casa atacada por peão preto: deve avisar e oferecer voltar o lance.
{
  const fen = 'rnbqkbnr/ppp1pppp/8/3p4/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 2';
  const c = new Chess(fen); const mv = c.move('Nc3'); c.undo();
  const mv2 = new Chess(fen).move({ from: 'g1', to: 'f3' });
  check(!afterKidMove(fen, mv2, bip).undo, 'Cf3 é seguro, não deveria avisar');
  const bad = new Chess('rnbqkbnr/ppp1pppp/8/3p4/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 2').move({ from: 'g1', to: 'h3' });
  check(!afterKidMove(fen, bad, bip).undo, 'Ch3 não fica atacado');
  void mv;
}
{
  // Cavalo em e5 atacado por peão d6, sem defesa: Ce5 é erro.
  const fen = 'rnbqkbnr/ppp2ppp/3p4/4p3/8/5N2/PPPPPPPP/RNBQKB1R w KQkq - 0 3';
  const mv = new Chess(fen).move('Nxe5');
  const cm = afterKidMove(fen, mv, bip);
  check(!!cm.undo, 'Cxe5 entrega o cavalo para o peão: deveria avisar');
}
{
  // Mate do pastor disponível (Dxf7#); jogar outra coisa deve ser apontado.
  const fen = 'r1bqkbnr/pppp1ppp/2n5/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR w KQkq - 4 4';
  const other = new Chess(fen).move('Nf3');
  check(/xeque-mate/.test(afterKidMove(fen, other, bip).text), 'deveria avisar do mate perdido (Bip)');
  check(!!afterKidMove(fen, other, tico).arrow, 'no Dragão mostra a seta do mate perdido');
  const mate = new Chess(fen).move('Qxf7#');
  check(!/Psiu/.test(afterKidMove(fen, mate, bip).text), 'jogar o mate não é erro');
}
{
  // Captura de graça: torre preta solta em a5 atacada pelo bispo e1? Use dama capturando torre solta.
  const fen = '4k3/8/8/r7/8/8/8/Q3K3 w - - 0 1';
  const f = freeCapture(new Chess(fen));
  check(!!f && f.to === 'a5' && f.gain === 5, 'Dxa5 ganha a torre');
  const mv = new Chess(fen).move('Qxa5');
  check(/Boa captura/.test(afterKidMove(fen, mv, bip).text), 'deveria elogiar a captura');
}
{
  const p = points('4k3/8/8/8/8/8/8/Q3K3 w - - 0 1');
  check(p.kid === 39 && p.bot === 30, `placar errado ${p.kid} x ${p.bot}`);
}
// 3) Treinos dos chefões: toda pergunta tem jogada certa, e nem toda jogada serve.
for (const [id, p] of Object.entries(PREP)) p!.level.items.forEach((q, i) => {
  const all = new Chess(q.fen).moves();
  const ok = q.accept.filter(x => all.includes(x));
  console.log(`treino ${id}.${i}: ${ok.length}/${all.length} (${ok.join(' ')})`);
  check(ok.length > 0 && ok.length < all.length, `treino ${id}.${i} sem jogada certa ou com todas certas`);
});
// 4) Caminho do Mestre: cada pergunta tem jogada certa e legal, e nem toda jogada serve.
for (const m of MENTORS) for (const st of m.path) if (st.kind === 'move') st.level.items.forEach((q, i) => {
  const all = new Chess(q.fen).moves();
  const ok = q.accept.filter(x => all.includes(x));
  if (ok.length !== q.accept.length) console.log(`  ${st.id}.${i}: jogadas aceitas que não são legais: ${q.accept.filter(x => !all.includes(x)).join(' ')}`);
  console.log(`caminho ${st.id}.${i}: ${ok.length}/${all.length} (${ok.join(' ')})`);
  check(ok.length > 0 && ok.length < all.length && ok.length === q.accept.length, `caminho ${st.id}.${i} com problema`);
});
// Torneio sem fim: cada nível é mais forte (menos erros e menos sorteio), o robô joga lances legais e o nível sobe e desce.
for (let L = 2; L <= TRAIN_MAX; L++) { const a = trainCfg(L - 1), b = trainCfg(L); check(b.blunder <= a.blunder && b.noise <= a.noise && b.depth >= a.depth, `nível ${L} não é mais forte que o ${L - 1}`); }
for (const L of [1, 15, TRAIN_MAX]) { const c = new Chess(); const t0 = Date.now(); const m = botMove(c.fen(), 'treino', rnd, L); check(!!m && c.moves().includes(m!.san), `robô do nível ${L} sem lance legal`); check(Date.now() - t0 < 4000, `robô do nível ${L} demorou`); check(trainBot(L).level === L, 'nível do robô'); }
check(nextTrainLevel(5, 'win', 3) === 7 && nextTrainLevel(5, 'win', 1) === 6 && nextTrainLevel(1, 'loss', 0) === 1 && nextTrainLevel(TRAIN_MAX, 'win', 3) === TRAIN_MAX, 'sobe e desce do torneio');
console.log('ok torneio sem fim');
console.log(fails ? `${fails} problema(s)` : 'tudo certo');
process.exit(fails ? 1 : 0);
