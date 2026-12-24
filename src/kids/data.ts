// Conteúdo do setor Kids: personagens, mundos e fases. Tudo original (personagens próprios do rcpolgar).
import { moveItem } from './item';
import { Kind, Piece } from './engine';
import { doubleMoves, forkMoves, pinMoves } from './tactics';

export type Collect = { type: 'collect'; size: number; hero: Piece; stars?: string[]; enemies?: Piece[]; rocks?: string[]; guards?: Piece[]; holes?: string[]; portals?: [string, string][]; ice?: string[]; par: number };
export type Escape = { type: 'escape'; size: number; rounds: { hero: Piece; enemies: Piece[]; rocks?: string[] }[] };
export type RaceL = { type: 'race'; size: number; files: string };
export type Quiz = { type: 'quiz'; items: { fen: string; check: boolean }[] };
export type Mate = { type: 'mate'; fens: string[] };
export type MoveL = { type: 'move'; items: { fen: string; accept: string[]; ask: string; why: string; wrong?: string }[] };
export type Game = { type: 'game' };
/** Mini-partida somando peças (ver `battle*` em engine.ts): `limit` = jogadas de cada lado. */
export type BattleL = { type: 'battle'; size: number; w: Piece[]; b: Piece[]; limit: number };
export type Level = { id: string; name: string; say: string; tip: string; bonus?: boolean } & (Collect | Escape | RaceL | Quiz | Mate | MoveL | Game | BattleL);
export type World = { id: string; name: string; hero: Kind; char: string; color: string; intro: string[]; levels: Level[]; belt?: Belt; sticker: string;
  /** O herói, ao terminar o mundo da trilha: o que voltou ao lugar e quem chama agora (`script()` grava). */ outro?: string;
  /** Mundo extra: fora da trilha, abre depois da primeira partida completa (`LEAGUE_AFTER`). */ extra?: boolean;
  /** Mundo da Escola de Táticas (depois da trilha, um abre o outro). */ tactic?: boolean };
export type Belt = { name: string; color: string; ink: string; tip?: string; title: string };

// Registro de cada mundo terminado (eram as faixas; não aparecem mais na tela). `kid.belts` conta os mundos para o nível do mestre.
export const BELTS: Belt[] = [
  { name: 'Faixa branca', color: '#ffffff', ink: '#26324d', title: 'Primeiros passos' },
  { name: 'Faixa amarela', color: '#ffd25e', ink: '#26324d', title: 'Amiga da Torre' },
  { name: 'Faixa laranja', color: '#ff9a3d', ink: '#26324d', title: 'Exploradora da floresta' },
  { name: 'Faixa verde', color: '#3fbf7f', ink: '#ffffff', title: 'Saltadora do vale' },
  { name: 'Faixa azul', color: '#4f86ff', ink: '#ffffff', title: 'Guardiã do castelo' },
  { name: 'Faixa roxa', color: '#9b7fe0', ink: '#ffffff', title: 'Protetora do rei' },
  { name: 'Faixa vermelha', color: '#ff5a5a', ink: '#ffffff', title: 'Campeã da arena' },
  { name: 'Faixa marrom', color: '#9a6a44', ink: '#ffffff', title: 'Mestre das jogadas mágicas' },
  { name: 'Faixa preta', color: '#1d2233', ink: '#ffc93c', tip: '#ffc93c', title: 'Mestre do Reino do Xadrez' },
];

const e = (kind: Kind, at: string): Piece => ({ kind, at });

