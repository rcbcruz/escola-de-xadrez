// Conteúdo do setor Kids: personagens, mundos e fases. Tudo original (personagens próprios do rcpolgar).
import { Kind, Piece } from './engine';

export type Collect = { type: 'collect'; size: number; hero: Piece; stars?: string[]; enemies?: Piece[]; rocks?: string[]; guards?: Piece[]; holes?: string[]; portals?: [string, string][]; ice?: string[]; par: number };
export type Escape = { type: 'escape'; size: number; rounds: { hero: Piece; enemies: Piece[]; rocks?: string[] }[] };
export type RaceL = { type: 'race'; size: number; files: string };
export type Quiz = { type: 'quiz'; items: { fen: string; check: boolean }[] };
export type Mate = { type: 'mate'; fens: string[] };
export type MoveL = { type: 'move'; items: { fen: string; accept: string[]; ask: string; why: string }[] };
export type Game = { type: 'game' };
export type Level = { id: string; name: string; say: string; tip: string; bonus?: boolean } & (Collect | Escape | RaceL | Quiz | Mate | MoveL | Game);
export type World = { id: string; name: string; hero: Kind; char: string; color: string; intro: string[]; levels: Level[]; belt?: Belt; sticker: string };
export type Belt = { name: string; color: string; ink: string; tip?: string; title: string };

// Faixas como nas artes marciais: uma por mundo, da branca até a preta (a da partida inteira).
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
    intro: ['O Vento Bagunça embaralhou a Vila dos Peões! Vamos começar nossa viagem por aqui.', 'Oi! Eu sou o Pepe, o Peão. Sou pequeno, mas muito corajoso!', 'Eu ando só para frente, uma casa de cada vez. No meu primeiro movimento, posso andar duas casas de uma vez!', 'E tem um segredo: para capturar, eu ando uma casa na diagonal, para frente. Capturar é tirar a peça do outro time do tabuleiro e ficar no lugar dela.'],
    levels: [
      { id: 'p1', name: 'Passo a passo', say: 'Pegue as estrelas andando para frente!', tip: 'O peão só anda para frente: toque na bolinha.', type: 'collect', size: 5, hero: e('p', 'c1'), stars: ['c2', 'c3', 'c4'], par: 3 },
      { id: 'p2', name: 'Capturar na diagonal', say: 'Tem peões pretos no caminho. Capture-os andando na diagonal!', tip: 'O peão captura uma casa na diagonal, para frente. Em linha reta ele não captura.', type: 'collect', size: 5, hero: e('p', 'b1'), stars: ['c3', 'd5'], enemies: [e('p', 'c2'), e('p', 'd4')], par: 4 },
      { id: 'p3', name: 'Guerra dos Peões', say: 'Leve um peão até o outro lado antes do adversário!', tip: 'Um peão bloqueado por outro não anda. Procure um caminho livre ou capture na diagonal!', type: 'race', size: 6, files: 'bcde' },
    ],
  },
  {
    id: 'torre', name: 'Torre Fortaleza', hero: 'r', char: 'Teca, a Torre', color: '#4fb3ff', sticker: 'Teca fortaleza',
    intro: ['Socorro! O vento me deixou presa no alto da Torre Fortaleza! Você me ajuda?', 'Eu sou a Teca, a Torre! Eu ando reto: para frente, para trás e para os lados.', 'Posso andar quantas casas quiser, mas não passo por cima de outras peças.'],
    levels: [
      { id: 'r1', name: 'Linhas retas', say: 'Pegue as três estrelas!', tip: 'A torre anda reto, quantas casas quiser.', type: 'collect', size: 5, hero: e('r', 'a1'), stars: ['a4', 'd4', 'd1'], par: 3 },
      { id: 'r2', name: 'Desvie das pedras', say: 'As pedras bloqueiam o caminho. Dê a volta!', tip: 'A torre não passa por cima das pedras.', type: 'collect', size: 5, hero: e('r', 'a1'), stars: ['e1', 'a5', 'e5'], rocks: ['c1', 'c2', 'c4'], par: 3 },
      { id: 'r3', name: 'Torre caçadora', say: 'Capture todos os peões pretos!', tip: 'Quando captura, a torre para na casa da peça capturada.', type: 'collect', size: 6, hero: e('r', 'a1'), enemies: [e('p', 'a4'), e('p', 'f4'), e('p', 'f1'), e('p', 'b1')], par: 4 },
    ],
  },
  {
    id: 'bispo', name: 'Floresta do Bispo', hero: 'b', char: 'Bia, a Bispa', color: '#b07cff', sticker: 'Bia na floresta',
    intro: ['Me perdi na Floresta do Bispo, onde as árvores crescem na diagonal!', 'Eu sou a Bia! Eu ando na diagonal, inclinada, como as linhas de um X.', 'Repare: eu fico sempre nas casas da mesma cor. Que mágica!'],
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
    intro: ['Upa! No Vale do Cavalo as pontes de nuvem têm forma de L. Vamos pular juntos?', 'Eu sou o Caco! Eu ando em forma de L: duas casas em linha reta e mais uma para o lado.', 'E sou a única peça que pode pular por cima das outras!'],
    levels: [
      { id: 'n1', name: 'Pulo em L', say: 'Pule para pegar as estrelas!', tip: 'Duas casas em linha reta e uma para o lado: um L!', type: 'collect', size: 4, hero: e('n', 'a1'), stars: ['b3', 'd4', 'c2'], par: 3 },
      { id: 'n2', name: 'Cavalo caçador', say: 'Capture os quatro peões!', tip: 'Conte: duas e uma. Repare que o cavalo sempre muda a cor da casa.', type: 'collect', size: 5, hero: e('n', 'b1'), enemies: [e('p', 'c3'), e('p', 'e4'), e('p', 'd2'), e('p', 'b3')], par: 4 },
      { id: 'n3', name: 'Pula pedra', say: 'Pedras em volta? O Caco pula por cima!', tip: 'O cavalo é o único que pula outras peças e pedras.', type: 'collect', size: 5, hero: e('n', 'a1'), stars: ['c2', 'e3', 'd5'], rocks: ['a2', 'b2', 'b1'], par: 3 },
    ],
  },
  {
    id: 'rainha', name: 'Castelo da Rainha', hero: 'q', char: 'Rita, a Rainha', color: '#ff6b8a', sticker: 'Rainha Rita',
    intro: ['O Vento Bagunça me soprou até o castelo nas nuvens. Que vista linda daqui!', 'Eu sou a Rita, a Rainha! Sou a peça mais forte do tabuleiro.', 'Eu ando reto como a torre e na diagonal como o bispo. Quantas casas quiser!'],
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
    intro: ['Fiquei com tanto medo do vento que me escondi no trono... Me ajuda a sair?', 'Eu sou o Beto, o Rei! Eu ando só uma casinha, para qualquer lado.', 'Eu sou a peça mais importante: nunca posso ficar numa casa atacada.', 'Quando um rei é atacado, chamamos de XEQUE!'],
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
    id: 'mate', name: 'Arena do Xeque-mate', hero: 'q', char: 'Todos juntos', color: '#3fbf7f', sticker: 'Campeões da arena',
    intro: ['Os Uvinhas desafiaram a turma na Arena! Vamos mostrar tudo o que aprendemos?', 'Chegou a hora de ganhar a partida!', 'XEQUE-MATE é quando o rei está atacado e não tem como escapar.', 'Encontre a jogada que dá xeque-mate de uma vez!'],
    levels: [
      { id: 'm1', name: 'Primeiros mates', say: 'Dê xeque-mate em uma jogada!', tip: 'Ataque o rei de um jeito que ele não tenha casa para fugir.', type: 'mate', fens: ['6k1/5ppp/8/8/8/8/8/R5K1 w - - 0 1', '7k/8/6K1/8/8/8/8/Q7 w - - 0 1', 'k7/1R6/2K5/8/8/8/8/7R w - - 0 1'] },
      { id: 'm2', name: 'Mates famosos', say: 'Mais três mates! Esses são clássicos.', tip: 'Olhe as casas em volta do rei preto: quais estão livres?', type: 'mate', fens: ['6k1/5ppp/8/8/8/8/5PPP/3R2K1 w - - 0 1', 'r1bqkb1r/pppp1ppp/2n2n2/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR w KQkq - 4 4', '6rk/6pp/8/6N1/8/8/8/6K1 w - - 0 1'] },
      { id: 'm3', name: 'Prova da faixa verde', say: 'A prova final! Três mates para ganhar a faixa verde.', tip: 'O seu rei também ajuda a prender o rei preto.', type: 'mate', fens: ['3k4/8/3K4/8/8/8/8/7R w - - 0 1', '4k3/8/4K3/8/8/8/8/7Q w - - 0 1', 'k7/pp6/8/8/8/8/8/K6R w - - 0 1'] },
    ],
  },
];

