// Liga dos Robôs: adversários fracos em JavaScript (sem o Stockfish, para a força ser previsível) e o treinador
// que comenta cada lance da criança. Os níveis são aproximados, no estilo dos bots de 250 a 700 do chess.com.
import { moveItem } from './item';
import { Chess, Move, Square } from 'chess.js';
import type { MoveL } from './data';
import { isSeason, SEASONS, SeasonId, seasonById } from './season';

export type BotId = 'bip' | 'bop' | 'ferrugem' | 'dragao' | 'bagunca' | 'treino' | SeasonId | MentorBotId;
/** Robôs treinados em cada estilo de jogador (desafio final do Caminho do Mestre). */
export type MentorBotId = 'judit' | 'kasparov' | 'mequinho' | 'magnus' | 'fischer';
/** Desenho do adversário: robozinho, pirata, dragão ou o Lorde Bagunça. */
export type BotLook = 'robo' | 'pirata' | 'dragao' | 'lorde' | SeasonId;
/** Falas do adversário durante a partida. */
export type Taunts = { start: string; capture: string; lost: string; check: string; win: string; defeated: string };
export type Bot = {
  id: BotId; name: string; rating: number; color: string; look: BotLook;
  /** Nome curto para o placar. */
  short: string;
  /** 0 = robô comum, 1 = chefão, 2 = chefão final. */
  boss: 0 | 1 | 2;
  /** O que ele diz de si mesmo (na lista). */
  style: string;
  /** O que treinar contra ele. */
  lesson: string;
  /** Voltar jogada e avisos da Faísca antes de ele jogar. */
  coach: boolean;
  /** Dica da tela de derrota. */
  tip: string;
  taunts: Taunts;
  /** Artigo do nome ("a Brasa"); o padrão é "o". */
  art?: 'a' | 'o';
  /** Nível do Torneio sem fim (só o robô `treino`). */
  level?: number;
};
/** "o Bip", "a Brasa"; "O Bip"; "do Bip", "da Brasa". */
export const o = (b: Bot) => `${b.art ?? 'o'} ${b.name}`;
export const O = (b: Bot) => `${(b.art ?? 'o').toUpperCase()} ${b.name}`;
export const de = (b: Bot) => `d${b.art ?? 'o'} ${b.name}`;

// Começa com robozinhos fofos e vai ficando "assustador" (de brincadeira): pirata, dragão e o Lorde Bagunça,
// que mandou o Vento Bagunça embaralhar o reino. Chefão vencido vira amigo.
export const BOTS: Bot[] = [
  { id: 'bip', name: 'Bip', short: 'Bip', rating: 250, color: '#5cb86a', look: 'robo', boss: 0, coach: true,
    style: 'Eu jogo quase sem pensar. Bip, bip!', lesson: 'Treine o xeque-mate e capture as peças que eu esquecer.',
    tip: 'o Bip deixa peças sozinhas. Antes de jogar, procure uma peça dele que você possa capturar.',
    taunts: { start: 'Bip, bip! Vamos jogar?', capture: 'Bip! Peguei uma!', lost: 'Bip... minha peça!', check: 'Bip?! Meu rei!', win: 'Bip, bip! Ganhei!', defeated: 'Bip! Você joga muito!' } },
  { id: 'bop', name: 'Bop', short: 'Bop', rating: 350, color: '#4fa8f0', look: 'robo', boss: 0, coach: true,
    style: 'Eu adoro capturar! Tudo o que eu vejo, eu pego.', lesson: 'Proteja as suas peças: o Bop captura tudo o que fica sem defesa.',
    tip: 'o Bop captura qualquer peça que ficar sem proteção. Veja se a sua peça fica segura antes de mexer.',
    taunts: { start: 'Bop! Estou com fome de peças!', capture: 'Nham! Que delícia de peça!', lost: 'Ei, essa era minha!', check: 'Bop?! Xeque em mim?', win: 'Bop! Barriga cheia!', defeated: 'Bop... você me pegou!' } },
  { id: 'ferrugem', name: 'Capitão Ferrugem', short: 'Capitão', rating: 450, color: '#d9783b', look: 'pirata', boss: 1, coach: true,
    style: 'Arrr! Eu cuido das minhas peças e não perco um xeque-mate.', lesson: 'Faça trocas boas: capture peças que valem mais do que a sua.',
    tip: 'conte os pontos antes de trocar: peão 1, cavalo e bispo 3, torre 5, rainha 9.',
    taunts: { start: 'Arrr! Este tabuleiro agora é do meu navio!', capture: 'Arrr! Essa peça vai para o meu baú!', lost: 'Minha peça! Volte aqui, marujo!', check: 'Xeque?! Todos para o bote!', win: 'Arrr! Treine mais e volte, marujo!', defeated: 'Arrr... você venceu! Agora sou da sua tripulação.' } },
  { id: 'dragao', name: 'Dragão de Lata', short: 'Dragão', rating: 550, color: '#2fa58f', look: 'dragao', boss: 1, coach: false,
    style: 'ROAR! Eu penso duas jogadas antes de mexer. E solto fumaça!', lesson: 'Agora sem voltar jogada: pense antes de mexer, como num torneio.',
    tip: 'antes de jogar, pergunte: o que o dragão quer fazer na próxima jogada?',
    taunts: { start: 'ROAR! Só os corajosos enfrentam o Dragão de Lata!', capture: 'Nham! Mais uma peça para a minha coleção!', lost: 'Ai, minha escama de lata!', check: 'Ei! Meu rei está em perigo!', win: 'ROAR! Desta vez eu venci!', defeated: 'Você me venceu... agora eu solto fumaça de alegria!' } },
  { id: 'bagunca', name: 'Lorde Bagunça', short: 'Lorde', rating: 700, color: '#6b4fb8', look: 'lorde', boss: 2, coach: false,
    style: 'Fui eu que mandei o Vento Bagunça embaralhar o reino. Duvido você me vencer!', lesson: 'Use tudo o que aprendeu: desenvolva as peças, proteja o rei e ataque junto.',
    tip: 'tire o cavalo e o bispo de casa cedo, faça o roque e só depois ataque.',
    taunts: { start: 'Rá, rá, rá! Eu sou o Lorde Bagunça, o dono do Vento Bagunça!', capture: 'Bagunçado! Essa peça agora é minha!', lost: 'O quê?! Ninguém captura as minhas peças!', check: 'Xeque em mim?! Impossível!', win: 'Rá, rá! A bagunça venceu... por enquanto!', defeated: 'Você me venceu! O vento parou e o reino está em paz. Posso ser seu amigo?' } },
];
/** Nomes antigos dos robôs (antes dos chefões), para o progresso não se perder. */
export const OLD_IDS: Record<string, BotId> = { zuca: 'ferrugem', tico: 'dragao', mega: 'bagunca' };
export const botById = (id: string): Bot => BOTS.find(b => b.id === id) ?? (isSeason(id) ? seasonBot(id) : BOTS[0]);