export const WORLDS: World[] = [
  {
    id: 'peao', name: 'Vila dos Peões', hero: 'p', char: 'Pepe, o Peão', color: '#7ac74f', sticker: 'Pepe corajoso',
    outro: 'A vila está arrumada! Mas a Teca ficou presa na torre. Vamos ajudar?',
    intro: ['O Vento Bagunça embaralhou a Vila dos Peões! Vamos começar nossa viagem por aqui.', 'Oi! Eu sou o Pepe, o Peão. Sou pequeno, mas muito corajoso!', 'Eu ando só para frente, uma casa de cada vez. No meu primeiro movimento, posso andar duas casas de uma vez!', 'E tem um segredo: para capturar, eu ando uma casa na diagonal, para frente. Capturar é tirar a peça do outro time do tabuleiro e ficar no lugar dela.', 'Cada peça vale pontos. Eu valho 1 ponto: sou o menor, mas se chegar do outro lado, eu ganho a Guerra dos Peões!'],
    levels: [
      { id: 'p1', name: 'Passo a passo', say: 'Pegue as estrelas andando para frente!', tip: 'O peão só anda para frente: toque na bolinha.', type: 'collect', size: 5, hero: e('p', 'c1'), stars: ['c2', 'c3', 'c4'], par: 3 },
      { id: 'p2', name: 'Capturar na diagonal', say: 'Os Uvinhas, as peças pretas, estão no caminho. Capture-os andando na diagonal!', tip: 'O peão captura uma casa na diagonal, para frente. Em linha reta ele não captura.', type: 'collect', size: 5, hero: e('p', 'b1'), stars: ['c3', 'd5'], enemies: [e('p', 'c2'), e('p', 'd4')], par: 4 },
      { id: 'p3', name: 'Guerra dos Peões', say: 'Leve um peão até o outro lado antes do adversário!', tip: 'Um peão bloqueado por outro não anda. Procure um caminho livre ou capture na diagonal!', type: 'race', size: 6, files: 'bcde' },
    ],
  },
  {
    id: 'torre', name: 'Torre Fortaleza', hero: 'r', char: 'Teca, a Torre', color: '#4fb3ff', sticker: 'Teca fortaleza',
    outro: 'A torre está firme outra vez! Mas a Bia se perdeu na floresta. Vamos ajudar?',
    intro: ['Socorro! O vento me deixou presa no alto da Torre Fortaleza! Você me ajuda?', 'Eu sou a Teca, a Torre! Eu ando reto: para frente, para trás e para os lados.', 'Posso andar quantas casas quiser, mas não passo por cima de outras peças.', 'Eu valho 5 pontos: bem mais que um peão!'],
    levels: [
      { id: 'r1', name: 'Linhas retas', say: 'Pegue as três estrelas!', tip: 'A torre anda reto, quantas casas quiser.', type: 'collect', size: 5, hero: e('r', 'a1'), stars: ['a4', 'd4', 'd1'], par: 3 },
      { id: 'r2', name: 'Desvie das pedras', say: 'As pedras bloqueiam o caminho. Dê a volta!', tip: 'A torre não passa por cima das pedras.', type: 'collect', size: 5, hero: e('r', 'a1'), stars: ['e1', 'a5', 'e5'], rocks: ['c1', 'c2', 'c4'], par: 3 },
      { id: 'r3', name: 'Torre caçadora', say: 'Capture todos os peões pretos!', tip: 'Quando captura, a torre para na casa da peça capturada.', type: 'collect', size: 6, hero: e('r', 'a1'), enemies: [e('p', 'a4'), e('p', 'f4'), e('p', 'f1'), e('p', 'b1')], par: 4 },
    ],
  },
  {
    id: 'bispo', name: 'Floresta do Bispo', hero: 'b', char: 'Bia, a Bispa', color: '#b07cff', sticker: 'Bia na floresta',
    outro: 'As árvores voltaram para o lugar! O Caco está chamando lá do vale. Vamos?',
    intro: ['Me perdi na Floresta do Bispo, onde as árvores crescem na diagonal!', 'Eu sou a Bia! Eu ando na diagonal, inclinada, como as linhas de um X.', 'Repare: eu fico sempre nas casas da mesma cor. Que mágica!', 'Eu valho 3 pontos, igual ao cavalo.'],
    levels: [
      { id: 'b1', name: 'Diagonais', say: 'Pegue as estrelas andando na diagonal!', tip: 'O bispo anda na diagonal, quantas casas quiser.', type: 'collect', size: 5, hero: e('b', 'c1'), stars: ['e3', 'c5', 'a3'], par: 3 },
      { id: 'b2', name: 'Bispo caçador', say: 'Capture os três peões!', tip: 'Olhe as diagonais de cada peão.', type: 'collect', size: 5, hero: e('b', 'a1'), enemies: [e('p', 'c3'), e('p', 'e1'), e('p', 'a5')], par: 3 },
      { id: 'b3', name: 'Fuja!', say: 'A Bia está sendo atacada! Leve-a para uma casa segura.', tip: 'Casa segura é a que a peça preta não alcança. Às vezes dá até para capturar quem está atacando!', type: 'escape', size: 5, rounds: [
        { hero: e('b', 'c3'), enemies: [e('r', 'c5')] },
        { hero: e('b', 'd4'), enemies: [e('n', 'b3')] },
        { hero: e('b', 'b2'), enemies: [e('q', 'd4')] },
      ] },
    ],
  },
  {
    id: 'cavalo', name: 'Vale do Cavalo', hero: 'n', char: 'Caco, o Cavalo', color: '#ff9a3d', sticker: 'Caco saltador',
    outro: 'As pontes de nuvem estão firmes! Mas o vento levou a Rita para longe. Vamos atrás dela?',
    intro: ['Upa! No Vale do Cavalo as pontes de nuvem têm forma de L. Vamos pular juntos?', 'Eu sou o Caco! Eu ando em forma de L: duas casas em linha reta e mais uma para o lado.', 'E sou a única peça que pode pular por cima das outras!', 'Eu valho 3 pontos, igual ao bispo.'],
    levels: [
      { id: 'n1', name: 'Pulo em L', say: 'Pule para pegar as estrelas!', tip: 'Duas casas em linha reta e uma para o lado: um L!', type: 'collect', size: 4, hero: e('n', 'a1'), stars: ['b3', 'd4', 'c2'], par: 3 },
      { id: 'n2', name: 'Cavalo caçador', say: 'Capture os quatro peões!', tip: 'Conte: duas e uma. Repare que o cavalo sempre muda a cor da casa.', type: 'collect', size: 5, hero: e('n', 'b1'), enemies: [e('p', 'c3'), e('p', 'e4'), e('p', 'd2'), e('p', 'b3')], par: 4 },
      { id: 'n3', name: 'Pula pedra', say: 'Pedras em volta? O Caco pula por cima!', tip: 'O cavalo é o único que pula outras peças e pedras.', type: 'collect', size: 5, hero: e('n', 'a1'), stars: ['c2', 'e3', 'd5'], rocks: ['a2', 'b2', 'b1'], par: 3 },
    ],
  },
  {
    id: 'rainha', name: 'Castelo da Rainha', hero: 'q', char: 'Rita, a Rainha', color: '#ff6b8a', sticker: 'Rainha Rita',
    outro: 'Meu castelo está brilhando! Mas o Beto ficou com medo e se escondeu. Vamos falar com ele?',
    intro: ['O Vento Bagunça me soprou até o castelo nas nuvens. Que vista linda daqui!', 'Eu sou a Rita, a Rainha! Sou a peça mais forte do tabuleiro.', 'Eu ando reto como a torre e na diagonal como o bispo. Quantas casas quiser!', 'Eu valho 9 pontos! Cuide bem de mim.'],
    levels: [
      { id: 'q1', name: 'Rainha poderosa', say: 'Pegue as estrelas!', tip: 'A rainha anda reto e na diagonal.', type: 'collect', size: 6, hero: e('q', 'd1'), stars: ['d6', 'a3', 'f3'], par: 3 },
      { id: 'q2', name: 'Banquete', say: 'Capture todos os peões!', tip: 'Procure um caminho em que cada jogada captura um peão.', type: 'collect', size: 6, hero: e('q', 'a1'), enemies: [e('p', 'c3'), e('p', 'c6'), e('p', 'f6'), e('p', 'f1')], par: 4 },
      { id: 'q3', name: 'Fuja, rainha!', say: 'A rainha é valiosa: leve-a para longe do perigo!', tip: 'Antes de mexer, veja onde a peça preta ataca.', type: 'escape', size: 6, rounds: [
        { hero: e('q', 'd4'), enemies: [e('n', 'f5')] },
        { hero: e('q', 'c3'), enemies: [e('p', 'd4'), e('p', 'b5')] },
        { hero: e('q', 'e2'), enemies: [e('b', 'b5')] },
      ] },
    ],
  },
  {
    id: 'rei', name: 'Trono do Rei', hero: 'k', char: 'Beto, o Rei', color: '#ffd25e', sticker: 'Rei Beto',
    outro: 'Perdi o medo do vento! E agora todos sabem andar. Vamos jogar uma partida de verdade?',
    intro: ['Fiquei com tanto medo do vento que me escondi no trono... Me ajuda a sair?', 'Eu sou o Beto, o Rei! Eu ando só uma casinha, para qualquer lado.', 'Eu sou a peça mais importante: nunca posso ficar numa casa atacada.', 'Quando um rei é atacado, chamamos de XEQUE!', 'E quando ele está em xeque e não tem como escapar, é XEQUE-MATE: acabou o jogo!', 'Por isso eu não tenho pontos: eu valho o jogo inteiro.'],
    levels: [
      { id: 'k1', name: 'Um passinho', say: 'Pegue as estrelas, uma casa de cada vez!', tip: 'O rei anda uma casa para qualquer lado.', type: 'collect', size: 5, hero: e('k', 'c1'), stars: ['c2', 'd3', 'e3'], par: 3 },
      { id: 'k2', name: 'Rei cuidadoso', say: 'A torre preta vigia a linha dela. Não pise onde ela ataca!', tip: 'A pedra protege uma casa da torre. Procure o caminho seguro.', type: 'collect', size: 5, hero: e('k', 'a1'), stars: ['b2', 'a4', 'c5'], rocks: ['b3'], guards: [e('r', 'e3')], par: 5 },
      { id: 'k3', name: 'Xeque ou não?', say: 'O rei branco está sendo atacado? Responda!', tip: 'Siga as linhas de cada peça preta até o rei.', type: 'quiz', items: [
        { fen: '4k3/8/8/8/8/8/8/r3K3 w - - 0 1', check: true },
        { fen: '4k3/8/8/8/8/8/4p3/4K3 w - - 0 1', check: false },
        { fen: '4k3/8/8/8/1b6/8/8/4K3 w - - 0 1', check: true },
        { fen: '4k3/4r3/8/8/8/8/4P3/4K3 w - - 0 1', check: false },
        { fen: '4k3/8/8/8/8/3n4/8/4K3 w - - 0 1', check: true },
        { fen: '4k3/8/8/8/8/4n3/8/4K3 w - - 0 1', check: false },
      ] },
    ],
  },
  {
    id: 'mate', extra: true, name: 'Arena do Xeque-mate', hero: 'q', char: 'Todos juntos', color: '#3fbf7f', sticker: 'Campeões da arena',
    intro: ['Os Uvinhas desafiaram a turma na Arena! Vamos mostrar tudo o que aprendemos?', 'Chegou a hora de ganhar a partida!', 'XEQUE-MATE é quando o rei está atacado e não tem como escapar.', 'Encontre a jogada que dá xeque-mate de uma vez!'],
    levels: [
      { id: 'm1', name: 'Primeiros mates', say: 'Dê xeque-mate em uma jogada!', tip: 'Ataque o rei de um jeito que ele não tenha casa para fugir.', type: 'mate', fens: ['6k1/5ppp/8/8/8/8/8/R5K1 w - - 0 1', '7k/8/6K1/8/8/8/8/Q7 w - - 0 1', 'k7/1R6/2K5/8/8/8/8/7R w - - 0 1'] },
      { id: 'm2', name: 'Mates famosos', say: 'Mais três mates! Esses são clássicos.', tip: 'Olhe as casas em volta do rei preto: quais estão livres?', type: 'mate', fens: ['6k1/5ppp/8/8/8/8/5PPP/3R2K1 w - - 0 1', 'r1bqkb1r/pppp1ppp/2n2n2/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR w KQkq - 4 4', '6rk/6pp/8/6N1/8/8/8/6K1 w - - 0 1'] },
      { id: 'm3', name: 'Prova da arena', say: 'A prova final! Três mates para terminar a arena.', tip: 'O seu rei também ajuda a prender o rei preto.', type: 'mate', fens: ['3k4/8/3K4/8/8/8/8/7R w - - 0 1', '4k3/8/4K3/8/8/8/8/7Q w - - 0 1', 'k7/pp6/8/8/8/8/8/K6R w - - 0 1'] },
    ],
  },
];

