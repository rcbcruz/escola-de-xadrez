import React, { createContext, useContext } from 'react';

export type TabKey = 'games' | 'openings' | 'train' | 'profile';
export type Route =
  | { name: 'summary'; id: string }
  | { name: 'review'; id: string; ply?: number; onlyMine?: boolean }
  | { name: 'lesson'; id: string; mode?: 'study' | 'practice' | 'trap'; ply?: number };

export type Nav = {
  tab: TabKey; setTab: (t: TabKey) => void;
  stack: Route[]; push: (r: Route) => void; pop: () => void; replace: (r: Route) => void;
  wide: boolean; width: number; height: number;
};
export const NavCtx = createContext<Nav>(null as any);
export const useNav = () => useContext(NavCtx);
