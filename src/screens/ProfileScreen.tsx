import React, { useMemo, useState } from 'react';
import { engineName } from '../chess/engine';
import { Linking, Platform, Text, TextInput, View } from 'react-native';
import { pct } from '../chess/core';
import { parseGame, resultFor, sideOf } from '../chess/game';
import { buildReview } from '../chess/review';
import ClassIcon from '../components/ClassIcon';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { exportBackup, importBackup } from '../backup';
import InstallCard from '../components/Install';
import { clearLocal } from '../kids/voice';
import { useStore } from '../store';
import { BAD, CLS, F, useTheme } from '../theme';
import { Btn, Card, Header, Row, Screen, Section, Segmented, T } from '../ui';
import { useNav } from '../nav';

export default function ProfileScreen() {
  const t = useTheme(); const nav = useNav();
  const { settings, setSettings, games, getAnalysis, analysisVersion, removeAll, getJSON, setJSON } = useStore();
  const [user, setUser] = useState(settings.user);
  const [confirm, setConfirm] = useState(false);
  const [wipe, setWipe] = useState(false);
  const [pname, setPname] = useState(getJSON<{ name: string } | null>('profile', null)?.name ?? '');
  const saveName = () => { const n = pname.trim(); if (n) setJSON('profile', { ...(getJSON<any>('profile', {}) || {}), name: n }); };
  const [bk, setBk] = useState<{ msg: string; sure?: boolean } | null>(null);
  const doExport = async () => { try { const n = await exportBackup(); setBk({ msg: `Backup salvo: ${n}. Abra o rcpolgar no outro aparelho e use Restaurar backup com esse arquivo.` }); } catch (e: any) { setBk({ msg: e.message }); } };
  const doImport = async () => {
    if (!bk?.sure) { setBk({ msg: 'Restaurar troca o seu progresso pelo do arquivo. As crianças deste aparelho continuam, somadas às do arquivo. Toque de novo para escolher o arquivo.', sure: true }); return; }
    try { const r = await importBackup(); setBk({ msg: `Pronto: ${r.n} itens restaurados (backup de ${r.at.slice(0, 10).split('-').reverse().join('/')}). Recarregando…` }); setTimeout(() => window.location.reload(), 1200); }
    catch (e: any) { setBk({ msg: e.message }); }
  };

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
        <T v="label" muted>Seu nome</T>
        <Row><TextInput value={pname} onChangeText={setPname} onBlur={saveName} onSubmitEditing={saveName} placeholder="Seu nome" placeholderTextColor={t.mute} style={[input, { flex: 1 }]} /></Row>
        <T v="label" muted>Usuário no chess.com</T>
        <Row><TextInput value={user} onChangeText={setUser} onBlur={() => setSettings({ user: user.trim() })} onSubmitEditing={() => setSettings({ user: user.trim() })} autoCapitalize="none" autoCorrect={false} placeholder="ex.: rodrigo123" placeholderTextColor={t.mute} style={[input, { flex: 1 }]} /></Row>
        <T v="label" muted>Profundidade da análise</T>
        <Segmented value={String(settings.depth) as any} onChange={(v: string) => setSettings({ depth: +v })} options={[{ key: '14', label: 'Rápida' }, { key: '16', label: 'Padrão' }, { key: '18', label: 'Profunda' }]} />
        <T v="label" muted>Buscar e analisar minhas partidas novas sozinho</T>
        <Segmented value={settings.auto ? 'on' : 'off'} onChange={v => setSettings({ auto: v === 'on' })} options={[{ key: 'on', label: 'Ligado' }, { key: 'off', label: 'Desligado' }]} />
        <T v="label" muted>Pré-lance (contra o bot e nos finais)</T>
        <Segmented value={settings.premove ? 'on' : 'off'} onChange={v => setSettings({ premove: v === 'on' })} options={[{ key: 'on', label: 'Ligado' }, { key: 'off', label: 'Desligado' }]} />
        <T v="label" muted>Modo desafio na revisão (achar o lance antes de ver a resposta)</T>
        <Segmented value={settings.challenge ? 'on' : 'off'} onChange={v => setSettings({ challenge: v === 'on' })} options={[{ key: 'on', label: 'Ligado' }, { key: 'off', label: 'Desligado' }]} />
        <T v="label" muted>Aparência</T>
        <Segmented value={settings.theme} onChange={v => setSettings({ theme: v })} options={[{ key: 'system', label: 'Automática' }, { key: 'dark', label: 'Escura' }, { key: 'light', label: 'Clara' }]} />
      </Card>

      <Section title="Perfis e dados">
        <Card style={{ gap: 10 }}>
          <T v="small" muted>Os perfis das crianças (nomes, estrelas e progresso) ficam na Área dos pais, onde dá para renomear ou apagar.</T>
          <Row gap={8} style={{ flexWrap: 'wrap' }}>
            {nav.switchProfile ? <Btn small kind="secondary" title="Trocar de perfil" onPress={nav.switchProfile} /> : null}
            <Btn small kind="secondary" title="Área dos pais" onPress={() => nav.push({ name: 'parents' })} />
          </Row>
          <T v="small" muted>Apagar tudo remove deste aparelho o seu perfil, os perfis das crianças, as partidas, as análises, o progresso e as gravações de voz. Não dá para desfazer; se quiser guardar, salve um backup antes.</T>
          <Btn small kind={wipe ? 'danger' : 'ghost'} title={wipe ? 'Toque de novo para apagar tudo' : 'Apagar todos os dados deste aparelho'} onPress={async () => { if (!wipe) { setWipe(true); return; } await clearLocal(); await AsyncStorage.clear(); if (Platform.OS === 'web') window.location.reload(); }} />
        </Card>
      </Section>
      <InstallCard />
      {Platform.OS === 'web' ? (
        <Section title="Levar o progresso para outro aparelho">
          <Card style={{ gap: 10 }}>
            <T v="small" muted>Cada aparelho guarda o próprio progresso. Para continuar no celular o que você fez no computador: aqui, toque em Salvar backup; no outro aparelho, abra Ajustes, toque em Restaurar backup e escolha o arquivo.</T>
            <Row gap={8} style={{ flexWrap: 'wrap' }}>
              <Btn small title="Salvar backup" onPress={doExport} />
              <Btn small kind={bk?.sure ? 'danger' : 'secondary'} title={bk?.sure ? 'Escolher arquivo e substituir' : 'Restaurar backup'} onPress={doImport} />
            </Row>
            {bk ? <T v="small">{bk.msg}</T> : null}
          </Card>
        </Section>
      ) : null}
      {/* diag */}<Section title="Sobre">
        <Card style={{ gap: 6 }}>
          <T v="small" muted>Análise com Stockfish 19 (licença GPL-3.0, via stockfish.js), que vem junto com o app e roda no seu aparelho; código-fonte em github.com/nmrugg/stockfish.js. Táticas do banco aberto do Lichess (CC0).{Platform.OS === 'web' ? `\n\nTela ${screen.width}×${screen.height}, janela ${window.innerWidth}×${window.innerHeight}, app ${document.getElementById('root')?.getBoundingClientRect().height ?? '?'}${(navigator as any).standalone ? ', na Tela de Início' : ''}.` : ''} Partidas pela API pública do chess.com. Nomes de aberturas: lichess chess-openings (CC0). Peças cburnett de Colin M.L. Burnett (CC BY-SA 3.0).</T>
          <T v="small" muted>Motor em uso: {engineName}.</T>
          <T v="small" color={t.accent} onPress={() => Linking.openURL('https://github.com/rcbcruz/escola-de-xadrez')}>Código no GitHub</T>
        </Card>
        <Btn kind="danger" small title={confirm ? 'Toque de novo para apagar' : 'Apagar partidas e análises'} onPress={() => { if (confirm) { removeAll(); setConfirm(false); } else setConfirm(true); }} />
      </Section>
    </Screen>
  );
}
