import React, { useMemo } from 'react';
import { Pressable, View } from 'react-native';
import { ATLAS } from '../data/atlas';
import { DRILL_MOVES, DrillSession, masteryLabel, masteryOf } from '../drill';
import { parseGame, resultFor, sideOf } from '../chess/game';
import { matchLesson } from '../chess/lessons';
import { CoachAvatar } from '../components/Coach';
import { LESSONS } from '../data/lessons';
import { useNav } from '../nav';
import { useStore } from '../store';
import { useTheme } from '../theme';
import { Btn, Card, ListItem, Pill, Row, Screen, Section, T, Progress } from '../ui';

export default function OpeningsScreen() {
  const t = useTheme();
  const nav = useNav();
  const { getJSON, games, settings, analysisVersion } = useStore();
  const prog = getJSON<Record<string, { n: number; ok?: boolean }>>('prog', {});
  const drills = getJSON<Record<string, DrillSession[]>>('drills', {});
  const groups = [...new Set(LESSONS.map(l => l.g))];

  // Desempenho nas suas partidas, por lição
  const perf = useMemo(() => {
    const m = new Map<string, { n: number; pts: number }>();
    for (const g of games) {
      const side = sideOf(g, settings.user); if (!side) continue;
      const p = parseGame(g); if (!p) continue;
      const hit = matchLesson(p.sans); if (!hit) continue;
      const r = resultFor(g, side); const o = m.get(hit.L.id) || { n: 0, pts: 0 };
      o.n++; o.pts += r === 'win' ? 1 : r === 'draw' ? 0.5 : 0; m.set(hit.L.id, o);
    }
    return m;
  }, [games, settings.user]);

  return (
    <Screen>
      <T v="title" style={{ marginTop: 8 }}>Aberturas</T>
      <Card style={{ flexDirection: 'row', gap: 12, alignItems: 'flex-start' }}>
        <CoachAvatar size={40} />
        <View style={{ flex: 1, gap: 4 }}>
          <T v="strong">Repertório para voltar a jogar</T>
          <T v="small" muted>Italiana com brancas, Caro-Kann contra 1.e4 e Eslava contra 1.d4. As duas defesas usam a mesma ideia: peão em c6 e o bispo sai antes de ...e6. Menos teoria, mais partidas.</T>
        </View>
      </Card>
      <Pressable onPress={() => nav.push({ name: 'atlas' })} style={({ pressed }) => ({ opacity: pressed ? 0.85 : 1 })}>
        <Card style={{ backgroundColor: t.primary, gap: 4 }}>
          <T v="h2" color={t.primaryInk}>Atlas: o básico de {ATLAS.length} aberturas</T>
          <T v="small" color={t.primaryInk}>Lances, ideia, plano e armadilha de cada uma, com filtro de agressivas e gambitos. E a indicação para o seu estilo.</T>
        </Card>
      </Pressable>
      <Section title="Treinar contra o bot">
        <Card style={{ gap: 10 }}>
          <T v="small" muted>Escolha uma abertura e jogue os {DRILL_MOVES} primeiros lances contra o bot. Com ajuda, eu corrijo na hora; sem ajuda, você recebe a nota no fim. O domínio de cada abertura sobe com os treinos sem ajuda.</T>
          {LESSONS.map(l => {
            const m = masteryOf(drills[l.id]);
            return (
              <Pressable key={l.id} onPress={() => nav.push({ name: 'drill', id: l.id })} style={({ pressed }) => ({ gap: 4, opacity: pressed ? 0.7 : 1, paddingVertical: 4 })}>
                <Row style={{ justifyContent: 'space-between' }}>
                  <T v="strong">{l.nome}</T>
                  <T v="small" muted>{m == null ? 'Treinar' : `${m}%, ${masteryLabel(m).toLowerCase()}`}</T>
                </Row>
                <Progress value={(m ?? 0) / 100} />
              </Pressable>
            );
          })}
        </Card>
      </Section>
      <Btn title="Fazer teste de aberturas" kind="secondary" onPress={() => nav.push({ name: 'test' })} />
      {groups.map(g => (
        <Section key={g} title={g}>
          <Card pad={0} style={{ overflow: 'hidden' }}>
            {LESSONS.filter(l => l.g === g).map((l, i) => {
              const pr = prog[l.id]; const pf = perf.get(l.id);
              return (
                <ListItem key={l.id} first={i === 0} title={l.nome}
                  sub={`${l.estilo}${pf ? `. Nas suas partidas: ${Math.round((pf.pts / pf.n) * 100)}% em ${pf.n} jogo${pf.n > 1 ? 's' : ''}` : ''}`}
                  right={pr?.ok ? <Pill text="Dominada" bg={t.primary} fg={t.primaryInk} /> : pr?.n ? <Pill text="Em treino" bg={t.surf2} fg={t.ink} /> : null}
                  onPress={() => nav.push({ name: 'lesson', id: l.id })} />
              );
            })}
          </Card>
        </Section>
      ))}
      <Section title="Princípios de abertura">
        <Card style={{ gap: 8 }}>
          {['Ocupe ou controle o centro.', 'Desenvolva cavalos e bispos antes de mexer de novo na mesma peça.', 'Roque cedo: rei seguro primeiro, ataque depois.', 'Não saia com a dama cedo.', 'Conecte as torres e leve-as às colunas abertas.', 'Antes de pegar um peão de graça, veja o que o adversário ganha.', 'Entenda o plano: se o adversário sair da linha, os princípios guiam você.'].map((s, i) => (
            <Row key={i} gap={10} style={{ alignItems: 'flex-start' }}><T v="label" color={t.accent} style={{ width: 16 }}>{i + 1}</T><T style={{ flex: 1 }}>{s}</T></Row>
          ))}
        </Card>
      </Section>
    </Screen>
  );
}