WORLDS.push(
  {
    id: 'especiais', extra: true, name: 'Jogadas Especiais', hero: 'p', char: 'Pepe e Beto', color: '#4fc6c0', sticker: 'Pepe coroado',
    intro: ['Chegamos à Ilha das Surpresas, onde moram as jogadas mágicas!', 'O xadrez tem três jogadas mágicas! Vamos aprender?', 'Promoção: quando o peão chega do outro lado, ele vira uma rainha!', 'Roque: o rei e a torre trocam de lugar numa jogada só, para o rei ficar protegido.', 'E o en passant: um jeito especial de um peão capturar outro peão que andou duas casas e parou ao lado dele.'],
    levels: [
      { id: 'e1', name: 'Promoção', say: 'Leve o Pepe até o outro lado: ele vira rainha! Depois pegue as outras estrelas.', tip: 'Quando o peão chega na última fileira, vira rainha.', type: 'collect', size: 5, hero: e('p', 'c3'), stars: ['c5', 'e5', 'e1'], par: 4 },
      { id: 'e2', name: 'Roque', say: 'Faça o roque: o rei anda duas casas para o lado da torre.', tip: 'Mova o rei duas casas para o lado da torre. A torre passa para o outro lado do rei sozinha.', type: 'move', items: [
        { fen: 'r3k2r/pppq1ppp/2npbn2/2b1p3/2B1P3/2NPBN2/PPPQ1PPP/R3K2R w KQkq - 0 1', accept: ['O-O', 'O-O-O'], ask: 'Faça um roque!', why: 'O rei foi para perto do canto, protegido pelos peões, e a torre ficou ao lado dele.' },
        { fen: 'r3kb1r/pppqpppp/2n2n2/3p1b2/3P1B2/2N2N2/PPPQPPPP/R3KB1R w KQkq - 0 1', accept: ['O-O-O'], ask: 'Agora o roque grande, para o lado da rainha.', why: 'No roque grande o rei também anda só duas casas.' },
      ] },
      { id: 'e3', name: 'En passant', say: 'O peão preto andou duas casas e parou ao lado do seu. Capture en passant!', tip: 'Seu peão captura na diagonal, indo para a casa por onde o peão preto passou.', type: 'move', items: [
        { fen: 'rnbqkbnr/ppp1p1pp/8/3pPp2/8/8/PPPP1PPP/RNBQKBNR w KQkq f6 0 3', accept: ['exf6'], ask: 'O peão preto andou duas casas e parou ao lado do seu. Capture en passant!', why: 'Seu peão capturou na diagonal, e o peão preto saiu do tabuleiro.' },
        { fen: 'rnbqkbnr/pp2pppp/8/2ppP3/8/8/PPPP1PPP/RNBQKBNR w KQkq d6 0 3', accept: ['exd6'], ask: 'De novo! Agora do outro lado.', why: 'O en passant só vale na jogada logo depois que o peão anda duas casas.' },
      ] },
    ],
  },
  {
    id: 'amigo', name: 'Partida completa', hero: 'k', char: 'Robô Amigo', color: '#8e9bff', sticker: 'Primeira partida',
    outro: 'Que partida! O reino está todo arrumado. A Festa da Coroação vai começar!',
    intro: ['Chegou o Grande Torneio da Festa da Coroação! O reino inteiro veio assistir.', 'Você já conhece todas as peças e quanto cada uma vale. Hora de jogar uma partida de verdade!', 'O Robô Amigo joga com calma e às vezes erra. Ganhe dando xeque-mate!', 'Se precisar, toque em Dica.'],
    levels: [{ id: 'g1', name: 'Partida de verdade', say: 'Você joga com as brancas. Boa partida!', tip: 'Proteja suas peças e procure xeques, capturas e ameaças.', type: 'game' }],
  },
);


