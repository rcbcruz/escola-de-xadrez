// As telas do Xequinho: cada `KView` é uma tela com o que ela precisa saber. Quem troca de tela é o `go` do `useKidApp`.
import type { BotId } from '../arena';
import type { FreePick } from '../free';
import { TRAIL, World, WORLDS } from '../data';
import type { HomeKind, Player } from '../HomeGame';
import type { Kid } from '../profiles';
import type { Played } from '../replay';

/** Abas da Coleção e da Loja. */
export type ShopTab = 'pecas' | 'tabuleiros';
export type KView =
  | { k: 'map' } | { k: 'story' } | { k: 'party' } | { k: 'finale' } | { k: 'album' } | { k: 'colecao'; tab?: ShopTab } | { k: 'loja'; tab?: ShopTab }
  // Um conjunto ou tabuleiro de perto (aberto na Coleção ou na Loja).
  | { k: 'item'; id: string; back: Extract<KView, { k: 'colecao' | 'loja' }> }
  // Pausa depois de um tempo seguido ou fim do tempo combinado com os pais.
  | { k: 'rest'; why: 'pausa' | 'limite' }
  // Trilha: `step` = fala da abertura do mundo (a partir de `intro.length`, a lista de fases).
  | { k: 'world'; w: string; step: number }
  | { k: 'level'; w: string; l: string; run: number }
  | { k: 'result'; w: string; l: string; stars: number; best: number; belt?: string; prev: number; now: number; note?: string; evolve?: number; /** Moedas que esta vez pagou. */ coins: number }
  // Liga dos Robôs e Torneio sem fim.
  | { k: 'league' }
  | { k: 'leagueGame'; bot: BotId; run: number } | { k: 'leagueWin'; bot: BotId; stars: number; note?: string; first: boolean; coins: number; game: Played[] }
  | { k: 'leaguePrep'; bot: BotId; run: number } | { k: 'leaguePrepDone'; bot: BotId; stars: number; note?: string }
  | { k: 'trainGame'; run: number } | { k: 'trainEnd'; r: 'win' | 'loss' | 'draw'; stars: number; from: number; to: number; coins: number; game: Played[]; /** Motivo do empate. */ why?: string }
  // Rever a partida que acabou: `foe` = peças e tabuleiro do adversário; `back` = para onde voltar.
  | { k: 'replay'; game: Played[]; foe: string; back: KView }
  // Modo livre: escolher tudo, jogar, fim e a análise (só se a criança quiser).
  | { k: 'free' } | { k: 'freeGame'; pick: FreePick; run: number; /** Continua a partida guardada (`saved.ts`). */ resume?: boolean } | { k: 'freeEnd'; pick: FreePick; r: 'win' | 'loss' | 'draw'; stars: number; game: Played[]; why?: string }
  | { k: 'analysis'; game: Played[]; pick: FreePick; back: KView }
  // Desafio do dia e jogar com alguém de casa.
  | { k: 'daily'; run: number } | { k: 'dailyDone'; stars: number; coins: number }
  | { k: 'homeSetup' } | { k: 'homeGame'; g: HomeKind; w: Player; b: Player; run: number } | { k: 'homeEnd'; g: HomeKind; w: Player; b: Player; end: { winner: 'w' | 'b' | 'd'; why: string } }
  // Estilo do mestre e Caminho do Mestre.
  | { k: 'mentorPick' } | { k: 'mentor' } | { k: 'path' }
  | { k: 'pathStep'; i: number; run: number } | { k: 'pathDone'; i: number; stars: number; coins: number; note?: string; evolve?: number }
  | { k: 'duel'; run: number } | { k: 'duelWin'; stars: number; coins: number; note?: string; first: boolean; game: Played[] };

/** Telas com uma partida ou fase em andamento: a pausa e o fim do tempo combinado esperam ela terminar. */
export const PLAYING: KView['k'][] = ['level', 'leaguePrep', 'leagueGame', 'trainGame', 'daily', 'homeGame', 'pathStep', 'duel', 'replay', 'freeGame', 'analysis', 'story', 'party', 'finale'];
export const worldById = (id: string): World => WORLDS.find(w => w.id === id)!;

const TITLE: Partial<Record<KView['k'], string>> = {
  free: 'Modo livre', freeGame: 'Modo livre', freeEnd: 'Modo livre', analysis: 'Análise da partida', replay: 'Rever a partida', colecao: 'Coleção', loja: 'Loja', album: 'Meu álbum', mentorPick: 'Escolha seu estilo', mentor: 'Meu estilo', path: 'Caminho do Mestre',
  daily: 'Desafio do dia', dailyDone: 'Desafio do dia', homeSetup: 'Jogar em casa', homeGame: 'Jogar em casa', homeEnd: 'Jogar em casa',
};
export const titleOf = (v: KView, kid: Kid) => (v.k === 'map' ? kid.name : v.k === 'level' ? worldById(v.w).levels.find(l => l.id === v.l)?.name ?? '' : TITLE[v.k === 'item' ? v.back.k : v.k] ?? '');

/** Para onde o botão de voltar leva (sem lista: mapa). */
const BACK: Partial<Record<KView['k'], KView>> = {
  freeGame: { k: 'free' }, freeEnd: { k: 'free' }, path: { k: 'mentor' }, pathStep: { k: 'path' }, pathDone: { k: 'path' }, duel: { k: 'path' }, duelWin: { k: 'path' },
  leagueGame: { k: 'league' }, leagueWin: { k: 'league' }, leaguePrep: { k: 'league' }, leaguePrepDone: { k: 'league' }, trainGame: { k: 'league' }, trainEnd: { k: 'league' },
};
export const backOf = (v: KView): KView => (v.k === 'level' ? { k: 'world', w: v.w, step: 99 } : v.k === 'replay' || v.k === 'analysis' || v.k === 'item' ? v.back : BACK[v.k] ?? { k: 'map' });

/** Quantos "voltar" faltam até a tela inicial (o mapa ou a hora do descanso). */
export const depthOf = (v: KView): number => (v.k === 'map' || v.k === 'rest' ? 0 : 1 + depthOf(backOf(v)));

/** Tela do mundo: a abertura, se a criança ainda não viu, ou a lista de fases. */
export const openWorld = (kid: Kid, w: World): KView => ({ k: 'world', w: w.id, step: kid.seen.includes(w.id) ? 99 : 0 });
/** Cada tela nova começa do topo; voltar à mesma tela (outra fase do mesmo mundo, outra partida) também. */
export const viewKey = (v: KView) => [v.k, 'w' in v && typeof v.w === 'string' ? v.w : '', 'run' in v ? v.run : '', v.k === 'result' ? `${v.l}-${v.now}-${v.stars}` : '', 'i' in v ? v.i : ''].join('-');
/** O próximo mundo da trilha, se houver. */
export const nextInTrail = (w: World) => { const i = TRAIL.findIndex(x => x.id === w.id); return i >= 0 ? TRAIL[i + 1] ?? null : null; };