/** Quem vem depois de vencer `id`: o próximo da Liga; depois de um chefão de evento, o primeiro robô da Liga que falta vencer.
 *  `null` = a Liga acabou: Torneio sem fim. */
export const nextFoe = (id: BotId, arena?: Partial<Record<string, { wins: number }>>): Bot | null => { const i = BOTS.findIndex(b => b.id === id); return (i >= 0 ? BOTS[i + 1] : BOTS.find(b => !arena?.[b.id]?.wins)) ?? null; };
/** Só vencer o último robô da Liga dá o título (chefão de evento não). */
export const isChampion = (id: BotId) => id === BOTS[BOTS.length - 1].id;

/** Chefão do evento da época (Natal, Páscoa...): força do Torneio sem fim no nível da criança (mínimo 6). */
export function seasonBot(id: SeasonId, level = 8): Bot {
  const s = seasonById(id)!; const L = Math.max(6, level);
  return { id, name: s.boss, short: s.short, rating: 200 + L * 25, color: s.color, look: id, boss: 1, coach: L < 8, level: L, art: s.art,
    style: s.about, lesson: 'É um chefão de festa: jogue com calma, proteja as suas peças e procure o xeque-mate.',
    tip: 'antes de cada jogada, veja se alguma peça sua está atacada e se dá para capturar uma peça solta.', taunts: s.taunts };
}
export const SEASON_BOTS = SEASONS.map(s => s.id);

// ---------- Torneio sem fim ----------
// Um robô que acompanha a criança: ganhou, o próximo fica um nível mais forte; perdeu, um nível mais fraco.
// Nível 1 erra muito; perto do 10 joga como o Capitão Ferrugem; perto do 18, como o Dragão; do 20 em diante, como o Lorde Bagunça.
export const TRAIN_MAX = 30;
/** Nível do primeiro robô do torneio. */
export const TRAIN_START = 3;
export const trainCfg = (level: number) => {
  const L = Math.max(1, Math.min(TRAIN_MAX, level));
  return { depth: L >= 18 ? 3 : 2, noise: Math.max(30, 272 - 12 * L), blunder: Math.max(0.03, 0.37 - 0.02 * L) };
};
const TRAIN_NAMES = ['Parafuso', 'Engrenagem', 'Pistão', 'Antena', 'Mola', 'Chip', 'Turbina', 'Ímã', 'Faroleta', 'Biscoito de Lata'];
const TRAIN_COLORS = ['#5cb86a', '#4fa8f0', '#ff9a3d', '#b07cff', '#ff6b8a', '#2fa58f', '#e0a400', '#6b7fd7', '#d9783b', '#8e6fd1'];
/** O adversário do nível `level` (cada nível tem nome e cor). */
export function trainBot(level: number): Bot {
  const L = Math.max(1, Math.min(TRAIN_MAX, level)); const i = (L - 1) % TRAIN_NAMES.length;
  const name = `Robô ${TRAIN_NAMES[i]}`;
  return {
    id: 'treino', name, short: TRAIN_NAMES[i], rating: 200 + L * 25, color: TRAIN_COLORS[i], look: 'robo', boss: 0, coach: L < 8, level: L,
    style: `Nível ${L}. Eu fico do seu tamanho: se você ganhar, vem um robô mais forte!`, lesson: 'Jogue com calma e use tudo o que aprendeu.',
    tip: 'antes de cada jogada, veja se alguma peça sua está atacada e se dá para capturar uma peça solta.',
    taunts: { start: `Nível ${L}! Vamos ver quem ganha!`, capture: 'Peguei uma peça!', lost: 'Ai, minha peça!', check: 'Xeque em mim?!', win: 'Ganhei! Na próxima o robô fica mais fácil.', defeated: 'Você venceu! O próximo robô vai ser mais forte!' },
  };
}
/** Nível depois da partida: vitória sobe 1 (2 com 3 estrelas), derrota desce 1, empate fica. */
export const nextTrainLevel = (level: number, r: 'win' | 'loss' | 'draw', stars: number) =>
  Math.max(1, Math.min(TRAIN_MAX, level + (r === 'win' ? (stars >= 3 ? 2 : 1) : r === 'loss' ? -1 : 0)));