/** Personagens que a criança pode escolher como avatar. */
export const AVATARS: { kind: Kind; name: string; color: string }[] = [
  { kind: 'p', name: 'Pepe', color: '#7ac74f' }, { kind: 'r', name: 'Teca', color: '#4fb3ff' }, { kind: 'b', name: 'Bia', color: '#b07cff' },
  { kind: 'n', name: 'Caco', color: '#ff9a3d' }, { kind: 'q', name: 'Rita', color: '#ff6b8a' }, { kind: 'k', name: 'Beto', color: '#ffd25e' },
];

export const TIPS_FOR_PARENTS: Record<string, string> = {
  peao: 'Jogue a Guerra dos Peões num tabuleiro de verdade: só peões, quem chegar primeiro ao outro lado ganha.',
  torre: 'Peça para a criança mostrar com o dedo até onde a torre consegue ir. Esconda uma moeda e veja se a torre "alcança".',
  bispo: 'Pergunte: "por que o bispo nunca muda de cor?" Deixe a criança descobrir.',
  cavalo: 'Brinque de "pular em L" no chão da casa, com quadrados de fita crepe.',
  rainha: 'Reforce: a rainha é valiosa. Antes de mexer, perguntem juntos "ela vai ficar segura lá?".',
  rei: 'Jogue "xeque ou não?" com peças reais: monte uma posição e a criança responde.',
  mate: 'Jogue partidas curtas só com rei e torre contra rei, ajudando a criança a dar o mate.',
};

// Fases bônus com armadilhas (não travam o próximo mundo): buraco (volta para a saída), portal (sai no outro) e gelo (escorrega mais uma casa).
const world = (id: string) => WORLDS.find(w => w.id === id)!;
world('torre').levels.push({ id: 'r4', bonus: true, name: 'Cuidado, buraco!', say: 'Pegue as estrelas, mas não pare nos buracos!', tip: 'A torre pode passar por cima do buraco. Só cai quem para nele.', type: 'collect', size: 5, hero: e('r', 'a1'), stars: ['c3', 'e5', 'a5'], holes: ['c1', 'a3', 'e3', 'c5'], par: 5 });
world('bispo').levels.push({ id: 'b4', bonus: true, name: 'Escorregador', say: 'O gelo faz a Bia escorregar mais uma casa. Pegue as estrelas!', tip: 'Antes de pisar no gelo, olhe para onde ela vai escorregar.', type: 'collect', size: 5, hero: e('b', 'c1'), stars: ['b4', 'a1', 'b2'], ice: ['d5', 'd1', 'c5'], holes: ['c3', 'a5'], par: 5 });
world('cavalo').levels.push({ id: 'n4', bonus: true, name: 'Portal mágico', say: 'Entrou num portal, sai no outro! Use isso para chegar mais rápido.', tip: 'Os dois portais roxos são ligados. Pare em um e o Caco aparece no outro.', type: 'collect', size: 5, hero: e('n', 'a1'), stars: ['c3', 'b3', 'a5'], portals: [['a4', 'c4']], par: 4 });

