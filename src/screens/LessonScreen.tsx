import React, { useEffect, useRef, useState } from 'react';
import { Pressable, ScrollView, View } from 'react-native';
import { moveNo, pt, uciOf } from '../chess/core';
import { lessonById, mainLine, trapLine } from '../chess/lessons';
import Board from '../components/Board';
import Coach from '../components/Coach';
import { useNav } from '../nav';
import { useLog } from '../progress';
import { useStore } from '../store';
import { useTheme } from '../theme';
import { Btn, Card, Header, Row, Segmented, T } from '../ui';

type Mode = 'study' | 'practice' | 'trap';
const PIECE = { p: 'o peão', n: 'o cavalo', b: 'o bispo', r: 'a torre', q: 'a dama', k: 'o rei' } as Record<string, string>;

function Fold({ title, items, open: o0 = false }: { title: string; items: string[]; open?: boolean }) {
  const t = useTheme(); const [open, setOpen] = useState(o0);
  return (
    <Card pad={0}>
      <Pressable onPress={() => setOpen(x => !x)} style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', minHeight: 52, paddingHorizontal: 16 }}>
        <T v="strong">{title}</T><T v="h2" muted>{open ? '–' : '+'}</T>
      </Pressable>
      {open ? <View style={{ paddingHorizontal: 16, paddingBottom: 14, gap: 8 }}>{items.map((s, i) => <Row key={i} gap={10} style={{ alignItems: 'flex-start' }}><View style={{ width: 6, height: 6, borderRadius: 3, backgroundColor: t.primary, marginTop: 9 }} /><T style={{ flex: 1 }}>{s}</T></Row>)}</View> : null}
    </Card>
  );
}