/** Pontos de cada peça, como se ensina às crianças. */
export const VALUE: Record<string, number> = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 0 };
const NAME: Record<string, string> = { p: 'peão', n: 'cavalo', b: 'bispo', r: 'torre', q: 'rainha', k: 'rei' };
/** "o cavalo", "a torre"... */
export const pieceName = (t: string, withArticle = true) => (withArticle ? (t === 'r' || t === 'q' ? 'a ' : 'o ') : '') + NAME[t];

const CP: Record<string, number> = { p: 100, n: 310, b: 320, r: 500, q: 900, k: 0 };

/** Avaliação simples (material + centro + avanço dos peões), do ponto de vista de quem joga. */
function evalBoard(c: Chess): number {
  let s = 0; const b = c.board();
  for (let r = 0; r < 8; r++) for (let f = 0; f < 8; f++) {
    const p = b[r][f]; if (!p) continue;
    let v = CP[p.type];
    const center = 12 - 3 * (Math.abs(3.5 - f) + Math.abs(3.5 - r));
    if (p.type === 'n' || p.type === 'b') v += center;
    else if (p.type === 'p') v += (p.color === 'w' ? 6 - r : r - 1) * 5;
    s += p.color === 'w' ? v : -v;
  }
  return c.turn() === 'w' ? s : -s;
}
const orderMoves = (ms: Move[]) => ms.sort((a, b) => (b.captured ? CP[b.captured] * 10 - CP[b.piece] : 0) - (a.captured ? CP[a.captured] * 10 - CP[a.piece] : 0));

/** Busca alfa-beta curtinha. Devolve a nota de cada lance da raiz, ou null se passar do tempo. */
function scoreMoves(c: Chess, depth: number, deadline = Infinity, only?: Move[]): { m: Move; v: number }[] | null {
  let n = 0;
  const search = (d: number, a: number, b: number): number => {
    if ((++n & 255) === 0 && Date.now() > deadline) throw new Error('tempo');
    if (d === 0) return evalBoard(c);
    // Gera os lances uma vez só (isCheckmate/isDraw gerariam de novo e deixam tudo bem mais lento).
    const ms = c.moves({ verbose: true });
    if (!ms.length) return c.inCheck() ? -100000 - d : 0;
    for (const m of orderMoves(ms)) {
      c.move(m); const v = -search(d - 1, -b, -a); c.undo();
      if (v >= b) return v;
      if (v > a) a = v;
    }
    return a;
  };
  const root = only ?? orderMoves(c.moves({ verbose: true })); const out: { m: Move; v: number }[] = [];
  try { for (const m of root) { c.move(m); try { out.push({ m, v: -search(depth - 1, -1e9, 1e9) }); } finally { c.undo(); } } }
  catch { return null; }
  return out;
}
/** Tempo máximo da busca de 3 lances (os testes podem aumentar). */
export const SEARCH = { ms: 900 };
/** Profundidade 2 sempre; 3 se der tempo (o celular não pode travar). */
// Cada busca usa uma cópia do tabuleiro: se o tempo acabar no meio, a cópia fica bagunçada e é descartada.
function deepScores(c: Chess, depth: number, ms: number) {
  const two = scoreMoves(new Chess(c.fen()), 2)!;
  if (depth <= 2) return two;
  // Só os 6 melhores lances da busca rasa são olhados mais fundo: bem mais rápido no celular.
  const top = [...two].sort((a, b) => b.v - a.v).slice(0, 6).map(x => x.m);
  return scoreMoves(new Chess(c.fen()), depth, Date.now() + ms, top) ?? two;
}