// Fases novas (dezembro de 2026): cada mundo passou de 3 para 6 fases, com revisão e variações.
const NEW_LEVELS: Record<string, Level[]> = {
  peao: [
    { id: 'p4', name: 'Dois passinhos', say: 'No primeiro passo, o peão pode andar duas casas. Economize uma jogada!', tip: 'Na primeira vez que o peão anda, ele pode pular duas casas para frente.', type: 'collect', size: 6, hero: e('p', 'c1'), stars: ['c3', 'c6'], par: 4 },
    { id: 'p5', name: 'Zigue-zague', say: 'Capture para um lado e para o outro até a estrela!', tip: 'O peão captura na diagonal, para a esquerda ou para a direita.', type: 'collect', size: 5, hero: e('p', 'b1'), stars: ['c5'], enemies: [e('p', 'c2'), e('p', 'b3'), e('p', 'c4')], par: 4 },
    { id: 'p6', name: 'Caminho bloqueado', say: 'Uma pedra bloqueia o caminho! Capture para trocar de coluna.', tip: 'O peão não anda por cima de pedras. Capturar na diagonal muda o peão de coluna.', type: 'collect', size: 5, hero: e('p', 'd1'), stars: ['e5'], enemies: [e('p', 'e3')], rocks: ['d3'], par: 4 },
  ],
  torre: [
    { id: 'r5', name: 'Labirinto', say: 'Encontre o caminho entre as pedras!', tip: 'Ande até o fim de uma linha livre e depois vire.', type: 'collect', size: 6, hero: e('r', 'a1'), stars: ['c6', 'c1', 'f1'], rocks: ['b1', 'b2', 'b3', 'b4', 'd6', 'd5', 'd4', 'd3'], par: 4 },
    { id: 'r6', name: 'Estrelas e peões', say: 'Capture os peões e pegue as estrelas!', tip: 'A torre para na estrela e na peça que captura.', type: 'collect', size: 6, hero: e('r', 'a1'), stars: ['f4', 'a6'], enemies: [e('p', 'd1'), e('p', 'd4')], par: 5 },
    { id: 'r7', name: 'Fuja, Teca!', say: 'A Teca está sendo atacada! Leve-a para uma casa segura.', tip: 'Veja todas as casas que a peça preta ataca antes de mexer.', type: 'escape', size: 6, rounds: [
      { hero: e('r', 'c3'), enemies: [e('b', 'e5')] },
      { hero: e('r', 'd4'), enemies: [e('n', 'c6')] },
      { hero: e('r', 'b2'), enemies: [e('q', 'e5')] },
    ] },
  ],
  bispo: [
    { id: 'b5', name: 'Sempre a mesma cor', say: 'As estrelas estão nas casas da cor da Bia. Pegue todas!', tip: 'O bispo nunca muda a cor da casa: ele só vai às casas da mesma cor.', type: 'collect', size: 5, hero: e('b', 'c1'), stars: ['e3', 'b4', 'e5'], par: 5 },
    { id: 'b6', name: 'Árvores no caminho', say: 'As pedras bloqueiam algumas diagonais. Dê a volta!', tip: 'O bispo não passa por cima das pedras. Procure outra diagonal.', type: 'collect', size: 6, hero: e('b', 'd1'), stars: ['a4', 'f5', 'c6'], rocks: ['e2', 'c4'], par: 4 },
    { id: 'b7', name: 'Caça na floresta', say: 'Capture os peões e pegue a estrela!', tip: 'Antes de mexer, olhe as duas diagonais de cada peão.', type: 'collect', size: 6, hero: e('b', 'c1'), stars: ['a5'], enemies: [e('p', 'e3'), e('p', 'b4'), e('p', 'f6')], par: 6 },
  ],
  cavalo: [
    { id: 'n5', name: 'Pertinho, mas longe', say: 'A estrela está do lado do Caco, mas ele precisa de várias jogadas!', tip: 'O cavalo não anda para a casa vizinha. Faça um caminho de L em L.', type: 'collect', size: 5, hero: e('n', 'a1'), stars: ['b1'], par: 3 },
    { id: 'n6', name: 'Grande salto', say: 'Capture os peões e pegue a estrela!', tip: 'Conte duas casas e uma para o lado a partir de cada peão.', type: 'collect', size: 6, hero: e('n', 'b1'), stars: ['f5'], enemies: [e('p', 'c3'), e('p', 'e4'), e('p', 'd6')], par: 4 },
    { id: 'n7', name: 'Fuja, Caco!', say: 'O Caco está sendo atacado! Pule para uma casa segura.', tip: 'O cavalo pula: ele não fica preso atrás das outras peças.', type: 'escape', size: 6, rounds: [
      { hero: e('n', 'c3'), enemies: [e('r', 'c6')] },
      { hero: e('n', 'd4'), enemies: [e('b', 'b6')] },
      { hero: e('n', 'e2'), enemies: [e('p', 'd3')] },
    ] },
  ],
  rainha: [
    { id: 'q4', name: 'Rainha no labirinto', say: 'Pedras por todo lado! Pegue as estrelas com poucas jogadas.', tip: 'A rainha anda reto e na diagonal: procure a linha livre.', type: 'collect', size: 6, hero: e('q', 'a1'), stars: ['f1', 'a6', 'f6'], rocks: ['c1', 'c2', 'c3', 'd4'], par: 3 },
    { id: 'q5', name: 'Rainha caçadora', say: 'Capture os quatro peões!', tip: 'A pedra no meio atrapalha: comece pelo lado livre.', type: 'collect', size: 6, hero: e('q', 'd1'), enemies: [e('p', 'd5'), e('p', 'b3'), e('p', 'f3'), e('p', 'a6')], rocks: ['d3'], par: 5 },
    { id: 'q6', name: 'Rainha esperta', say: 'Mais perigo! Leve a rainha para uma casa segura.', tip: 'Peões pretos capturam na diagonal, para baixo.', type: 'escape', size: 6, rounds: [
      { hero: e('q', 'b3'), enemies: [e('n', 'c5')] },
      { hero: e('q', 'e4'), enemies: [e('p', 'd5'), e('p', 'f5')] },
      { hero: e('q', 'c2'), enemies: [e('r', 'c6')] },
    ] },
  ],
  rei: [
    { id: 'k4', name: 'Rei capturador', say: 'O rei também captura! Mas só peças que ninguém protege.', tip: 'Um peão protegido por outro não pode ser capturado pelo rei.', type: 'collect', size: 5, hero: e('k', 'c1'), stars: ['c5'], enemies: [e('p', 'd3'), e('p', 'b4')], par: 5 },
    { id: 'k5', name: 'Saia do xeque!', say: 'O rei está em xeque! Leve-o para uma casa segura.', tip: 'Fugir na mesma linha da torre não adianta: ela continua atacando.', type: 'escape', size: 5, rounds: [
      { hero: e('k', 'c2'), enemies: [e('r', 'c5')] },
      { hero: e('k', 'd4'), enemies: [e('n', 'e6')] },
      { hero: e('k', 'b2'), enemies: [e('q', 'd4')] },
    ] },
    { id: 'k6', name: 'Xeque ou não? Parte 2', say: 'Mais desafios! O rei branco está sendo atacado?', tip: 'Uma peça no meio do caminho protege o rei.', type: 'quiz', items: [
      { fen: '4k3/8/8/8/8/8/3q4/4K3 w - - 0 1', check: true },
      { fen: '4k3/8/8/8/8/2b5/3P4/4K3 w - - 0 1', check: false },
      { fen: '4k3/8/8/8/7b/8/8/4K3 w - - 0 1', check: true },
      { fen: '4k3/8/8/8/8/8/5n2/4K3 w - - 0 1', check: false },
      { fen: '4k3/4r3/8/8/8/8/8/4K3 w - - 0 1', check: true },
      { fen: '4k3/8/8/8/8/5p2/8/4K3 w - - 0 1', check: false },
    ] },
  ],
  mate: [
    { id: 'm4', name: 'Rei e torre', say: 'O seu rei ajuda a torre. Dê xeque-mate!', tip: 'O rei branco prende o rei preto e a torre dá o xeque.', type: 'mate', fens: ['7k/8/6K1/8/8/8/8/R7 w - - 0 1', 'k7/8/1K6/8/8/8/8/7R w - - 0 1', '8/8/8/8/8/1K6/7R/k7 w - - 0 1'] },
    { id: 'm5', name: 'Mate do corredor', say: 'O rei preto está preso atrás dos próprios peões!', tip: 'Ataque a última fileira: os peões não deixam o rei fugir.', type: 'mate', fens: ['6k1/5ppp/8/8/8/8/8/4R1K1 w - - 0 1', '1k6/ppp5/8/8/8/8/8/3Q2K1 w - - 0 1', '6k1/5ppp/8/8/8/8/5PPP/1R4K1 w - - 0 1'] },
    { id: 'm6', name: 'Mates especiais', say: 'Cavalo, rainha e bispo também dão mates lindos!', tip: 'Procure xeques: às vezes a rainha precisa de uma peça que a proteja.', type: 'mate', fens: ['6rk/6pp/7N/8/8/8/8/6K1 w - - 0 1', 'k7/8/K7/8/8/8/8/1Q6 w - - 0 1', 'r1bqkbnr/ppp2ppp/2np4/4p3/2B1P3/5Q2/PPPP1PPP/RNB1K1NR w KQkq - 0 4'] },
  ],
  especiais: [
    { id: 'e4', name: 'Promoção com mate', say: 'Promova o peão e dê xeque-mate com a nova rainha!', tip: 'Escolha a rainha e veja se o rei preto ainda tem para onde fugir.', type: 'move', items: [
      { fen: '6k1/4P3/6K1/8/8/8/8/8 w - - 0 1', accept: ['e8=Q#', 'e8=R#'], ask: 'Promova o peão dando xeque-mate!', why: 'A rainha nova ataca toda a última fileira, e o seu rei vigia as outras casas.' },
      { fen: 'k7/2P5/1K6/8/8/8/8/8 w - - 0 1', accept: ['c8=Q#', 'c8=R#'], ask: 'De novo! Promova e dê xeque-mate.', why: 'O rei preto ficou sem casa: o seu rei e a nova rainha fecharam tudo.' },
    ] },
    { id: 'e5', name: 'Revisão mágica', say: 'As três jogadas mágicas juntas: roque, en passant e promoção!', tip: 'Leia a pergunta: ela diz qual jogada mágica fazer.', type: 'move', items: [
      { fen: 'r1bqk2r/pppp1ppp/2n2n2/2b1p3/2B1P3/5N2/PPPP1PPP/RNBQK2R w KQkq - 4 4', accept: ['O-O'], ask: 'Proteja o rei com o roque!', why: 'O rei foi para o canto e a torre saiu para o meio.' },
      { fen: 'rnbqkbnr/ppp1pppp/8/3pP3/8/8/PPPP1PPP/RNBQKBNR w KQkq d6 0 2', accept: ['exd6'], ask: 'O peão preto andou duas casas. Capture en passant!', why: 'O en passant só vale logo depois do peão andar duas casas.' },
      { fen: '8/1P6/8/8/8/k7/8/K7 w - - 0 1', accept: ['b8=Q'], ask: 'Leve o peão até o fim e transforme em rainha!', why: 'Peão que chega do outro lado vira a peça mais forte.' },
    ] },
  ],
};
// Mini-partidas no fim de cada mundo (dez/2026, issue #34): as mesmas peças dos dois lados, somando a peça nova
// a cada mundo, num tabuleiro 6×6. Ganha quem levar um peão até o outro lado ou capturar tudo; se acabarem as
// jogadas, ganha quem tiver mais pontos (peão 1, cavalo e bispo 3, torre 5, rainha 9).
export const army = (back: string): { w: Piece[]; b: Piece[] } => {
  const w: Piece[] = [], b: Piece[] = [];
  'abcdef'.split('').forEach((f, i) => {
    w.push(e('p', f + 2)); b.push(e('p', f + 5));
    const k = back[i] as Kind | '.'; if (k !== '.') { w.push(e(k, f + 1)); b.push(e(k, f + 6)); }
  });
  return { w, b };
};
const battle = (id: string, name: string, back: string, say: string, tip: string): Level =>
  ({ id, name, say, tip, type: 'battle', size: 6, limit: 12, ...army(back) });
