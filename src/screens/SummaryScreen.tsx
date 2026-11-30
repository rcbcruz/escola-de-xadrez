import React, { useEffect, useMemo, useState } from 'react';
import { Text, View } from 'react-native';
import { currentJob, runAnalysis, stopAnalysis, subscribe } from '../analysisRunner';
import { pct } from '../chess/core';
import { parseGame, sideOf, timeLabel, fmtDate } from '../chess/game';
import { buildReview, summaryLine } from '../chess/review';
import Board from '../components/Board';
import ClassIcon from '../components/ClassIcon';
import Coach from '../components/Coach';
import EvalGraph from '../components/EvalGraph';
import { useNav } from '../nav';
import { useLog } from '../progress';
import { useStore } from '../store';
import { CLS, CLS_ORDER, Cls, F, useTheme, BRAND } from '../theme';
import { Btn, Card, Header, Progress, Row, Screen, T } from '../ui';

function phaseIcon(a: number | null): Cls | null {
  if (a == null) return null;
  return a >= 85 ? 'best' : a >= 72 ? 'excellent' : a >= 60 ? 'good' : a >= 45 ? 'inaccuracy' : 'mistake';
}

export default function SummaryScreen({ id }: { id: string }) {
  const t = useTheme();
  const nav = useNav();
  const { games, settings, getAnalysis, saveAnalysis, analysisVersion } = useStore();
  const rec = games.find(g => g.id === id);
  const parsed = useMemo(() => (rec ? parseGame(rec) : null), [rec]);
  const an = getAnalysis(id);
  const review = useMemo(() => (parsed && an ? buildReview(parsed, an) : null), [parsed, an, analysisVersion]);
  const log = useLog();
  const [job, setJob] = useState(currentJob());
  useEffect(() => subscribe(setJob), []);
  const running = job && job.id === id && !job.done && !job.error;
  const start = () => parsed && runAnalysis(parsed, settings.depth, a => { saveAnalysis(id, a); log({ reviews: 1 }); });
  useEffect(() => { if (parsed && !an && !running) start(); }, [parsed]);

  if (!rec || !parsed) return <Screen><Header title="Partida" onBack={nav.pop} /><T>Não consegui ler esta partida.</T></Screen>;
  const side = sideOf(rec, settings.user);

  if (!review) {
    const size = Math.min(nav.width - 64, 360);
    return (
      <Screen>
        <Header title="Analisando a partida" onBack={nav.pop} />
        <View style={{ alignItems: 'center', gap: 16, marginTop: 8 }}>
          <View style={{ borderRadius: 10, overflow: 'hidden', opacity: 0.95 }}><Board fen={job?.id === id ? job.fen : parsed.fens[0]} size={size} flip={side === 'b'} coords={false} /></View>
          <View style={{ width: size, gap: 8 }}>
            <Progress value={job?.id === id && job.n ? job.i / job.n : 0} />
            <T muted style={{ textAlign: 'center' }}>
              {job?.id === id && job.error ? job.error : running ? `Analisando posição ${job!.i + 1} de ${job!.n}` : 'Preparando o motor…'}
            </T>
            <T v="small" muted style={{ textAlign: 'center' }}>O Stockfish roda no seu aparelho. Uma partida leva cerca de um minuto na profundidade {settings.depth}.</T>
            {job?.id === id && job.error ? <Btn title="Tentar de novo" onPress={start} /> : running ? <Btn kind="secondary" small title="Parar" onPress={stopAnalysis} /> : null}
          </View>
        </View>
      </Screen>
    );
  }

  const players = [
    { s: 'w' as const, name: rec.white, elo: rec.whiteElo },
    { s: 'b' as const, name: rec.black, elo: rec.blackElo },
  ];
  const left = (
    <View style={{ gap: 12 }}>
      <Coach headline={review.opening?.name || 'Revisão da partida'} body={summaryLine(parsed, review, side)} />
      <EvalGraph review={review} ply={0} side={side} onSeek={p => nav.push({ name: 'review', id, ply: p })} />
      <Card style={{ flexDirection: 'row', gap: 10 }}>
        {players.map(p => (
          <View key={p.s} style={{ flex: 1, alignItems: 'center', gap: 4 }}>
            <View style={{ width: 40, height: 40, borderRadius: 10, backgroundColor: p.s === 'w' ? BRAND.white : BRAND.black, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: t.line }}>
              <Text style={{ fontFamily: F.bold, fontSize: 18, color: p.s === 'w' ? BRAND.navy : BRAND.white }}>{p.name.slice(0, 1).toUpperCase()}</Text>
            </View>
            <T v="label" numberOfLines={1}>{p.name}{side === p.s ? ' (você)' : ''}</T>
            {p.elo ? <T v="small" muted>{p.elo}</T> : null}
            <T v="big" style={{ marginTop: 4 }}>{pct(review.acc[p.s])}</T>
            <T v="small" muted>precisão</T>
          </View>
        ))}
      </Card>
    </View>
  );
  const right = (
    <View style={{ gap: 12 }}>
      <Card pad={0} style={{ overflow: 'hidden' }}>
        {CLS_ORDER.map((c, i) => (
          <View key={c} style={{ flexDirection: 'row', alignItems: 'center', paddingVertical: 9, paddingHorizontal: 16, borderTopWidth: i ? 1 : 0, borderTopColor: t.line }}>
            <Text style={{ width: 36, fontFamily: F.bold, fontSize: 16, color: CLS[c].color }}>{review.counts.w[c]}</Text>
            <Row gap={8} style={{ flex: 1, justifyContent: 'center' }}><ClassIcon cls={c} size={20} /><T v="label">{CLS[c].label}</T></Row>
            <Text style={{ width: 36, textAlign: 'right', fontFamily: F.bold, fontSize: 16, color: CLS[c].color }}>{review.counts.b[c]}</Text>
          </View>
        ))}
      </Card>
      <Card style={{ gap: 10 }}>
        {(['Abertura', 'Meio-jogo', 'Final'] as const).map(ph => {
          const a = phaseIcon(review.phases.w[ph]), b = phaseIcon(review.phases.b[ph]);
          return (
            <View key={ph} style={{ flexDirection: 'row', alignItems: 'center' }}>
              <View style={{ width: 36 }}>{a ? <ClassIcon cls={a} size={22} /> : <T muted>–</T>}</View>
              <T v="label" style={{ flex: 1, textAlign: 'center' }}>{ph}</T>
              <View style={{ width: 36, alignItems: 'flex-end' }}>{b ? <ClassIcon cls={b} size={22} /> : <T muted>–</T>}</View>
            </View>
          );
        })}
      </Card>
    </View>
  );
  return (
    <Screen maxWidth={nav.wide ? 1040 : 720}>
      <Header title={`${timeLabel(rec) || 'Partida'}${rec.date ? ', ' + fmtDate(rec.date) : ''}`} onBack={nav.pop} />
      {nav.wide ? <View style={{ flexDirection: 'row', gap: 16 }}><View style={{ flex: 1.2 }}>{left}</View><View style={{ flex: 1 }}>{right}</View></View> : <>{left}{right}</>}
      <View style={{ gap: 10, marginTop: 4 }}>
        <Btn title="Começar revisão" onPress={() => nav.push({ name: 'review', id, ply: 0 })} />
        {side ? <Btn kind="secondary" title="Ver só os meus erros" onPress={() => nav.push({ name: 'review', id, onlyMine: true })} /> : null}
        <Btn kind="ghost" small title={`Analisar de novo (profundidade ${settings.depth})`} onPress={start} />
      </View>
    </Screen>
  );
}
