import { Chess, Move } from 'chess.js';
import React, { useEffect, useRef, useState } from 'react';
import { Text, View } from 'react-native';
import { uciOf } from '../chess/core';
import Board from '../components/Board';
import Coach from '../components/Coach';
import { useNav } from '../nav';
import { useLog } from '../progress';
import { useStore } from '../store';
import { BRAND, F, useTheme } from '../theme';
import { Btn, Card, Header, Row, Screen, T } from '../ui';
import { recordTactic } from '../weak';
import { AnyDiff, Pz, fetchPuzzle } from './TacticsScreen';

const TOTAL = 180; // segundos
const LIVES = 3;
// Os exercícios ficam mais difíceis a cada 5 acertos.
const diffAt = (n: number): AnyDiff => (['easiest', 'easier', 'normal', 'harder', 'hardest'] as AnyDiff[])[Math.min(4, Math.floor(n / 5))];

type Run = { k: 'intro' } | { k: 'play'; pz: Pz; fen: string; step: number; last: Move | null; flash: 'ok' | 'bad' | null } | { k: 'loading' } | { k: 'over'; why: 'time' | 'lives' | 'net' };

export default function RushScreen() {
  const t = useTheme(); const nav = useNav(); const log = useLog();
  const { getJSON, setJSON } = useStore();
  const [run, setRun] = useState<Run>({ k: 'intro' });
  const [score, setScore] = useState(0);
  const [lives, setLives] = useState(LIVES);
  const [left, setLeft] = useState(TOTAL);
  const [seen, setSeen] = useState<{ id: string; ok: boolean; rating: number }[]>([]);
  const queue = useRef<Promise<Pz>[]>([]);
  const ids = useRef(new Set<string>());
  const tick = useRef<any>(null);
  const live = useRef({ score: 0, lives: LIVES, over: false });
  const prevBest = useRef(0);
  const size = nav.wide ? Math.min(nav.height - 220, 520) : Math.min(nav.width - 16, 560);
  const best = getJSON<number>('rushBest', 0);

  // Mantém 3 exercícios buscados antes, já na dificuldade em que você vai estar.
  const fill = () => {
    while (queue.current.length < 3) {
      const at = live.current.score + queue.current.length;
      const p = (async () => {
        for (let k = 0; k < 3; k++) { const z = await fetchPuzzle('mix', diffAt(at)); if (!ids.current.has(z.id)) { ids.current.add(z.id); return z; } }
        return fetchPuzzle('mix', diffAt(at));
      })();
      p.catch(() => {}); queue.current.push(p);
    }
  };
  const next = async () => {
    if (live.current.over) return;
    fill();
    const p = queue.current.shift()!; fill();
    try { const pz = await p; if (!live.current.over) setRun({ k: 'play', pz, fen: pz.fen, step: 0, last: pz.last, flash: null }); }
    catch { end('net'); }
  };
  const end = (why: 'time' | 'lives' | 'net') => {
    if (live.current.over) return;
    live.current.over = true; clearInterval(tick.current);
    if (live.current.score > getJSON<number>('rushBest', 0)) setJSON('rushBest', live.current.score);
    const hist = getJSON<{ at: number; score: number }[]>('rush', []);
    setJSON('rush', [...hist, { at: Date.now(), score: live.current.score }].slice(-100));
    setRun({ k: 'over', why });
  };
  const start = async () => {
    live.current = { score: 0, lives: LIVES, over: false }; queue.current = []; setSeen([]);
    prevBest.current = getJSON<number>('rushBest', 0);
    setScore(0); setLives(LIVES); setLeft(TOTAL); setRun({ k: 'loading' });
    fill();
    try { const pz = await queue.current.shift()!; fill(); setRun({ k: 'play', pz, fen: pz.fen, step: 0, last: pz.last, flash: null }); }
    catch { live.current.over = true; setRun({ k: 'over', why: 'net' }); return; }
    const t0 = Date.now();
    tick.current = setInterval(() => { const l = TOTAL - Math.floor((Date.now() - t0) / 1000); setLeft(Math.max(0, l)); if (l <= 0) end('time'); }, 250);
  };
  useEffect(() => () => { live.current.over = true; clearInterval(tick.current); }, []);

  const done = (pz: Pz, ok: boolean) => {
    log({ tactics: 1, tacticsOk: ok ? 1 : 0 });
    setJSON('tacticStats', recordTactic(getJSON('tacticStats', {}), pz.themes, ok));
    setSeen(s => [...s, { id: pz.id, ok, rating: pz.rating }]);
    if (ok) { live.current.score++; setScore(live.current.score); }
    else { live.current.lives--; setLives(live.current.lives); if (live.current.lives <= 0) { end('lives'); return; } }
    setTimeout(next, ok ? 250 : 700);
  };

  const onMove = (m: { from: string; to: string; promotion?: string }) => {
    if (run.k !== 'play' || run.flash) return;
    const { pz } = run;
    const c = new Chess(run.fen); let mv: Move;
    try { mv = c.move(m as any); } catch { return; }
    const lastStep = run.step >= pz.solution.length - 1;
    if (uciOf(mv) !== pz.solution[run.step] && !(lastStep && c.isCheckmate())) {
      setRun({ ...run, fen: c.fen(), last: mv, flash: 'bad' }); done(pz, false); return;
    }
    const step = run.step + 1;
    if (step >= pz.solution.length) { setRun({ ...run, fen: c.fen(), last: mv, step, flash: 'ok' }); done(pz, true); return; }
    const r = pz.solution[step]; const rm = c.move({ from: r.slice(0, 2), to: r.slice(2, 4), promotion: r[4] });
    if (step + 1 >= pz.solution.length) { setRun({ ...run, fen: c.fen(), last: rm, step: step + 1, flash: 'ok' }); done(pz, true); return; }
    setRun({ ...run, fen: c.fen(), last: rm, step: step + 1 });
  };

  const mmss = `${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}`;

  if (run.k === 'intro' || run.k === 'over') {
    const ok = seen.filter(s => s.ok).length;
    return (
      <Screen>
        <Header title="Corrida de táticas" onBack={nav.pop} />
        {run.k === 'over' ? (
          <Card style={{ gap: 6, alignItems: 'center', paddingVertical: 24 }}>
            <T v="label" muted>{run.why === 'time' ? 'Acabou o tempo' : run.why === 'lives' ? 'Três erros' : 'Sem conexão com o Lichess'}</T>
            <Text style={{ fontFamily: F.black, fontSize: 64, color: t.ink }}>{score}</Text>
            <T muted>{score > prevBest.current ? 'Novo recorde!' : `Recorde: ${best}`}</T>
            <T v="small" muted>{ok} certo{ok === 1 ? '' : 's'} em {seen.length} exercício{seen.length === 1 ? '' : 's'}{seen.length ? `, até o nível ${Math.max(...seen.map(s => s.rating))}` : ''}.</T>
          </Card>
        ) : (
          <Card style={{ gap: 8 }}>
            <T v="h2">3 minutos, 3 vidas</T>
            <T>Resolva o máximo de exercícios que conseguir. Começa fácil e fica mais difícil a cada 5 acertos. Errou, perde uma vida e vai para o próximo.</T>
            <T v="small" muted>Treina ver o lance rápido, sem calcular tudo. O recorde fica salvo. {best ? `O seu é ${best}.` : ''}</T>
          </Card>
        )}
        <Btn title={run.k === 'over' ? 'Correr de novo' : 'Começar'} onPress={start} />
      </Screen>
    );
  }

  const flash = run.k === 'play' ? run.flash : null;
  return (
    <Screen>
      <Header title="Corrida de táticas" onBack={() => { end('time'); nav.pop(); }} />
      <Row style={{ justifyContent: 'space-between', alignItems: 'center' }}>
        <Text style={{ fontFamily: F.black, fontSize: 40, color: left <= 20 ? t.warn : t.ink, fontVariant: ['tabular-nums'] }}>{mmss}</Text>
        <View style={{ alignItems: 'flex-end' }}>
          <Text style={{ fontFamily: F.black, fontSize: 40, color: t.ink }}>{score}</Text>
          <Row gap={6}>{Array.from({ length: LIVES }, (_, k) => <View key={k} style={{ width: 14, height: 14, borderRadius: 7, backgroundColor: k < lives ? t.ok : t.surf2 }} />)}</Row>
        </View>
      </Row>
      <View style={{ alignSelf: 'center', borderRadius: 8, overflow: 'hidden', borderWidth: 3, borderColor: flash === 'ok' ? BRAND.best : flash === 'bad' ? BRAND.refute : 'transparent' }}>
        {run.k === 'play'
          ? <Board fen={run.fen} size={size} flip={run.pz.color === 'b'} last={run.last} movable={flash ? null : run.pz.color} onMove={onMove} />
          : <View style={{ width: size, height: size, backgroundColor: t.surf }} />}
      </View>
      <Coach headline={run.k === 'loading' ? 'Buscando exercícios…' : flash === 'ok' ? 'Isso!' : flash === 'bad' ? 'Não era esse' : `Vez das ${run.pz.color === 'w' ? 'brancas' : 'pretas'}`}
        body={run.k === 'play' ? `Nível ${run.pz.rating}.` : 'Exercícios do banco aberto do Lichess.'} />
    </Screen>
  );
}