WORLDS.push(
  {
    id: 'especiais', name: 'Jogadas Especiais', hero: 'p', char: 'Pepe e Beto', color: '#4fc6c0', sticker: 'Pepe coroado',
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
    id: 'amigo', name: 'Partida com o Amigo', hero: 'k', char: 'Robô Amigo', color: '#8e9bff', sticker: 'Primeira partida',
    intro: ['Chegou o Grande Torneio da Festa da Coroação! O reino inteiro veio assistir.', 'Você já conhece todas as peças. Hora de jogar uma partida de verdade!', 'O Robô Amigo joga com calma e às vezes erra. Ganhe dando xeque-mate!', 'Se precisar, toque em Dica.'],
    levels: [{ id: 'g1', name: 'Partida de verdade', say: 'Você joga com as brancas. Boa partida!', tip: 'Proteja suas peças e procure xeques, capturas e ameaças.', type: 'game' }],
  },
);

export const ALL_LEVELS = WORLDS.flatMap(w => w.levels.map(l => ({ ...l, world: w.id })));
export const MAX_STARS = ALL_LEVELS.length * 3;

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

// Uma faixa por mundo, na ordem da trilha.
const BELT_OF: Record<string, number> = { peao: 0, torre: 1, bispo: 2, cavalo: 3, rainha: 4, rei: 5, mate: 6, especiais: 7, amigo: 8 };
WORLDS.forEach(w => { const i = BELT_OF[w.id]; if (i !== undefined) w.belt = BELTS[i]; });
