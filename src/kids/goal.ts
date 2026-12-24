// O fio da aventura: o que o botão JOGAR abre. Regra pura, para o `test:kids` conferir.
import { Bot, BOTS, TRAIN_START, trainBot } from './arena';
import { Level, TRAIL, World } from './data';
import { firstGameDone, Kid, nextLevel, trailDone, unlocked, worldDone, worldStars } from './profiles';

/** Marca em `seen`: a criança já viu esta ilha abrir no mapa. */
export const islandMark = (id: string) => `ilha:${id}`;
/** A ilha que acabou de abrir, se a criança ainda não a viu abrir nem jogou nela (quem já sabia as peças começa com estrelas em todas). */
export function newIsland(kid: Kid): string | null {
  const i = TRAIL.findIndex((w, n) => unlocked(kid, n) && !worldDone(kid, w.id)); const w = TRAIL[i];
  return i > 0 && !kid.seen.includes(islandMark(w.id)) && (kid.start === 'pecas' || !worldStars(kid, w.id)) ? w.id : null;
}

export type Goal =
  | { k: 'level'; w: World; l: Level }
  | { k: 'party' } | { k: 'pick' }
  /** Robô ou chefão da vez (o chefão abre pela entrada dele, na própria partida). */ | { k: 'bot'; bot: Bot }
  | { k: 'train'; bot: Bot };

/** Trilha → Festa da Coroação → campeão → robô da vez → Torneio. Os extras ficam como passeio no mapa.
 *  Quem já venceu na Liga não volta para a trilha nem para a Festa; quem disse que já joga não passa pela Festa. */
export function nextGoal(kid: Kid): Goal {
  // O robô da vez é o seguinte ao mais forte já vencido, então ele está sempre aberto.
  const last = BOTS.reduce((top, b, i) => ((kid.arena?.[b.id]?.wins ?? 0) > 0 ? i : top), -1);
  if (last < 0) {
    if (!trailDone(kid)) {
      const w = TRAIL.find(x => x.levels.some(l => l.id === nextLevel(kid)?.id));
      if (w) return { k: 'level', w, l: nextLevel(kid)! };
    } else if (kid.start !== 'joga' && !kid.seen.includes('coroacao')) return { k: 'party' };
  }
  if (!kid.mentor && firstGameDone(kid)) return { k: 'pick' };
  const bot = BOTS[last + 1];
  return bot ? { k: 'bot', bot } : { k: 'train', bot: trainBot(kid.train?.level ?? TRAIN_START) };
}
