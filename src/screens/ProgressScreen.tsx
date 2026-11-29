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
import { BAD, CLS, F, useTheme } from '../theme';
import { Btn, Card, Row, Screen, Section, Segmented, T } from '../ui';
import { LEVELS } from './PlayScreen';
import { usePuzzles } from './PuzzlesScreen';

function Stat({ label, value, sub }: { label: string; value: string; sub?: string }) {
  return <View style={{ flex: 1, minWidth: 130, gap: 2 }}><T v="small" muted>{label}</T><T v="big">{value}</T>{sub ? <T v="small" muted>{sub}</T> : null}</View>;
}
function Bar({ value, color }: { value: number; color: string }) {
  const t = useTheme();
  return <View style={{ height: 10, borderRadius: 5, backgroundColor: t.surf2, overflow: 'hidden' }}><View style={{ width: `${Math.max(0, Math.min(1, value)) * 100}%`, height: 10, borderRadius: 5, backgroundColor: color }} /></View>;
}
function Check({ done, text }: { done: boolean; text: string }) {
  const t = useTheme();
  return (
    <Row gap={10} style={{ alignItems: 'flex-start' }}>
      <View style={{ width: 22, height: 22, borderRadius: 11, borderWidth: 2, borderColor: done ? t.primary : t.mute, backgroundColor: done ? t.primary : 'transparent', alignItems: 'center', justifyContent: 'center', marginTop: 1 }}>
        {done ? <Svg width={12} height={12} viewBox="0 0 12 12"><Path d="M2 6.5l2.5 2.5L10 3.5" stroke="#fff" strokeWidth={2} fill="none" strokeLinecap="round" /></Svg> : null}
      </View>
      <T style={{ flex: 1, textDecorationLine: done ? 'line-through' : 'none' }} muted={done}>{text}</T>
    </Row>
  );
}

