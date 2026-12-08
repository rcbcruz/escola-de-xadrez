// Estilos do Xequinho: a criança escolhe o jeito de jogar de um grande jogador de verdade e aprende como ele,
// como num espelho. Cada estilo tem o seu Caminho do Mestre e um desafio final contra um robô treinado naquele
// estilo. Os jogadores aparecem pelo nome e por fatos reais, sem foto nem desenho deles e sem falas inventadas.
// (O id `MentorId` e os nomes de arquivo "mentor" ficaram do tempo dos mentores animais.)
import type { Bot, Taunts } from './arena';
import { POS } from './masterGames';
import { checkMoves, devMoves, fenAfter, mateMoves, safeMoves, safePromotions, stopMateMoves, winningMoves } from './arena';
import type { MoveL } from './data';
import { BELTS } from './data';

export type MentorId = 'judit' | 'kasparov' | 'mequinho' | 'magnus' | 'fischer';
/** Ícone do emblema do estilo. */
export type StyleIcon = 'chama' | 'raio' | 'escudo' | 'ampulheta' | 'alvo';
export type Legend = { name: string; country: string; fact: string };
export type PathStep = { id: string; name: string; say: string; kind: 'move'; level: MoveL } | { id: string; name: string; say: string; kind: 'duel' };
export type Mentor = {
  id: MentorId; name: string; full: string; initials: string; country: string; icon: StyleIcon; style: string; color: string; dark: string;
  /** "a" ou "o", para as frases ("a Judit", "o Magnus"). */ art: 'a' | 'o';
  intro: string; motto: string; legends: Legend[]; path: PathStep[];
};

/** Mentores antigos (bichinhos) → estilo parecido, para o progresso não se perder. */
export const OLD_MENTORS: Record<string, MentorId> = { brasa: 'judit', onda: 'magnus', casco: 'mequinho', zape: 'kasparov' };
/** Troca os ids antigos do mentor e dos passos do caminho ("brasa3" → "judit3"). */
export function migrateMentor<T extends { mentor?: string; path?: Record<string, number> }>(k: T): T {
  const old = Object.keys(OLD_MENTORS);
  const hasOld = (k.mentor && OLD_MENTORS[k.mentor]) || Object.keys(k.path ?? {}).some(id => old.some(o => id.startsWith(o)));
  if (!hasOld) return k;
  const path: Record<string, number> = {};
  Object.entries(k.path ?? {}).forEach(([id, n]) => { const o = old.find(x => id.startsWith(x)); const nid = o ? OLD_MENTORS[o] + id.slice(o.length) : id; path[nid] = Math.max(path[nid] ?? 0, n); });
  return { ...k, mentor: k.mentor ? OLD_MENTORS[k.mentor] ?? k.mentor : k.mentor, path };
}

/** Estágios da criança no estilo, pelo número de mundos terminados (o campo se chama `belts`, das antigas faixas). */
export const STAGES = [
  { name: 'Iniciante', belts: 0 },
  { name: 'Aprendiz', belts: 3 },
  { name: 'Craque', belts: 6 },
  { name: 'Mestre', belts: 9 },
];
export const stageOf = (belts: number) => STAGES.reduce((s, x, i) => (belts >= x.belts ? i : s), 0);
export const stageName = (_m: Mentor, stage: number) => STAGES[stage].name;

const START = fenAfter('');
const item = (fen: string, accept: string[], ask: string, why: string, wrong: string) => ({ fen, accept, ask, why, wrong });
const move = (items: MoveL['items']): MoveL => ({ type: 'move', items });
/** Passo de uma partida real (`masterGames.ts`): a posição e as jogadas aceitas vêm conferidas pelo Stockfish. */
const real = (id: string, i: number, ask: string, why: string, wrong: string) => item(POS[id][i][0], POS[id][i][1], ask, why, wrong);

