import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import type { GameRec } from './chess/game';
import { Analysis } from './chess/review';

export type Settings = { user: string; depth: number; theme: 'system' | 'dark' | 'light'; premove: boolean; challenge: boolean; auto: boolean };
type Store = {
  ready: boolean;
  settings: Settings; setSettings: (s: Partial<Settings>) => void;
  games: GameRec[]; addGames: (g: GameRec[]) => number; removeAll: () => void;
  getAnalysis: (id: string) => Analysis | null; saveAnalysis: (id: string, a: Analysis) => void; analysisVersion: number;
  getJSON: <T>(k: string, d: T) => T; setJSON: (k: string, v: unknown) => void;
};

/** O app adulto põe a partida de exemplo por cima deste contexto (`AdultApp`), para o Xequinho não carregar as lições. */
export const StoreCtx = createContext<Store>(null as any);
export const useStore = () => useContext(StoreCtx);

/** Chaves com cópia de reserva no aparelho: se vierem estragadas ao abrir, vale a reserva da última vez que abriu bem. */
const GUARD = ['kids'];

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [ready, setReady] = useState(false);
  const [settings, setS] = useState<Settings>({ user: '', depth: 16, theme: 'system', premove: true, challenge: false, auto: true });
  const [games, setGames] = useState<GameRec[]>([]);
  const [analysisVersion, setAV] = useState(0);
  const analyses = useRef(new Map<string, Analysis>());
  const misc = useRef(new Map<string, unknown>());

  useEffect(() => {
    (async () => {
      try {
        const keys = await AsyncStorage.getAllKeys();
        const pairs = await AsyncStorage.multiGet(keys);
        for (const [k, v] of pairs) {
          if (!v || k.endsWith('.bak') || k.startsWith('estragado:')) continue;
          try {
            let j: any;
            try { j = JSON.parse(v); if (GUARD.includes(k) && !Array.isArray(j)) throw new Error('formato'); } catch (e) {
              if (!GUARD.includes(k)) throw e;
              const bak = pairs.find(q => q[0] === k + '.bak')?.[1];
              j = bak ? JSON.parse(bak) : [];
              AsyncStorage.setItem('estragado:' + k, v).catch(() => {});
            }
            if (GUARD.includes(k) && Array.isArray(j) && j.length) AsyncStorage.setItem(k + '.bak', JSON.stringify(j)).catch(() => {});
            if (k === 'settings') setS(s => ({ ...s, ...j }));
            else if (k === 'games') setGames(j);
            else if (k.startsWith('an:')) analyses.current.set(k.slice(3), j);
            else misc.current.set(k, j);
          } catch {}
        }
      } catch {}
      setReady(true);
    })();
  }, []);

  // Aparelho cheio (o navegador guarda poucos MB): as análises de partidas mais antigas, que o app refaz sozinho,
  // dão lugar ao que não pode se perder (progresso da criança, ajustes, partidas).
  const persist = (k: string, v: unknown) => {
    const text = JSON.stringify(v);
    const save = (tries: number): Promise<void> => AsyncStorage.setItem(k, text).catch(async () => {
      const old = k.startsWith('an:') ? [] : [...analyses.current.keys()].slice(0, 25);
      if (!old.length || !tries) return;
      old.forEach(id => analyses.current.delete(id));
      await AsyncStorage.multiRemove(old.map(id => 'an:' + id)).catch(() => {});
      return save(tries - 1);
    });
    save(8);
  };

  const setSettings = useCallback((p: Partial<Settings>) => setS(s => { const n = { ...s, ...p }; persist('settings', n); return n; }), []);
  const addGames = useCallback((gs: GameRec[]) => {
    let added = 0;
    setGames(cur => {
      const have = new Set(cur.map(g => g.id));
      const fresh = gs.filter(g => !have.has(g.id)); added = fresh.length;
      const n = [...fresh, ...cur].sort((a, b) => (b.endTime ?? 0) - (a.endTime ?? 0) || b.date.localeCompare(a.date)).slice(0, 400);
      persist('games', n); return n;
    });
    return added;
  }, []);
  const removeAll = useCallback(() => {
    setGames([]); persist('games', []);
    const ks = [...analyses.current.keys()].map(k => 'an:' + k); analyses.current.clear();
    AsyncStorage.multiRemove(ks).catch(() => {}); setAV(v => v + 1);
  }, []);
  const getAnalysis = useCallback((id: string) => analyses.current.get(id) ?? null, []);
  const saveAnalysis = useCallback((id: string, a: Analysis) => { analyses.current.set(id, a); persist('an:' + id, a); setAV(v => v + 1); }, []);
  const getJSON = useCallback(<T,>(k: string, d: T) => (misc.current.has(k) ? (misc.current.get(k) as T) : d), []);
  const setJSON = useCallback((k: string, v: unknown) => { misc.current.set(k, v); persist(k, v); setAV(x => x + 1); }, []);

  const value = useMemo(() => ({ ready, settings, setSettings, games, addGames, removeAll, getAnalysis, saveAnalysis, analysisVersion, getJSON, setJSON }),
    [ready, settings, games, analysisVersion]);
  return <StoreCtx.Provider value={value}>{children}</StoreCtx.Provider>;
}
