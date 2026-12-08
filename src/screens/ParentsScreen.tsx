// Área dos pais: o que cada criança aprendeu, quanto tempo jogou e como ajudar em casa.
import React, { useState } from 'react';
import { Pressable, TextInput, View } from 'react-native';
import { AVATARS, BELTS, MAX_STARS, TIPS_FOR_PARENTS, TRAIL, WORLDS } from '../kids/data';
import { mentorById, STAGES, stageOf } from '../kids/mentors';
import { nextLevel, syncBelts, today, totalStars, useKids, weekMinutes, worldDone } from '../kids/profiles';
import { XLogo } from '../kids/Logo';
import { KIDS_ONLY } from '../kidsOnly';
import { BOTS } from '../kids/arena';
import WhyChessScreen from './WhyChessScreen';
import { testLink, unlockAll } from '../kids/testKid';
import { KidPiece } from '../kids/ui';
import { useNav } from '../nav';
import { F, useTheme } from '../theme';
import { Btn, Card, Header, Progress, Row, Screen, Section, Segmented, T } from '../ui';

export default function ParentsScreen() {
  const t = useTheme(); const nav = useNav();
  const { kids, add, update, remove } = useKids();
  const [del, setDel] = useState<string | null>(null);
  const [why, setWhy] = useState(false);
  // Modo teste escondido: link com ?teste ou 5 toques no texto do topo.
  const [taps, setTaps] = useState(0); const test = testLink() || taps >= 5;
  if (why) return <WhyChessScreen onBack={() => setWhy(false)} backText="Área dos pais" />;
  return (
    <Screen>
      {KIDS_ONLY ? <View style={{ alignItems: 'flex-start', marginBottom: -4 }}><XLogo height={34} /></View> : null}
      <Header title="Área dos pais" onBack={nav.pop} backText={KIDS_ONLY ? 'Voltar' : undefined} />
      <Pressable onPress={() => setTaps(n => n + 1)}><T muted>O progresso de cada criança no Xequinho. Os perfis guardam só o primeiro nome e ficam neste aparelho.</T></Pressable>
      {test ? (
        <Card style={{ gap: 8, borderWidth: 2, borderColor: t.accent }}>
          <T v="strong">Modo teste</T>
          <T muted>Perfil com tudo liberado: todas as fases com 3 estrelas, a Liga vencida, todos os mestres e todas as peças, e 9999 moedas. Só para testar.</T>
          <Btn title="Criar perfil de teste (tudo liberado)" onPress={() => { const k = add({ name: 'Teste', avatar: 'q', age: 'grande', voice: false }); update(k.id, unlockAll); }} />
        </Card>
      ) : null}
      <Pressable accessibilityRole="button" onPress={() => setWhy(true)}>
        <Card style={{ gap: 4, borderWidth: 2, borderColor: t.primary }}>
          <T v="strong">Por que xadrez?</T>
          <T muted>A história da Judit Polgár, o que o xadrez exercita e o que as pesquisas dizem.</T>
        </Card>
      </Pressable>
      {!kids.length ? <Card><T>Nenhuma criança ainda. Na tela "Quem vai jogar?", toque em {KIDS_ONLY ? 'Começar a aventura' : 'Modo Kids'} para criar um perfil.</T></Card> : null}
      {kids.map(k => {
        const a = AVATARS.find(x => x.kind === k.avatar)!;
        const done = WORLDS.filter(w => worldDone(k, w.id));
        const cur = TRAIL.find(w => !worldDone(k, w.id)) ?? WORLDS.find(w => !worldDone(k, w.id));
        const belts = syncBelts(k); // mundos terminados (registro das antigas faixas), mesmo antes de a criança abrir o jogo de novo
        const nl = nextLevel(k); const st = stageOf(belts.length); const m = mentorById(k.mentor);
        const days = Array.from({ length: 7 }, (_, i) => { const d = new Date(); d.setDate(d.getDate() - (6 - i)); const key = d.toLocaleDateString('sv-SE'); return { key, m: k.minutes[key] ?? 0, l: d.toLocaleDateString('pt-BR', { weekday: 'narrow' }) }; });
        const maxM = Math.max(20, ...days.map(d => d.m));
        return (
          <Section key={k.id} title={k.name}>
            <Card style={{ gap: 14 }}>
              <Row gap={12} style={{ alignItems: 'center' }}>
                <View style={{ width: 54, height: 54, borderRadius: 27, backgroundColor: a.color, alignItems: 'center', justifyContent: 'center' }}><KidPiece kind={k.avatar} size={44} /></View>
                <View style={{ flex: 1, gap: 2 }}>
                  <T v="strong">{totalStars(k)} de {MAX_STARS} estrelas</T>
                  <T v="small" muted>{STAGES[st].name}{m ? ` no estilo ${m.name}` : ''} · {belts.length} de {BELTS.length} mundos</T>
                </View>
              </Row>
              <Progress value={totalStars(k) / MAX_STARS} />
              <View style={{ gap: 4 }}>
                <T v="label" muted>O que já aprendeu</T>
                <T>{done.length ? done.map(w => w.name).join(', ') : 'Começando pela Vila dos Peões.'}</T>
              </View>
              {nl ? <View style={{ gap: 4 }}><T v="label" muted>Próxima fase</T><T>{nl.name} ({WORLDS.find(w => w.id === (nl as any).world)?.name})</T></View> : null}
              <View style={{ gap: 6 }}>
                <T v="label" muted>Tempo nos últimos 7 dias: {weekMinutes(k)} min</T>
                <Row gap={6} style={{ alignItems: 'flex-end', height: 64 }}>
                  {days.map(d => (
                    <View key={d.key} style={{ flex: 1, alignItems: 'center', gap: 4 }}>
                      <View style={{ width: '70%', height: Math.max(3, (d.m / maxM) * 44), borderRadius: 4, backgroundColor: d.key === today() ? t.primary : t.surf2 }} />
                      <T v="small" muted>{d.l}</T>
                    </View>
                  ))}
                </Row>
              </View>
              <View style={{ gap: 4 }}>
                <T v="label" muted>Liga dos Robôs (partidas de verdade)</T>
                <T>{(() => {
                  const won = BOTS.filter(b => (k.arena?.[b.id]?.wins ?? 0) > 0);
                  const games = BOTS.reduce((a, b) => a + (k.arena?.[b.id]?.games ?? 0), 0);
                  if (!worldDone(k, 'amigo')) return 'Abre quando a criança jogar a primeira partida completa.';
                  if (!games) return 'Ainda não jogou. Os adversários vão do nível 250 ao 700, como os bots iniciantes do chess.com.';
                  return won.length ? `Venceu ${won.map(b => `${b.name} (nível ${b.rating})`).join(', ')}, em ${games} ${games === 1 ? 'partida' : 'partidas'}.` : `${games} ${games === 1 ? 'partida' : 'partidas'}, ainda sem vitória: o Bip é o primeiro.`;
                })()}</T>
              </View>
              {cur ? (
                <View style={{ borderLeftWidth: 3, borderLeftColor: t.primary, paddingLeft: 12, gap: 2 }}>
                  <T v="label" color={t.accent}>Para fazer junto</T>
                  <T>{TIPS_FOR_PARENTS[cur.id]}</T>
                </View>
              ) : null}
              <View style={{ gap: 6 }}>
                <T v="label" muted>Sons do jogo</T>
                <Segmented value={k.sound === false ? 'off' : 'on'} onChange={v => update(k.id, x => ({ ...x, sound: v === 'on' }))} options={[{ key: 'on', label: 'Ligados' }, { key: 'off', label: 'Desligados' }]} />
              </View>
              <View style={{ gap: 6 }}>
                <T v="label" muted>Animações</T>
                <Segmented value={k.calm ? 'calm' : 'normal'} onChange={v => update(k.id, x => ({ ...x, calm: v === 'calm' }))} options={[{ key: 'normal', label: 'Normais' }, { key: 'calm', label: 'Calmas' }]} />
              </View>
              <View style={{ gap: 6 }}>
                <T v="label" muted>Ler em voz alta</T>
                <Segmented value={k.voice ? 'on' : 'off'} onChange={v => update(k.id, x => ({ ...x, voice: v === 'on' }))} options={[{ key: 'on', label: 'Ligado' }, { key: 'off', label: 'Desligado' }]} />
              </View>
              <View style={{ gap: 6 }}>
                <T v="label" muted>Nome</T>
                <TextInput defaultValue={k.name} onEndEditing={e => { const n = e.nativeEvent.text.trim(); if (n) update(k.id, x => ({ ...x, name: n.slice(0, 20) })); }} onBlur={(e: any) => { const n = String(e?.nativeEvent?.text ?? e?.target?.value ?? '').trim(); if (n) update(k.id, x => ({ ...x, name: n.slice(0, 20) })); }}
                  style={{ fontFamily: F.body, fontSize: 16, color: t.ink, backgroundColor: t.bg, borderRadius: 12, borderWidth: 1, borderColor: t.line, paddingHorizontal: 14, minHeight: 46 }} />
              </View>
              <Row gap={8} style={{ flexWrap: 'wrap' }}>
                {test ? <Btn small kind="secondary" title="Liberar tudo (teste)" onPress={() => update(k.id, unlockAll)} /> : null}
                <Btn small kind={del === k.id ? 'danger' : 'ghost'} title={del === k.id ? 'Toque de novo para apagar' : 'Apagar perfil'} onPress={() => { if (del === k.id) { remove(k.id); setDel(null); } else setDel(k.id); }} />
              </Row>
            </Card>
          </Section>
        );
      })}
      <Section title={KIDS_ONLY ? 'Como o Xequinho ensina' : 'Como o rcpolgar Kids ensina'}>
        <Card style={{ gap: 8 }}>
          <T>Uma peça de cada vez, em minijogos curtos e em tabuleiros pequenos. A criança só vê a partida completa depois de conhecer todas as peças.</T>
          <T>Depois vem a Liga dos Robôs: partidas de verdade contra cinco adversários, do nível 250 ao 700 (valores aproximados). Começa com dois robozinhos e sobe até três chefões (Capitão Ferrugem, Dragão de Lata e Lorde Bagunça), assustadores só de brincadeira: quando perdem, viram amigos. Nos três primeiros, a Faísca avisa quando uma peça vai ficar sem proteção e deixa voltar a jogada; nos dois últimos, a criança joga sozinha, como num torneio.</T>
          <T>Errar nunca tira estrelas: o app mostra para onde a peça pode ir e deixa tentar de novo. Depois de {20} minutos seguidos, ele sugere uma pausa.</T>
          <T>Sem anúncios, sem compras e sem conversa com estranhos.</T>
        </Card>
      </Section>
    </Screen>
  );
}
