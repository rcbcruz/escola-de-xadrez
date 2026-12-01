import { createContext, useContext } from 'react';

export type TabKey = 'plan' | 'train' | 'play' | 'games' | 'openings';
export type TrainSub = 'taticas' | 'erros' | 'finais' | 'quiz';
export type Route =
  | { name: 'summary'; id: string }
  | { name: 'review'; id: string; ply?: number; onlyMine?: boolean }
  | { name: 'lesson'; id: string; mode?: 'study' | 'practice' | 'trap'; ply?: number }
  | { name: 'test'; lessonId?: string | null }
  | { name: 'endgame'; id: string }
  | { name: 'progress' }
  | { name: 'parents' }
  | { name: 'drill'; id: string }
  | { name: 'atlas'; id?: string }
  | { name: 'rush' }
  | { name: 'settings' };

export type Nav = {
  tab: TabKey; setTab: (t: TabKey, sub?: TrainSub) => void;
  /** Sub-aba pedida para Treinar (por exemplo, a partir de uma missão do Plano). */
  sub: TrainSub | null; setSub: (s: TrainSub) => void;
  stack: Route[]; push: (r: Route) => void; pop: () => void; replace: (r: Route) => void;
  wide: boolean; width: number; height: number;
  /** Volta para a tela "Quem vai jogar?". */
  switchProfile?: () => void;
};
export const NavCtx = createContext<Nav>(null as any);
export const useNav = () => useContext(NavCtx);

export const TAB_LABEL: Record<TabKey, string> = { plan: 'Plano', train: 'Treinar', play: 'Jogar', games: 'Revisar', openings: 'Aberturas' };
const ROUTE_LABEL: Record<Route['name'], string> = { summary: 'Resumo', review: 'Revisão', drill: 'Treino', lesson: 'Lição', test: 'Teste', endgame: 'Finais', progress: 'Progresso', parents: 'Área dos pais', atlas: 'Atlas', rush: 'Corrida', settings: 'Ajustes' } as any;
/** Aba a que cada tela pertence: abrir pelo menu leva para a aba certa e o voltar faz sentido. */
export const HOME_TAB: Partial<Record<Route['name'], TabKey>> = { summary: 'games', review: 'games', drill: 'openings', lesson: 'openings', test: 'openings', atlas: 'openings', endgame: 'train', rush: 'train', progress: 'plan', settings: 'plan', parents: 'plan' };
/** Para onde o botão voltar leva: a tela anterior ou a aba. */
export function backLabel(nav: { stack: Route[]; tab: TabKey }) {
  const prev = nav.stack[nav.stack.length - 2];
  return prev ? ROUTE_LABEL[prev.name] ?? 'Voltar' : TAB_LABEL[nav.tab];
}
