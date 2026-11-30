import React, { useMemo, useState } from 'react';
import { Linking, Text, TextInput, View } from 'react-native';
import { pct } from '../chess/core';
import { parseGame, resultFor, sideOf } from '../chess/game';
import { buildReview } from '../chess/review';
import ClassIcon from '../components/ClassIcon';
import { useStore } from '../store';
import { BAD, CLS, F, useTheme } from '../theme';
import { Btn, Card, Header, Row, Screen, Section, Segmented, T } from '../ui';
import { useNav } from '../nav';

export default function ProfileScreen() {
  const t = useTheme(); const nav = useNav();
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
      <Header title="Ajustes" onBack={nav.pop} />
      <Card style={{ gap: 12 }}>
        <T v="label" muted>Usuário no chess.com</T>
        <Row><TextInput value={user} onChangeText={setUser} onBlur={() => setSettings({ user: user.trim() })} onSubmitEditing={() => setSettings({ user: user.trim() })} autoCapitalize="none" autoCorrect={false} placeholder="ex.: rodrigo123" placeholderTextColor={t.mute} style={[input, { flex: 1 }]} /></Row>
        <T v="label" muted>Profundidade da análise</T>
        <Segmented value={String(settings.depth) as any} onChange={(v: string) => setSettings({ depth: +v })} options={[{ key: '14', label: 'Rápida' }, { key: '16', label: 'Padrão' }, { key: '18', label: 'Profunda' }]} />
        <T v="label" muted>Pré-lance (contra o bot e nos finais)</T>
        <Segmented value={settings.premove ? 'on' : 'off'} onChange={v => setSettings({ premove: v === 'on' })} options={[{ key: 'on', label: 'Ligado' }, { key: 'off', label: 'Desligado' }]} />
        <T v="label" muted>Aparência</T>
        <Segmented value={settings.theme} onChange={v => setSettings({ theme: v })} options={[{ key: 'system', label: 'Automática' }, { key: 'dark', label: 'Escura' }, { key: 'light', label: 'Clara' }]} />
      </Card>

      <Section title="Sobre">
        <Card style={{ gap: 6 }}>
          <T v="small" muted>Análise com Stockfish 19 (GPL, via stockfish.js), rodando no seu aparelho. Partidas pela API pública do chess.com. Nomes de aberturas: lichess chess-openings (CC0). Peças cburnett de Colin M.L. Burnett (CC BY-SA 3.0).</T>
          <T v="small" color={t.accent} onPress={() => Linking.openURL('https://github.com/rcbcruz/escola-de-xadrez')}>Código no GitHub</T>
        </Card>
        <Btn kind="danger" small title={confirm ? 'Toque de novo para apagar' : 'Apagar partidas e análises'} onPress={() => { if (confirm) { removeAll(); setConfirm(false); } else setConfirm(true); }} />
      </Section>
    </Screen>
  );
}
