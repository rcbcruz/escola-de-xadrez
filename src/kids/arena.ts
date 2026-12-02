// Liga dos Robôs: adversários fracos em JavaScript (sem o Stockfish, para a força ser previsível) e o treinador
// que comenta cada lance da criança. Os níveis são aproximados, no estilo dos bots de 250 a 700 do chess.com.
import { Chess, Move, Square } from 'chess.js';

export type BotId = 'bip' | 'bop' | 'ferrugem' | 'dragao' | 'bagunca';
/** Desenho do adversário: robozinho, pirata, dragão ou o Lorde Bagunça. */
export type BotLook = 'robo' | 'pirata' | 'dragao' | 'lorde';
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
};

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
export const botById = (id: string) => BOTS.find(b => b.id === id)!;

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

const pickRandom = <T,>(xs: T[], rnd: () => number) => xs[Math.floor(rnd() * xs.length)];
const mateIn1 = (c: Chess) => c.moves({ verbose: true }).find(m => { c.move(m); const ok = c.isCheckmate(); c.undo(); return ok; }) ?? null;

/** Lance do robô. `rnd` pode ser trocado nos testes. */
export function botMove(fen: string, id: BotId, rnd: () => number = Math.random): Move | null {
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
  const cfg = { ferrugem: { depth: 2, noise: 140, blunder: 0.15 }, dragao: { depth: 2, noise: 60, blunder: 0.08 }, bagunca: { depth: 3, noise: 30, blunder: 0.04 } }[id];
  const mate = mateIn1(c); if (mate) return mate;
  if (rnd() < cfg.blunder) return pickRandom(ms, rnd);
  const scored = deepScores(c, cfg.depth, SEARCH.ms).map(x => ({ ...x, v: x.v + (rnd() - 0.5) * 2 * cfg.noise }));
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
function captureGain(c: Chess, m: Move): number {
  c.move(m);
  const back = c.moves({ verbose: true }).some(x => x.to === m.to);
  c.undo();
  return VALUE[m.captured!] - (back ? VALUE[m.piece] : 0);
}
/** A melhor captura "de graça" (que ganha pontos) para quem joga agora. */
export function freeCapture(c: Chess): (Move & { gain: number }) | null {
  let best: (Move & { gain: number }) | null = null;
  for (const m of c.moves({ verbose: true })) {
    if (!m.captured) continue;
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
      ? { text: `Cuidado! Assim o ${bot.name} pode capturar ${victim} em ${danger.to} (vale ${VALUE[danger.captured!]}). Quer voltar a jogada?`, undo: true, tone: 'bad', arrow: { from: danger.from, to: danger.to } }
      : { text: 'O robô está pensando…' };
  }
  if (mv.captured) {
    const gain = captureGain(pre, mv);
    return gain > 0
      ? { text: `Boa captura! Você ganhou ${pieceName(mv.captured)} (${VALUE[mv.captured]} ${VALUE[mv.captured] === 1 ? 'ponto' : 'pontos'}).`, tone: 'ok' }
      : { text: `Troca! Você capturou ${pieceName(mv.captured)}, e o ${bot.name} pode capturar de volta.` };
  }
  if (post.inCheck()) return { text: `Xeque! O rei do ${bot.name} precisa fugir.`, tone: 'ok' };
  const free = bot.coach ? freeCapture(pre) : null;
  if (free && free.gain >= 2) return { text: `Você viu? ${cap(pieceName(free.captured!))} do ${bot.name} em ${free.to} estava sem proteção.`, arrow: { from: free.from, to: free.to } };
  return { text: `O ${bot.name} está pensando…` };
}

/** Comentário depois do lance do robô (a criança vai jogar agora). */
export function afterBotMove(c: Chess, mv: Move, bot: Bot): Comment {
  if (c.inCheck()) return { text: 'Seu rei está em xeque! Fuja com o rei, coloque uma peça na frente ou capture quem deu o xeque.', tone: 'bad' };
  if (mv.captured) return { text: `O ${bot.name} capturou ${pieceName(mv.captured)}. ${bot.coach ? 'Será que dá para capturar de volta?' : 'Sua vez!'}`, tone: 'bad' };
  if (bot.coach && mateIn1(c)) return { text: 'Tem um xeque-mate escondido! Procure os xeques.', tone: 'ok' };
  const free = bot.coach ? freeCapture(c) : null;
  if (free && free.gain >= 2) return { text: `Olhe bem: tem uma peça do ${bot.name} sem proteção!`, tone: 'ok' };
  return { text: TIPS[Math.floor(Math.random() * TIPS.length)] };
}

const cap = (s: string) => s[0].toUpperCase() + s.slice(1);
const TIPS = [
  'Sua vez! O que o robô quer fazer agora?',
  'Sua vez! Alguma peça sua está sem proteção?',
  'Sua vez! Tem algum xeque para dar?',
  'Sua vez! Dá para capturar alguma peça?',
];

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
