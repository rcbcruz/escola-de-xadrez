// Treino de uma abertura contra o bot, em dois modos:
// "Com ajuda": cada lance seu é avaliado na hora (teoria, bom ou erro, com o lance certo).
// "Sem ajuda": você joga a abertura inteira e só no fim recebe a nota e a lista de erros.
import { Chess } from 'chess.js';
import React, { useEffect, useRef, useState } from 'react';
import { View } from 'react-native';
import { bookInfo, fmtEval, pt } from '../chess/core';
import { evaluate } from '../chess/engine';
import { evalPos, judgeMove, Judgement } from '../chess/judge';
import { lessonById } from '../chess/lessons';
import Board from '../components/Board';
import Coach from '../components/Coach';
import { botBookMove, bookNext, DRILL_MOVES, DrillMove, DrillSession, gradeOf, inBook, masteryLabel, masteryOf, scoreOf } from '../drill';
import { useNav } from '../nav';
import { useStore } from '../store';
import { BRAND, CLS, useTheme } from '../theme';
import { Btn, Card, Header, Progress, Row, Screen, Section, Segmented, T } from '../ui';

const LV = { casual: { skill: 2, depth: 3, label: 'Casual' }, clube: { skill: 6, depth: 5, label: 'Clube' }, forte: { skill: 10, depth: 8, label: 'Forte' } };
type Fb = { k: 'book'; name: string; san: string } | { k: 'ok' | 'bad'; j: Judgement; theory: string[] } | { k: 'think' } | null;