NEW_LEVELS.torre.push(battle('r8', 'Mini-partida: torres', 'r....r', 'Peões e torres dos dois lados! Leve um peão até o outro lado ou capture mais pontos.', 'A torre vale 5 pontos: não deixe ela onde um peão preto pode capturar.'));
NEW_LEVELS.bispo.push(battle('b8', 'Mini-partida: bispos', 'r.bb.r', 'Agora com bispos! Abra caminho com os peões para eles saírem.', 'O bispo vale 3 pontos. Uma torre vale mais que um bispo: troque com cuidado!'));
NEW_LEVELS.cavalo.push(battle('n8', 'Mini-partida: cavalos', 'rnbbnr', 'Os cavalos chegaram! Eles pulam por cima dos peões logo na primeira jogada.', 'Antes de mexer, veja se a peça vai ficar onde alguém pode capturar.'));
NEW_LEVELS.rainha.push(battle('q8', 'Mini-partida: rainha', 'rnbqnr', 'Com a rainha, a peça mais forte! Use ela, mas não perca seus 9 pontos.', 'A rainha vale 9 pontos. Nunca deixe ela onde uma peça preta pode capturar.'));
NEW_LEVELS.rei.push({ id: 'k7', name: 'Xeque-mate!', say: 'Dê xeque-mate: ataque o rei preto de um jeito que ele não tenha para onde fugir!', tip: 'Olhe a última fileira: os peões e o seu rei já prendem o rei preto.', type: 'mate', fens: ['6k1/5ppp/8/8/8/8/8/R5K1 w - - 0 1', '7k/8/6K1/8/8/8/8/Q7 w - - 0 1'] });