/** Distância (em casas de rei) entre duas casas. */
const dist = (a: string, b: string) => Math.max(Math.abs(a.charCodeAt(0) - b.charCodeAt(0)), Math.abs(+a[1] - +b[1]));
const kingSq = (c: Chess, color: 'w' | 'b') => { for (const row of c.board()) for (const p of row) if (p && p.type === 'k' && p.color === color) return p.square; return 'e1'; };
const centrality = (s: string) => 7 - (Math.abs(s.charCodeAt(0) - 100.5) + Math.abs(+s[1] - 4.5));
/** Peças do outro lado atacadas por este lance (para a iniciativa). */
const attacks = (c: Chess, m: Move) => { c.move(m); const foe = c.turn(); let n = 0; for (const row of c.board()) for (const p of row) if (p && p.color === foe && p.type !== 'p' && c.isAttacked(p.square, m.color)) n++; c.undo(); return n; };
const mat = (c: Chess, col: 'w' | 'b') => c.board().flat().reduce((a, p) => a + (p && p.color === col ? CP[p.type] : 0), 0);
const heavy = (c: Chess) => c.board().flat().filter(p => p && p.type !== 'p' && p.type !== 'k').length;
type StyleFn = (c: Chess, m: Move) => number;
/** O jeito de cada estilo: um bônus na escolha do lance, por cima da busca. */
const STYLE: Record<MentorBotId, StyleFn> = {
  // Judit: adora xeque, captura, chegar perto do rei inimigo e avançar os peões contra ele; aceita entregar um pouco para atacar.
  judit: (c, m) => {
    const foeK = kingSq(c, m.color === 'w' ? 'b' : 'w');
    let v = (m.san.includes('+') ? 45 : 0) + (m.captured ? 20 : 0);
    if (m.piece !== 'k' && m.piece !== 'p') v += (dist(m.from, foeK) - dist(m.to, foeK)) * 14;
    if (m.piece === 'p' && Math.abs(m.to.charCodeAt(0) - foeK.charCodeAt(0)) <= 1 && c.moveNumber() > 8) v += 18; // peões contra o rei
    // Sacrifício: perder até um cavalo/bispo vale se o lance chega com xeque perto do rei.
    if (m.san.includes('+') && dist(m.to, foeK) <= 1) v += 120;
    return v;
  },
  // Kasparov: tira as peças de casa rápido, faz o roque, não sai cedo com a rainha e joga com iniciativa (ameaças).
  kasparov: (c, m) => (m.isKingsideCastle() || m.isQueensideCastle() ? 55 : 0) + ((m.piece === 'n' || m.piece === 'b') && (m.from[1] === '1' || m.from[1] === '8') ? 35 : 0) + (m.piece === 'q' && c.moveNumber() < 8 ? -50 : 0) + (m.san.includes('+') ? 15 : 0) + attacks(c, m) * 12,
  // Mequinho: roque, peças protegidas, nada de peça solta; depois contra-ataca o que o outro deixou solto.
  mequinho: (c, m) => {
    if (m.isKingsideCastle() || m.isQueensideCastle()) return 70;
    let v = 0;
    if (m.captured) { c.move(m); const back = c.isAttacked(m.to, c.turn()) ? 0 : 1; c.undo(); v += back * 35; } // capturar o que está solto
    c.move(m); const foe = c.turn(); const hit = c.isAttacked(m.to, foe); const guard = c.isAttacked(m.to, m.color); c.undo();
    return v + (hit && !guard ? -CP[m.piece] * 0.6 : guard ? 15 : 0);
  },
  // Magnus: peças no centro com calma; ganhando, troca peças; no final, rei ativo e peões para a frente.
  magnus: (c, m) => {
    let v = m.piece !== 'k' ? (centrality(m.to) - centrality(m.from)) * 9 : 0;
    const ahead = mat(c, m.color) - mat(c, m.color === 'w' ? 'b' : 'w');
    if (m.captured && ahead >= 150) v += 30; // trocas quando está ganhando
    if (heavy(c) <= 6) { if (m.piece === 'k') v += (centrality(m.to) - centrality(m.from)) * 14; if (m.piece === 'p') v += 20; }
    return v;
  },
  // Fischer: centro, peças para fora, nenhuma peça solta e pega toda peça que o outro esquece.
  fischer: (c, m) => {
    let v = (m.piece !== 'k' ? (centrality(m.to) - centrality(m.from)) * 5 : 0) + ((m.piece === 'n' || m.piece === 'b') && (m.from[1] === '1' || m.from[1] === '8') ? 20 : 0);
    c.move(m); const foe = c.turn(); const hit = c.isAttacked(m.to, foe); const guard = c.isAttacked(m.to, m.color); c.undo();
    if (hit && !guard) v -= CP[m.piece] * 0.5;
    if (m.captured) { c.move(m); const back = c.isAttacked(m.to, c.turn()); c.undo(); if (!back) v += 30; }
    return v;
  },
};

/** O jeito dos robôs da Liga no Modo livre, onde qualquer um joga em qualquer rating. */
const ROBOT_STYLE: Partial<Record<BotId, StyleFn>> = {
  bip: (c, m) => (m.piece === 'p' ? 15 : 0), // adora empurrar peões
  bop: (c, m) => (m.captured ? 35 : 0), // adora capturar
  ferrugem: (c, m) => (m.captured ? VALUE[m.captured] * 9 : 0), // pirata: quanto maior o tesouro, melhor
  dragao: (c, m) => (m.san.includes('+') ? 40 : 0) + attacks(c, m) * 8, // cospe fogo: xeques e ameaças
  bagunca: (c, m) => (m.piece !== 'k' && m.piece !== 'p' ? (dist(m.from, kingSq(c, m.color === 'w' ? 'b' : 'w')) - dist(m.to, kingSq(c, m.color === 'w' ? 'b' : 'w'))) * 9 : 0), // corre para cima do rei
};
export const styleOf = (id: BotId): StyleFn | undefined => STYLE[id as MentorBotId] ?? ROBOT_STYLE[id];

