// Busca as partidas novas do chess.com e analisa em segundo plano as suas partidas recentes.
// Para não disputar o motor com o bot, as táticas ou os finais, só analisa quando o app está "parado"
// (Plano, Revisar ou Aberturas) e interrompe a análise automática se você for jogar ou treinar.
import { useEffect, useMemo, useRef, useState } from 'react';
import { currentJob, runAnalysis, stopAnalysis, subscribe } from './analysisRunner';
import { fetchArchives, fetchMonth } from './api/chesscom';
import { GameRec, parseGame, sideOf } from './chess/game';
import { Analysis } from './chess/review';
import { useNav } from './nav';
import { useStore } from './store';

const MAX_QUEUE = 10;
const DAYS = 30;
const autoIds = new Set<string>();
const failed = new Set<string>();

export function autoQueue(games: GameRec[], user: string, getAnalysis: (id: string) => Analysis | null): GameRec[] {
  if (!user) return [];
  const cutoff = Date.now() / 1000 - DAYS * 86400;
  return games.filter(g => g.source !== 'sample' && !!sideOf(g, user) && !getAnalysis(g.id) && !failed.has(g.id) && (g.endTime ?? 0) > cutoff).slice(0, MAX_QUEUE);
}
export const isAuto = (id: string) => autoIds.has(id);

export function useJob() {
  const [job, setJob] = useState(currentJob());
  useEffect(() => subscribe(setJob), []);
  return job;
}

export default function AutoSync() {
  const { ready, settings, games, addGames, getAnalysis, saveAnalysis, getJSON, setJSON, analysisVersion } = useStore();
  const nav = useNav();
  const job = useJob();
  const synced = useRef(false);
  const [kick, setKick] = useState(0);
  const gamesRef = useRef(games); gamesRef.current = games;
  const on = ready && settings.auto && !!settings.user;

  // 1) Partidas novas: ao abrir o app e ao voltar para ele, no máximo a cada 5 minutos.
  useEffect(() => {
    if (!on || synced.current) return;
    synced.current = true;
    if (Date.now() - getJSON<number>('lastSync', 0) < 5 * 60e3) return;
    (async () => {
      try {
        const have = new Set(gamesRef.current.map(g => g.id));
        const list = await fetchArchives(settings.user);
        const fresh: GameRec[] = [];
        for (const url of list.slice(0, 2)) {
          const gs = await fetchMonth(url);
          fresh.push(...gs.filter(g => !have.has(g.id)));
          if (gs.length >= 15) break;
        }
        if (fresh.length) addGames(fresh);
        setJSON('lastSync', Date.now()); setJSON('lastSyncNew', fresh.length);
      } catch { /* sem internet: tenta na próxima abertura */ }
    })();
  }, [on, kick]);

  // Ao voltar para o app (depois de jogar no chess.com, por exemplo), busca de novo se já passaram 5 minutos.
  useEffect(() => {
    if (!on || typeof document === 'undefined') return;
    const h = () => { if (document.visibilityState === 'visible' && Date.now() - getJSON<number>('lastSync', 0) > 5 * 60e3) { synced.current = false; setKick(k => k + 1); } };
    document.addEventListener('visibilitychange', h);
    return () => document.removeEventListener('visibilitychange', h);
  }, [on]);

  // 2) Análise em segundo plano, uma partida por vez.
  const queue = useMemo(() => autoQueue(games, settings.user, getAnalysis), [games, settings.user, analysisVersion, job?.error]);
  const idle = !['play', 'train'].includes(nav.tab) && !nav.stack.some(r => ['endgame', 'lesson', 'test', 'review'].includes(r.name));
  useEffect(() => {
    if (!on) return;
    const running = job && !job.done && !job.error;
    if (running) { if (!idle && autoIds.has(job.id)) stopAnalysis(); return; }
    if (job?.error && autoIds.has(job.id) && job.error !== 'Análise interrompida.') failed.add(job.id);
    if (!idle) return;
    const next = queue.find(g => !failed.has(g.id));
    if (!next) return;
    const p = parseGame(next);
    if (!p || p.moves.length < 2) { failed.add(next.id); return; }
    autoIds.add(next.id);
    runAnalysis(p, settings.depth, a => saveAnalysis(next.id, a));
  }, [on, idle, queue, job?.id, job?.done, job?.error]);

  return null;
}