// Escola de Táticas (dez/2026): depois da trilha, um mundo novo por tema. As jogadas certas são calculadas
// (`forkMoves`, `pinMoves`, `doubleMoves` em tactics.ts); `test:kids` confere que toda posição tem resposta.
const tq = moveItem;
const fork = (fen: string, ask: string, why: string) => tq(fen, forkMoves, ask, why, 'Procure uma casa de onde a peça ataque duas peças pretas ao mesmo tempo.');
const pin = (fen: string, ask: string, why: string) => tq(fen, pinMoves, ask, why, 'Procure a linha em que uma peça preta fica na frente de outra mais valiosa.');
const dbl = (fen: string, ask: string, why: string) => tq(fen, doubleMoves, ask, why, 'Procure uma jogada que ameace duas coisas de uma vez.');
WORLDS.push(
  {
    id: 'garfo', extra: true, tactic: true, name: 'Garfo', hero: 'n', char: 'Caco, o Cavalo', color: '#ff9a3d', sticker: 'Caco do garfo',
    intro: ['Bem-vindo à Escola de Táticas! Aqui a gente aprende truques de campeão.', 'O primeiro truque é o GARFO: uma peça ataca duas peças do outro time ao mesmo tempo.', 'O outro time só consegue salvar uma. A outra você captura!', 'Eu, o cavalo, sou o rei do garfo, porque pulo em L para todo lado!'],
    levels: [
      { id: 't1', name: 'Garfo do cavalo', say: 'Pule para uma casa de onde o cavalo ataque duas peças pretas!', tip: 'Conte o L a partir de cada casa: de qual delas o cavalo alcança duas peças pretas?', type: 'move', items: [
        fork('8/8/8/r1N3k1/8/8/6K1/q7 w - - 0 1', 'Ataque a rainha e a torre ao mesmo tempo!', 'Garfo! As duas estão atacadas: uma delas vai ser sua.'),
        fork('8/4k3/P1n5/1K6/7N/6r1/8/8 w - - 0 1', 'Dê xeque e ataque a torre junto!', 'O rei precisa fugir do xeque, e a torre fica para você.'),
      ] },
      { id: 't2', name: 'Garfo com xeque', say: 'Xeque e ataque juntos: o garfo mais forte!', tip: 'Quando o garfo dá xeque, o outro time é obrigado a salvar o rei primeiro.', type: 'move', items: [
        fork('8/r1r5/8/3K2N1/5k2/P7/7p/8 w - - 0 1', 'Dê xeque com o cavalo e ataque uma torre!', 'Xeque e torre atacada: depois que o rei fugir, a torre é sua.'),
        fork('6K1/7r/P3N3/8/4k3/1r6/5p2/8 w - - 0 1', 'Tem duas torres pretas. Garfo nelas com xeque!', 'Muito bem! O cavalo ataca o rei e uma torre ao mesmo tempo.'),
        fork('4k3/8/8/2n1b3/8/3P4/8/4K3 w - - 0 1', 'Até o peão dá garfo! Ande com ele para atacar as duas peças.', 'O peão ataca o cavalo e o bispo: o garfo do peão vale muito!'),
      ] },
      { id: 't3', name: 'Garfo de bispo', say: 'O bispo também dá garfo, pelas diagonais!', tip: 'Olhe as diagonais que passam pelo rei preto e por outra peça preta.', type: 'move', items: [
        fork('8/4K3/1k3r2/8/2b5/5b2/1BP5/8 w - - 0 1', 'Dê xeque com o bispo e ataque a torre!', 'O bispo ataca nas duas diagonais ao mesmo tempo.'),
        fork('3q4/8/4KP2/k3B3/8/8/3r4/8 w - - 0 1', 'Garfo no rei e na torre!', 'Xeque no rei e a torre atacada pela outra diagonal.'),
        fork('8/1q6/7k/4BK2/8/p7/3r4/8 w - - 0 1', 'Mais um garfo de bispo com xeque!', 'Você já é especialista em garfo!'),
      ] },
    ],
  },
  {
    id: 'cravada', extra: true, tactic: true, name: 'Cravada', hero: 'b', char: 'Bia, a Bispa', color: '#b07cff', sticker: 'Bia da cravada',
    intro: ['O segundo truque é a CRAVADA!', 'Quando uma peça preta fica na frente do rei dela, ela fica presa: se sair, o rei fica em xeque.', 'Torre, bispo e rainha são as peças que cravam, porque andam em linha.'],
    levels: [
      { id: 't4', name: 'Cravada no rei', say: 'Prenda uma peça preta na frente do rei dela!', tip: 'Procure uma linha com o rei preto e uma peça preta na frente dele.', type: 'move', items: [
        pin('8/1B6/5K2/2r5/8/3n4/4k3/8 w - - 0 1', 'Crave o cavalo na frente do rei!', 'O cavalo não pode sair: o rei ficaria em xeque.'),
        pin('8/6R1/8/2P5/K3b3/2r1k3/8/8 w - - 0 1', 'Agora com a torre: crave o bispo!', 'O bispo está preso na frente do rei.'),
      ] },
      { id: 't5', name: 'Cravada na fileira', say: 'Use a torre na fileira de trás!', tip: 'A torre crava em linha reta: olhe a fileira e a coluna do rei preto.', type: 'move', items: [
        pin('k1n5/8/8/8/8/6R1/4n3/6bK w - - 0 1', 'Crave o cavalo na fileira do rei!', 'Cravado! Agora dá para atacar o cavalo de novo.'),
        pin('3K4/7R/5n2/8/8/8/1r6/1k3n2 w - - 0 1', 'O rei preto está na primeira fileira. Crave o cavalo!', 'O cavalo ficou preso na fileira.'),
        pin('6b1/4P3/4r2R/8/8/2K5/8/k4n2 w - - 0 1', 'Mais uma cravada na fileira!', 'Você viu a linha certa!'),
      ] },
      { id: 't6', name: 'Cravada na rainha', say: 'Também dá para cravar uma peça na frente da rainha!', tip: 'Atrás da peça cravada pode estar o rei, a rainha ou uma torre.', type: 'move', items: [
        pin('4n1q1/8/8/1P3K2/1q6/8/2R5/5k2 w - - 0 1', 'Crave o cavalo na frente da rainha!', 'Se o cavalo sair, a rainha fica atacada.'),
        pin('3r4/8/3n4/1q6/8/8/K1R5/6k1 w - - 0 1', 'Crave o cavalo na frente da torre preta!', 'O cavalo protege a torre: ele não pode sair.'),
        pin('4k3/5r1P/3b4/8/8/3B3K/8/8 w - - 0 1', 'Use o bispo para cravar a torre no rei!', 'A torre ficou presa na frente do rei. Cravada de campeão!'),
      ] },
    ],
  },
  {
    id: 'duplo', extra: true, tactic: true, name: 'Ataque duplo', hero: 'q', char: 'Rita, a Rainha', color: '#ff6b8a', sticker: 'Rita do ataque duplo',
    intro: ['O terceiro truque é o ATAQUE DUPLO!', 'Com uma jogada só, você ameaça duas peças que estão sozinhas, sem proteção.', 'Eu, a rainha, ando para todo lado: sou ótima nisso!'],
    levels: [
      { id: 't7', name: 'Duas ameaças', say: 'Ameace duas peças soltas de uma vez!', tip: 'Peça solta é a que nenhuma peça preta protege.', type: 'move', items: [
        dbl('K7/Q7/8/4n3/8/3k4/5n2/8 w - - 0 1', 'Ameace os dois cavalos ao mesmo tempo!', 'Os dois cavalos estão atacados: um vai ser seu.'),
        dbl('2n5/8/1R4b1/1b3k2/8/8/2K5/8 w - - 0 1', 'Com a torre: ameace duas peças!', 'A torre ataca pela fileira e pela coluna.'),
      ] },
      { id: 't8', name: 'Xeque e ameaça', say: 'Dê xeque e ameace uma peça solta junto!', tip: 'Depois do xeque, o outro time não tem tempo de salvar a peça.', type: 'move', items: [
        dbl('8/2k5/8/8/2p5/8/K2Q4/4r3 w - - 0 1', 'Xeque e ataque na torre!', 'O rei foge e a torre fica para você.'),
        dbl('8/n7/2Q3n1/6k1/8/4K3/1r6/8 w - - 0 1', 'Xeque e ataque num cavalo!', 'Ataque duplo com xeque: perfeito!'),
        dbl('8/8/2r5/8/8/k6p/4Q3/K7 w - - 0 1', 'Encontre o xeque que ataca a torre!', 'A rainha alcança o rei e a torre ao mesmo tempo.'),
      ] },
      { id: 't9', name: 'Desafio da rainha', say: 'O desafio final da Escola de Táticas!', tip: 'Procure as diagonais e as linhas que passam pelo rei preto.', type: 'move', items: [
        dbl('1r6/6Q1/4P3/8/8/8/4k1K1/3q4 w - - 0 1', 'Xeque e ataque na torre!', 'A rainha deu xeque pela coluna e atacou a torre pela diagonal.'),
        dbl('1b6/7K/1k6/8/8/5q2/3Q4/8 w - - 0 1', 'Xeque e ataque no bispo!', 'Mais um ataque duplo!'),
        dbl('2K4k/8/8/5P2/6p1/6Q1/3r4/1r6 w - - 0 1', 'O último: xeque na diagonal grande e ataque numa torre!', 'Você terminou a Escola de Táticas!'),
      ] },
    ],
  },
);