export const MENTORS: Mentor[] = [
  {
    id: 'judit', name: 'Judit', full: 'Judit Polgár', initials: 'JP', country: 'Hungria', icon: 'chama', style: 'Ataque', color: '#e0442b', dark: '#a82a18', art: 'a',
    intro: 'A Judit Polgár atacava o rei desde o começo e não tinha medo de entregar peças. Jogando como ela, você aprende xeques, sacrifícios e xeques-mates.',
    motto: 'Procure o xeque!',
    legends: [
      { name: 'Judit Polgár', country: 'Hungria', fact: 'Virou Grande Mestre aos 15 anos, mais nova que o Fischer, e foi a única mulher a entrar no top 10 do mundo. Venceu até o Kasparov. Jogava sempre buscando o ataque.' },
      { name: 'Mikhail Tal', country: 'Letônia', fact: 'Também jogava assim: campeão mundial em 1960, chamado de "Mago de Riga" pelos sacrifícios corajosos.' },
    ],
    path: [
      { id: 'judit1', name: 'Abertura do ataque', say: 'A Judit começava com o peão do rei e já pensava no ataque. Mire no ponto f7!', kind: 'move', level: move([
        item(START, ['e4'], 'Abra caminho para a rainha e o bispo: peão do rei duas casas!', 'O peão no centro abre as diagonais.', 'A Judit começaria pelo peão do rei. Tente de novo!'),
        item(fenAfter('e4 e5'), ['Nf3'], 'Cavalo para a batalha! Leve-o para perto do centro, ameaçando o peão e5.', 'O cavalo ataca o peão e já ajuda no ataque.', 'Tente o cavalo do lado do rei, perto do centro.'),
        item(fenAfter('e4 e5 Nf3 Nc6'), ['Bc4'], 'Agora o bispo mira no ponto fraco do preto: o f7!', 'Bispo apontado para o f7: o ataque está pronto!', 'Procure a casa do bispo que aponta para o f7.'),
      ]) },
      { id: 'judit2', name: 'Caçador de xeques', say: 'Quem ataca procura os xeques primeiro. Ache um!', kind: 'move', level: move([
        item('4k3/8/8/8/1B6/2N5/8/R3K3 w - - 0 1', checkMoves('4k3/8/8/8/1B6/2N5/8/R3K3 w - - 0 1'), 'Dê um xeque no rei preto!', 'Xeque! O rei preto precisa fugir.', 'Essa não ataca o rei. Siga as linhas até ele!'),
        item('7k/8/8/8/8/8/R7/1R4K1 w - - 0 1', ['Ra7', 'Rb7'], 'A escadinha: use uma torre para prender o rei na última fileira.', 'Agora o rei preto não sai da última fileira.', 'Coloque uma torre na sétima fileira, ao lado do rei.'),
        item('6k1/1R6/8/8/8/8/R7/6K1 w - - 0 1', mateMoves('6k1/1R6/8/8/8/8/R7/6K1 w - - 0 1'), 'O rei está preso. Agora dê o xeque-mate!', 'Xeque-mate da escadinha!', 'Leve a outra torre para a última fileira.'),
      ]) },
      { id: 'judit3', name: 'Sem medo de entregar peças', say: 'A Judit entregava peças para chegar no rei. Veja esta armadilha famosa dos anos 1700: o atacante entrega até a rainha!', kind: 'move', level: move([
        item(fenAfter('e4 e5 Nf3 d6 Bc4 Bg4 Nc3 g6'), ['Nxe5'], 'O bispo preto prende o seu cavalo na rainha. Ataque mesmo assim: capture o peão e5!', 'Se o preto capturar a sua rainha, vem o mate!', 'Pense como a Judit: o cavalo captura o peão do centro.'),
        item(fenAfter('e4 e5 Nf3 d6 Bc4 Bg4 Nc3 g6 Nxe5 Bxd1'), ['Bxf7+'], 'Ele capturou a rainha! Agora xeque no f7.', 'O rei preto só tem uma casa para fugir.', 'Procure o xeque com o bispo.'),
        item(fenAfter('e4 e5 Nf3 d6 Bc4 Bg4 Nc3 g6 Nxe5 Bxd1 Bxf7+ Ke7'), mateMoves(fenAfter('e4 e5 Nf3 d6 Bc4 Bg4 Nc3 g6 Nxe5 Bxd1 Bxf7+ Ke7')), 'Termine com um cavalo: xeque-mate!', 'Mate de Légal! Os cavalos e o bispo venceram sem a rainha.', 'Procure o cavalo que dá xeque no rei preto.'),
      ]) },
      { id: 'judit4', name: 'Ataque final', say: 'O rei preto está sem saída. Dê o golpe final!', kind: 'move', level: move([
        item('k7/1p6/1P6/8/8/8/8/K2Q4 w - - 0 1', mateMoves('k7/1p6/1P6/8/8/8/8/K2Q4 w - - 0 1'), 'O peão branco vigia o a7. Dê xeque-mate com a rainha!', 'Rainha e peão trabalhando juntos!', 'Ataque a última fileira com a rainha.'),
        item('6k1/5ppp/8/8/8/8/5PPP/3RK3 w - - 0 1', mateMoves('6k1/5ppp/8/8/8/8/5PPP/3RK3 w - - 0 1'), 'Os peões pretos prendem o próprio rei. Aproveite!', 'Mate do corredor!', 'Leve a torre para a última fileira.'),
        item('r1bqkb1r/pppp1ppp/2n2n2/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR w KQkq - 4 4', ['Qxf7#'], 'Rainha e bispo miram no mesmo lugar. Xeque-mate!', 'O f7 caiu: o bispo protege a rainha.', 'Olhe o ponto f7: quem mira nele?'),
      ]) },
      { id: 'judit6', name: 'A rainha de presente', say: 'Partida de verdade! Em 1988, com 12 anos, a Judit entregou a rainha para dar xeque-mate. Faça as jogadas dela!', kind: 'move', level: move([
        real('chilingirova', 0, 'A Judit entregou a rainha: capture a torre em f8, com xeque!', 'Sem a torre, o rei preto ficou sem defensores.', 'A Judit começou com a rainha. Procure o xeque em f8!'),
        real('chilingirova', 1, 'O rei capturou a rainha. Agora o bispo dá xeque!', 'O rei preto tem que voltar para o canto.', 'Procure o xeque com o bispo.'),
        real('chilingirova', 2, 'Termine: xeque-mate com a torre!', 'Mate! Entregar a rainha valeu a pena.', 'A torre entra na última fileira.'),
      ]) },
      { id: 'judit7', name: 'O sacrifício contra o Karpov', say: 'Em 2003 a Judit jogou contra o Karpov, ex-campeão do mundo, e entregou um bispo para abrir o rei dele. Depois da rainha em h5, o Karpov desistiu. Veja como seria o mate!', kind: 'move', level: move([
        real('karpov', 0, 'Entregue o bispo: capture o peão h7, com xeque!', 'O bispo foi capturado, mas o rei preto ficou sem proteção.', 'A Judit começou com o bispo. Procure a captura com xeque!'),
        real('karpov', 1, 'Agora a rainha chega com xeque!', 'Aqui o Karpov desistiu: ele viu que o ataque era forte demais.', 'Traga a rainha para perto do rei, com xeque.'),
        real('karpov', 2, 'Entregue o outro bispo: capture o peão g7!', 'Os dois bispos foram entregues e o rei preto ficou nu.', 'O outro bispo também quer capturar perto do rei.'),
        real('karpov', 5, 'Torre e rainha prenderam o rei. Xeque-mate!', 'Mate! Dois bispos entregues para chegar no rei: bem do jeito da Judit.', 'A rainha dá o último xeque.'),
      ]) },
      { id: 'judit8', name: 'Torre no fogo', say: 'Budapeste, 2003: a Judit entregou uma torre para a rainha entrar no ataque. O adversário teve que entregar a própria rainha!', kind: 'move', level: move([
        real('berkes', 0, 'Entregue a torre com xeque em h7!', 'Se o rei capturar, a rainha chega pela coluna h.', 'A Judit entregou a torre. Procure o xeque na coluna h!'),
        real('berkes', 1, 'O rei capturou a torre. Agora a rainha dá xeque!', 'A rainha chegou na coluna h.', 'Leve a rainha para a coluna h, com xeque.'),
        real('berkes', 2, 'Traga a outra torre para a coluna h!', 'Ameaça de mate! Para escapar, o preto teve que entregar a rainha.', 'A outra torre também quer a coluna h.'),
      ]) },
      { id: 'judit5', name: 'Desafio final', say: 'Agora jogue contra o Robô Judit, treinado para atacar o tempo todo. Proteja o seu rei e ataque também!', kind: 'duel' },
    ],
  },
  {
    id: 'kasparov', name: 'Kasparov', full: 'Garry Kasparov', initials: 'GK', country: 'Rússia', icon: 'raio', style: 'Energia', color: '#e0445a', dark: '#b52a40', art: 'o',
    intro: 'O Garry Kasparov jogava com muita energia: tirava as peças de casa rápido, tomava a iniciativa e se preparava muito para as aberturas. Jogando como ele, você aprende a atacar primeiro.',
    motto: 'Tire as peças de casa rapidinho!',
    legends: [
      { name: 'Garry Kasparov', country: 'Rússia', fact: 'Virou campeão mundial aos 22 anos, em 1985, e foi o número 1 do mundo por cerca de 20 anos. Famoso pelo jogo cheio de energia e pela preparação das aberturas.' },
      { name: 'Alexander Alekhine', country: 'Rússia e França', fact: 'Também jogava assim: campeão mundial nos anos 1920 a 1940, sempre buscando a iniciativa.' },
    ],
    path: [
      { id: 'kasparov1', name: 'Abertura relâmpago', say: 'A Escocesa: uma abertura antiga que o Kasparov trouxe de volta. Peças para fora e ataque rápido!', kind: 'move', level: move([
        item(START, ['e4'], 'Peão do rei duas casas: abra o caminho!', 'Rainha e bispo já podem sair.', 'O Kasparov começaria pelo peão do rei.'),
        item(fenAfter('e4 e5'), ['Nf3'], 'Cavalo para fora, rapidinho!', 'Uma peça a mais pronta para a luta.', 'Tire o cavalo do lado do rei.'),
        item(fenAfter('e4 e5 Nf3 Nc6'), ['d4'], 'Agora abra o centro com o outro peão!', 'O centro abre e as suas peças ganham espaço.', 'Avance o peão da rainha duas casas.'),
        item(fenAfter('e4 e5 Nf3 Nc6 d4 exd4'), ['Bc4'], 'Não perca tempo recuperando o peão: tire o bispo!', 'Peças fora de casa antes do adversário: é o estilo do Kasparov.', 'Desenvolva o bispo para uma casa ativa.'),
      ]) },
      { id: 'kasparov2', name: 'Peças para fora!', say: 'Cavalos e bispos saem antes. E não esqueça o roque!', kind: 'move', level: move([
        item(fenAfter('e4 e5 Nf3 Nc6 Bc4 Bc5'), devMoves(fenAfter('e4 e5 Nf3 Nc6 Bc4 Bc5')), 'Tire mais uma peça de casa ou faça o roque.', 'Mais uma peça pronta!', 'Mexa um cavalo ou um bispo que ainda está em casa, ou faça o roque.'),
        item(fenAfter('e4 e5 Nc3 Nf6'), devMoves(fenAfter('e4 e5 Nc3 Nf6')), 'Qual peça ainda está dormindo em casa? Acorde-a!', 'Desenvolvimento rápido!', 'Mexa um cavalo ou um bispo que ainda está em casa.'),
        item(fenAfter('e4 e5 Nf3 Nc6 Bc4 Nf6 d3 Bc5'), ['O-O'], 'Bispo e cavalo já saíram. Proteja o rei com o roque!', 'Rei seguro e torre pronta: agora pode atacar.', 'É hora do roque: rei duas casas para o lado da torre.'),
      ]) },
      { id: 'kasparov3', name: 'Os mestres do passado', say: 'O Kasparov estudou muito os grandes do passado. Paris, 1858: Paul Morphy jogou numa ópera e venceu com peças super rápidas. Adivinhe as jogadas dele!', kind: 'move', level: move([
        item(fenAfter('e4 e5 Nf3 d6 d4 Bg4 dxe5 Bxf3 Qxf3 dxe5 Bc4 Nf6 Qb3 Qe7 Nc3 c6 Bg5 b5'), ['Nxb5'], 'O preto avançou o peão b5. Morphy sacrificou o cavalo para abrir caminho. Capture!', 'O cavalo saiu para abrir as linhas!', 'Morphy capturou o peão b5 com uma peça. Qual?'),
        item(fenAfter('e4 e5 Nf3 d6 d4 Bg4 dxe5 Bxf3 Qxf3 dxe5 Bc4 Nf6 Qb3 Qe7 Nc3 c6 Bg5 b5 Nxb5 cxb5 Bxb5+ Nbd7 O-O-O Rd8'), ['Rxd7'], 'Agora a torre entra no ataque. Capture no d7!', 'A torre abriu a coluna para a outra torre.', 'A torre captura a peça que está no d7.'),
        item(fenAfter('e4 e5 Nf3 d6 d4 Bg4 dxe5 Bxf3 Qxf3 dxe5 Bc4 Nf6 Qb3 Qe7 Nc3 c6 Bg5 b5 Nxb5 cxb5 Bxb5+ Nbd7 O-O-O Rd8 Rxd7 Rxd7 Rd1 Qe6 Bxd7+ Nxd7'), ['Qb8+'], 'O lance mais famoso: Morphy entregou a rainha com xeque no b8!', 'O cavalo é obrigado a capturar… e vem o mate!', 'A rainha dá xeque na última fileira.'),
        item(fenAfter('e4 e5 Nf3 d6 d4 Bg4 dxe5 Bxf3 Qxf3 dxe5 Bc4 Nf6 Qb3 Qe7 Nc3 c6 Bg5 b5 Nxb5 cxb5 Bxb5+ Nbd7 O-O-O Rd8 Rxd7 Rxd7 Rd1 Qe6 Bxd7+ Nxd7 Qb8+ Nxb8'), mateMoves(fenAfter('e4 e5 Nf3 d6 d4 Bg4 dxe5 Bxf3 Qxf3 dxe5 Bc4 Nf6 Qb3 Qe7 Nc3 c6 Bg5 b5 Nxb5 cxb5 Bxb5+ Nbd7 O-O-O Rd8 Rxd7 Rxd7 Rd1 Qe6 Bxd7+ Nxd7 Qb8+ Nxb8')), 'Termine a partida mais famosa da história!', 'Xeque-mate! Morphy venceu com poucas peças, mas todas trabalhando.', 'A torre que sobrou dá o mate.'),
      ]) },
      { id: 'kasparov4', name: 'Ataque relâmpago', say: 'Com as peças fora de casa, o ataque vem rápido. Ache o mate!', kind: 'move', level: move([
        item('r1bqkb1r/pppp1ppp/2n2n2/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR w KQkq - 4 4', ['Qxf7#'], 'Rainha e bispo juntos: xeque-mate em uma jogada!', 'Mate rápido!', 'Olhe o ponto f7.'),
        item('6k1/5ppp/8/8/8/8/5PPP/3RK3 w - - 0 1', mateMoves('6k1/5ppp/8/8/8/8/5PPP/3RK3 w - - 0 1'), 'A torre está pronta. Xeque-mate!', 'Mate do corredor!', 'Leve a torre para a última fileira.'),
        item('k7/1p6/1P6/8/8/8/8/K2Q4 w - - 0 1', mateMoves('k7/1p6/1P6/8/8/8/8/K2Q4 w - - 0 1'), 'Última! Xeque-mate com a rainha.', 'Raio certeiro!', 'Ataque a última fileira com a rainha.'),
      ]) },
      { id: 'kasparov6', name: 'Cavalos relâmpago', say: 'Partida de verdade! Em 1982, ainda bem jovem, o Kasparov terminou esta partida com um ataque rapidinho dos cavalos.', kind: 'move', level: move([
        real('magerramov', 0, 'Capture o peão f7 com o cavalo, dando xeque!', 'O rei preto foi para o canto.', 'O Kasparov começou com um cavalo. Procure o xeque!'),
        real('magerramov', 1, 'O outro cavalo também dá xeque!', 'O rei preto já não tem para onde ir.', 'Procure o xeque com o outro cavalo.'),
        real('magerramov', 2, 'Xeque-mate com a rainha!', 'Mate! Os cavalos abriram o caminho e a rainha terminou.', 'A rainha dá o mate perto do rei.'),
      ]) },
      { id: 'kasparov7', name: 'A Imortal do Kasparov', say: 'Em 1999 o Kasparov entregou uma torre e caçou o rei preto pelo tabuleiro todo. Muita gente acha que é a partida mais bonita de todas!', kind: 'move', level: move([
        real('topalov', 0, 'O lance mais famoso: entregue a torre, capturando o peão d4!', 'O preto capturou a torre, e o rei dele ficou aberto.', 'O Kasparov capturou em d4 com a torre.'),
        real('topalov', 1, 'Agora a outra torre dá xeque na sétima fileira!', 'O rei preto teve que sair de casa.', 'Procure o xeque com a torre.'),
        real('topalov', 2, 'A rainha captura o peão d4, com xeque!', 'O rei preto foi caminhando para o meio das peças brancas.', 'A rainha captura com xeque.'),
        real('topalov', 3, 'Mais um xeque: agora é o peão!', 'O rei preto foi caçado até a beira do tabuleiro. O Kasparov venceu!', 'Até um peão pode dar xeque. Procure!'),
      ]) },
      { id: 'kasparov8', name: 'A jogada silenciosa', say: 'Em 1977, ainda adolescente, o Kasparov achou uma jogada sem xeque que deixou o rei preto sem saída. Às vezes a jogada mais forte é silenciosa!', kind: 'move', level: move([
        real('negulescu', 0, 'Sem xeque! Leve a rainha para uma casa que fecha a saída do rei.', 'Agora o rei preto não tem casa livre: qualquer xeque pode ser mate.', 'Procure uma jogada da rainha que prenda o rei, sem dar xeque.'),
        real('negulescu', 1, 'A rainha preta veio ajudar. Capture!', 'Agora sobra pouca defesa.', 'Capture a rainha preta.'),
        real('negulescu', 2, 'Xeque-mate!', 'Mate! A jogada silenciosa preparou tudo.', 'Procure o xeque que o rei não consegue escapar.'),
      ]) },
      { id: 'kasparov5', name: 'Desafio final', say: 'Agora jogue contra o Robô Kasparov: ele tira as peças de casa rápido e ataca primeiro!', kind: 'duel' },
    ],
  },
  {
    id: 'mequinho', name: 'Mequinho', full: 'Henrique Mecking, o Mequinho', initials: 'HM', country: 'Brasil', icon: 'escudo', style: 'Contra-ataque', color: '#2fa36b', dark: '#1d7a4e', art: 'o',
    intro: 'O Mequinho, o maior jogador brasileiro, era muito difícil de vencer: segurava o ataque do adversário e depois contra-atacava. Jogando como ele, você aprende a se defender e a pegar o que o outro deixa solto.',
    motto: 'Sua peça está protegida?',
    legends: [
      { name: 'Henrique Mecking (Mequinho)', country: 'Brasil', fact: 'Primeiro Grande Mestre do Brasil, aos 20 anos. Venceu o Interzonal de Petrópolis em 1973 sem perder nenhuma partida e chegou a 3º do mundo.' },
      { name: 'Tigran Petrosian', country: 'Armênia', fact: 'Também jogava assim: campeão mundial de 1963 a 1969, mestre da defesa, que parava os planos do adversário antes de começarem.' },
    ],
    path: [
      { id: 'mequinho1', name: 'Abertura firme', say: 'O Mequinho gostava de começar pelo peão da rainha. Peças bem colocadas e uma defesa firme!', kind: 'move', level: move([
        item(START, ['d4'], 'Comece pelo peão da rainha.', 'Peão firme no centro.', 'O Mequinho começaria pelo peão da rainha.'),
        item(fenAfter('d4 d5'), ['Bf4'], 'Tire o bispo da casa antes de fechar a muralha.', 'Bispo para fora: ele não fica preso atrás dos peões.', 'Leve o bispo da rainha para fora.'),
        item(fenAfter('d4 d5 Bf4 Nf6'), ['e3', 'Nf3'], 'Agora feche a muralha: peão e3 ou cavalo f3.', 'Muralha pronta e o rei pode fazer o roque.', 'Proteja o centro com um peão ou um cavalo.'),
      ]) },
      { id: 'mequinho2', name: 'Muralha de proteção', say: 'Uma peça atacada precisa de ajuda. Salve-a!', kind: 'move', level: move([
        item('4k3/8/8/8/3p4/4B3/8/4K3 w - - 0 1', safeMoves('4k3/8/8/8/3p4/4B3/8/4K3 w - - 0 1'), 'O peão preto ataca o seu bispo. Proteja-o!', 'Bispo a salvo!', 'Assim uma peça sua fica para ser capturada.'),
        item('4k3/8/8/8/5n2/8/6R1/4K3 w - - 0 1', safeMoves('4k3/8/8/8/5n2/8/6R1/4K3 w - - 0 1'), 'O cavalo preto ataca a sua torre. Onde ela fica segura?', 'Torre segura: 5 pontos guardados.', 'Assim uma peça sua fica para ser capturada.'),
        item('4k3/8/8/8/6b1/5N2/8/4K3 w - - 0 1', safeMoves('4k3/8/8/8/6b1/5N2/8/4K3 w - - 0 1'), 'O bispo preto ataca o seu cavalo, e ninguém protege ele. Salve-o!', 'Cavalo salvo!', 'Assim uma peça sua fica para ser capturada.'),
      ]) },
      { id: 'mequinho3', name: 'Segure o ataque', say: 'Em Petrópolis, 1973, o Mequinho não perdeu nenhuma partida: primeiro segurava o ataque, depois contra-atacava. Pare o plano do adversário!', kind: 'move', level: move([
        item('6k1/5ppp/8/8/8/7N/r4PPP/6K1 w - - 0 1', stopMateMoves('6k1/5ppp/8/8/8/7N/r4PPP/6K1 w - - 0 1'), 'A torre preta quer dar mate na sua última fileira. Impeça!', 'Agora o seu rei tem uma casinha para fugir.', 'Ainda dá mate. Abra uma casinha para o rei!'),
        item('6k1/5ppp/3b4/8/7q/2N5/5PPP/5RK1 w - - 0 1', stopMateMoves('6k1/5ppp/3b4/8/7q/2N5/5PPP/5RK1 w - - 0 1'), 'Rainha e bispo pretos miram no h2. Defenda!', 'Ataque parado antes de começar.', 'Ainda dá mate no h2. Proteja essa casa!'),
        item('r5k1/5ppp/8/8/8/7B/5PPP/6K1 w - - 0 1', stopMateMoves('r5k1/5ppp/8/8/8/7B/5PPP/6K1 w - - 0 1'), 'A torre preta pode descer para a sua última fileira. Prepare-se!', 'Muralha com saída: o rei não fica preso.', 'Ainda dá mate. Abra uma casinha para o rei!'),
      ]) },
      { id: 'mequinho4', name: 'Contra-ataque', say: 'Depois de defender, o Mequinho pegava o que o adversário deixou solto!', kind: 'move', level: move([
        item('4k3/8/8/4r3/8/8/1B6/6K1 w - - 0 1', winningMoves('4k3/8/8/4r3/8/8/1B6/6K1 w - - 0 1'), 'Uma peça preta ficou sozinha. Capture!', 'Contra-ataque: 5 pontos!', 'Olhe as diagonais do bispo.'),
        item('4k3/8/2q5/8/3N4/8/8/4K3 w - - 0 1', winningMoves('4k3/8/2q5/8/3N4/8/8/4K3 w - - 0 1'), 'Tem uma rainha sem proteção. Ache o caminho!', 'Cavalo capturou a rainha: 9 pontos!', 'Faça um L com o cavalo.'),
        item('4k3/8/8/8/1b6/8/8/1R2K3 w - - 0 1', winningMoves('4k3/8/8/8/1b6/8/8/1R2K3 w - - 0 1'), 'Mais uma peça solta!', 'A torre subiu e capturou.', 'Siga a coluna da torre.'),
      ]) },
      { id: 'mequinho6', name: 'Mequinho com 13 anos', say: 'Partida de verdade! Em 1965, com 13 anos, o Mequinho jogou de pretas e deu este mate com xeques seguidos. Você joga com as pretas!', kind: 'move', level: move([
        real('vasconcellos', 0, 'Você está de pretas. Dê xeque com o cavalo!', 'O rei branco teve que andar.', 'Procure o xeque do cavalo.'),
        real('vasconcellos', 1, 'A rainha entra com xeque!', 'O rei branco está fugindo.', 'Procure o xeque da rainha.'),
        real('vasconcellos', 2, 'Agora a torre dá xeque!', 'O rei branco não para de fugir.', 'Procure o xeque da torre.'),
        real('vasconcellos', 3, 'Mais um xeque com a torre!', 'Quase lá!', 'A torre dá xeque de novo.'),
        real('vasconcellos', 4, 'Xeque-mate!', 'Mate! Xeque atrás de xeque, sem dar tempo ao adversário.', 'A rainha termina.'),
      ]) },
      { id: 'mequinho7', name: 'Petrópolis, 1973', say: 'No Interzonal de Petrópolis o Mequinho venceu sem perder nenhuma partida. Primeiro de pretas: uma jogada calma que prende o rei. Depois de brancas: um contra-ataque.', kind: 'move', level: move([
        real('savon', 0, 'Você está de pretas. Sem xeque: leve a torre para d5 e feche a saída do rei!', 'O rei branco ficou sem casas: o mate vem na próxima.', 'O Mequinho levou a torre para a quinta fileira.'),
        real('savon', 1, 'Agora sim: xeque-mate!', 'Mate! A jogada calma preparou tudo.', 'A torre dá o mate na coluna do rei.'),
        real('tan', 0, 'Agora de brancas. Capture o peão f7 com o bispo, com xeque!', 'O bispo abriu a defesa do rei preto.', 'Procure a captura com xeque.'),
        real('tan', 1, 'A torre captura o peão c7, com xeque!', 'A rainha preta precisa capturar a torre.', 'A torre captura com xeque.'),
        real('tan', 2, 'A rainha dá xeque: e a rainha preta fica sozinha!', 'Na próxima jogada a sua rainha captura a rainha preta. Contra-ataque!', 'A rainha dá xeque perto do rei.'),
      ]) },
      { id: 'mequinho8', name: 'Contra o Najdorf', say: 'Em 1971, com 19 anos, o Mequinho venceu o Miguel Najdorf, uma lenda do xadrez da Argentina. Primeiro ele se defendeu; depois veio o contra-ataque!', kind: 'move', level: move([
        real('najdorf', 0, 'Entregue a rainha: capture a torre em h7, com xeque!', 'O rei capturou a rainha e ficou na coluna h.', 'A rainha captura em h7.'),
        real('najdorf', 1, 'A torre dá xeque na coluna h!', 'O preto só pode colocar o bispo na frente.', 'Procure o xeque com uma torre.'),
        real('najdorf', 2, 'Capture o bispo: xeque-mate!', 'Mate! O Mequinho entregou a rainha e venceu uma lenda.', 'A torre captura o bispo.'),
      ]) },
      { id: 'mequinho5', name: 'Desafio final', say: 'Agora jogue contra o Robô Mequinho: ele se defende muito bem. Tente furar a defesa!', kind: 'duel' },
    ],
  },
  {
    id: 'magnus', name: 'Magnus', full: 'Magnus Carlsen', initials: 'MC', country: 'Noruega', icon: 'ampulheta', style: 'Paciência e finais', color: '#3aa8e0', dark: '#1f7fb5', art: 'o',
    intro: 'O Magnus Carlsen joga com calma e paciência: transforma uma vantagem pequena em vitória, muitas vezes no final, com poucas peças. Jogando como ele, você aprende planos e finais.',
    motto: 'Calma, plano e paciência.',
    legends: [
      { name: 'Magnus Carlsen', country: 'Noruega', fact: 'Campeão mundial de 2013 a 2023 e dono do maior rating da história. Famoso por vencer posições que pareciam empatadas.' },
      { name: 'Anatoly Karpov', country: 'Rússia', fact: 'Também jogava assim: campeão mundial de 1975 a 1985, apertava o adversário pouco a pouco.' },
    ],
    path: [
      { id: 'magnus1', name: 'Abertura da estratégia', say: 'O Magnus joga de tudo. Comece pelo Gambito da Dama: calmo e muito forte.', kind: 'move', level: move([
        item(START, ['d4'], 'Comece pelo peão da rainha, duas casas.', 'O peão d4 é protegido pela rainha desde o começo.', 'O Magnus começaria pelo peão da rainha.'),
        item(fenAfter('d4 d5'), ['c4'], 'Ofereça o peão do lado: é o Gambito da Dama!', 'Se o preto capturar, você recupera o peão depois e fica com o centro.', 'Tente o peão ao lado do peão d4.'),
        item(fenAfter('d4 d5 c4 e6'), ['Nc3', 'Nf3'], 'Agora traga um cavalo para perto do centro.', 'Peças no centro alcançam mais casas.', 'Mexa um cavalo para perto do centro.'),
      ]) },
      { id: 'magnus2', name: 'Rei e torre', say: 'Técnica de mestre: o seu rei ajuda a torre a dar o mate.', kind: 'move', level: move([
        item('2k5/8/2K5/8/8/8/8/7R w - - 0 1', mateMoves('2k5/8/2K5/8/8/8/8/7R w - - 0 1'), 'Os reis estão frente a frente. Xeque-mate com a torre!', 'O seu rei segura as casas da frente.', 'Leve a torre para a fileira do rei preto.'),
        item('4k3/8/4K3/8/8/8/8/R7 w - - 0 1', mateMoves('4k3/8/4K3/8/8/8/8/R7 w - - 0 1'), 'De novo! Ache o mate.', 'Rei de frente para o rei: assim a torre dá o mate.', 'A torre ataca a última fileira.'),
        item('7k/8/6K1/8/8/8/8/1Q6 w - - 0 1', mateMoves('7k/8/6K1/8/8/8/8/1Q6 w - - 0 1'), 'Agora com a rainha.', 'A rainha fecha a última fileira e o rei vigia o resto.', 'Ataque a última fileira com a rainha.'),
      ]) },
      { id: 'magnus3', name: 'O segredo do final', say: 'O Magnus vence muitas partidas no final, com poucas peças. Um peão que chega do outro lado vira rainha!', kind: 'move', level: move([
        item('8/4P3/8/4K3/8/8/8/k7 w - - 0 1', safePromotions('8/4P3/8/4K3/8/8/8/k7 w - - 0 1'), 'Leve o peão até o fim e transforme em rainha!', 'Uma rainha nova: agora o mate fica fácil.', 'Ande com o peão até a última fileira.'),
        item('3k4/1P6/2K5/8/8/8/8/8 w - - 0 1', safePromotions('3k4/1P6/2K5/8/8/8/8/8 w - - 0 1'), 'Promova o peão sem deixar o rei preto capturar a rainha.', 'O seu rei protege a rainha nova.', 'Promova numa casa que o seu rei protege.'),
        item('8/6P1/5k2/8/8/8/8/K7 w - - 0 1', safePromotions('8/6P1/5k2/8/8/8/8/K7 w - - 0 1'), 'Cuidado: o rei preto está perto. Onde a rainha nova fica segura?', 'Rainha longe do rei preto: segura!', 'O rei preto pode capturar ali. Escolha outra casa.'),
      ]) },
      { id: 'magnus4', name: 'Trocas inteligentes', say: 'Quem planeja bem não deixa peça de graça e captura o que o outro esqueceu.', kind: 'move', level: move([
        item('4k3/8/8/2b5/8/8/8/4K1N1 w - - 0 1', safeMoves('4k3/8/8/2b5/8/8/8/4K1N1 w - - 0 1'), 'Faça uma jogada que não deixe nenhuma peça sua sem proteção.', 'Calma e segurança: assim joga o Magnus.', 'Assim uma peça sua fica para ser capturada.'),
        item('4k3/8/8/8/3n4/8/8/3RK3 w - - 0 1', winningMoves('4k3/8/8/8/3n4/8/8/3RK3 w - - 0 1'), 'Tem uma peça preta sozinha. Capture!', 'Ganhou 3 pontos sem perder nada.', 'Siga a linha da torre.'),
        item('4k3/8/8/1q6/8/8/4B3/4K3 w - - 0 1', winningMoves('4k3/8/8/1q6/8/8/4B3/4K3 w - - 0 1'), 'A rainha preta ficou numa diagonal perigosa…', 'Você ganhou a rainha: 9 pontos!', 'Olhe as diagonais do bispo.'),
      ]) },
      { id: 'magnus6', name: 'Magnus com 13 anos', say: 'Partida de verdade! Em 2004, com 13 anos, o Magnus entregou peças para chegar no rei e ganhou o prêmio de partida mais bonita do torneio.', kind: 'move', level: move([
        real('ernst1', 0, 'Entregue o cavalo em g6!', 'O preto capturou o cavalo, e a coluna h abriu para as peças brancas.', 'O Magnus levou um cavalo até g6.'),
        real('ernstmid', 0, 'Entregue o bispo também: capture o peão h6!', 'As defesas do rei preto estão caindo.', 'O bispo captura perto do rei.'),
        real('ernst2', 0, 'Bem mais tarde: a rainha dá xeque no centro!', 'O rei preto está fugindo.', 'Procure o xeque da rainha.'),
        real('ernst2', 2, 'Termine: xeque-mate!', 'Mate! As peças pretas prenderam o próprio rei.', 'A rainha dá o último xeque.'),
      ]) },
      { id: 'magnus7', name: 'Final com poucas peças', say: 'O Magnus é famoso por vencer com poucas peças no tabuleiro. Veja dois finais dele: até um peão ajuda a dar o mate!', kind: 'move', level: move([
        real('trygstad', 0, 'O peão dá xeque!', 'O rei preto teve que andar.', 'Até um peão pode dar xeque. Procure!'),
        real('trygstad', 1, 'O bispo dá xeque!', 'O rei preto capturou o peão e ficou preso.', 'Procure o xeque do bispo.'),
        real('trygstad', 2, 'Xeque-mate!', 'Mate! Peão, bispo e rainha juntos.', 'A rainha termina.'),
        real('radjabov', 0, 'Outro final: rainha contra torre, com poucos peões. Xeque!', 'A torre preta teve que entrar na frente.', 'Procure o xeque da rainha.'),
        real('radjabov', 1, 'Xeque-mate!', 'Mate! Com poucas peças, cada jogada conta.', 'A rainha captura e dá mate.'),
      ]) },
      { id: 'magnus8', name: 'Campeão do mundo', say: 'Em 2016, no último jogo do campeonato do mundo, o Magnus entregou a rainha para dar mate. O adversário desistiu na hora!', kind: 'move', level: move([
        real('karjakin', 0, 'Entregue a rainha em h6, com xeque!', 'Se capturar com o peão, a torre dá o mate; se capturar com o rei, também!', 'A rainha vai para h6.'),
        real('karjakin', 1, 'Termine: xeque-mate com a torre!', 'Mate! Assim o Magnus continuou campeão do mundo.', 'A torre captura em f7.'),
        real('grischuk', 0, 'Mais um, de 2011: a torre dá xeque!', 'A rainha preta teve que entrar na frente.', 'Procure o xeque da torre.'),
        real('grischuk', 1, 'A rainha dá xeque!', 'O rei preto está quase sem casas.', 'Procure o xeque da rainha.'),
        real('grischuk', 2, 'Xeque-mate!', 'Mate! Calma e precisão até o fim.', 'A rainha captura a rainha preta.'),
      ]) },
      { id: 'magnus5', name: 'Desafio final', say: 'Agora jogue contra o Robô Magnus: ele joga com calma e não deixa nada de graça.', kind: 'duel' },
    ],
  },
  {
    id: 'fischer', name: 'Fischer', full: 'Bobby Fischer', initials: 'BF', country: 'Estados Unidos', icon: 'alvo', style: 'Precisão', color: '#a98bff', dark: '#7d5fe0', art: 'o',
    intro: 'O Bobby Fischer jogava com planos claros e muita precisão: quase sempre começava com o peão do rei e não deixava nada de graça. Jogando como ele, você aprende a jogar limpo e certeiro.',
    motto: 'Jogada clara, sem nada de graça.',
    legends: [
      { name: 'Bobby Fischer', country: 'Estados Unidos', fact: 'Virou Grande Mestre aos 15 anos e foi campeão mundial em 1972, contra o Spassky. Dizia que começar com o peão do rei era o melhor.' },
      { name: 'José Raúl Capablanca', country: 'Cuba', fact: 'Também jogava assim: campeão mundial de 1921 a 1927, famoso pelo jogo simples e claro.' },
    ],
    path: [
      { id: 'fischer1', name: '1.e4, o melhor', say: 'O Fischer começava quase sempre com o peão do rei. Ele dizia que era o melhor começo!', kind: 'move', level: move([
        item(START, ['e4'], 'Peão do rei duas casas, como o Fischer!', 'O centro é seu e as peças podem sair.', 'O Fischer começaria pelo peão do rei.'),
        item(fenAfter('e4 e5'), ['Nf3'], 'Agora o cavalo: ele ataca o peão e5.', 'Peça para fora com ameaça: jogada clara.', 'Tire o cavalo do lado do rei, perto do centro.'),
        item(fenAfter('e4 e5 Nf3 Nc6'), ['Bb5'], 'A Espanhola, a abertura preferida do Fischer: bispo ataca o cavalo que protege o e5.', 'O bispo já pressiona o centro preto.', 'Leve o bispo até o cavalo preto.'),
      ]) },
      { id: 'fischer2', name: 'A variante Fischer', say: 'Uma ideia que leva o nome dele: trocar o bispo pelo cavalo e deixar os peões pretos dobrados.', kind: 'move', level: move([
        item(fenAfter('e4 e5 Nf3 Nc6 Bb5 a6'), ['Bxc6'], 'O peão preto ataca o bispo. Faça a troca: capture o cavalo!', 'Agora os peões pretos ficam dobrados.', 'Capture o cavalo com o bispo.'),
        item(fenAfter('e4 e5 Nf3 Nc6 Bb5 a6 Bxc6 dxc6'), ['O-O'], 'Agora o lance do Fischer: rei seguro com o roque!', 'Rei seguro e a torre pronta para o centro.', 'É hora do roque: rei duas casas para o lado da torre.'),
        item('4k3/8/8/8/8/2n5/8/2R1K3 w - - 0 1', winningMoves('4k3/8/8/8/8/2n5/8/2R1K3 w - - 0 1'), 'Ficou uma peça preta sozinha. Capture!', 'Peça ganha sem perder nada.', 'Siga a coluna da torre.'),
      ]) },
      { id: 'fischer3', name: 'Nada de graça', say: 'O Fischer jogava com precisão: não deixava peça solta e pegava toda peça que o outro esquecia.', kind: 'move', level: move([
        item('4k3/8/3r4/8/8/8/8/3QK3 w - - 0 1', winningMoves('4k3/8/3r4/8/8/8/8/3QK3 w - - 0 1'), 'A torre preta ficou sem proteção. Ache a captura!', 'Ganhou 5 pontos!', 'Siga a coluna da rainha.'),
        item('4k3/8/8/8/8/5p2/6B1/4K3 w - - 0 1', safeMoves('4k3/8/8/8/8/5p2/6B1/4K3 w - - 0 1'), 'O peão preto ataca o seu bispo. Resolva sem deixar nada de graça!', 'Bispo a salvo!', 'Assim uma peça sua fica para ser capturada.'),
        item('4k3/8/8/2q5/8/3N4/8/4K3 w - - 0 1', winningMoves('4k3/8/8/2q5/8/3N4/8/4K3 w - - 0 1'), 'Tem uma peça grande sem proteção perto do seu cavalo…', 'Rainha capturada: 9 pontos!', 'Faça um L com o cavalo.'),
      ]) },
      { id: 'fischer4', name: 'Golpe limpo', say: 'Quando a posição está clara, o Fischer terminava a partida sem perder tempo. Ache o mate!', kind: 'move', level: move([
        item('6k1/5ppp/8/8/8/8/8/R5K1 w - - 0 1', mateMoves('6k1/5ppp/8/8/8/8/8/R5K1 w - - 0 1'), 'Os peões prendem o rei preto. Xeque-mate!', 'Mate do corredor!', 'Leve a torre para a última fileira.'),
        item('6rk/6pp/8/6N1/8/8/8/6K1 w - - 0 1', mateMoves('6rk/6pp/8/6N1/8/8/8/6K1 w - - 0 1'), 'O rei preto está cercado pelas próprias peças. O cavalo dá o mate!', 'Mate sufocado: o rei não tem para onde ir!', 'Procure o salto do cavalo que dá xeque.'),
        item('1k6/8/1K6/8/8/8/8/7Q w - - 0 1', mateMoves('1k6/8/1K6/8/8/8/8/7Q w - - 0 1'), 'O seu rei ajuda. Xeque-mate com a rainha!', 'Rei e rainha juntos: mate!', 'Ataque a última fileira com a rainha.'),
      ]) },
      { id: 'fischer6', name: 'A Partida do Século', say: 'Partida de verdade! Em 1956, com 13 anos, o Fischer jogou de pretas e entregou a rainha. Ela ficou conhecida como "a Partida do Século". Você joga com as pretas!', kind: 'move', level: move([
        real('century1', 0, 'A rainha preta está atacada… e o Fischer deixou! Leve o bispo para e6.', 'O bispo vai ganhar muitas peças em troca da rainha.', 'O Fischer mexeu o bispo, não a rainha.'),
        real('century2', 0, 'Muitas jogadas depois, o fim. Xeque com o cavalo!', 'O rei branco teve que andar.', 'Procure o xeque do cavalo.'),
        real('century2', 1, 'Outro xeque com o cavalo!', 'O rei branco ficou preso na primeira fileira.', 'O cavalo dá xeque de novo.'),
        real('century2', 2, 'Xeque-mate!', 'Mate! O menino de 13 anos venceu a Partida do Século.', 'A torre ou o bispo dão o mate.'),
      ]) },
      { id: 'fischer7', name: 'Fischer contra o computador', say: 'Em 1977 o Fischer jogou contra um computador e venceu! Aqui e numa partida de 1971 ele joga de pretas: entregue uma peça e dê o mate.', kind: 'move', level: move([
        real('greenblatt', 0, 'Você está de pretas. Entregue a torre com xeque!', 'O cavalo capturou a torre e saiu da defesa.', 'A torre dá xeque na primeira fileira.'),
        real('greenblatt', 1, 'Xeque-mate com a rainha!', 'Mate! O computador não viu.', 'A rainha entra na primeira fileira.'),
        real('brandts', 0, 'Entregue a rainha: capture o peão h2, com xeque!', 'O rei capturou a rainha.', 'A rainha captura em h2.'),
        real('brandts', 1, 'Xeque-mate com a torre!', 'Mate! Precisão total.', 'A torre dá o mate na coluna h.'),
      ]) },
      { id: 'fischer8', name: 'Sem perder tempo', say: 'Em 1963 o Fischer venceu o Reuben Fine em só 17 jogadas: peças rápidas e golpes certeiros. Jogue como ele!', kind: 'move', level: move([
        real('fine1', 0, 'O bispo captura o peão g7!', 'O bispo ameaça a torre e abre o rei preto.', 'Procure a captura do bispo perto do rei.'),
        real('fine1', 1, 'A torre dá xeque na coluna e!', 'O rei preto fugiu para d8.', 'Procure o xeque com uma torre.'),
        real('fine1', 2, 'Agora a rainha volta e ataca tudo!', 'Aqui o Fine desistiu: não dava para defender tudo.', 'A rainha volta para g3.'),
        real('pilnik', 0, 'Outra partida, de 1959: entregue a rainha em h7, com xeque!', 'O rei capturou a rainha.', 'A rainha captura em h7.'),
        real('pilnik', 1, 'Xeque-mate com a torre!', 'Mate! Jogadas claras, sem perder tempo.', 'A torre dá o mate na coluna h.'),
      ]) },
      { id: 'fischer5', name: 'Desafio final', say: 'Agora jogue contra o Robô Fischer: ele joga com precisão. Não deixe nada de graça!', kind: 'duel' },
    ],
  },
];
export const mentorById = (id?: string | null) => MENTORS.find(m => m.id === (id && OLD_MENTORS[id] ? OLD_MENTORS[id] : id)) ?? null;
/** "a Judit", "o Magnus". */
export const withArt = (m: Mentor) => `${m.art} ${m.name}`;

