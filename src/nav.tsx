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
  | { name: 'atlas'; id?: string }
  | { name: 'rush' }
  | { name: 'settings' };

export type Nav = {
  tab: TabKey; setTab: (t: TabKey, sub?: TrainSub) => void;
  /** Sub-aba pedida para Treinar (por exemplo, a partir de uma missão do Plano). */
  sub: TrainSub | null; setSub: (s: TrainSub) => void;
  stack: Route[]; push: (r: Route) => void; pop: () => void; replace: (r: Route) => void;
  wide: boolean; width: number; height: number;
};
export const NavCtx = createContext<Nav>(null as any);
export const useNav = () => useContext(NavCtx);
