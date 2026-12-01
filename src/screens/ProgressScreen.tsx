import React, { useMemo, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';
import { pct } from '../chess/core';
import { parseGame, resultFor, sideOf } from '../chess/game';
import { buildReview } from '../chess/review';
import ClassIcon from '../components/ClassIcon';
import { CoachAvatar } from '../components/Coach';
import LineChart from '../components/LineChart';
import { LESSONS } from '../data/lessons';
import { useNav } from '../nav';
import { Activity, BotResult, TestResult, dayKey, dayTotal, streak } from '../progress';
import { useStore } from '../store';
import { useWeakThemes } from '../weak';
import { DrillSession, masteryLabel, masteryOf } from '../drill';
import { BAD, CLS, F, useTheme } from '../theme';
import { Btn, Card, Header, Row, Screen, Section, Segmented, T, Progress } from '../ui';
import { LEVELS } from './PlayScreen';
import { SRec, norm, usePuzzles } from './PuzzlesScreen';
import { ENDGAMES } from '../data/endgames';

function Stat({ label, value, sub }: { label: string; value: string; sub?: string }) {
  return <View style={{ flex: 1, minWidth: 130, gap: 2 }}><T v="small" muted>{label}</T><T v="big">{value}</T>{sub ? <T v="small" muted>{sub}</T> : null}</View>;
}
function Bar({ value, color }: { value: number; color: string }) {
  const t = useTheme();
  return <View style={{ height: 10, borderRadius: 5, backgroundColor: t.surf2, overflow: 'hidden' }}><View style={{ width: `${Math.max(0, Math.min(1, value)) * 100}%`, height: 10, borderRadius: 5, backgroundColor: color }} /></View>;
}

export default function ProgressScreen() {
  const weak = useWeakThemes();
  const t = useTheme(); const nav = useNav();
  const { settings, games, getAnalysis, analysisVersion, getJSON, setJSON } = useStore();
  const rushBest = getJSON<number>('rushBest', 0);
  const drills = getJSON<Record<string, DrillSession[]>>('drills', {});
  const act = getJSON<Activity>('activity', {});
  const tests = getJSON<TestResult[]>('tests', []);
  const bot = getJSON<BotResult[]>('bot', []);
  const prog = getJSON<Record<string, { n: number; ok?: boolean }>>('prog', {});
  const solved = getJSON<Record<string, SRec | number>>('solved', {});
  const puzzles = usePuzzles();
  const today = act[dayKey()] || {};
  const st = streak(act);
  const studyDays = Object.values(act).filter(d => dayTotal(d) > 0).length;

  const data = useMemo(() => {
    const ratings: Record<string, { t: number; r: number }[]> = {};
    const accs: { t: number; a: number }[] = [];
    const phase: Record<string, number> = { Abertura: 0, 'Meio-jogo': 0, Final: 0 };
    let analyzed = 0, bad = 0, badLow = 0, blunders = 0;
    const secs = (c: string | null) => { if (!c) return null; const p = c.split(':').map(Number); return p.reduce((a, x) => a * 60 + x, 0); };
    for (const g of games) {
      const side = sideOf(g, settings.user); if (!side) continue;
      const elo = Number(side === 'w' ? g.whiteElo : g.blackElo);
      const time = g.endTime ? g.endTime * 1000 : Date.parse(g.date.replace(/\./g, '-')) || 0;
      if (elo && g.source === 'chesscom') (ratings[g.timeClass || 'rapid'] ||= []).push({ t: time, r: elo });
      const an = getAnalysis(g.id); const p = an && parseGame(g); if (!an || !p) continue;
      const rv = buildReview(p, an); analyzed++;
      accs.push({ t: time, a: rv.acc[side] });
      rv.moves.forEach((m, i) => {
        if (m.color !== side) return;
        if (m.cls === 'blunder' || m.cls === 'miss') phase[m.phase] += 1; else if (m.cls === 'mistake') phase[m.phase] += 0.5;
        if (m.cls === 'blunder') blunders++;
        if (['mistake', 'blunder', 'miss'].includes(m.cls)) { bad++; const left = secs(p.clocks[i] ?? null); if (left != null && left < 60) badLow++; }
      });
    }
    for (const k in ratings) ratings[k].sort((a, b) => a.t - b.t);
    accs.sort((a, b) => a.t - b.t);
    return { ratings, accs, phase, analyzed, bad, badLow, blunders };
  }, [games, settings.user, analysisVersion]);

  const classes = Object.keys(data.ratings).sort((a, b) => data.ratings[b].length - data.ratings[a].length);
  const [tc, setTc] = useState<string | null>(null);
  const cls = tc && data.ratings[tc] ? tc : classes[0];
  const rseries = cls ? data.ratings[cls].map(x => x.r) : [];
  const tcName: Record<string, string> = { rapid: 'Rápida', blitz: 'Blitz', bullet: 'Bullet', daily: 'Diária' };
  const mastered = LESSONS.filter(l => prog[l.id]?.ok).length;
  const lastTest = tests[tests.length - 1]; const bestTest = tests.reduce((m, x) => Math.max(m, x.score / x.total), 0);
  const testRate = (() => { let q = 0, ok = 0; Object.values(act).forEach(d => { q += d.testQ || 0; ok += d.testOk || 0; }); return q ? ok / q : null; })();
  const pzTried = Object.values(act).reduce((s, d) => s + (d.puzzles || 0), 0);
  const tacTried = Object.values(act).reduce((s, d) => s + (d.tactics || 0), 0);
  const tacOk = Object.values(act).reduce((s, d) => s + (d.tacticsOk || 0), 0);
  const egWon = ENDGAMES.filter(e => getJSON<Record<string, { won?: number }>>('endgames', {})[e.id]?.won).length;
  const fixed = puzzles.filter(p => (norm(solved[p.key])?.box ?? 0) >= 4).length;
  const pzOk = Object.values(act).reduce((s, d) => s + (d.puzzlesOk || 0), 0);
  const botW = bot.filter(b => b.result === 'win'); const topBeaten = botW.reduce((m, b) => Math.max(m, b.level), 0);
  const worst = Object.entries(data.phase).sort((a, b) => b[1] - a[1])[0];
  const maxPh = Math.max(1, ...Object.values(data.phase));

  // Últimos 14 dias
  const days = Array.from({ length: 14 }, (_, k) => { const d = new Date(); d.setDate(d.getDate() - (13 - k)); return { d, v: dayTotal(act[dayKey(d)]) }; });
  const maxDay = Math.max(1, ...days.map(x => x.v));

  return (
    <Screen maxWidth={900}>
      <Header title="Progresso" onBack={nav.pop} right={<Btn small kind="secondary" title="Ajustes" onPress={() => nav.push({ name: 'settings' })} />} />

      <Card style={{ gap: 14 }}>
        <Row gap={16} style={{ flexWrap: 'wrap' }}>
          <Stat label="Sequência" value={`${st} dia${st === 1 ? '' : 's'}`} sub="estudando sem parar" />
          <Stat label="Dias de estudo" value={String(studyDays)} sub="no total" />
          <Stat label="Precisão média" value={data.accs.length ? pct(data.accs.slice(-10).reduce((s, x) => s + x.a, 0) / Math.min(10, data.accs.length)) : '–'} sub="últimas 10 partidas" />
        </Row>
        <View style={{ flexDirection: 'row', alignItems: 'flex-end', gap: 4, height: 56 }}>
          {days.map((x, k) => (
            <View key={k} style={{ flex: 1, alignItems: 'center', gap: 3 }}>
              <View style={{ width: '100%', height: Math.max(3, (x.v / maxDay) * 40), borderRadius: 3, backgroundColor: x.v ? t.primary : t.surf2 }} />
              <Text style={{ fontFamily: F.med, fontSize: 9, color: t.mute }}>{x.d.getDate()}</Text>
            </View>
          ))}
        </View>
      </Card>

      <Section title="Rating no chess.com">
        <Card style={{ gap: 10 }}>
          {classes.length ? (
            <>
              {classes.length > 1 ? <Segmented value={cls} onChange={setTc} options={classes.slice(0, 3).map(k => ({ key: k, label: tcName[k] || k }))} /> : null}
              <Row gap={16}>
                <Stat label="Atual" value={String(rseries[rseries.length - 1])} />
                <Stat label="Variação" value={`${rseries[rseries.length - 1] - rseries[0] >= 0 ? '+' : ''}${rseries[rseries.length - 1] - rseries[0]}`} sub={`em ${rseries.length} partida${rseries.length === 1 ? '' : 's'}`} />
                <Stat label="Máximo" value={String(Math.max(...rseries))} />
              </Row>
              <LineChart values={rseries} />
            </>
          ) : <T muted>Busque suas partidas na aba Revisar para ver a evolução do seu rating.</T>}
        </Card>
      </Section>

      <Section title="Precisão nas partidas analisadas">
        <Card>{data.accs.length >= 2 ? <LineChart values={data.accs.slice(-30).map(x => x.a)} color="#ffd25e" fmt={v => v.toFixed(0) + '%'} /> : <T muted>Analise pelo menos 2 partidas suas para ver a curva de precisão.</T>}</Card>
      </Section>

      {weak.length ? (
        <Section title="Pontos fracos">
          <Card style={{ gap: 10 }}>
            {weak.slice(0, 4).map(w => (
              <Row key={w.key} style={{ justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <T v="label" style={{ flex: 1 }}>{w.label}</T>
                <T v="small" muted style={{ textAlign: 'right', flex: 1.4 }}>{[w.n ? `${Math.round((w.ok / w.n) * 100)}% de primeira em ${w.n}` : null, w.games ? `${w.games} erro${w.games > 1 ? 's' : ''} nas partidas` : null].filter(Boolean).join('; ')}</T>
              </Row>
            ))}
            <Btn small kind="secondary" title="Treinar meus pontos fracos" onPress={() => { setJSON('tacticTheme', 'fracos'); nav.setTab('train', 'taticas'); }} />
            {rushBest ? <T v="small" muted>Recorde na corrida de 3 minutos: {rushBest}.</T> : null}
          </Card>
        </Section>
      ) : null}
      {Object.keys(drills).length ? (
        <Section title="Domínio por abertura">
          <Card style={{ gap: 10 }}>
            {LESSONS.filter(l => drills[l.id]?.length).map(l => { const m = masteryOf(drills[l.id]) ?? 0; const lastS = drills[l.id][drills[l.id].length - 1]; return (
              <Pressable key={l.id} onPress={() => nav.push({ name: 'drill', id: l.id })} style={{ gap: 4 }}>
                <Row style={{ justifyContent: 'space-between' }}><T v="label">{l.nome}</T><T v="small" muted>{m}%, {masteryLabel(m).toLowerCase()}</T></Row>
                <Progress value={m / 100} />
                <T v="small" muted>{drills[l.id].length} treino{drills[l.id].length > 1 ? 's' : ''}; último: {lastS.score} pontos {lastS.mode === 'solo' ? 'sem ajuda' : 'com ajuda'}</T>
              </Pressable>
            ); })}
          </Card>
        </Section>
      ) : null}
      <Section title="Aprendizado">
        <Card style={{ gap: 14 }}>
          <View style={{ gap: 6 }}><Row style={{ justifyContent: 'space-between' }}><T v="label">Táticas (Lichess)</T><T v="label">{tacTried ? `${Math.round((tacOk / tacTried) * 100)}% de primeira` : 'nenhuma ainda'}</T></Row><Bar value={tacTried ? tacOk / tacTried : 0} color="#5fd39a" />
            {tacTried ? <T v="small" muted>{tacTried} {tacTried === 1 ? 'exercício feito' : 'exercícios feitos'}.</T> : null}</View>
          <View style={{ gap: 6 }}><Row style={{ justifyContent: 'space-between' }}><T v="label">Finais essenciais</T><T v="label">{egWon} de {ENDGAMES.length}</T></Row><Bar value={egWon / ENDGAMES.length} color="#ff8a4c" /></View>
          <View style={{ gap: 6 }}><Row style={{ justifyContent: 'space-between' }}><T v="label">Aberturas dominadas</T><T v="label">{mastered} de {LESSONS.length}</T></Row><Bar value={mastered / LESSONS.length} color={t.primary} /></View>
          <View style={{ gap: 6 }}><Row style={{ justifyContent: 'space-between' }}><T v="label">Testes de abertura</T><T v="label">{testRate != null ? `${Math.round(testRate * 100)}% de acerto` : 'nenhum ainda'}</T></Row><Bar value={testRate ?? 0} color="#84a9ff" />
            {lastTest ? <T v="small" muted>Último: {lastTest.score}/{lastTest.total}. Melhor: {Math.round(bestTest * 100)}%.</T> : null}</View>
          <View style={{ gap: 6 }}><Row style={{ justifyContent: 'space-between' }}><T v="label">Exercícios dos seus erros</T><T v="label">{fixed} de {puzzles.length} fixados</T></Row><Bar value={puzzles.length ? fixed / puzzles.length : 0} color="#ffd25e" />
            {pzTried ? <T v="small" muted>{Math.round((pzOk / pzTried) * 100)}% das tentativas certas.</T> : null}</View>
          <View style={{ gap: 6 }}><Row style={{ justifyContent: 'space-between' }}><T v="label">Partidas contra o bot</T><T v="label">{botW.length}V {bot.filter(b => b.result === 'draw').length}E {bot.filter(b => b.result === 'loss').length}D</T></Row>
            <T v="small" muted>{topBeaten ? `Nível mais alto vencido: ${LEVELS[topBeaten - 1].name} (${LEVELS[topBeaten - 1].elo}).` : 'Ainda sem vitórias contra o bot.'}</T></View>
        </Card>
      </Section>

      <Section title="Onde você mais perde pontos">
        <Card style={{ gap: 10 }}>
          {data.analyzed ? Object.entries(data.phase).map(([k, v]) => (
            <Row key={k} gap={10}><T v="small" style={{ width: 80 }}>{k}</T><View style={{ flex: 1 }}><Bar value={v / maxPh} color="#ff5d6c" /></View><T v="small" muted style={{ width: 30, textAlign: 'right' }}>{String(v).replace('.', ',')}</T></Row>
          )) : <T muted>Analise suas partidas para descobrir em que fase você mais erra.</T>}
          {data.bad ? <Card style={{ backgroundColor: t.surf2, gap: 4 }} pad={12}><T v="strong">Relógio</T><T v="small" muted>{Math.round((data.badLow / data.bad) * 100)}% dos seus erros graves aconteceram com menos de 1 minuto no relógio. {data.badLow / data.bad >= 0.3 ? 'Gaste menos tempo nos lances óbvios para chegar ao fim com folga.' : 'O relógio não é o seu problema principal: foque no checklist.'}</T><T v="small" muted>Capivaradas por partida: {(data.blunders / data.analyzed).toFixed(1).replace('.', ',')}.</T></Card> : null}
          {data.analyzed ? <T v="small" muted>Capivarada e chance perdida valem 1; erro vale 0,5. Base: {data.analyzed} partida{data.analyzed > 1 ? 's' : ''} analisada{data.analyzed > 1 ? 's' : ''}.</T> : null}
        </Card>
      </Section>
    </Screen>
  );
}
