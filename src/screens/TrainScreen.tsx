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

type Puzzle = { key: string; fen: string; best: string; bestSan: string; played: string; cls: keyof typeof CLS; color: 'w' | 'b'; ply: number; gameId: string; line: string[] };

function usePuzzles(): Puzzle[] {
  const { games, settings, getAnalysis, analysisVersion } = useStore();
  return useMemo(() => {
    const out: Puzzle[] = [];
    for (const g of games) {
      const side = sideOf(g, settings.user); const an = getAnalysis(g.id); if (!side || !an) continue;
      const p = parseGame(g); if (!p) continue;
      const r = buildReview(p, an);
      r.moves.forEach((m, i) => {
        if (m.color !== side || !['mistake', 'blunder', 'miss'].includes(m.cls)) return;
        const e = r.evals[i]; if (!e.best) return;
        const line = pvSan(p.fens[i], e.pv, 5);
        out.push({ key: g.id + ':' + i, fen: p.fens[i], best: e.best, bestSan: line.sans[0] ?? e.best, played: m.san, cls: m.cls, color: m.color, ply: i, gameId: g.id, line: line.sans });
      });
    }
    return out;
  }, [games, settings.user, analysisVersion]);
}

function Puzzles() {
  const nav = useNav(); const { getJSON, setJSON } = useStore();
  const list = usePuzzles();
  const solved = getJSON<Record<string, number>>('solved', {});
  const pending = list.filter(p => !solved[p.key]);
  const [idx, setIdx] = useState(0);
  const [state, setState] = useState<{ msg?: string; ok?: boolean; tries: number; fen?: string; last?: any }>({ tries: 0 });
  const pz = pending[idx % Math.max(1, pending.length)];
  const size = nav.wide ? Math.min(nav.height - 220, 520) : Math.min(nav.width - 32, 520);

  if (!list.length) return <Card><T muted>Aqui aparecem as posições em que você errou nas suas partidas analisadas. Preencha seu usuário no Perfil e analise algumas partidas para começar.</T></Card>;
  if (!pz) return <Card style={{ gap: 10 }}><T v="strong">Você resolveu todos os {list.length} exercícios!</T><T muted>Analise mais partidas para ganhar exercícios novos.</T><Btn kind="secondary" small title="Recomeçar" onPress={() => setJSON('solved', {})} /></Card>;

  const onMove = (m: { from: string; to: string; promotion?: string }) => {
    const c = new Chess(pz.fen); let mv: any; try { mv = c.move(m as any); } catch { return; }
    if (uciOf(mv) === pz.best || mv.san === pz.bestSan) {
      setState({ ok: true, tries: state.tries + 1, msg: `Isso! ${pt(mv.san)}. Continuação: ${pz.line.map(pt).join(' ')}`, fen: c.fen(), last: mv });
      setJSON('solved', { ...solved, [pz.key]: Date.now() });
    } else {
      const hint = state.tries >= 1 ? ` Dica: o lance começa em ${pz.best.slice(0, 2)}.` : '';
      setState({ tries: state.tries + 1, msg: `${pt(mv.san)} não é o melhor.${hint}` });
    }
  };
  const next = () => { setIdx(i => i + 1); setState({ tries: 0 }); };
  return (
    <View style={{ gap: 12, flexDirection: nav.wide ? 'row' : 'column', alignItems: nav.wide ? 'flex-start' : 'stretch' }}>
      <View style={{ alignSelf: 'center', borderRadius: 8, overflow: 'hidden' }}>
        <Board fen={state.fen ?? pz.fen} size={size} flip={pz.color === 'b'} last={state.last} movable={state.ok ? null : pz.color} onMove={onMove}
          arrows={state.tries >= 3 && !state.ok ? [{ from: pz.best.slice(0, 2), to: pz.best.slice(2, 4) }] : []} />
      </View>
      <View style={{ flex: 1, gap: 10 }}>
        <Coach headline={state.ok ? 'Resolvido!' : `Encontre o melhor lance para as ${pz.color === 'w' ? 'brancas' : 'pretas'}`} cls={state.ok ? 'best' : null}
          body={state.msg ?? `Na partida você jogou ${moveNo(pz.ply)} ${pt(pz.played)}, ${CLS[pz.cls].title.replace('é ', '').replace('deixa', 'que deixou')}. Faltam ${pending.length} exercício${pending.length > 1 ? 's' : ''}.`}>
          <Row gap={8} style={{ marginTop: 6, flexWrap: 'wrap' }}>
            <Btn small title={state.ok ? 'Próximo' : 'Pular'} kind={state.ok ? 'primary' : 'secondary'} onPress={next} />
            <Btn small kind="ghost" title="Ver na partida" onPress={() => nav.push({ name: 'review', id: pz.gameId, ply: pz.ply + 1 })} />
          </Row>
        </Coach>
      </View>
    </View>
  );
}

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
          return <Pressable key={o.id} onPress={() => choose(o.id)} style={{ minHeight: 52, borderRadius: 12, paddingHorizontal: 16, justifyContent: 'center', backgroundColor: right ? t.primary : wrong ? '#d63a3a' : t.surf }}>
            <Text style={{ fontFamily: F.semi, fontSize: 16, color: right || wrong ? '#fff' : t.ink }}>{o.nome}</Text></Pressable>;
        })}
        <T v="small" muted>{score.n ? `${score.ok} acerto${score.ok === 1 ? '' : 's'} em ${score.n}` : 'Escolha o nome da abertura.'}</T>
        {pick ? <Row gap={8}><Btn small title="Próxima posição" onPress={() => { setQ(make()); setPick(null); }} /><Btn small kind="ghost" title="Abrir a lição" onPress={() => nav.push({ name: 'lesson', id: q.L.id })} /></Row> : null}
      </View>
    </View>
  );
}

export default function TrainScreen() {
  const [tab, setTab] = useState<'erros' | 'quiz'>('erros');
  return (
    <Screen maxWidth={1000}>
      <T v="title" style={{ marginTop: 8 }}>Treinar</T>
      <Segmented value={tab} onChange={setTab} options={[{ key: 'erros', label: 'Meus erros' }, { key: 'quiz', label: 'Quiz de aberturas' }]} />
      {tab === 'erros' ? <Puzzles /> : <Quiz />}
    </Screen>
  );
}