export default function DrillScreen({ id }: { id: string }) {
  const t = useTheme(); const nav = useNav();
  const { getJSON, setJSON } = useStore();
  const L = lessonById(id)!;
  const you = L.cor;
  const all = getJSON<Record<string, DrillSession[]>>('drills', {});
  const hist = all[id] ?? [];
  const mastery = masteryOf(hist);
  const [mode, setMode] = useState<'help' | 'solo'>(getJSON('drillMode', 'help'));
  const [lv, setLv] = useState<keyof typeof LV>(getJSON('drillLv', 'clube'));
  const [phase, setPhase] = useState<'setup' | 'play' | 'eval' | 'report'>('setup');
  const [sans, setSans] = useState<string[]>([]);
  const [fb, setFb] = useState<Fb>(null);
  const [rec, setRec] = useState<(DrillMove & { fen: string })[]>([]);
  const [busy, setBusy] = useState(false);
  const [prog, setProg] = useState(0);
  const [report, setReport] = useState<DrillSession & { endCp: number | null } | null>(null);
  const alive = useRef(true);
  useEffect(() => () => { alive.current = false; }, []);

  const chess = (() => { const c = new Chess(); for (const s of sans) c.move(s); return c; })();
  const fen = chess.fen();
  const myTurn = chess.turn() === you;
  const mine = rec.length;
  const size = nav.wide ? Math.min(nav.height - 220, 540) : Math.min(nav.width - 16, 560);
  const paused = fb?.k === 'bad';

  // Vez do bot: teoria enquanto houver; depois, o motor no nível escolhido.
  useEffect(() => {
    if (phase !== 'play' || myTurn || chess.isGameOver() || paused || mine >= DRILL_MOVES) return;
    let off = false;
    (async () => {
      setBusy(true);
      let san = botBookMove(id, sans);
      if (!san) {
        try { const r = await evaluate(fen, LV[lv].depth, 1, LV[lv].skill); if (r.best) { const m = new Chess(fen).move({ from: r.best.slice(0, 2), to: r.best.slice(2, 4), promotion: r.best[4] || undefined }); san = m.san; } } catch {}
      }
      await new Promise(r => setTimeout(r, 350));
      if (off || !alive.current) return;
      if (!san) { const ms = chess.moves(); san = ms[Math.floor(Math.random() * ms.length)]; }
      setSans(s => [...s, san!]); setBusy(false);
    })();
    return () => { off = true; };
  }, [phase, sans.length, paused]);

  // Fim da sessão: depois do seu 12º lance ou se a partida acabar.
  useEffect(() => {
    if (phase !== 'play' || busy || paused || fb?.k === 'think') return;
    if (mine >= DRILL_MOVES || chess.isGameOver()) finish(rec);
  }, [mine, sans.length, busy, paused, fb]);

  const start = () => { setJSON('drillMode', mode); setJSON('drillLv', lv); setSans([]); setRec([]); setFb(null); setReport(null); setPhase('play'); };

  const onMove = async (m: { from: string; to: string; promotion?: string }) => {
    if (!myTurn || busy || paused || phase !== 'play') return;
    const before = fen; const c = new Chess(before); let mv;
    try { mv = c.move(m); } catch { return; }
    const ns = [...sans, mv.san]; const book = inBook(ns);
    const theory = [...bookNext(sans).entries()].sort((a, b) => b[1] - a[1]).slice(0, 3).map(([s]) => s);
    if (mode === 'solo') { setRec(r => [...r, { ply: sans.length, san: mv.san, book, cls: book ? 'book' : 'good', fen: before }]); setSans(ns); return; }
    if (book) { setRec(r => [...r, { ply: sans.length, san: mv.san, book, cls: 'book', fen: before }]); setSans(ns); setFb({ k: 'book', name: bookInfo(ns)?.name ?? '', san: mv.san }); return; }
    setSans(ns); setFb({ k: 'think' }); setBusy(true);
    const j = await judgeMove(before, mv.san, { ply: sans.length, depth: 12 });
    setBusy(false); if (!j || !alive.current) { setFb(null); return; }
    setRec(r => [...r, { ply: sans.length, san: mv.san, book: false, cls: j.cls, best: j.before.best ?? undefined, why: j.ex.headline, fen: before }]);
    setFb({ k: j.good ? 'ok' : 'bad', j, theory });
  };

  const undo = () => { setSans(s => s.slice(0, -1)); setRec(r => r.slice(0, -1)); setFb(null); };

  const finish = async (moves: (DrillMove & { fen: string })[]) => {
    setPhase('eval'); setProg(0);
    const out: DrillMove[] = [];
    for (let i = 0; i < moves.length; i++) {
      const m = moves[i];
      if (m.book || mode === 'help') out.push(m);
      else {
        const j = await judgeMove(m.fen, m.san, { ply: m.ply, depth: 12 }).catch(() => null);
        out.push({ ...m, cls: j?.cls ?? 'good', best: j?.before.best ?? undefined, why: j?.ex.headline });
      }
      if (!alive.current) return; setProg((i + 1) / Math.max(1, moves.length));
    }
    let endCp: number | null = null;
    try { const e = await evalPos(fen, 12, 1); endCp = you === 'w' ? e.cp : -e.cp; } catch {}
    const info = bookInfo(sans);
    const s: DrillSession = { at: Date.now(), mode, score: scoreOf(out), bookDepth: info?.depth ?? 0, name: info?.name ?? L.nome, errors: out.filter(m => ['mistake', 'blunder', 'miss'].includes(m.cls)).length, moves: out.map(({ ply, san, book, cls, best, why }) => ({ ply, san, book, cls, best, why })) };
    // Sessão curta (menos de 6 lances) não entra no domínio.
    if (out.length >= 6) { const cur = getJSON<Record<string, DrillSession[]>>('drills', {}); setJSON('drills', { ...cur, [id]: [...(cur[id] ?? []), s].slice(-30) }); }
    if (alive.current) { setReport({ ...s, endCp }); setPhase('report'); }
  };

  const uciSan = (f: string, u?: string) => { if (!u) return ''; try { return pt(new Chess(f).move({ from: u.slice(0, 2), to: u.slice(2, 4), promotion: u[4] || undefined }).san); } catch { return ''; } };

  if (phase === 'setup') {
    return (
      <Screen>
        <Header title={`Treino: ${L.nome}`} onBack={nav.pop} />
        <Card style={{ gap: 10 }}>
          <Row style={{ justifyContent: 'space-between' }}><T v="strong">Domínio</T><T v="strong">{mastery == null ? 'sem treinos' : `${mastery}%, ${masteryLabel(mastery).toLowerCase()}`}</T></Row>
          <Progress value={(mastery ?? 0) / 100} />
          <T v="small" muted>O domínio sobe com as sessões sem ajuda. As com ajuda contam pouco, porque o app vai corrigindo.</T>
        </Card>
        <Card style={{ gap: 10 }}>
          <T v="label" muted>Modo</T>
          <Segmented value={mode} onChange={setMode} options={[{ key: 'help', label: 'Com ajuda' }, { key: 'solo', label: 'Sem ajuda' }]} />
          <T v="small" muted>{mode === 'help' ? 'A cada lance eu digo se está na teoria, se saiu dela com um bom lance ou se errou, com o lance certo e a explicação. Dá para voltar e tentar de novo.' : 'Você joga a abertura sozinho, como numa partida. No fim, eu dou a nota, mostro até onde você seguiu a teoria e explico cada erro.'}</T>
          <T v="label" muted>Força do bot depois da teoria</T>
          <Segmented value={lv} onChange={setLv} options={(Object.keys(LV) as (keyof typeof LV)[]).map(k => ({ key: k, label: LV[k].label }))} />
          <T v="small" muted>Você joga de {you === 'w' ? 'brancas' : 'pretas'}, {DRILL_MOVES} lances. O bot segue a teoria da {L.nome} e às vezes escolhe outra variante, como num jogo de verdade.</T>
        </Card>
        <Btn title="Começar o treino" onPress={start} />
        <Btn kind="secondary" title="Rever a lição antes" onPress={() => nav.push({ name: 'lesson', id })} />
        {hist.length ? (
          <Section title="Últimos treinos">
            <Card style={{ gap: 8 }}>
              {hist.slice(-6).reverse().map(s => (
                <Row key={s.at} style={{ justifyContent: 'space-between' }}>
                  <T v="small">{new Date(s.at).toLocaleDateString('pt-BR')} {s.mode === 'solo' ? 'sem ajuda' : 'com ajuda'}</T>
                  <T v="small" muted>{s.score} pontos, teoria até o lance {Math.ceil(s.bookDepth / 2)}</T>
                </Row>
              ))}
            </Card>
          </Section>
        ) : null}
      </Screen>
    );
  }

  if (phase === 'report' && report) {
    const errs = report.moves.filter(m => !m.book && m.cls !== 'best' && m.cls !== 'excellent' && m.cls !== 'great' && m.cls !== 'brilliant');
    return (
      <Screen>
        <Header title={`Resultado: ${L.nome}`} onBack={nav.pop} />
        <Card style={{ gap: 8, alignItems: 'center', paddingVertical: 20 }}>
          <T v="title">{report.score} pontos</T>
          <T v="strong" color={report.score >= 75 ? t.ok : report.score >= 55 ? t.accent : t.warn}>{gradeOf(report.score)}</T>
          {report.moves.length < 6 ? <T v="small" color={t.accent}>Sessão curta: só conta para o domínio a partir de 6 lances.</T> : null}
          <T v="small" muted>{report.mode === 'solo' ? 'Sem ajuda' : 'Com ajuda'}. Teoria até o lance {Math.ceil(report.bookDepth / 2)}{report.name ? `: ${report.name}` : ''}.</T>
          {report.endCp != null ? <T v="small" muted>Posição no fim da abertura: {fmtEval(report.endCp)} para você ({report.endCp > 50 ? 'melhor' : report.endCp < -50 ? 'pior' : 'equilibrada'}).</T> : null}
        </Card>
        <Section title={errs.length ? 'Onde dá para melhorar' : 'Lance a lance'}>
          <Card style={{ gap: 12 }}>
            {(errs.length ? errs : report.moves).map(m => {
              const c = m.cls === 'book' ? null : CLS[m.cls as keyof typeof CLS];
              return (
                <View key={m.ply} style={{ gap: 2 }}>
                  <Row style={{ justifyContent: 'space-between' }}>
                    <T v="strong">{Math.floor(m.ply / 2) + 1}{m.ply % 2 ? '...' : '.'} {pt(m.san)}</T>
                    <T v="small" color={c?.color ?? t.mute}>{m.cls === 'book' ? 'Teoria' : c?.label}</T>
                  </Row>
                  {m.why && !m.book ? <T v="small" muted>{m.why}{m.best && !['best', 'excellent', 'great', 'brilliant'].includes(m.cls) ? ` Melhor era ${uciSan(rec.find(r => r.ply === m.ply)?.fen ?? '', m.best)}.` : ''}</T> : null}
                </View>
              );
            })}
          </Card>
        </Section>
        <Btn title="Treinar de novo" onPress={start} />
        <Btn kind="secondary" title={report.mode === 'help' ? 'Agora sem ajuda' : 'Treinar com ajuda'} onPress={() => { setMode(report.mode === 'help' ? 'solo' : 'help'); setPhase('setup'); }} />
        <Btn kind="ghost" title="Rever a lição" onPress={() => nav.push({ name: 'lesson', id })} />
      </Screen>
    );
  }

  // Jogo (e a avaliação final).
  const last = (() => { if (!sans.length) return null; const c = new Chess(); let m; for (const s of sans) m = c.move(s); return m ? { from: m.from, to: m.to } : null; })();
  const arrows = fb && (fb.k === 'bad') ? [
    ...(fb.j.before.best ? [{ from: fb.j.before.best.slice(0, 2), to: fb.j.before.best.slice(2, 4), color: BRAND.best }] : []),
    ...(fb.j.after.best ? [{ from: fb.j.after.best.slice(0, 2), to: fb.j.after.best.slice(2, 4), color: BRAND.refute }] : []),
  ] : [];
  let coach: React.ReactNode;
  if (phase === 'eval') coach = <Coach headline="Avaliando sua abertura…" body={`Conferindo cada lance com o Stockfish (${Math.round(prog * 100)}%).`} />;
  else if (mode === 'solo') coach = <Coach headline={myTurn ? 'Sua vez' : 'O bot está pensando…'} body={`Modo sem ajuda: jogue como numa partida. Lance ${Math.min(mine + 1, DRILL_MOVES)} de ${DRILL_MOVES}. A avaliação vem no final.`} />;
  else if (fb?.k === 'think') coach = <Coach headline="Fora da teoria" body="Conferindo o seu lance…" />;
  else if (fb?.k === 'book') coach = <Coach cls="book" headline={`${pt(fb.san)}: teoria`} body={fb.name ? `Linha do livro: ${fb.name}.` : 'Lance conhecido da teoria.'} />;
  else if (fb?.k === 'ok') coach = <Coach cls={fb.j.cls} headline={`Saiu da teoria, mas ${pt(fb.j.move.san)} é ${CLS[fb.j.cls].label.toLowerCase()}`} body={fb.theory.length ? `Na teoria, o mais jogado aqui era ${fb.theory.map(pt).join(', ')}.` : 'Daqui em diante é jogo próprio: siga os princípios.'} />;
  else if (fb?.k === 'bad') coach = (
    <Coach cls={fb.j.cls} headline={fb.j.ex.headline} body={`${fb.j.ex.body}${fb.theory.length ? ` A teoria aqui: ${fb.theory.map(pt).join(', ')}.` : ''}`}>
      <Row gap={8} style={{ marginTop: 6, flexWrap: 'wrap' }}>
        <Btn small title="Voltar e tentar" onPress={undo} />
        <Btn small kind="ghost" title="Continuar assim" onPress={() => setFb(null)} />
      </Row>
    </Coach>
  );
  else coach = <Coach headline={myTurn ? 'Sua vez' : 'O bot está pensando…'} body={`Modo com ajuda. Lance ${Math.min(mine + 1, DRILL_MOVES)} de ${DRILL_MOVES}.`} />;

  return (
    <Screen>
      <Header title={`Treino: ${L.nome}`} onBack={nav.pop} />
      <View style={{ alignSelf: 'center' }}>
        <Board fen={fen} size={size} flip={you === 'b'} last={last} arrows={arrows} movable={phase === 'play' && myTurn && !busy && !paused ? you : null} onMove={onMove} />
      </View>
      {coach}
      {phase === 'play' ? <Btn small kind="ghost" title="Terminar e avaliar agora" onPress={() => finish(rec)} /> : <Progress value={prog} />}
    </Screen>
  );
}
