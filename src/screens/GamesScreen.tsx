import React, { useState } from 'react';
import { TextInput, View } from 'react-native';
import { autoQueue, isAuto, useJob } from '../autoSync';
import { fetchArchives, fetchMonth, monthLabel } from '../api/chesscom';
import { GameRec, fmtDate, recFromPgn, resultFor, sideOf, splitPgn, timeLabel } from '../chess/game';
import { useNav } from '../nav';
import { useStore } from '../store';
import { F, useTheme } from '../theme';
import { Btn, Card, ListItem, Pill, Row, Screen, Section, Segmented, T } from '../ui';

export function ResultPill({ rec, user }: { rec: GameRec; user: string }) {
  const r = resultFor(rec, sideOf(rec, user));
  if (!r) return <Pill text={rec.result} bg="#263552" fg="#e9eef7" />;
  const map = { win: ['Vitória', '#5fd39a', '#0a1611'], loss: ['Derrota', '#ff5d6c', '#0a1611'], draw: ['Empate', '#a2b2a6', '#0a1611'] } as const;
  return <Pill text={map[r][0]} bg={map[r][1]} fg={map[r][2]} />;
}

export function GameRow({ rec, first }: { rec: GameRec; first?: boolean }) {
  const { settings, getAnalysis, analysisVersion } = useStore();
  const nav = useNav();
  const side = sideOf(rec, settings.user);
  const an = getAnalysis(rec.id);
  const opp = side === 'w' ? rec.black : side === 'b' ? rec.white : null;
  const oppElo = side === 'w' ? rec.blackElo : rec.whiteElo;
  const title = opp ? `contra ${opp}${oppElo ? ` (${oppElo})` : ''}` : `${rec.white} × ${rec.black}`;
  const sub = [side ? (side === 'w' ? 'De brancas' : 'De pretas') : null, timeLabel(rec), fmtDate(rec.date), an ? 'analisada' : rec.source === 'sample' ? 'partida de exemplo' : null].filter(Boolean).join(', ');
  return <ListItem first={first} title={title} sub={sub} right={<ResultPill rec={rec} user={settings.user} />} onPress={() => nav.push({ name: 'summary', id: rec.id })} key={analysisVersion} />;
}

export default function GamesScreen() {
  const t = useTheme();
  const { settings, setSettings, games, addGames, getAnalysis, analysisVersion, getJSON } = useStore();
  const job = useJob();
  const queue = autoQueue(games, settings.user, getAnalysis);
  const autoRunning = job && !job.done && !job.error && isAuto(job.id) ? games.find(g => g.id === job.id) : null;
  const lastNew = getJSON<number>('lastSyncNew', 0);
  const [mode, setMode] = useState<'chesscom' | 'pgn'>('chesscom');
  const [user, setUser] = useState(settings.user);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState('');
  const [archives, setArchives] = useState<string[] | null>(null);
  const [next, setNext] = useState(0);
  const [pgn, setPgn] = useState('');

  const loadMonth = async (list: string[], idx: number) => {
    if (idx >= list.length) return;
    setBusy(true); setMsg('');
    try {
      const gs = await fetchMonth(list[idx]);
      const n = addGames(gs);
      setNext(idx + 1);
      setMsg(`${gs.length} partidas de ${monthLabel(list[idx])}${n !== gs.length ? `, ${n} novas` : ''}.`);
    } catch (e: any) { setMsg(e.message || 'Não consegui baixar as partidas.'); }
    setBusy(false);
  };
  const search = async () => {
    const u = user.trim(); if (!u) { setMsg('Digite seu usuário do chess.com.'); return; }
    setSettings({ user: u }); setBusy(true); setMsg('');
    try {
      const list = await fetchArchives(u);
      if (!list.length) { setMsg('Esse usuário ainda não tem partidas.'); setBusy(false); return; }
      setArchives(list); await loadMonth(list, 0);
    } catch (e: any) { setMsg(e.message || 'Não consegui falar com o chess.com.'); setBusy(false); }
  };
  const importPgn = () => {
    const recs = splitPgn(pgn).map(p => recFromPgn(p)).filter(Boolean) as GameRec[];
    if (!recs.length) { setMsg('Não encontrei uma partida válida nesse PGN.'); return; }
    const n = addGames(recs); setPgn(''); setMsg(`${recs.length} partida${recs.length > 1 ? 's' : ''} importada${recs.length > 1 ? 's' : ''}${n < recs.length ? ' (algumas já estavam salvas)' : ''}.`);
  };

  const input = { fontFamily: F.body, fontSize: 16, color: t.ink, backgroundColor: t.bg, borderRadius: 12, borderWidth: 1, borderColor: t.line, paddingHorizontal: 14, minHeight: 50 } as const;

  return (
    <Screen>
      <T v="title" style={{ marginTop: 8 }}>Revisar partidas</T>
      <Card style={{ gap: 12 }}>
        <Segmented value={mode} onChange={setMode} options={[{ key: 'chesscom', label: 'Do chess.com' }, { key: 'pgn', label: 'Colar PGN' }]} />
        {mode === 'chesscom' ? (
          <>
            <TextInput value={user} onChangeText={setUser} placeholder="Seu usuário no chess.com" placeholderTextColor={t.mute} autoCapitalize="none" autoCorrect={false} onSubmitEditing={search} returnKeyType="search" style={input} />
            <Btn title={archives ? 'Atualizar partidas' : 'Buscar minhas partidas'} onPress={search} loading={busy} />
            {archives && next < archives.length ? <Btn kind="secondary" small title={`Carregar ${monthLabel(archives[next])}`} onPress={() => loadMonth(archives, next)} disabled={busy} /> : null}
          </>
        ) : (
          <>
            <TextInput value={pgn} onChangeText={setPgn} multiline placeholder={'[Event "Live Chess"]\n1. e4 e5 2. Cf3 ...'} placeholderTextColor={t.mute} style={[input, { minHeight: 120, paddingTop: 12, textAlignVertical: 'top', fontSize: 14 }]} />
            <T v="small" muted>No chess.com: abra a partida, toque em Compartilhar, depois em PGN, e copie.</T>
            <Btn title="Importar partida" onPress={importPgn} disabled={!pgn.trim()} />
          </>
        )}
        {msg ? <T v="small" muted>{msg}</T> : null}
      </Card>
      {settings.auto && settings.user ? (
        <Card style={{ gap: 6 }}>
          <T v="strong">Análise automática</T>
          {autoRunning ? (
            <T v="small" muted>Analisando a partida contra {sideOf(autoRunning, settings.user) === 'w' ? autoRunning.black : autoRunning.white}: posição {job!.i + 1} de {job!.n}.{queue.length > 1 ? ` Depois dela, mais ${queue.length - 1}.` : ''} Pausa sozinha quando você vai jogar ou treinar.</T>
          ) : queue.length ? (
            <T v="small" muted>{queue.length} partida{queue.length > 1 ? 's' : ''} na fila. A análise continua quando você estiver no Plano, em Revisar ou em Aberturas.</T>
          ) : (
            <T v="small" muted>Suas partidas dos últimos 30 dias já estão analisadas{lastNew ? ` (${lastNew} nova${lastNew > 1 ? 's' : ''} na última busca)` : ''}. Os erros viram exercícios em Treinar, Meus erros.</T>
          )}
        </Card>
      ) : null}
      <Section title={`Partidas (${games.length})`}>
        <Card pad={0} style={{ overflow: 'hidden' }}>
          {games.slice(0, 120).map((g, i) => <GameRow key={g.id} rec={g} first={i === 0} />)}
        </Card>
      </Section>
    </Screen>
  );
}
