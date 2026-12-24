// A partida que ficou pela metade (Liga, Torneio, desafio do mestre e Modo livre): sai, volta e continua igual.
// Guarda a lista completa de jogadas, não a posição: com ela o empate por repetição e o "Rever" também continuam certos.
// Fica numa chave por criança (`partida:<id>`), fora do perfil: não vai na cópia por link nem entra no `mergeKid`.
import { Chess } from 'chess.js';
import type { KView } from './app/views';
import type { BotId } from './arena';
import type { FreePick } from './free';
import type { Played } from './replay';
import { useStore } from '../store';

export type SavedKind = 'liga' | 'torneio' | 'mestre' | 'livre';
/** Contra quem: o robô (ou o mestre); no Torneio e no chefão do evento, o nível; no Modo livre, tudo o que a criança escolheu. */
export type SavedFoe = { kind: SavedKind; foe: string; level?: number; pick?: FreePick };
export type SavedGame = SavedFoe & {
  /** Cor da criança (por enquanto, sempre as brancas). */ color: 'w';
  /** Todas as jogadas dos dois lados, desde o começo. */ moves: string[];
  /** Dicas e voltas usadas: as estrelas não mudam por sair e voltar. */ hints: number; undos: number;
};
/** Partidas guardadas de cada criança: uma por adversário, a última jogada primeiro. */
export const SAVED_MAX = 3;
export const savedKey = (kidId: string) => `partida:${kidId}`;

const same = (a: SavedFoe, b: SavedFoe) => a.kind === b.kind && (a.kind === 'torneio' || a.kind === 'livre' || a.foe === b.foe);
const isN = (x: unknown): x is number => typeof x === 'number' && Number.isInteger(x) && x >= 0;

/** Monta o tabuleiro com o histórico, ou `null` quando não dá para continuar (dado estragado ou partida que já acabou). */
export function openGame(g: Pick<SavedGame, 'moves'>): Chess | null {
  const c = new Chess();
  try { for (const m of g.moves) c.move(m); } catch { return null; }
  // Empate na vez do robô só fica guardado quando a Faísca ainda está perguntando se a criança quer voltar a jogada.
  return !g.moves.length || c.isCheckmate() || (c.isGameOver() && c.turn() === 'w') ? null : c;
}
/** As partidas guardadas que estão em ordem (o que veio estragado do aparelho é ignorado). */
export function savedList(x: unknown): SavedGame[] {
  if (!Array.isArray(x)) return [];
  return x.filter((g): g is SavedGame => !!g && ['liga', 'torneio', 'mestre', 'livre'].includes(g.kind) && typeof g.foe === 'string' && (g.kind !== 'livre' || (typeof g.pick?.foe === 'string' && isN(g.pick.rating) && typeof g.pick.skin === 'string'))
    && (g.kind !== 'torneio' || isN(g.level)) && Array.isArray(g.moves) && g.moves.every((m: unknown) => typeof m === 'string') && isN(g.hints) && isN(g.undos)).slice(0, SAVED_MAX);
}
export const findGame = (list: SavedGame[], foe: SavedFoe) => list.find(g => same(g, foe)) ?? null;
/** Põe a partida na frente, no lugar da antiga contra o mesmo adversário. */
export const putGame = (list: SavedGame[], g: SavedGame) => [g, ...dropGame(list, g)].slice(0, SAVED_MAX);
/** Terminou ou recomeçou: a partida some (e não paga de novo). */
export const dropGame = (list: SavedGame[], foe: SavedFoe) => list.filter(g => !same(g, foe));

/** As jogadas da criança com a posição antes de cada uma (para voltar jogada e rever a partida). */
export const playedOf = (c: Chess, color: 'w' | 'b' = 'w'): Played[] => c.history({ verbose: true }).filter(m => m.color === color).map(m => ({ pre: m.before, san: m.san }));

const pos = (c: Chess) => c.fen().split(' ').slice(0, 4).join(' ');
/** Quantas vezes a posição de agora já apareceu nesta partida, contando esta (na terceira, dá empate). */
export function timesHere(c: Chess): number {
  const now = pos(c); const back = []; let n = 1;
  // Captura e jogada de peão não têm volta: só vale olhar até a última delas.
  for (let i = +c.fen().split(' ')[4]; i > 0; i--) { const m = c.undo(); if (!m) break; back.push(m); if (pos(c) === now) n++; }
  while (back.length) c.move(back.pop()!);
  return n;
}

/** A tela que continua a partida guardada. */
export function resumeView(g: SavedGame): KView {
  const run = Date.now();
  return g.kind === 'torneio' ? { k: 'trainGame', run } : g.kind === 'mestre' ? { k: 'duel', run } : g.kind === 'livre' ? { k: 'freeGame', pick: g.pick!, run, resume: true } : { k: 'leagueGame', bot: g.foe as BotId, run };
}

/** O que o `ArenaGame` usa para continuar e guardar a partida. */
export type Keep = { game: SavedGame | null; put: (c: Chess, hints: number, undos: number) => void; drop: () => void };
/** As partidas guardadas desta criança, e o `keep` de um adversário. */
export function useSaved(kidId: string) {
  const { getJSON, setJSON } = useStore();
  const list = () => savedList(getJSON<unknown>(savedKey(kidId), null));
  const write = (l: SavedGame[]) => setJSON(savedKey(kidId), l);
  return {
    list: list(),
    /** `fresh` = começar outra partida, mesmo que haja uma guardada (ela só some depois da primeira jogada). */
    keep: (foe: SavedFoe, fresh = false): Keep => ({
      game: fresh ? null : findGame(list(), foe),
      put: (c, hints, undos) => { const moves = c.history(); if (moves.length) write(putGame(list(), { ...foe, color: 'w', moves, hints, undos })); else write(dropGame(list(), foe)); },
      drop: () => { const l = list(); if (findGame(l, foe)) write(dropGame(l, foe)); },
    }),
  };
}