// ---------- Aberturas de verdade de cada mestre (o robô joga de pretas) ----------
// Najdorf: Fischer e Kasparov; Índia do Rei: Kasparov, Fischer e Judit; Siciliana: Judit e Mequinho; Nimzo-Índia e 1...e5: Magnus.
const NAJDORF = 'e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 a6';
const KID = 'd4 Nf6 c4 g6 Nc3 Bg7 e4 d6';
const LINES: Record<MentorBotId, [string, string][]> = {
  judit: [[NAJDORF, 'Siciliana Najdorf'], ['e4 c5 Nc3 d6', 'Siciliana'], ['e4 c5 Bc4 e6', 'Siciliana'], [KID, 'Índia do Rei'], ['d4 Nf6 Nf3 g6', 'Índia do Rei'], ['c4 g6', 'Índia do Rei']],
  kasparov: [[NAJDORF, 'Siciliana Najdorf'], ['e4 c5 Nc3 Nc6', 'Siciliana'], [KID, 'Índia do Rei'], ['d4 Nf6 c4 g6 Nc3 d5', 'Grünfeld'], ['d4 Nf6 Nf3 g6', 'Índia do Rei']],
  mequinho: [[NAJDORF, 'Siciliana Najdorf'], ['e4 c5 Bc4 e6', 'Siciliana'], ['e4 c5 Nc3 Nc6', 'Siciliana'], ['d4 d5 c4 e6 Nc3 Nf6', 'Gambito da Dama Recusado']],
  magnus: [['e4 e5 Nf3 Nc6 Bb5 Nf6', 'Defesa Berlinense'], ['e4 e5 Nf3 Nc6 Bc4 Bc5', 'Italiana'], ['e4 e5 Nf3 Nc6 d4 exd4 Nxd4 Nf6', 'Escocesa'], ['e4 e5 Bc4 Nf6', 'Abertura do Bispo'], ['e4 e5 Nc3 Nf6', 'Vienense'], ['d4 Nf6 c4 e6 Nc3 Bb4', 'Nimzo-Índia']],
  fischer: [[NAJDORF, 'Siciliana Najdorf'], ['e4 c5 Bc4 e6', 'Siciliana'], ['e4 c5 Nc3 Nc6', 'Siciliana'], [KID, 'Índia do Rei'], ['Nf3 Nf6 c4 g6 Nc3 Bg7 d4 O-O', 'a abertura da Partida do Século']],
};
const posKey = (fen: string) => fen.split(' ').slice(0, 4).join(' ');
/** Livro: posição → jogadas do mestre nela (com o nome da abertura). */
const BOOK: Record<string, Record<string, { san: string; name: string }[]>> = (() => {
  const out: Record<string, Record<string, { san: string; name: string }[]>> = {};
  for (const [id, lines] of Object.entries(LINES)) {
    const b: Record<string, { san: string; name: string }[]> = (out[id] = {});
    for (const [line, name] of lines) {
      const c = new Chess(); const ms = line.split(' ');
      ms.forEach((san, i) => { if (i % 2 === 1) { const k = posKey(c.fen()); (b[k] ??= []).some(x => x.san === san) || b[k].push({ san, name }); } c.move(san); });
    }
  }
  return out;
})();
/** Jogada de livro do mestre nesta posição (ou null). */
export function bookMove(fen: string, id: string, rnd: () => number = Math.random) {
  const opts = BOOK[id]?.[posKey(fen)]; if (!opts?.length) return null;
  return opts[Math.floor(rnd() * opts.length)];
}

const pickRandom = <T,>(xs: T[], rnd: () => number) => xs[Math.floor(rnd() * xs.length)];
// O próprio nome do lance já diz se é mate (`#`) ou xeque (`+`): bem mais rápido do que jogar e conferir um por um.
const mateIn1 = (c: Chess) => (c.moves().some(m => m.endsWith('#')) ? c.moves({ verbose: true }).find(m => m.san.endsWith('#')) ?? null : null);

/** Lance do robô. `rnd` pode ser trocado nos testes. */
export function botMove(fen: string, id: BotId, rnd: () => number = Math.random, level = 1): Move | null {
  const c = new Chess(fen);
  const ms = c.moves({ verbose: true });
  if (!ms.length) return null;
  if (id === 'bip') {
    // Quase sempre um lance qualquer; às vezes captura o que estiver à mão. Não vê xeque-mate.
    const caps = ms.filter(m => m.captured);
    return caps.length && rnd() < 0.3 ? pickRandom(caps, rnd) : pickRandom(ms, rnd);
  }
  if (id === 'bop') {
    // Captura sempre a peça mais valiosa que conseguir, mesmo que perca a sua na volta.
    const mate = rnd() < 0.5 ? mateIn1(c) : null; if (mate) return mate;
    const caps = ms.filter(m => m.captured).sort((a, b) => VALUE[b.captured!] - VALUE[a.captured!]);
    if (caps.length) return caps[0];
    const checks = ms.filter(m => m.san.includes('+'));
    return checks.length && rnd() < 0.3 ? pickRandom(checks, rnd) : pickRandom(ms, rnd);
  }
  const cfg = isSeason(id) ? trainCfg(level) : { ferrugem: { depth: 2, noise: 140, blunder: 0.15 }, dragao: { depth: 2, noise: 60, blunder: 0.08 }, bagunca: { depth: 3, noise: 30, blunder: 0.04 },
    treino: trainCfg(level), judit: { depth: 2, noise: 110, blunder: 0.14 }, magnus: { depth: 2, noise: 70, blunder: 0.10 }, mequinho: { depth: 2, noise: 90, blunder: 0.12 }, kasparov: { depth: 2, noise: 90, blunder: 0.12 }, fischer: { depth: 2, noise: 80, blunder: 0.11 } }[id as Exclude<BotId, SeasonId | 'bip' | 'bop'>];
  return searchMove(c, id, cfg, STYLE[id as MentorBotId], rnd);
}
/** Força do robô em JS: `depth` = jogadas à frente, `noise` = quanto ele se engana na conta, `blunder` = chance de jogar qualquer coisa. */
export type Strength = { depth: number; noise: number; blunder: number };
/** Jogada com a busca em JS, no jeito (`style`) de quem joga. */
export function searchMove(c: Chess, id: BotId, cfg: Strength, style: StyleFn | undefined, rnd: () => number = Math.random): Move | null {
  const ms = c.moves({ verbose: true }); if (!ms.length) return null;
  const mate = mateIn1(c); if (mate) return mate;
  // Robô de mestre: nas primeiras jogadas, a abertura que o mestre de verdade jogava.
  const book = bookMove(c.fen(), id, rnd); if (book) { const bm = ms.find(m => m.san === book.san); if (bm) return Object.assign(bm, { book: book.name }); }
  if (rnd() < cfg.blunder) return pickRandom(ms, rnd);
  const scored = deepScores(c, cfg.depth, SEARCH.ms).map(x => ({ ...x, v: x.v + (style ? style(c, x.m) : 0) + (rnd() - 0.5) * 2 * cfg.noise }));
  scored.sort((a, b) => b.v - a.v);
  return scored[0].m;
}

