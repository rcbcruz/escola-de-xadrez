import React, { useMemo, useState } from 'react';
import { Linking, Text, TextInput, View } from 'react-native';
import { pct } from '../chess/core';
import { parseGame, resultFor, sideOf } from '../chess/game';
import { buildReview } from '../chess/review';
import ClassIcon from '../components/ClassIcon';
import { useStore } from '../store';
import { BAD, CLS, F, useTheme } from '../theme';
import { Btn, Card, Row, Screen, Section, Segmented, T } from '../ui';

export default function ProfileScreen() {
  const t = useTheme();
  const { settings, setSettings, games, getAnalysis, analysisVersion, removeAll } = useStore();
  const [user, setUser] = useState(settings.user);
  const [confirm, setConfirm] = useState(false);

  const stats = useMemo(() => {
    let n = 0, acc = 0, w = 0, d = 0, l = 0;
    const phase: Record<string, number> = { Abertura: 0, 'Meio-jogo': 0, Final: 0 };
    const cls: Record<string, number> = {};
    for (const g of games) {
      const side = sideOf(g, settings.user); if (!side) continue;
      const r = resultFor(g, side); if (r === 'win') w++; else if (r === 'draw') d++; else if (r === 'loss') l++;
      const an = getAnalysis(g.id); const p = an && parseGame(g); if (!an || !p) continue;
      const rv = buildReview(p, an); n++; acc += rv.acc[side];
      rv.moves.forEach(m => { if (m.color !== side) return; cls[m.cls] = (cls[m.cls] || 0) + 1; if (m.cls === 'blunder' || m.cls === 'miss') phase[m.phase] += 1; else if (m.cls === 'mistake') phase[m.phase] += 0.5; });
    }
    return { n, acc: n ? acc / n : 0, w, d, l, phase, cls };
  }, [games, settings.user, analysisVersion]);
  const maxPh = Math.max(1, ...Object.values(stats.phase));
  const worst = Object.entries(stats.phase).sort((a, b) => b[1] - a[1])[0];

  const input = { fontFamily: F.body, fontSize: 16, color: t.ink, backgroundColor: t.bg, borderRadius: 12, borderWidth: 1, borderColor: t.line, paddingHorizontal: 14, minHeight: 50 } as const;
  return (
    <Screen>
      <T v="title" style={{ marginTop: 8 }}>Perfil</T>
      <Card style={{ gap: 12 }}>
        <T v="label" muted>Usuário no chess.com</T>
        <Row><TextInput value={user} onChangeText={setUser} onBlur={() => setSettings({ user: user.trim() })} onSubmitEditing={() => setSettings({ user: user.trim() })} autoCapitalize="none" autoCorrect={false} placeholder="ex.: rodrigo123" placeholderTextColor={t.mute} style={[input, { flex: 1 }]} /></Row>
        <T v="label" muted>Profundidade da análise</T>
        <Segmented value={String(settings.depth) as any} onChange={(v: string) => setSettings({ depth: +v })} options={[{ key: '12', label: 'Rápida' }, { key: '14', label: 'Padrão' }, { key: '16', label: 'Profunda' }]} />
        <T v="label" muted>Aparência</T>
        <Segmented value={settings.theme} onChange={v => setSettings({ theme: v })} options={[{ key: 'system', label: 'Automática' }, { key: 'dark', label: 'Escura' }, { key: 'light', label: 'Clara' }]} />
      </Card>

      <Section title="Seu xadrez">
        {settings.user ? (
          <Card style={{ gap: 14 }}>
            <Row style={{ justifyContent: 'space-between' }}>
              <View><T v="small" muted>Precisão média</T><T v="big">{stats.n ? pct(stats.acc) : '–'}</T><T v="small" muted>{stats.n} partida{stats.n === 1 ? '' : 's'} analisada{stats.n === 1 ? '' : 's'}</T></View>
              <View style={{ alignItems: 'flex-end' }}><T v="small" muted>Resultados</T><T v="strong">{stats.w}V {stats.d}E {stats.l}D</T></View>
            </Row>
            <T v="label">Onde você mais perde pontos</T>
            {Object.entries(stats.phase).map(([k, v]) => (
              <Row key={k} gap={10}><T v="small" style={{ width: 80 }}>{k}</T><View style={{ flex: 1, height: 10, borderRadius: 5, backgroundColor: t.surf2 }}><View style={{ width: `${(v / maxPh) * 100}%`, height: 10, borderRadius: 5, backgroundColor: '#ff6b5e' }} /></View><T v="small" muted style={{ width: 30, textAlign: 'right' }}>{String(v).replace('.', ',')}</T></Row>
            ))}
            <T v="small" muted>{worst && worst[1] > 0 ? `Foco de estudo agora: ${worst[0].toLowerCase()}.` : 'Analise suas partidas para descobrir seu ponto fraco.'} Capivarada e chance perdida valem 1, erro vale 0,5.</T>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
              {(['brilliant', 'great', 'best', ...BAD] as const).map(c => (
                <Row key={c} gap={6} style={{ backgroundColor: t.surf2, borderRadius: 10, paddingHorizontal: 10, paddingVertical: 6 }}><ClassIcon cls={c} size={18} /><Text style={{ fontFamily: F.semi, color: t.ink }}>{stats.cls[c] || 0}</Text><T v="small" muted>{CLS[c].label}</T></Row>
              ))}
            </View>
          </Card>
        ) : <Card><T muted>Preencha seu usuário para ver suas estatísticas.</T></Card>}
      </Section>

      <Section title="Sobre">
        <Card style={{ gap: 6 }}>
          <T v="small" muted>Análise com Stockfish 10 (GPL), rodando no seu aparelho. Partidas pela API pública do chess.com. Nomes de aberturas: lichess chess-openings (CC0). Peças cburnett de Colin M.L. Burnett (CC BY-SA 3.0).</T>
          <T v="small" color={t.primary} onPress={() => Linking.openURL('https://github.com/rcbcruz/escola-de-xadrez')}>Código no GitHub</T>
        </Card>
        <Btn kind="danger" small title={confirm ? 'Toque de novo para apagar' : 'Apagar partidas e análises'} onPress={() => { if (confirm) { removeAll(); setConfirm(false); } else setConfirm(true); }} />
      </Section>
    </Screen>
  );
}