/** Falas do robô treinado em cada estilo (desafio final) e a dica da tela de derrota. As falas são do robô, nunca do jogador. */
const DUEL: Record<MentorId, { taunts: Taunts; tip: string; lesson: string }> = {
  judit: { lesson: 'O Robô Judit ataca o tempo todo. Proteja o seu rei e procure o xeque também!', tip: 'o Robô Judit adora dar xeque. Faça o roque cedo e veja se o seu rei está seguro.',
    taunts: { start: 'Bip! Fui treinado no estilo da Judit: vou atacar o seu rei!', capture: 'Bip! Peça entregue, ataque aberto!', lost: 'Uau, boa captura!', check: 'Xeque em mim? Ataque contra ataque!', win: 'Bip! O ataque venceu. Treine e volte!', defeated: 'Você venceu atacando como a Judit! Agora você é Mestre do Ataque!' } },
  kasparov: { lesson: 'O Robô Kasparov tira as peças de casa bem rápido. Desenvolva as suas também e faça o roque!', tip: 'o Robô Kasparov é rápido. Tire o cavalo e o bispo de casa logo no começo e faça o roque.',
    taunts: { start: 'Bip! Estilo Kasparov ligado: quem tira as peças mais rápido?', capture: 'Bip! Iniciativa minha!', lost: 'Ei, você foi mais rápido!', check: 'Bip?! Xeque em mim!', win: 'Bip! Fui mais rápido dessa vez!', defeated: 'Você venceu com energia, como o Kasparov! Agora você é Mestre da Energia!' } },
  mequinho: { lesson: 'O Robô Mequinho se defende muito bem. Ataque junto, com várias peças, para furar a defesa!', tip: 'o Robô Mequinho captura toda peça solta. Antes de mexer, pergunte: minha peça está protegida?',
    taunts: { start: 'Bip! Estilo Mequinho: ninguém fura a minha defesa!', capture: 'Peça solta é peça minha!', lost: 'Ei! Furou a defesa!', check: 'Xeque? Eu aguento!', win: 'A defesa segurou! Volte quando quiser.', defeated: 'Você furou a defesa! Agora você é Mestre da Defesa, como o Mequinho!' } },
  magnus: { lesson: 'O Robô Magnus joga com calma e controla o centro. Coloque as suas peças no meio também!', tip: 'o Robô Magnus gosta do centro. Ponha peões e cavalos no meio do tabuleiro antes de atacar.',
    taunts: { start: 'Bip! Estilo Magnus: vamos jogar com calma.', capture: 'Bip! Essa peça ficou sozinha.', lost: 'Boa! Você viu essa.', check: 'Opa, xeque! Calma, eu saio.', win: 'Calma e paciência venceram. Tente de novo!', defeated: 'Você venceu com paciência, como o Magnus! Agora você é Mestre da Paciência!' } },
  fischer: { lesson: 'O Robô Fischer joga com precisão. Não deixe nenhuma peça sem proteção!', tip: 'o Robô Fischer pega toda peça solta e joga no centro. Proteja as suas peças e ocupe o centro também.',
    taunts: { start: 'Bip! Estilo Fischer: jogadas claras e certeiras.', capture: 'Bip! Peça de graça, peguei.', lost: 'Precisão sua! Boa!', check: 'Bip?! Xeque em mim!', win: 'Bip! Precisão venceu. Tente de novo!', defeated: 'Você venceu com precisão, como o Fischer! Agora você é Mestre da Precisão!' } },
};
/** O robô treinado no estilo (desafio final do caminho): nível perto do Capitão Ferrugem. */
export const mentorBot = (m: Mentor): Bot => ({
  id: m.id, name: `Robô ${m.name}`, short: m.name, art: 'o', rating: 450, color: m.color, look: 'robo', boss: 0, coach: true,
  style: m.motto, lesson: DUEL[m.id].lesson, tip: DUEL[m.id].tip, taunts: DUEL[m.id].taunts,
});
/** "no estilo da Judit", "do Magnus". */
export const daDo = (m: Mentor) => `d${m.art} ${m.name}`;
/** Título de quem vence o desafio final. */
export const masterTitle = (m: Mentor) => ({ judit: 'Mestre do Ataque', kasparov: 'Mestre da Energia', mequinho: 'Mestre da Defesa', magnus: 'Mestre da Paciência', fischer: 'Mestre da Precisão' })[m.id];
/** O Caminho do Mestre abre depois do mundo das jogadas especiais. */
export const PATH_AFTER = 'amigo'; // abre junto com a Liga, depois da partida completa (LEAGUE_AFTER)
/** Passos do Caminho do Mestre já feitos. */
export const pathDone = (m: Mentor, path?: Record<string, number>) => m.path.filter(s => (path?.[s.id] ?? 0) > 0).length;
/** Nível de quem trocou de mestre: pelos passos do caminho (3 = Aprendiz, 6 = Craque) e o desafio final vencido = Mestre. */
export const PATH_STAGES = [0, 3, 6, 8];
export const pathStage = (n: number, won = false) => (won ? 3 : Math.min(2, PATH_STAGES.reduce((s, x, i) => (n >= x ? i : s), 0)));
/** Troca de mestre: cada mestre guarda os próprios passos (quem nunca jogou com ele começa do zero; voltar para um mestre
 *  continua de onde parou). O prêmio de quem já venceu o desafio final fica. */