/** O melhor lance para a dica da Faísca (busca de 3 lances, sem sorteio). */
export function bestMove(fen: string): Move | null {
  const c = new Chess(fen);
  const mate = mateIn1(c); if (mate) return mate;
  const s = deepScores(c, 3, 900); if (!s.length) return null;
  s.sort((a, b) => b.v - a.v); return s[0].m;
}

/** Quanto se ganha com uma captura, olhando se dá para capturar de volta na mesma casa. */
export function captureGain(c: Chess, m: Move): number {
  c.move(m);
  const back = c.isAttacked(m.to, c.turn()) && c.moves({ verbose: true }).some(x => x.to === m.to);
  c.undo();
  return VALUE[m.captured!] - (back ? VALUE[m.piece] : 0);
}
/** Todas as capturas de quem joga agora. Só gera os lances das peças que atacam alguém: listar tudo é a parte lenta do chess.js. */
function captures(c: Chess): Move[] {
  const me = c.turn(); const from = new Set<Square>();
  for (const row of c.board()) for (const p of row) if (p && p.color !== me && p.type !== 'k') c.attackers(p.square, me).forEach(s => from.add(s));
  // En passant: a casa de chegada está vazia, então os peões entram todos.
  if (c.fen().split(' ')[3] !== '-') c.findPiece({ type: 'p', color: me }).forEach(s => from.add(s));
  const order = (s: string) => (8 - +s[1]) * 8 + s.charCodeAt(0);
  return [...from].sort((a, b) => order(a) - order(b)).flatMap(square => c.moves({ square, verbose: true })).filter(m => m.captured);
}
/** O outro lado captura agora alguma peça de graça (ganhando 2 pontos ou mais)? */
const loses = (c: Chess) => {
  const me = c.turn();
  return c.board().some(row => row.some(p => p && p.color !== me && VALUE[p.type] >= 2 && c.isAttacked(p.square, me))) && (freeCapture(c)?.gain ?? 0) >= 2;
};
/** A melhor captura "de graça" (que ganha pontos) para quem joga agora. */
export function freeCapture(c: Chess): (Move & { gain: number }) | null {
  let best: (Move & { gain: number }) | null = null;
  for (const m of captures(c)) {
    const gain = captureGain(c, m);
    if (gain > 0 && (!best || gain > best.gain)) best = { ...m, gain } as Move & { gain: number };
  }
  return best;
}

export type Comment = {
  text: string;
  tone?: 'ok' | 'bad';
  /** Seta para mostrar (lance perdido ou a peça em perigo). */
  arrow?: { from: string; to: string };
  /** Pergunta se a criança quer voltar o lance (só nos robôs com treinador). */
  undo?: boolean;
  /** Quem fala: o mestre da criança (`mentorTalk.ts`); sem isso, a Faísca. */
  by?: string;
};

/** Comentário da Faísca depois do lance da criança. `pre` é a posição antes do lance. */
export function afterKidMove(preFen: string, mv: Move, bot: Bot): Comment {
  const pre = new Chess(preFen); const post = new Chess(preFen); post.move(mv);
  const missedMate = mateIn1(pre);
  const threat = post.isGameOver() ? null : freeCapture(post);
  const took = mv.captured ? VALUE[mv.captured] : 0;
  const danger = threat && threat.gain >= 2 && threat.gain > took ? threat : null;
  if (missedMate && !(missedMate.from === mv.from && missedMate.to === mv.to)) {
    return bot.coach
      ? { text: 'Psiu! Tinha um xeque-mate escondido. Quer voltar e procurar?', undo: true, tone: 'bad' }
      : { text: `Tinha um xeque-mate: ${pieceName(missedMate.piece)} em ${missedMate.to}. Da próxima vez, olhe todos os xeques!`, arrow: { from: missedMate.from, to: missedMate.to }, tone: 'bad' };
  }
  if (danger) {
    const victim = pieceName(danger.captured!);
    return bot.coach
      ? { text: `Cuidado! Assim ${o(bot)} pode capturar ${victim} em ${danger.to} (vale ${VALUE[danger.captured!]}). Quer voltar a jogada?`, undo: true, tone: 'bad', arrow: { from: danger.from, to: danger.to } }
      : { text: 'O robô está pensando…' };
  }
  if (mv.captured) {
    const gain = captureGain(pre, mv);
    return gain > 0
      ? { text: `Boa captura! Você ganhou ${pieceName(mv.captured)} (${VALUE[mv.captured]} ${VALUE[mv.captured] === 1 ? 'ponto' : 'pontos'}).`, tone: 'ok' }
      : { text: `Troca! Você capturou ${pieceName(mv.captured)}, e ${o(bot)} pode capturar de volta.` };
  }
  if (post.inCheck()) return { text: `Xeque! O rei ${de(bot)} precisa fugir.`, tone: 'ok' };
  const free = bot.coach ? freeCapture(pre) : null;
  if (free && free.gain >= 2) return { text: `Você viu? ${cap(pieceName(free.captured!))} ${de(bot)} em ${free.to} estava sem proteção.`, arrow: { from: free.from, to: free.to } };
  return { text: `${O(bot)} está pensando…` };
}

