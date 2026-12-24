// O que acontece por trás das telas: ajustes do perfil, tempo de jogo e como foi cada fase (para os pais).
import { useEffect, useRef } from 'react';
import { countEvent } from '../../analytics';
import { OLD_IDS } from '../arena';
import { due, minute, PAUSE_AFTER, seen } from '../breaks';
import { onKid } from '../events';
import { migrateMentor } from '../mentors';
import { setCalm } from '../motion';
import { pieceStyle, setPrefs } from '../prefs';
import { dailyOf, Kid, LevelStat, minutesLeft, syncBelts, today } from '../profiles';
import { setMusic } from '../music';
import { activeSeason } from '../season';
import { setSfx } from '../sfx';
import { SONGS } from '../songs';
import { stopSpeak } from '../ui';
import { KView, PLAYING } from './views';

type Save = (fn: (k: Kid) => Kid) => void;

/** Liga os ajustes da engrenagem, traz perfis de versões antigas para a de hoje e conta a missão das cócegas. */
export function useKidSettings(kid: Kid | null, save: Save) {
  // A voz não continua falando depois de sair do Xequinho.
  useEffect(() => () => stopSpeak(), []);
  useEffect(() => { setSfx(kid?.sound !== false); }, [kid?.sound]);
  useEffect(() => { setCalm(!!kid?.calm); return () => setCalm(false); }, [kid?.calm]);
  useEffect(() => {
    setPrefs({ pieces: pieceStyle(kid), colorblind: !!kid?.colorblind, voice: !!kid?.voice });
    return () => setPrefs({ pieces: 'claras', colorblind: false, voice: false });
  }, [kid?.pieces, kid?.classic, kid?.colorblind, kid?.voice]);
  useEffect(() => { save(upgrade); }, [kid?.id]);
  // Missão do dia "faça cócegas": basta um toque em qualquer personagem.
  const tickled = useRef('');
  useEffect(() => onKid(e => {
    if (e !== 'tickle' || tickled.current === today()) return;
    tickled.current = today();
    save(k => { const d = dailyOf(k); return d.tickle ? k : { ...k, daily: { ...d, tickle: true } }; });
  }), [kid?.id]);
}
/** Músicas do evento de agora, se ele tiver. */
export const seasonSongs = () => { const s = activeSeason(); return (s && SONGS[s.id]) ?? null; };
/** Música do evento: no mapa e nos menus. Nas fases e partidas fica em silêncio para pensar (menos contra o chefão da festa),
 *  e para com o app fora da tela. */
export function useMusic(kid: Kid | null, v: KView) {
  const season = activeSeason()?.id; const boss = v.k === 'leagueGame' && v.bot === season;
  const on = !!kid && kid.music !== false && kid.sound !== false && v.k !== 'rest' && (boss || !PLAYING.includes(v.k));
  useEffect(() => {
    const play = () => setMusic(on && (typeof document === 'undefined' || document.visibilityState !== 'hidden') ? seasonSongs() : null);
    play(); if (typeof document === 'undefined') return;
    document.addEventListener('visibilitychange', play); return () => document.removeEventListener('visibilitychange', play);
  }, [on, season]);
  useEffect(() => () => setMusic(null), []);
}
/** Perfis antigos: registro dos mundos feitos, mentores bichinhos (viram estilos de jogadores) e nomes antigos dos chefões. */
function upgrade(old: Kid): Kid {
  let k = migrateMentor(old);
  const belts = syncBelts(k); if (JSON.stringify(belts) !== JSON.stringify(k.belts)) k = { ...k, belts };
  if (k.arena && Object.keys(k.arena).some(id => OLD_IDS[id])) k = { ...k, arena: Object.fromEntries(Object.entries(k.arena).map(([id, r]) => [OLD_IDS[id] ?? id, r])) };
  return k;
}

export { PAUSE_AFTER };
/** Conta os minutos de uso (só com o app na tela), sugere uma pausa depois de `PAUSE_AFTER` minutos seguidos e avisa quando acaba o
 *  tempo combinado com os pais (`kid.limit`). Nunca no meio de uma partida: espera ela terminar. */
export function usePlayTime(kid: Kid | null, v: KView, save: Save, onRest: (why: 'pausa' | 'limite') => void) {
  useEffect(() => {
    if (!kid) return; const id = kid.id;
    const shown = () => typeof document === 'undefined' || document.visibilityState !== 'hidden';
    seen(id);
    const timer = setInterval(() => {
      if (!shown()) return;
      minute(id);
      save(k => ({ ...k, minutes: { ...k.minutes, [today()]: (k.minutes[today()] ?? 0) + 1 } }));
    }, 60000);
    // O descanso se mede de quando a criança saiu: ao esconder o app e ao deixar o perfil.
    const mark = () => { seen(id); };
    if (typeof document !== 'undefined') document.addEventListener('visibilitychange', mark);
    return () => { clearInterval(timer); if (typeof document !== 'undefined') document.removeEventListener('visibilitychange', mark); if (shown()) seen(id); };
  }, [kid?.id]);
  const left = kid ? minutesLeft(kid) : null;
  useEffect(() => {
    if (!kid || v.k === 'rest' || PLAYING.includes(v.k)) return;
    if (left === 0) onRest('limite');
    else if (due(seen(kid.id))) onRest('pausa');
  }, [v.k, left, kid?.minutes[today()]]);
}

/** Como foi cada fase: entrou, terminou, saiu sem terminar e o tempo. Fica só no aparelho (`kid.stats`). Devolve o "terminou". */
export function useLevelStats(v: KView, save: Save) {
  const run = useRef<{ l: string; run: number; t0: number; done: boolean } | null>(null);
  const stat = (l: string, f: (x: LevelStat) => LevelStat) => save(k => ({ ...k, stats: { ...(k.stats ?? {}), [l]: f(k.stats?.[l] ?? { plays: 0, wins: 0, quits: 0, ms: 0 }) } }));
  useEffect(() => {
    const cur = run.current;
    if (cur && !(v.k === 'level' && v.run === cur.run)) {
      if (!cur.done) { const ms = Date.now() - cur.t0; stat(cur.l, x => ({ ...x, quits: x.quits + 1, ms: x.ms + ms })); }
      run.current = null;
    }
    if (v.k === 'level' && !run.current) {
      run.current = { l: v.l, run: v.run, t0: Date.now(), done: false }; stat(v.l, x => ({ ...x, plays: x.plays + 1 }));
      countEvent('xequinho/jogou', true); countEvent(`xequinho/fase/${v.l}`);
    }
  }, [v]);
  return (l: string) => {
    const cur = run.current; if (!cur || cur.l !== l || cur.done) return;
    const ms = Date.now() - cur.t0; cur.done = true; stat(l, x => ({ ...x, wins: x.wins + 1, ms: x.ms + ms }));
    countEvent('xequinho/venceu-fase', true); countEvent(`xequinho/venceu/${l}`);
  };
}