export default function LessonScreen({ id, mode: m0 = 'study', ply: p0 = 0 }: { id: string; mode?: Mode; ply?: number }) {
  const t = useTheme(); const nav = useNav();
  const { getJSON, setJSON } = useStore(); const log = useLog();
  const L = lessonById(id)!;
  const [mode, setMode] = useState<Mode>(m0);
  const line = mode === 'trap' ? trapLine(L)! : mainLine(L);
  const me: 'w' | 'b' = mode === 'trap' ? line.moves[line.moves.length - 1].color : L.cor;
  const [ply, setPly] = useState(p0);
  const [flip, setFlip] = useState(L.cor === 'b');
  const [msg, setMsg] = useState<{ text: string; ok?: boolean } | null>(null);
  const [errs, setErrs] = useState(0);
  const [miss, setMiss] = useState(0);
  const timer = useRef<any>(null);
  useEffect(() => () => clearTimeout(timer.current), []);

  const reset = (m: Mode) => { clearTimeout(timer.current); setMode(m); setPly(0); setMsg(null); setErrs(0); setMiss(0); setFlip((m === 'trap' ? trapLine(L)!.moves.slice(-1)[0].color : L.cor) === 'b'); };
  const done = ply >= line.sans.length;
  const myTurn = !done && line.moves[ply].color === me;

  // Na prática, o app joga os lances do adversário
  useEffect(() => {
    if (mode !== 'practice' || done || myTurn) return;
    timer.current = setTimeout(() => setPly(x => x + 1), 500);
    return () => clearTimeout(timer.current);
  }, [mode, ply]);
  useEffect(() => {
    if (mode === 'practice' && done) {
      const prog = getJSON<Record<string, { n: number; ok?: boolean }>>('prog', {});
      const o = { ...(prog[L.id] || { n: 0 }) }; o.n++; if (!errs) o.ok = true;
      setJSON('prog', { ...prog, [L.id]: o }); log({ lessons: 1 });
    }
  }, [done, mode]);

  const onMove = (m: { from: string; to: string; promotion?: string }) => {
    const exp = line.moves[ply];
    if (m.from + m.to === exp.from + exp.to) { setMsg({ text: `Certo! ${line.com[ply] || ''}`, ok: true }); setMiss(0); setPly(ply + 1); return; }
    setErrs(e => e + 1); setMiss(x => x + 1);
    const samePiece = exp.from === m.from;
    setMsg({ text: miss >= 1 ? `Não é esse. A seta verde mostra o lance da lição: ${pt(exp.san)}.` : samePiece ? `A peça é essa, mas a casa não. Dica: ${PIECE[exp.piece]} vai para ${exp.to}.` : `Não é o lance da lição. Dica: mova ${PIECE[exp.piece]}.` });
  };

  const size = nav.wide ? Math.min(nav.height - 170, 560) : Math.min(nav.width - 16, 560);
  const last = ply ? line.moves[ply - 1] : null;
  const arrows = mode === 'practice' && miss >= 2 && !done ? [{ from: line.moves[ply].from, to: line.moves[ply].to }] : [];

  let headline = ''; let body = '';
  if (mode === 'practice') {
    headline = done ? (errs ? `Linha completa, ${errs} erro${errs > 1 ? 's' : ''}` : 'Linha completa, sem erros!') : myTurn ? 'Sua vez' : 'Adversário pensando…';
    body = done ? (errs ? 'Repita até sair sem erros: é assim que a linha fica automática.' : 'Ótimo. Essa abertura agora aparece como dominada.') : msg?.text || `Você joga de ${me === 'w' ? 'brancas' : 'pretas'}. Toque na peça e depois na casa de destino.`;
  } else {
    headline = ply ? `${moveNo(ply - 1)} ${pt(line.sans[ply - 1])}` : mode === 'trap' ? L.trap!.nome : L.nome;
    body = ply ? (line.com[ply - 1] || 'Lance natural da linha.') : mode === 'trap' ? 'Veja como a isca funciona e o que não fazer. Avance com ▶.' : L.resumo;
    if (mode === 'trap' && done) body += ' ' + L.trap!.moral;
  }

  const content = (
    <View style={{ gap: 12 }}>
      <Segmented value={mode} onChange={reset} options={[{ key: 'study', label: 'Estudar' }, { key: 'practice', label: 'Praticar' }, ...(L.trap ? [{ key: 'trap' as Mode, label: 'Armadilha' }] : [])]} />
      <Coach headline={headline} body={body} cls={mode === 'practice' && msg?.ok ? 'best' : null}>
        {mode === 'practice' && done ? <Btn small title="Praticar de novo" onPress={() => reset('practice')} style={{ marginTop: 6, alignSelf: 'flex-start' }} /> : null}
      </Coach>
      {mode !== 'practice' ? (
        <Row gap={8}>
          <Btn kind="secondary" title="Início" small onPress={() => setPly(0)} style={{ flex: 1 }} />
          <Btn kind="secondary" title="◀" onPress={() => setPly(Math.max(0, ply - 1))} style={{ flex: 1 }} />
          <Btn title="▶" onPress={() => setPly(Math.min(line.sans.length, ply + 1))} style={{ flex: 1.4 }} />
          <Btn kind="secondary" title="⇅" onPress={() => setFlip(f => !f)} style={{ width: 52 }} />
        </Row>
      ) : null}
      <Btn title="Treinar contra o bot (com ou sem ajuda)" onPress={() => nav.push({ name: 'drill', id: L.id })} />
      <Btn kind="secondary" title="Fazer teste desta abertura" onPress={() => nav.push({ name: 'test', lessonId: L.id })} />
      <T v="small" muted>{L.en}, ECO {L.eco}. Você joga de {L.cor === 'w' ? 'brancas' : 'pretas'}.</T>
      <Fold title="Quando usar" items={L.quando} open />
      <Fold title="Ideias e planos" items={L.ideias} />
      <Fold title="Erros comuns" items={L.erros} />
    </View>
  );
  const board = <View style={{ borderRadius: 8, overflow: 'hidden', alignSelf: 'center' }}><Board fen={line.fens[ply]} size={size} flip={flip} last={last} arrows={arrows} movable={mode === 'practice' && myTurn ? me : null} onMove={onMove} /></View>;

  return (
    <View style={{ flex: 1, backgroundColor: t.bg }}>
      <Header title={mode === 'trap' ? L.trap!.nome : L.nome} onBack={nav.pop} />
      {nav.wide ? (
        <View style={{ flex: 1, flexDirection: 'row', gap: 24, paddingHorizontal: 24 }}>
          <View style={{ flex: 1, alignItems: 'center' }}>{board}</View>
          <ScrollView style={{ width: 400, flexGrow: 0 }} contentContainerStyle={{ paddingBottom: 24 }}>{content}</ScrollView>
        </View>
      ) : (
        <ScrollView contentContainerStyle={{ paddingHorizontal: 8, paddingBottom: 24, gap: 12 }}>
          {board}
          <View style={{ paddingHorizontal: 8 }}>{content}</View>
        </ScrollView>
      )}
    </View>
  );
}