/** Comentário depois do lance do robô (a criança vai jogar agora). */
export function afterBotMove(c: Chess, mv: Move, bot: Bot): Comment {
  if (c.inCheck()) return { text: 'Seu rei está em xeque! Fuja com o rei, coloque uma peça na frente ou capture quem deu o xeque.', tone: 'bad' };
  if (mv.captured) return { text: `${O(bot)} capturou ${pieceName(mv.captured)}. ${bot.coach ? 'Será que dá para capturar de volta?' : 'Sua vez!'}`, tone: 'bad' };
  if (bot.coach && mateIn1(c)) return { text: 'Tem um xeque-mate escondido! Procure os xeques.', tone: 'ok' };
  const free = bot.coach ? freeCapture(c) : null;
  if (free && free.gain >= 2) return { text: `Olhe bem: tem uma peça ${de(bot)} sem proteção!`, tone: 'ok' };
  return { text: TIPS[Math.floor(Math.random() * TIPS.length)] };
}

const cap = (s: string) => s[0].toUpperCase() + s.slice(1);
const TIPS = [
  'Sua vez! O que o robô quer fazer agora?',
  'Sua vez! Alguma peça sua está sem proteção?',
  'Sua vez! Tem algum xeque para dar?',
  'Sua vez! Dá para capturar alguma peça?',
];

// ---------- Empate ----------
export type Draw = 'preso' | 'repetiu' | 'cinquenta' | 'pecas';
/** Por que a partida empatou (com o histórico: a repetição não aparece num tabuleiro montado só pela posição). */
export const drawReason = (c: Chess): Draw | null => (c.isStalemate() ? 'preso' : c.isInsufficientMaterial() ? 'pecas' : c.isThreefoldRepetition() ? 'repetiu' : c.isDrawByFiftyMoves() ? 'cinquenta' : null);
/** O motivo, para a criança. `king` = de quem é o rei preso ("O rei do Bip", "O seu rei"). */
export const drawText = (d: Draw, king = 'O rei') => ({
  preso: `${king} não está em xeque, mas não tem jogada. Dá empate.`,
  repetiu: 'As peças ficaram três vezes nos mesmos lugares. Dá empate.',
  cinquenta: 'Foram 50 jogadas sem capturar e sem mexer peões. Dá empate.',
  pecas: 'Sobraram poucas peças: ninguém consegue dar xeque-mate. Dá empate.',
}[d]);
/** O que fazer da próxima vez. */
export const DRAW_TIP: Record<Draw, string> = {
  preso: 'Quando estiver ganhando, deixe uma casa para o rei fugir até você dar o xeque-mate.',
  repetiu: 'Quando estiver ganhando, faça uma jogada nova em vez de ir e voltar com a mesma peça.',
  cinquenta: 'Leve um peão até o outro lado: ele vira rainha e ajuda a dar o xeque-mate.',
  pecas: 'Cuide dos seus peões: no fim da partida, um deles pode virar rainha.',
};
/** A última jogada empatou sem querer? Só se quem jogou não estava perdendo, ainda podia ganhar e tinha outra jogada. */
export function drawSlip(c: Chess): Draw | null {
  const why = drawReason(c); if (!why) return null;
  const mv = c.undo(); if (!mv) return null;
  const mine = c.board().flat().filter(p => p && p.color === mv.color).map(p => p!.type); const minor = mine.filter(t => t === 'n' || t === 'b').length;
  const canWin = mine.some(t => t === 'p' || t === 'r' || t === 'q') || minor >= 2;
  const other = canWin && mat(c, mv.color) >= mat(c, mv.color === 'w' ? 'b' : 'w') && c.moves({ verbose: true }).some(m => { c.move(m); const ok = !c.isDraw(); c.undo(); return ok; });
  c.move(mv); return other ? why : null;
}

/** Pontos de material capturados por cada lado (para o placar). */
export function points(fen: string) {
  const start: Record<string, number> = { p: 8, n: 2, b: 2, r: 2, q: 1 };
  const have: Record<'w' | 'b', Record<string, number>> = { w: { p: 0, n: 0, b: 0, r: 0, q: 0 }, b: { p: 0, n: 0, b: 0, r: 0, q: 0 } };
  for (const row of new Chess(fen).board()) for (const p of row) if (p && p.type !== 'k') have[p.color][p.type]++;
  // O que falta de cada cor foi capturado pelo outro lado (promoções podem passar do começo, por isso o max).
  const lost = (col: 'w' | 'b') => Object.entries(start).flatMap(([t, n]) => Array(Math.max(0, n - have[col][t])).fill(t) as string[]);
  const sum = (xs: string[]) => xs.reduce((a, t) => a + VALUE[t], 0);
  const byKid = lost('b'), byBot = lost('w');
  return { byKid, byBot, kid: sum(byKid), bot: sum(byBot) };
}

export const sq = (s: string) => s as Square;

