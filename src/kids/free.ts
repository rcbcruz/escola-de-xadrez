// Modo livre: a criança escolhe o rating, quem enfrentar e as peças. Só regras (sem tela).
// Até 700, os robôs em JS da Liga; de 900 em diante, o Stockfish mostra as melhores jogadas e o robô escolhe entre elas,
// com o jeito dele e enganos de propósito. Forças medidas com `scripts/free-calibrar.ts` (ver o comentário de `ENGINE`).
import { Chess, Move } from 'chess.js';
import type { Line } from '../chess/engine';
import { mateCp } from '../chess/score';
import { Bot, bookMove, botById, BotId, BOTS, searchMove, Strength, styleOf, trainCfg } from './arena';
import { daDo, mentorBot, mentorById, MENTORS } from './mentors';
import type { Kid } from './profiles';
import { kidSkin, SkinId, SKINS } from './skins';

export const RATINGS = [250, 400, 550, 700, 900, 1100, 1300, 1500, 1700, 2000] as const;
export type Rating = (typeof RATINGS)[number];
export const FREE_START: Rating = 400;
export const ratingName = (r: number) => (r < 400 ? 'Primeiros passos' : r < 700 ? 'Fácil' : r < 1100 ? 'Médio' : r < 1500 ? 'Difícil' : r < 2000 ? 'Muito difícil' : 'Quase impossível');
/** Quem dá para enfrentar: os mestres e os robôs da Liga. */
export const FOES: BotId[] = [...MENTORS.map(m => m.id as BotId), ...BOTS.map(b => b.id)];
/** A última escolha da criança e o maior rating que ela já venceu de cada um (`beat`). */
export type FreePick = { foe: BotId; rating: number; skin: SkinId; help: boolean };
export type FreeSave = Partial<FreePick> & { games?: number; beat?: Record<string, number> };

/** A última escolha (conferida), ou um começo tranquilo com as peças da criança. */
export function lastPick(kid: Kid): FreePick {
  const f = kid.free ?? {};
  return {
    foe: FOES.includes(f.foe as BotId) ? f.foe! : 'bip', rating: RATINGS.includes(f.rating as Rating) ? f.rating! : FREE_START,
    skin: SKINS.some(s => s.id === f.skin) ? f.skin! : kidSkin(kid).id, help: f.help !== false,
  };
}

/** O adversário no Modo livre: a mesma cara, no rating escolhido. Quem fala do mestre é a tela, na 3ª pessoa (nunca o jogador). */
export function freeBot(p: Pick<FreePick, 'foe' | 'rating' | 'help'>): Bot {
  const m = mentorById(p.foe); const b = m ? mentorBot(m) : botById(p.foe);
  return {
    ...b, boss: 0, rating: p.rating, coach: p.help, level: undefined,
    taunts: m ? { start: `Joga no estilo ${daDo(m)}`, capture: 'Capturou uma peça', lost: 'Perdeu uma peça', check: 'Está em xeque!', win: 'Venceu esta partida', defeated: 'Perdeu a partida' }
      : { ...b.taunts, win: 'Ganhei! Quer revanche?', defeated: 'Você venceu! Quero revanche!' },
    tip: 'escolha um rating menor ou ligue a ajuda da Faísca. Aqui dá para mudar quando quiser.',
  };
}
/** Quantas jogadas o motor mostra para o robô escolher. */
export const FREE_LINES = 8;

/** Força de cada rating com o motor. Medida em partidas contra o Stockfish com `UCI_Elo` do mesmo rating (900 e 1100,
 *  contra o de 1320, que é o mínimo dele). É aproximado: mexeu aqui, rode `scripts/free-calibrar.ts` de novo. */
export const ENGINE: Partial<Record<Rating, Strength>> = {
  900: { depth: 4, noise: 370, blunder: 0.18 }, 1100: { depth: 4, noise: 275, blunder: 0.125 }, 1300: { depth: 4, noise: 170, blunder: 0.07 },
  1500: { depth: 5, noise: 145, blunder: 0.04 }, 1700: { depth: 5, noise: 122, blunder: 0.028 }, 2000: { depth: 6, noise: 118, blunder: 0.012 },
};
/** Nível do Torneio sem fim que joga nesse rating, medido na mesma régua (o 30 é a reserva se o motor não responder). */
const JS_LEVEL: [number, number][] = [[250, 2], [400, 4], [550, 8], [700, 14]];
export const jsStrength = (rating: number) => trainCfg(JS_LEVEL.find(([r]) => rating <= r)?.[1] ?? 30);

const score = (l: Line) => (l.mate != null ? mateCp(l.mate) : l.cp ?? 0);
/** O robô escolhe entre as jogadas do motor: a nota, mais o jeito dele, mais um engano sorteado. */
export function chooseLine(fen: string, id: BotId, lines: Line[], cfg: Strength, rnd: () => number = Math.random): Move | null {
  const c = new Chess(fen); const ms = c.moves({ verbose: true }); if (!ms.length) return null;
  const mate = ms.find(m => m.san.endsWith('#')); if (mate) return mate;
  const book = bookMove(fen, id, rnd); const bm = book && ms.find(m => m.san === book.san); if (bm) return Object.assign(bm, { book: book!.name });
  if (rnd() < cfg.blunder) return ms[Math.floor(rnd() * ms.length)];
  // Quanto mais forte, menos o jeito pesa: ele escolhe entre jogadas boas, não joga pior por causa do estilo.
  const style = styleOf(id); const w = Math.min(1, cfg.noise / 90);
  let best: Move | null = null, top = -Infinity;
  for (const l of lines) {
    const u = l.pv[0]; const m = u && ms.find(x => x.from === u.slice(0, 2) && x.to === u.slice(2, 4) && (x.promotion ?? '') === (u[4] ?? '')); if (!m) continue;
    const v = score(l) + (style ? style(c, m) * w : 0) + (rnd() - 0.5) * 2 * cfg.noise;
    if (v > top) { top = v; best = m; }
  }
  return best;
}
/** Jogada do robô só em JS: ratings até 700 e a reserva se o motor não responder. */
export const jsMove = (fen: string, id: BotId, rating: number, rnd: () => number = Math.random) => searchMove(new Chess(fen), id, jsStrength(rating), styleOf(id), rnd);
