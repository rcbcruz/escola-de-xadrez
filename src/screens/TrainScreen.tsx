import { Chess } from 'chess.js';
import React, { useMemo, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { moveNo, pt, pvSan, uciOf } from '../chess/core';
import { parseGame, sideOf } from '../chess/game';
import { mainLine } from '../chess/lessons';
import { buildReview } from '../chess/review';
import Board from '../components/Board';
import Coach from '../components/Coach';
import { LESSONS } from '../data/lessons';
import { useNav } from '../nav';
import { useStore } from '../store';
import { CLS, F, useTheme } from '../theme';
import { Btn, Card, Row, Screen, Section, Segmented, T } from '../ui';
import { EndgameList } from './EndgameScreen';
import Puzzles from './PuzzlesScreen';
import Tactics from './TacticsScreen';

function Quiz() {
  const t = useTheme(); const nav = useNav(); const { getJSON, setJSON } = useStore();
  const score = getJSON<{ ok: number; n: number }>('quiz', { ok: 0, n: 0 });
  const make = () => { const L = LESSONS[Math.floor(Math.random() * LESSONS.length)]; const ln = mainLine(L); const k = Math.min(ln.sans.length, 6 + Math.floor(Math.random() * 5)); const opts = [L, ...LESSONS.filter(x => x !== L).sort(() => Math.random() - 0.5).slice(0, 3)].sort(() => Math.random() - 0.5); return { L, k, opts }; };
  const [q, setQ] = useState(make);
  const [pick, setPick] = useState<string | null>(null);
  const ln = mainLine(q.L);
  const size = nav.wide ? 360 : Math.min(nav.width - 32, 420);
  const choose = (id: string) => { if (pick) return; setPick(id); setJSON('quiz', { ok: score.ok + (id === q.L.id ? 1 : 0), n: score.n + 1 }); };
  return (
    <View style={{ gap: 12, flexDirection: nav.wide ? 'row' : 'column' }}>
      <View style={{ alignSelf: 'center', borderRadius: 8, overflow: 'hidden' }}><Board fen={ln.fens[q.k]} size={size} last={ln.moves[q.k - 1]} /></View>
      <View style={{ flex: 1, gap: 8 }}>
        <T v="small" muted>{ln.sans.slice(0, q.k).map((s, i) => (i % 2 ? '' : `${i / 2 + 1}.`) + pt(s)).join(' ')}</T>
        {q.opts.map(o => {
          const right = pick && o.id === q.L.id, wrong = pick === o.id && o.id !== q.L.id;
          return <Pressable key={o.id} onPress={() => choose(o.id)} style={{ minHeight: 52, borderRadius: 12, paddingHorizontal: 16, justifyContent: 'center', backgroundColor: right ? t.ok : wrong ? t.warn : t.surf }}>
            <Text style={{ fontFamily: F.semi, fontSize: 16, color: right || wrong ? '#0a1611' : t.ink }}>{o.nome}</Text></Pressable>;
        })}
        <T v="small" muted>{score.n ? `${score.ok} acerto${score.ok === 1 ? '' : 's'} em ${score.n}` : 'Escolha o nome da abertura.'}</T>
        {pick ? <Row gap={8}><Btn small title="Próxima posição" onPress={() => { setQ(make()); setPick(null); }} /><Btn small kind="ghost" title="Abrir a lição" onPress={() => nav.push({ name: 'lesson', id: q.L.id })} /></Row> : null}
      </View>
    </View>
  );
}

export default function TrainScreen() {
  const nav = useNav();
  const tab = nav.sub ?? 'taticas';
  return (
    <Screen maxWidth={1000}>
      <T v="title" style={{ marginTop: 8 }}>Treinar</T>
      <Segmented value={tab} onChange={nav.setSub} options={[{ key: 'taticas', label: 'Táticas' }, { key: 'erros', label: 'Meus erros' }, { key: 'finais', label: 'Finais' }, { key: 'quiz', label: 'Quiz' }]} />
      {tab === 'quiz' ? <Btn kind="secondary" title="Fazer teste de aberturas (10 perguntas)" onPress={() => nav.push({ name: 'test' })} /> : null}
      {tab === 'taticas' ? <Tactics /> : tab === 'erros' ? <Puzzles /> : tab === 'finais' ? <EndgameList /> : <Quiz />}
    </Screen>
  );
}
