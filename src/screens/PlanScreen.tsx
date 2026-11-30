import React, { useMemo, useState } from 'react';
import { Linking, Pressable, Text, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { parseGame, sideOf } from '../chess/game';
import { buildReview } from '../chess/review';
import InstallCard from '../components/Install';
import { Lockup } from '../components/Logo';
import { ENDGAMES } from '../data/endgames';
import { useNav } from '../nav';
import { PlanState, WEEKS } from '../plan';
import { Activity, BotResult, TestResult, dayKey, streak } from '../progress';
import { useStore } from '../store';
import { F, useTheme } from '../theme';
import { Btn, Card, Progress, Row, Screen, Section, T } from '../ui';
import { EgRecord } from './EndgameScreen';

export const GUIDE_URL = 'https://claude.ai/artifact/5kvNXFMQQBd1sP9BiBmHAY';
const dayDiff = (a: string, b: string) => Math.round((Date.parse(b) - Date.parse(a)) / 864e5);

function Tick({ done }: { done: boolean }) {
  const t = useTheme();
  return (
    <View style={{ width: 26, height: 26, borderRadius: 8, borderWidth: 2, borderColor: done ? t.primary : t.line, backgroundColor: done ? t.primary : 'transparent', alignItems: 'center', justifyContent: 'center' }}>
      {done ? <Svg width={14} height={14} viewBox="0 0 12 12"><Path d="M2 6.5l2.5 2.5L10 3.5" stroke={t.primaryInk} strokeWidth={2.2} fill="none" strokeLinecap="round" strokeLinejoin="round" /></Svg> : null}
    </View>
  );
}

/** Rating mais recente do usuário no chess.com (ritmo mais jogado). */
export function useRating() {
  const { games, settings } = useStore();
  return useMemo(() => {
    const by: Record<string, { t: number; r: number }[]> = {};
    for (const g of games) {
      const s = sideOf(g, settings.user); if (!s || g.source !== 'chesscom') continue;
      const r = Number(s === 'w' ? g.whiteElo : g.blackElo); if (!r) continue;
      (by[g.timeClass || 'rapid'] ||= []).push({ t: g.endTime ?? 0, r });
    }
    const k = Object.keys(by).sort((a, b) => by[b].length - by[a].length)[0];
    if (!k) return null;
    const l = by[k].sort((a, b) => a.t - b.t);
    return { now: l[l.length - 1].r, kind: k };
  }, [games, settings.user]);
}

export default function PlanScreen() {
  const t = useTheme(); const nav = useNav();
  const { getJSON, setJSON, games, settings, getAnalysis, analysisVersion } = useStore();
  const plan = getJSON<PlanState | null>('plan', null);
  const act = getJSON<Activity>('activity', {});
  const today = act[dayKey()] || {};
  const rating = useRating();
  const [showRules, setShowRules] = useState(!plan);

  const start = () => setJSON('plan', { start: dayKey(), week: 1, weekStart: dayKey(), ratingStart: rating?.now ?? null } as PlanState);

  // Metas das semanas, medidas com os dados do app
  const gates = useMemo(() => {
    const bot = getJSON<BotResult[]>('bot', []).filter(b => b.coach);
    const last3 = bot.slice(-3);
    const g1 = { ok: last3.length === 3 && last3.every(b => (b.blunders ?? 0) === 0), info: last3.length ? `Últimas partidas com o treinador: ${last3.map(b => (b.blunders ?? 0) === 0 ? 'limpa' : `${b.blunders} capivarada${b.blunders === 1 ? '' : 's'}`).join(', ')}.` : 'Nenhuma partida com o treinador ainda.' };
    const tests = getJSON<TestResult[]>('tests', []);
    const need = [['italiana', 'Italiana'], ['caro-kann', 'Caro-Kann'], ['eslava', 'Eslava']] as const;
    const passed = need.filter(([id]) => tests.some(x => x.lessonId === id && x.score / x.total >= 0.8));
    const g2 = { ok: passed.length === 3, info: `Aprovado: ${passed.length ? passed.map(x => x[1]).join(', ') : 'nenhuma ainda'}. Faça o teste dentro de cada lição.` };
    const eg = getJSON<EgRecord>('endgames', {});
    const won = ENDGAMES.filter(e => eg[e.id]?.won).length;
    const g3 = { ok: won === ENDGAMES.length, info: `${won} de ${ENDGAMES.length} finais conquistados.` };
    let bl = 0, n = 0; const since = Date.now() / 1000 - 7 * 86400;
    for (const g of games) {
      const s = sideOf(g, settings.user); const an = getAnalysis(g.id);
      if (!s || !an || (g.endTime ?? 0) < since) continue;
      const p = parseGame(g); if (!p) continue;
      n++; bl += buildReview(p, an).moves.filter(m => m.color === s && m.cls === 'blunder').length;
    }
    const gain = rating && plan?.ratingStart ? rating.now - plan.ratingStart : null;
    const g4 = { ok: gain != null && gain >= 100 && n > 0 && bl / n <= 0.5, info: `${gain != null ? `Rating: ${gain >= 0 ? '+' : ''}${gain} desde o início.` : 'Busque suas partidas em Revisar para medir o rating.'} ${n ? `Capivaradas por partida nesta semana: ${(bl / n).toFixed(1).replace('.', ',')}.` : 'Analise as partidas da semana.'}` };
    return [g1, g2, g3, g4];
  }, [analysisVersion, games, settings.user, rating?.now, plan?.ratingStart]);

  const rules = (
    <Card style={{ gap: 10 }}>
      <Pressable onPress={() => setShowRules(x => !x)} style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
        <T v="strong">Checklist antes de cada lance</T><T v="h2" muted>{showRules ? '–' : '+'}</T>
      </Pressable>
      {showRules ? (
        <View style={{ gap: 8 }}>
          {['O que o último lance dele ameaça?', 'Eu tenho xeque, captura ou ameaça forte?', 'Depois do meu lance, quais xeques e capturas ele terá? Se algum ganha material, não jogue.'].map((x, k) => (
            <Row key={k} gap={10} style={{ alignItems: 'flex-start' }}><Text style={{ fontFamily: F.display, fontSize: 15, color: t.accent, width: 18 }}>{k + 1}</Text><T style={{ flex: 1 }}>{x}</T></Row>
          ))}
          <T v="small" muted>Regras de ouro das férias: só partidas de 10 minutos ou mais; perdeu duas seguidas, parou e revisou.</T>
        </View>
      ) : null}
    </Card>
  );

  const name = getJSON<{ name: string } | null>('profile', null)?.name;
  const h = new Date().getHours();
  const header = (
    <Row style={{ justifyContent: 'space-between', marginTop: 6, marginBottom: 2 }}>
      <T v="title">{name ? `${h < 5 ? 'Boa noite' : h < 12 ? 'Bom dia' : h < 18 ? 'Boa tarde' : 'Boa noite'}, ${name.split(' ')[0]}` : 'Plano de férias'}</T>
      {nav.wide ? <Btn small kind="secondary" title="Ajustes" onPress={() => nav.push({ name: 'settings' })} /> : null}
    </Row>
  );

  if (!plan) {
    return (
      <Screen>
        {header}
        <View style={{ backgroundColor: t.primary, borderRadius: 20, padding: 20, gap: 10 }}>
          <Text style={{ fontFamily: F.black, fontSize: 30, lineHeight: 33, color: t.primaryInk, letterSpacing: -0.5 }}>4 semanas para voltar aos 1700 e passar.</Text>
          <Text style={{ fontFamily: F.med, fontSize: 16, lineHeight: 22, color: t.primaryInk }}>90 minutos por dia. Táticas primeiro, depois repertório, finais e competição. Eu acompanho tudo e marco as missões sozinho.</Text>
          <Btn kind="secondary" title="Começar o plano hoje" onPress={start} style={{ backgroundColor: t.primaryInk, marginTop: 4 }} />
        </View>
        <InstallCard dismissable />
        {!settings.user ? <Card style={{ gap: 6 }}><T v="strong">Antes de começar</T><T muted>Preencha seu usuário do chess.com em Ajustes e analise suas 10 últimas partidas em Revisar. É assim que eu descubro onde você perde pontos.</T></Card> : null}
        {rules}
        <Btn kind="ghost" title="Ler o guia completo do treinador" onPress={() => Linking.openURL(GUIDE_URL)} />
      </Screen>
    );
  }

  const wk = WEEKS[Math.min(4, plan.week) - 1];
  const day = Math.max(1, dayDiff(plan.weekStart, dayKey()) + 1);
  const gate = gates[wk.n - 1];
  const doneCount = wk.missions.filter(m => m.count(today) >= m.target).length;
  const st = streak(act);
  const advance = () => setJSON('plan', { ...plan, week: Math.min(4, plan.week + 1), weekStart: dayKey() });

  return (
    <Screen maxWidth={860}>
      {header}
      <View style={{ backgroundColor: t.primary, borderRadius: 20, padding: 20, gap: 8 }}>
        <Text style={{ fontFamily: F.semi, fontSize: 14, color: t.primaryInk, opacity: 0.8 }}>Semana {wk.n} de 4 · dia {Math.min(day, 7)}{day > 7 ? ' (hora de bater a meta)' : ''}</Text>
        <Text style={{ fontFamily: F.black, fontSize: 32, lineHeight: 35, color: t.primaryInk, letterSpacing: -0.5 }}>{wk.name}</Text>
        <Text style={{ fontFamily: F.med, fontSize: 15.5, lineHeight: 21, color: t.primaryInk }}>{wk.focus}</Text>
        <View style={{ flexDirection: 'row', gap: 6, marginTop: 6 }}>
          {Array.from({ length: 7 }, (_, k) => <View key={k} style={{ flex: 1, height: 6, borderRadius: 3, backgroundColor: t.primaryInk, opacity: k < Math.min(day, 7) ? 1 : 0.18 }} />)}
        </View>
      </View>

      <InstallCard dismissable />
      <Section title={`Missões de hoje · ${doneCount}/${wk.missions.length}`}>
        <Card pad={0} style={{ overflow: 'hidden' }}>
          {wk.missions.map((m, k) => {
            const n = Math.min(m.target, m.count(today)); const done = n >= m.target;
            return (
              <Pressable key={m.id + k} onPress={() => { if (m.go.route) nav.push(m.go.route); else if (m.go.tab) nav.setTab(m.go.tab, m.go.sub); }}
                style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14, borderTopWidth: k ? 1 : 0, borderTopColor: t.line, backgroundColor: pressed ? t.surf2 : 'transparent' })}>
                <Tick done={done} />
                <View style={{ flex: 1, gap: 6 }}>
                  <T v="strong" muted={done}>{m.text}</T>
                  {m.target > 1 ? <Progress value={n / m.target} /> : null}
                </View>
                <T v="label" muted>{n}/{m.target}</T>
              </Pressable>
            );
          })}
        </Card>
        {doneCount === wk.missions.length ? <T v="small" muted>Dia cumprido. Quer mais? Jogue uma partida de 10 minutos no chess.com e revise.</T> : null}
      </Section>

      <Section title="Meta da semana">
        <Card style={{ gap: 10 }}>
          <Row gap={12} style={{ alignItems: 'flex-start' }}>
            <Tick done={gate.ok} />
            <View style={{ flex: 1, gap: 4 }}><T v="strong">{wk.gate}</T><T v="small" muted>{gate.info}</T></View>
          </Row>
          {plan.week < 4 ? (gate.ok
            ? <Btn title={`Avançar para a semana ${plan.week + 1}`} onPress={advance} />
            : <Btn small kind="ghost" title="Avançar mesmo assim" onPress={advance} style={{ alignSelf: 'flex-start' }} />)
            : gate.ok ? <T v="strong" color={t.ok}>Plano concluído. Repita a semana 4 com o bot um nível acima.</T> : null}
        </Card>
      </Section>

      {rules}

      <Section title="Resumo">
        <Card style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 16 }}>
          <View style={{ minWidth: 120, flex: 1 }}><T v="small" muted>Sequência</T><T v="big">{st} dia{st === 1 ? '' : 's'}</T></View>
          <View style={{ minWidth: 120, flex: 1 }}><T v="small" muted>Táticas hoje</T><T v="big">{today.tacticsOk ?? 0}/{today.tactics ?? 0}</T><T v="small" muted>de primeira</T></View>
          <View style={{ minWidth: 120, flex: 1 }}><T v="small" muted>Rating</T><T v="big">{rating?.now ?? '–'}</T>{rating && plan.ratingStart ? <T v="small" muted>{rating.now - plan.ratingStart >= 0 ? '+' : ''}{rating.now - plan.ratingStart} no plano</T> : null}</View>
        </Card>
        <View style={{ gap: 8 }}>
          <Btn kind="secondary" title="Ver progresso completo" onPress={() => nav.push({ name: 'progress' })} />
          <Btn kind="ghost" title="Abrir o guia do treinador" onPress={() => Linking.openURL(GUIDE_URL)} />
        </View>
      </Section>
    </Screen>
  );
}
