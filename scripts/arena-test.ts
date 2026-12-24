// Confere a Arena dos Robôs: cada robô ganha do anterior na maioria das partidas, e o treinador
// percebe peça sem proteção, xeque-mate perdido e captura boa.  npx tsx scripts/arena-test.ts
import { Chess } from 'chess.js';
import { afterKidMove, bookMove, botById, botMove, BotId, BOTS, Draw, DRAW_TIP, drawReason, drawSlip, drawText, freeCapture, nextTrainLevel, points, PREP, TRAIN_MAX, trainBot, trainCfg } from '../src/kids/arena';
import { MENTORS, progressOf, stepOpen } from '../src/kids/mentors';
import { mentorComment } from '../src/kids/mentorTalk';
import { POS } from '../src/kids/masterGames';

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
// 5) Partidas reais (masterGames.ts): toda jogada aceita é legal; a última de cada sequência com # dá mate mesmo.
for (const [id, steps] of Object.entries(POS)) steps.forEach(([fen, acc], i) => {
  const c = new Chess(fen); const all = c.moves();
  check(acc.length > 0 && acc.every(x => all.includes(x)), `partida ${id}.${i}: jogada aceita ilegal`);
  for (const x of acc.filter(x => x.endsWith('#'))) { const t = new Chess(fen); t.move(x); check(t.isCheckmate(), `partida ${id}.${i}: ${x} não é mate`); }
});
// 6) Aberturas dos mestres: o robô responde 1.e4 com a abertura dele.
{
  const after = (line: string) => { const c = new Chess(); line.split(' ').forEach(m => c.move(m)); return c.fen(); };
  check(bookMove(after('e4'), 'fischer', () => 0)?.san === 'c5', 'Fischer responde 1.e4 com a Siciliana');
  check(bookMove(after('e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3'), 'kasparov', () => 0)?.san === 'a6', 'Kasparov joga a Najdorf');
  check(bookMove(after('d4'), 'judit', () => 0)?.san === 'Nf6', 'Judit responde 1.d4 com Cf6');
  check(bookMove(after('e4'), 'magnus', () => 0)?.san === 'e5', 'Magnus responde 1.e4 com e5');
  check(!bookMove(after('e4'), 'bop'), 'robôs comuns não têm livro');
  const m = botMove(after('e4'), 'mequinho', rnd) as any; check(m?.san === 'c5' && !!m.book, 'robô Mequinho usa o livro e diz o nome');
}
// 7) O mestre comenta do jeito dele.
{
  const start = new Chess();
  check(/dormindo/.test(mentorComment(start, 'kasparov', true)?.text ?? ''), 'Kasparov fala de tirar as peças de casa');
  // Cavalo branco em e5 atacado pelo peão d6: Mequinho e Fischer avisam (com seta, no treinador).
  const hang = new Chess('rnbqkb1r/ppp2ppp/3p1n2/4N3/8/8/PPPPPPPP/RNBQKB1R w KQkq - 0 4');
  const mq = mentorComment(hang, 'mequinho', true); check(/atacad/.test(mq?.text ?? '') && !!mq?.arrow, 'Mequinho avisa da peça atacada');
  check(/proteja/.test(mentorComment(hang, 'fischer', true)?.text ?? ''), 'Fischer avisa da peça solta');
  check(!mentorComment(hang, 'fischer', false)?.arrow, 'nos chefões o mestre não mostra a casa');
  check(/xeque/.test(mentorComment(new Chess('4k3/8/8/8/8/8/8/R3K3 w - - 0 1'), 'judit', true)?.text ?? ''), 'Judit procura os xeques');
  check(/troca|final|rei para o meio/.test(mentorComment(new Chess('4k3/8/8/8/8/8/8/R3K2Q w - - 0 1'), 'magnus', true)?.text ?? ''), 'Magnus fala de final/trocas');
  check(mentorComment(start, 'judit', true)?.by === 'judit', 'comentário marca quem fala');
}
// 8) Nível no caminho: desafio vencido = Mestre, mesmo com aulas novas por fazer; 3 passos = Aprendiz.
{
  check(progressOf({ mentor: 'judit', switched: true, path: { judit1: 3, judit2: 3, judit3: 3, judit4: 3, judit5: 3 }, belts: [] }).stage === 3, 'desafio vencido é Mestre');
  check(progressOf({ mentor: 'judit', switched: true, path: { judit1: 3, judit2: 3, judit3: 3 }, belts: [] }).stage === 1, '3 passos é Aprendiz');
  check(progressOf({ mentor: 'judit', switched: true, path: { judit1: 3, judit2: 3, judit3: 3, judit4: 3, judit6: 3, judit7: 3, judit8: 3 }, belts: [] }).stage === 2, 'sem o desafio no máximo Craque');
}
{
  const j = MENTORS.find(m => m.id === 'judit')!;
  check(stepOpen(j, { judit1: 3, judit2: 3, judit3: 3, judit4: 3, judit5: 3 }, j.path.length - 1), 'quem já venceu o desafio pode jogar de novo');
  check(!stepOpen(j, { judit1: 3 }, j.path.length - 1), 'desafio tranca sem as aulas');
}
// 9) Empate: cada motivo na língua da criança, e a pergunta antes só quando ela ia ganhar e tinha outra jogada.
{
  const after = (fen: string, line: string) => { const c = new Chess(fen); line.split(' ').forEach(m => c.move(m)); return c; };
  const why = (msg: string, c: Chess, d: Draw, slip: Draw | null) => { const f = c.fen(); check(drawReason(c) === d, `${msg}: motivo ${drawReason(c)}`); check(drawSlip(c) === slip, `${msg}: pergunta ${drawSlip(c)}`); check(c.fen() === f && drawReason(c) === d, `${msg}: a conferência mudou o tabuleiro`); };
  why('rei sem jogada', after('7k/8/8/6Q1/8/8/8/K7 w - - 0 1', 'Qg6'), 'preso', 'preso');
  why('50 jogadas, com peão para mexer', after('4k3/8/8/8/8/8/P7/R3K3 w - - 99 80', 'Kd1'), 'cinquenta', 'cinquenta');
  why('50 jogadas, sem saída', after('4k3/8/8/8/8/8/8/R3K3 w - - 99 80', 'Kd1'), 'cinquenta', null);
  why('sobrou só um cavalo', after('4k3/8/4p3/8/3N4/8/8/4K3 w - - 0 1', 'Nxe6'), 'pecas', null);
  why('peão virou cavalo', after('7k/P7/8/8/8/8/8/K7 w - - 0 1', 'a8=N'), 'pecas', 'pecas');
  const three = 'Kb1 Kg8 Ka1 Kh8 Kb1 Kg8 Ka1 Kh8'; // a posição do começo aparece três vezes, na vez das brancas
  why('repetição ganhando', after('7k/8/8/8/8/8/P7/KR6 w - - 0 1', 'Rb2 Kg8 Rb1 Kh8 Rb2 Kg8 Rb1 Kh8 Rb2'), 'repetiu', 'repetiu');
  why('repetição perdendo (o empate é bom)', after('q6k/8/8/8/8/8/P7/K7 w - - 0 1', three + ' Kb1'), 'repetiu', null);
  check(!drawReason(new Chess()) && !drawSlip(new Chess()), 'começo não é empate');
  for (const d of ['preso', 'repetiu', 'cinquenta', 'pecas'] as Draw[]) check(/empate/.test(drawText(d)) && !/lance|afogad/i.test(drawText(d) + DRAW_TIP[d]), 'texto do empate ' + d);
}
console.log(fails ? `${fails} problema(s)` : 'tudo certo');
process.exit(fails ? 1 : 0);