export function switchMentor<T extends { mentor?: string; switched?: boolean; masters?: string[]; path?: Record<string, number> }>(k: T, id: MentorId): T {
  if (k.mentor === id) return k;
  const masters = [...(k.masters ?? [])];
  for (const m of MENTORS) if ((k.path?.[m.id + '5'] ?? 0) > 0 && !masters.includes(m.id)) masters.push(m.id);
  // Primeira escolha: nada muda. Troca: daí em diante o nível de qualquer mestre conta só pelos passos do caminho dele.
  if (!k.mentor) return { ...k, mentor: id };
  return { ...k, mentor: id, switched: true, masters };
}
/** Passo aberto: o primeiro, o anterior já tem estrela, ou ele mesmo já tem. */
export const stepOpen = (m: Mentor, done: Record<string, number> | undefined, i: number) => i === 0 || (done?.[m.path[i - 1].id] ?? 0) > 0 || (done?.[m.path[i].id] ?? 0) > 0;
// (Passo com estrela nunca tranca: quem venceu o desafio antes das aulas novas continua podendo jogar de novo.)
/** Mestre do estilo: venceu o duelo. */
export const mastered = (m: Mentor, done?: Record<string, number>) => (done?.[m.path[m.path.length - 1].id] ?? 0) > 0;

/** Progresso no mestre atual. Antes de trocar, o mestre sobe pelos mundos terminados (ou pelos passos, o que for mais);
 *  depois de qualquer troca, cada mestre começa do zero e sobe só pelos passos do Caminho do Mestre. */
export function progressOf(k: { mentor?: string; switched?: boolean; path?: Record<string, number>; belts: unknown[] }) {
  const m = mentorById(k.mentor);
  const steps = m ? pathDone(m, k.path) : 0;
  const first = !k.switched;
  const byWorlds = stageOf(k.belts.length), bySteps = pathStage(steps, m ? mastered(m, k.path) : false);
  const useWorlds = first && byWorlds >= bySteps;
  const stage = Math.max(first ? byWorlds : 0, bySteps);
  return useWorlds
    ? { first, stage, unit: 'mundos' as const, have: Math.min(k.belts.length, BELTS.length), total: BELTS.length, need: STAGES.map(x => x.belts) }
    : { first, stage, unit: 'passos' as const, have: steps, total: m?.path.length ?? 5, need: PATH_STAGES };
}