/** Trilha (dez/2026, issue #34): em cada mundo, como a peça anda, como ela captura e a mini-partida.
 *  No rei: anda, captura e xeque-mate; depois vem a partida completa. As outras fases ficam guardadas fora da trilha;
 *  as bônus (armadilhas) continuam como extra. Mate e Jogadas Especiais viraram mundos extras (`extra`). */
export const CORE: Record<string, string[]> = {
  peao: ['p1', 'p2', 'p3'], torre: ['r1', 'r3', 'r8'], bispo: ['b1', 'b2', 'b8'], cavalo: ['n1', 'n2', 'n8'], rainha: ['q1', 'q2', 'q8'],
  rei: ['k1', 'k4', 'k7'], amigo: ['g1'], mate: ['m1', 'm2', 'm3'], especiais: ['e1', 'e2', 'e3'],
};
/** As fases de cada mundo na trilha anterior: quem já tinha feito todas continua com o mundo feito (`worldDone`). */
export const LEGACY_CORE: Record<string, string[]> = { peao: ['p1', 'p2', 'p3'], torre: ['r1', 'r2', 'r3'], bispo: ['b1', 'b2', 'b3'], cavalo: ['n1', 'n2', 'n3'], rainha: ['q1', 'q2', 'q3'], rei: ['k1', 'k2', 'k3'], mate: ['m1', 'm2', 'm3'], especiais: ['e1', 'e2', 'e3'], amigo: ['g1'] };
for (const w of WORLDS) {
  w.levels.push(...(NEW_LEVELS[w.id] ?? []));
  const core = CORE[w.id];
  if (core) w.levels = [...core.map(id => w.levels.find(l => l.id === id)!), ...w.levels.filter(l => l.bonus)];
}
// Ordem: as peças, o rei e a partida completa; depois os extras.
WORLDS.sort((a, b) => +!!a.extra - +!!b.extra);
/** Mundos da trilha (o mapa) e os extras (abrem depois da partida completa). */
export const TRAIL = WORLDS.filter(w => !w.extra);
export const EXTRAS = WORLDS.filter(w => w.extra && !w.tactic);
/** Escola de Táticas: um mundo abre o outro, depois da partida completa. */
export const TACTICS = WORLDS.filter(w => w.tactic);
/** Liga dos Robôs, escolha do estilo, Caminho do Mestre e extras abrem depois deste mundo. */
export const LEAGUE_AFTER = 'amigo';

/** O que cada peça faz e quanto vale (cartão no fim de cada mundo). */
export const PIECE_INFO: Record<Kind, { name: string; value: number; does: string }> = {
  p: { name: 'Peão', value: 1, does: 'Anda para frente e captura na diagonal. Se chegar do outro lado, vira rainha.' },
  r: { name: 'Torre', value: 5, does: 'Anda reto, para frente, para trás e para os lados, quantas casas quiser.' },
  b: { name: 'Bispo', value: 3, does: 'Anda na diagonal, quantas casas quiser, sempre na mesma cor.' },
  n: { name: 'Cavalo', value: 3, does: 'Anda em L e é o único que pula por cima das outras peças.' },
  q: { name: 'Rainha', value: 9, does: 'Anda reto e na diagonal: é a peça mais forte.' },
  k: { name: 'Rei', value: 0, does: 'Anda uma casa para qualquer lado. Não tem pontos: se levar xeque-mate, acabou o jogo.' },
};

// Uma faixa por mundo, na ordem da trilha.
const BELT_OF: Record<string, number> = { peao: 0, torre: 1, bispo: 2, cavalo: 3, rainha: 4, rei: 5, mate: 6, especiais: 7, amigo: 8 };
WORLDS.forEach(w => { const i = BELT_OF[w.id]; if (i !== undefined) w.belt = BELTS[i]; });

export const ALL_LEVELS = WORLDS.flatMap(w => w.levels.map(l => ({ ...l, world: w.id })));
export const MAX_STARS = ALL_LEVELS.length * 3;