// ---------- Treino antes de cada chefão ----------
/** Jogadas que não deixam nenhuma peça para o adversário capturar de graça. */
export function safeMoves(fen: string) {
  const c = new Chess(fen);
  return c.moves({ verbose: true }).filter(m => { c.move(m); const bad = loses(c); c.undo(); return !bad; }).map(m => m.san);
}
/** Capturas que ganham pontos (ou xeque-mate). */
export function winningMoves(fen: string) {
  const c = new Chess(fen);
  return c.moves({ verbose: true }).filter(m => m.san.endsWith('#') || (!!m.captured && captureGain(c, m) > 0)).map(m => m.san);
}
const item = moveItem;
const START = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';
/** Um treino curto para cada chefão, com o que ele cobra na partida. */
export const PREP: Partial<Record<BotId, { name: string; say: string; level: MoveL }>> = {
  ferrugem: { name: 'Treino: proteja as peças', say: 'O Capitão Ferrugem captura tudo o que fica sozinho. Salve as suas peças!', level: { type: 'move', items: [
    item('4k3/8/8/3p4/4N3/8/8/4K3 w - - 0 1', safeMoves, 'O peão preto ataca o seu cavalo! Leve-o para uma casa segura.', 'Peça segura é peça que o adversário não captura de graça.', 'Assim ainda dá para capturar uma peça sua de graça. Tente de novo!'),
    item('4k3/8/2p5/1B6/8/8/8/4K3 w - - 0 1', safeMoves, 'Agora é o bispo que está em perigo. Salve-o!', 'Muito bem! Olhar se a peça está atacada é o primeiro hábito de quem joga bem.', 'Assim ainda dá para capturar uma peça sua de graça. Tente de novo!'),
    item('4k3/8/8/8/8/1n6/8/R3K3 w - - 0 1', safeMoves, 'O cavalo preto ataca a sua torre. Onde ela fica segura?', 'A torre vale 5 pontos: nunca a deixe sozinha!', 'Assim ainda dá para capturar uma peça sua de graça. Tente de novo!'),
  ] } },
  dragao: { name: 'Treino: ache a peça solta', say: 'O Dragão também esquece peças. Capture a que ficou sem proteção!', level: { type: 'move', items: [
    item('4k3/8/8/6q1/8/8/8/2B1K3 w - - 0 1', winningMoves, 'Tem uma peça preta sem proteção. Capture!', 'Você ganhou a rainha: 9 pontos!', 'Procure uma captura que ganhe pontos. Olhe as diagonais do bispo!'),
    item('4k3/8/8/8/8/5r2/8/4K1N1 w - - 0 1', winningMoves, 'E agora? Qual peça preta está sozinha?', 'O cavalo pulou e capturou a torre!', 'Procure uma captura que ganhe pontos. Lembre que o cavalo pula em L.'),
    item('4k3/8/3n4/8/8/8/8/3RK3 w - - 0 1', winningMoves, 'Mais uma! Capture a peça solta.', 'A torre andou reto e capturou o cavalo.', 'Procure uma captura que ganhe pontos. Siga as linhas da torre.'),
  ] } },
  bagunca: { name: 'Treino: jogue como campeão', say: 'Para vencer o Lorde Bagunça: centro, rei protegido e ataque em dupla!', level: { type: 'move', items: [
    item(START, ['e4', 'd4', 'Nf3', 'Nc3'], 'Comece pelo centro: mexa um peão do meio ou um cavalo.', 'Peças no centro alcançam mais casas.', 'Funciona, mas é melhor começar pelo centro: um peão do meio ou um cavalo.'),
    item('r1bqk2r/pppp1ppp/2n2n2/2b1p3/2B1P3/5N2/PPPP1PPP/RNBQK2R w KQkq - 4 4', ['O-O'], 'Proteja o rei antes de atacar: faça o roque!', 'Rei protegido no canto, torre pronta para jogar.', 'Antes de atacar, proteja o rei com o roque.'),
    item('r1bqkb1r/pppp1ppp/2n2n2/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR w KQkq - 4 4', ['Qxf7#'], 'Rainha e bispo juntos: dê xeque-mate!', 'Um ataque em dupla: o bispo protege a rainha no f7.', 'Procure uma jogada em que a rainha e o bispo atacam juntos o rei.'),
  ] } },
};

// ---------- Ajudantes para montar exercícios (jogadas certas calculadas, nunca escritas à mão) ----------
/** Jogadas que dão xeque-mate. */
export function mateMoves(fen: string) { return new Chess(fen).moves().filter(m => m.endsWith('#')); }
/** Jogadas que dão xeque. */
export function checkMoves(fen: string) { return new Chess(fen).moves().filter(m => /[+#]$/.test(m)); }
/** Jogadas que tiram um cavalo ou bispo da casa inicial, ou fazem o roque. */
export function devMoves(fen: string) {
  const c = new Chess(fen); const home = c.turn() === 'w' ? '1' : '8';
  return c.moves({ verbose: true }).filter(m => m.san.startsWith('O-O') || ((m.piece === 'n' || m.piece === 'b') && m.from[1] === home)).map(m => m.san);
}
/** Jogadas depois das quais o adversário não tem xeque-mate em uma. */
export function stopMateMoves(fen: string) {
  const c = new Chess(fen);
  return c.moves({ verbose: true }).filter(m => { c.move(m); const ok = !c.moves().some(x => x.endsWith('#')); c.undo(); return ok; }).map(m => m.san);
}
/** Promoções em que a peça nova não fica para o adversário capturar de graça. */
export function safePromotions(fen: string) {
  const c = new Chess(fen);
  return c.moves({ verbose: true }).filter(m => m.promotion === 'q').filter(m => { c.move(m); const t = freeCapture(c); c.undo(); return !t || t.gain < 2; }).map(m => m.san);
}
/** Posição depois de uma sequência de jogadas a partir do início. */
export function fenAfter(moves: string) { const c = new Chess(); if (moves) for (const m of moves.split(' ')) c.move(m); return c.fen(); }