export default function ProgressScreen() {
  const t = useTheme(); const nav = useNav();
  const { settings, games, getAnalysis, analysisVersion, getJSON } = useStore();
  const act = getJSON<Activity>('activity', {});
  const tests = getJSON<TestResult[]>('tests', []);
  const bot = getJSON<BotResult[]>('bot', []);
  const prog = getJSON<Record<string, { n: number; ok?: boolean }>>('prog', {});
  const solved = getJSON<Record<string, number>>('solved', {});
  const puzzles = usePuzzles();
  const today = act[dayKey()] || {};
  const st = streak(act);
  const studyDays = Object.values(act).filter(d => dayTotal(d) > 0).length;

  const data = useMemo(() => {
    const ratings: Record<string, { t: number; r: number }[]> = {};
    const accs: { t: number; a: number }[] = [];
    const phase: Record<string, number> = { Abertura: 0, 'Meio-jogo': 0, Final: 0 };
    let analyzed = 0;
    for (const g of games) {
      const side = sideOf(g, settings.user); if (!side) continue;
      const elo = Number(side === 'w' ? g.whiteElo : g.blackElo);
      const time = g.endTime ? g.endTime * 1000 : Date.parse(g.date.replace(/\./g, '-')) || 0;
      if (elo && g.source === 'chesscom') (ratings[g.timeClass || 'rapid'] ||= []).push({ t: time, r: elo });
      const an = getAnalysis(g.id); const p = an && parseGame(g); if (!an || !p) continue;
      const rv = buildReview(p, an); analyzed++;
      accs.push({ t: time, a: rv.acc[side] });
      rv.moves.forEach(m => { if (m.color !== side) return; if (m.cls === 'blunder' || m.cls === 'miss') phase[m.phase] += 1; else if (m.cls === 'mistake') phase[m.phase] += 0.5; });
    }
    for (const k in ratings) ratings[k].sort((a, b) => a.t - b.t);
    accs.sort((a, b) => a.t - b.t);
    return { ratings, accs, phase, analyzed };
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
  const pzOk = Object.values(act).reduce((s, d) => s + (d.puzzlesOk || 0), 0);
  const botW = bot.filter(b => b.result === 'win'); const topBeaten = botW.reduce((m, b) => Math.max(m, b.level), 0);
  const worst = Object.entries(data.phase).sort((a, b) => b[1] - a[1])[0];
  const maxPh = Math.max(1, ...Object.values(data.phase));

  // Plano do dia, de acordo com o ponto fraco
  const weakPhase = worst && worst[1] > 0 ? worst[0] : null;
  const plan = [
    { done: (today.puzzles || 0) >= 5, text: puzzles.length ? `Resolver 5 exercícios dos seus erros (${today.puzzles || 0}/5)` : 'Analisar 3 partidas suas para gerar exercícios', go: () => nav.setTab('train') },
    { done: (today.tests || 0) >= 1, text: mastered < LESSONS.length ? 'Fazer 1 teste de aberturas' : 'Fazer 1 teste geral de aberturas', go: () => nav.push({ name: 'test' }) },
    { done: (today.botGames || 0) + (today.reviews || 0) >= 1, text: weakPhase === 'Final' ? 'Jogar 1 partida contra o bot até o final, sem desistir' : weakPhase === 'Abertura' ? 'Jogar 1 partida contra o bot começando por uma lição' : 'Jogar 1 partida contra o bot ou revisar 1 partida sua', go: () => nav.setTab('play') },
  ];

  // Últimos 14 dias
  const days = Array.from({ length: 14 }, (_, k) => { const d = new Date(); d.setDate(d.getDate() - (13 - k)); return { d, v: dayTotal(act[dayKey(d)]) }; });
  const maxDay = Math.max(1, ...days.map(x => x.v));

  return (
    <Screen maxWidth={900}>
      <Row style={{ justifyContent: 'space-between', marginTop: 8 }}>
        <T v="title">Progresso</T>
        <Btn small kind="secondary" title="Ajustes" onPress={() => nav.push({ name: 'settings' })} />
      </Row>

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

      <Section title="Plano de hoje">
        <Card style={{ gap: 12 }}>
          <Row gap={10} style={{ alignItems: 'flex-start' }}><CoachAvatar size={32} /><T v="small" muted style={{ flex: 1 }}>{weakPhase ? `Pelas suas partidas, você perde mais pontos no ${weakPhase.toLowerCase()}. O plano abaixo foca nisso.` : 'Uma rotina curta todo dia rende mais que uma sessão longa por semana.'}</T></Row>
          {plan.map((p, k) => <Pressable key={k} onPress={p.go}><Check done={p.done} text={p.text} /></Pressable>)}
        </Card>
      </Section>

      <Section title="Rating no chess.com">
        <Card style={{ gap: 10 }}>
          {classes.length ? (
            <>
              {classes.length > 1 ? <Segmented value={cls} onChange={setTc} options={classes.slice(0, 3).map(k => ({ key: k, label: tcName[k] || k }))} /> : null}
              <Row gap={16}>
                <Stat label="Atual" value={String(rseries[rseries.length - 1])} />
                <Stat label="Variação" value={`${rseries[rseries.length - 1] - rseries[0] >= 0 ? '+' : ''}${rseries[rseries.length - 1] - rseries[0]}`} sub={`em ${rseries.length} partidas`} />
                <Stat label="Máximo" value={String(Math.max(...rseries))} />
              </Row>
              <LineChart values={rseries} />
            </>
          ) : <T muted>Busque suas partidas na aba Revisar para ver a evolução do seu rating.</T>}
        </Card>
      </Section>

      <Section title="Precisão nas partidas analisadas">
        <Card>{data.accs.length >= 2 ? <LineChart values={data.accs.slice(-30).map(x => x.a)} color="#4f86c6" fmt={v => v.toFixed(0) + '%'} /> : <T muted>Analise pelo menos 2 partidas suas para ver a curva de precisão.</T>}</Card>
      </Section>

      <Section title="Aprendizado">
        <Card style={{ gap: 14 }}>
          <View style={{ gap: 6 }}><Row style={{ justifyContent: 'space-between' }}><T v="label">Aberturas dominadas</T><T v="label">{mastered} de {LESSONS.length}</T></Row><Bar value={mastered / LESSONS.length} color={t.primary} /></View>
          <View style={{ gap: 6 }}><Row style={{ justifyContent: 'space-between' }}><T v="label">Testes de abertura</T><T v="label">{testRate != null ? `${Math.round(testRate * 100)}% de acerto` : 'nenhum ainda'}</T></Row><Bar value={testRate ?? 0} color="#4f86c6" />
            {lastTest ? <T v="small" muted>Último: {lastTest.score}/{lastTest.total}. Melhor: {Math.round(bestTest * 100)}%.</T> : null}</View>
          <View style={{ gap: 6 }}><Row style={{ justifyContent: 'space-between' }}><T v="label">Exercícios dos seus erros</T><T v="label">{Object.keys(solved).length} de {puzzles.length} resolvidos</T></Row><Bar value={puzzles.length ? Object.keys(solved).length / puzzles.length : 0} color="#e8b937" />
            {pzTried ? <T v="small" muted>{Math.round((pzOk / pzTried) * 100)}% das tentativas certas.</T> : null}</View>
          <View style={{ gap: 6 }}><Row style={{ justifyContent: 'space-between' }}><T v="label">Partidas contra o bot</T><T v="label">{botW.length}V {bot.filter(b => b.result === 'draw').length}E {bot.filter(b => b.result === 'loss').length}D</T></Row>
            <T v="small" muted>{topBeaten ? `Nível mais alto vencido: ${LEVELS[topBeaten - 1].name} (${LEVELS[topBeaten - 1].elo}).` : 'Ainda sem vitórias contra o bot.'}</T></View>
        </Card>
      </Section>

      <Section title="Onde você mais perde pontos">
        <Card style={{ gap: 10 }}>
          {data.analyzed ? Object.entries(data.phase).map(([k, v]) => (
            <Row key={k} gap={10}><T v="small" style={{ width: 80 }}>{k}</T><View style={{ flex: 1 }}><Bar value={v / maxPh} color="#ff6b5e" /></View><T v="small" muted style={{ width: 30, textAlign: 'right' }}>{String(v).replace('.', ',')}</T></Row>
          )) : <T muted>Analise suas partidas para descobrir em que fase você mais erra.</T>}
          {data.analyzed ? <T v="small" muted>Capivarada e chance perdida valem 1; erro vale 0,5. Base: {data.analyzed} partida{data.analyzed > 1 ? 's' : ''} analisada{data.analyzed > 1 ? 's' : ''}.</T> : null}
        </Card>
      </Section>
    </Screen>
  );
}
