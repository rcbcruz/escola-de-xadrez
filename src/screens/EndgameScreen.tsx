import { Chess, Move } from 'chess.js';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { fmtEval, numbered, pt } from '../chess/core';
import { evaluate } from '../chess/engine';
import { evalPos } from '../chess/judge';
import Board, { Arrow } from '../components/Board';
import Coach from '../components/Coach';
import { ENDGAMES, Endgame } from '../data/endgames';
import { useNav } from '../nav';
import { useLog } from '../progress';
import { useStore } from '../store';
import { BRAND, F, useTheme } from '../theme';
import { Btn, Card, Header, Pill, Row, T } from '../ui';

export type EgRecord = Record<string, { won?: number; tries: number }>;

/** Lista dos finais, usada dentro de Treinar. */
export function EndgameList() {
  const t = useTheme(); const nav = useNav(); const { getJSON } = useStore();
  const rec = getJSON<EgRecord>('endgames', {});
  const done = ENDGAMES.filter(e => rec[e.id]?.won).length;
  return (
    <View style={{ gap: 12 }}>
      <Card style={{ gap: 6 }}>
        <T v="strong">{done} de {ENDGAMES.length} finais conquistados</T>
        <T v="small" muted>Você joga a posição contra o Stockfish na força máxima. Vencer (ou empatar, quando o objetivo é defender) sem ajuda conta como conquistado.</T>
      </Card>
      <Card pad={0} style={{ overflow: 'hidden' }}>
        {ENDGAMES.map((e, i) => (
          <Pressable key={e.id} onPress={() => nav.push({ name: 'endgame', id: e.id })} style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14, borderTopWidth: i ? 1 : 0, borderTopColor: t.line, backgroundColor: pressed ? t.surf2 : 'transparent' })}>
            <View style={{ flex: 1, gap: 2 }}>
              <T v="strong">{e.nome}</T>
              <T v="small" muted>{e.objetivo}</T>
            </View>
            {rec[e.id]?.won ? <Pill text="Conquistado" bg={t.ok} fg="#0b1120" /> : rec[e.id]?.tries ? <Pill text={`${rec[e.id].tries} tentativa${rec[e.id].tries > 1 ? 's' : ''}`} bg={t.surf2} fg={t.ink} /> : null}
          </Pressable>
        ))}
      </Card>
    </View>
  );
}

const userCp = (e: Endgame, whiteCp: number) => (e.you === 'w' ? whiteCp : -whiteCp);
function countMine(e: Endgame, list: string[]) { const c = new Chess(e.fen); let n = 0; for (const s of list) { if (c.move(s).color === e.you) n++; } return n; }

export default function EndgameScreen({ id }: { id: string }) {
  const t = useTheme(); const nav = useNav(); const log = useLog(); const { getJSON, setJSON, settings } = useStore();
  const eg = ENDGAMES.find(e => e.id === id)!;
  const [sans, setSans] = useState<string[]>([]);
  const [busy, setBusy] = useState<string | null>(null);
  const [msg, setMsg] = useState<{ title: string; body: string; warn?: boolean } | null>(null);
  const [over, setOver] = useState<{ ok: boolean; text: string } | null>(null);
  const [hint, setHint] = useState<string | null>(null);
  const [helped, setHelped] = useState(false);
  const [evalCp, setEvalCp] = useState<number | null>(null);
  const gen = useRef(0);
  const { c, moves } = useMemo(() => { const c = new Chess(eg.fen); const moves: Move[] = []; for (const s of sans) moves.push(c.move(s)); return { c, moves }; }, [sans]);
  const myMoves = moves.filter(m => m.color === eg.you).length;
  const size = nav.wide ? Math.min(nav.height - 170, 560) : Math.min(nav.width - 16, 560);

  const record = (won: boolean) => {
    const rec = getJSON<EgRecord>('endgames', {});
    const cur = rec[eg.id] || { tries: 0 };
    setJSON('endgames', { ...rec, [eg.id]: { tries: cur.tries + 1, won: cur.won || (won && !helped ? Date.now() : undefined) } });
    log({ endgames: 1, endgamesWon: won ? 1 : 0 });
  };

  /** Verifica se o objetivo foi cumprido ou perdido. Retorna true se a partida acabou. */
  const check = (cc: Chess, lastMove: Move | null, mine: number): boolean => {
    const end = (ok: boolean, text: string) => { setOver({ ok, text }); record(ok); return true; };
    if (cc.isCheckmate()) return cc.turn() === eg.you ? end(false, 'Você levou mate.') : end(eg.goal !== 'draw', eg.goal === 'draw' ? 'Você deu mate! Mais que o empate pedido.' : 'Xeque-mate! Objetivo cumprido.');
    if (cc.isDraw() || cc.isStalemate()) return end(eg.goal === 'draw', cc.isStalemate() ? (eg.goal === 'draw' ? 'Afogamento: empate garantido.' : 'Afogamento! O rei dele ficou sem casas e sem xeque: empate.') : eg.goal === 'draw' ? 'Empate: objetivo cumprido.' : 'A partida empatou. Tente de novo.');
    if (eg.goal === 'promote' && lastMove && lastMove.color === eg.you && lastMove.promotion) return end(true, 'Peão promovido! Objetivo cumprido.');
    if (lastMove && lastMove.color !== eg.you && lastMove.promotion && eg.goal === 'draw') return end(false, 'O peão dele promoveu.');
    if (mine >= eg.maxMoves) return eg.goal === 'draw' ? end(true, `Você segurou ${eg.maxMoves} lances. Empate garantido.`) : end(false, `Passaram ${eg.maxMoves} lances sem cumprir o objetivo.`);
    return false;
  };

  const engineMove = async (list: string[]) => {
    const my = gen.current;
    const cc = new Chess(eg.fen); for (const s of list) cc.move(s);
    setBusy('O motor está pensando…');
    try {
      const r = await evaluate(cc.fen(), 16, 1, 20);
      if (my !== gen.current) return;
      if (!r.best) { setBusy(null); return; }
      const m = cc.move({ from: r.best.slice(0, 2), to: r.best.slice(2, 4), promotion: r.best[4] || undefined });
      const ns = [...list, m.san];
      setSans(ns); setBusy(null);
      check(cc, m, countMine(eg, ns));
    } catch { if (my === gen.current) { setBusy(null); setMsg({ title: 'O motor não respondeu', body: 'Confira a internet e toque em Recomeçar.', warn: true }); } }
  };

  useEffect(() => { if (new Chess(eg.fen).turn() !== eg.you) engineMove([]); }, []);

  const onMove = async (m: { from: string; to: string; promotion?: string }) => {
    if (over || busy) return;
    const my = ++gen.current;
    const before = new Chess(c.fen()); let mv: Move;
    const cc = new Chess(c.fen());
    try { mv = cc.move(m as any); } catch { return; }
    const ns = [...sans, mv.san]; setSans(ns); setHint(null); setMsg(null);
    if (check(cc, mv, myMoves + 1)) return;
    // O treinador confere se o lance jogou o objetivo fora
    setBusy('Conferindo seu lance…');
    try {
      const e = await evalPos(cc.fen(), 14, 1);
      if (my !== gen.current) return;
      const u = userCp(eg, e.cp); setEvalCp(e.cp);
      const lost = eg.goal === 'draw' ? u <= -400 : u < 150;
      if (lost) {
        const reply = e.pv.length ? (() => { const x = new Chess(cc.fen()); const s: string[] = []; for (const p of e.pv.slice(0, 3)) { try { s.push(x.move({ from: p.slice(0, 2), to: p.slice(2, 4), promotion: p[4] }).san); } catch { break; } } return s; })() : [];
        const best = await evalPos(before.fen(), 14, 1).catch(() => null);
        setBusy(null);
        setMsg({ warn: true, title: eg.goal === 'draw' ? `${pt(mv.san)} perde a posição` : `${pt(mv.san)} joga a vitória fora`,
          body: `${reply.length ? `A melhor resposta do motor é ${numbered(reply, 0).replace(/^\d+\.+/, '')}. ` : ''}${best?.best ? 'A seta verde mostra o lance certo. ' : ''}Volte o lance e tente de novo.` });
        if (best?.best) setHint(best.best);
        return;
      }
      setBusy(null);
      engineMove(ns);
    } catch { setBusy(null); engineMove(ns); }
  };

  const undo = () => {
    gen.current++; setBusy(null); setMsg(null); setHint(null); setOver(null);
    const ns = [...sans];
    while (ns.length) { const mv = new Chess(eg.fen); const ms: Move[] = []; for (const s of ns) ms.push(mv.move(s)); if (ms[ms.length - 1].color === eg.you) { ns.pop(); break; } ns.pop(); }
    setSans(ns);
    const cc = new Chess(eg.fen); for (const s of ns) cc.move(s);
    if (cc.turn() !== eg.you) setTimeout(() => engineMove(ns), 50);
  };
  const restart = () => { gen.current++; setSans([]); setMsg(null); setHint(null); setOver(null); setHelped(false); setEvalCp(null); setBusy(null); if (new Chess(eg.fen).turn() !== eg.you) setTimeout(() => engineMove([]), 50); };
  const askHint = async () => { setBusy('Procurando a dica…'); setHelped(true); const e = await evalPos(c.fen(), 16, 1).catch(() => null); setBusy(null); if (e?.best) setHint(e.best); };

  const yourTurn = !over && !busy && c.turn() === eg.you && !msg?.warn;
  const arrows: Arrow[] = hint ? [{ from: hint.slice(0, 2), to: hint.slice(2, 4), color: BRAND.best }] : [];
  const last = moves.length ? moves[moves.length - 1] : null;

  let coach: React.ReactNode;
  if (over) coach = (
    <Coach cls={over.ok ? 'best' : 'mistake'} headline={over.ok ? 'Conquistado!' : 'Ainda não'} body={`${over.text}${over.ok && helped ? ' Como você usou dica, ainda não conta como conquistado: tente de novo sem ajuda.' : ''}`}>
      <Row gap={8} style={{ marginTop: 6 }}><Btn small title="Recomeçar" onPress={restart} /><Btn small kind="ghost" title="Voltar à lista" onPress={nav.pop} /></Row>
    </Coach>
  );
  else if (msg) coach = <Coach cls={msg.warn ? 'mistake' : null} headline={msg.title} body={msg.body}>{msg.warn ? <Row gap={8} style={{ marginTop: 6 }}><Btn small title="Voltar o lance" onPress={undo} /></Row> : null}</Coach>;
  else coach = <Coach headline={busy ?? (yourTurn ? 'Sua vez' : 'Vez do motor')} body={`${eg.objetivo} Lance ${myMoves} de ${eg.maxMoves}.${evalCp != null ? ` Avaliação: ${fmtEval(evalCp)}.` : ''}`} />;

  const panel = (
    <View style={{ gap: 10 }}>
      {coach}
      <Row gap={8}>
        <Btn small kind="secondary" title="Dica" onPress={askHint} disabled={!yourTurn} style={{ flex: 1 }} />
        <Btn small kind="secondary" title="Voltar" onPress={undo} disabled={!sans.length} style={{ flex: 1 }} />
        <Btn small kind="ghost" title="Recomeçar" onPress={restart} />
      </Row>
      <Card style={{ gap: 8 }}>
        <T v="strong">Técnica</T>
        {eg.tecnica.map((x, k) => <Row key={k} gap={10} style={{ alignItems: 'flex-start' }}><Text style={{ fontFamily: F.bold, color: t.accent, width: 16 }}>{k + 1}</Text><T style={{ flex: 1 }}>{x}</T></Row>)}
      </Card>
    </View>
  );
  const board = <View style={{ alignSelf: 'center', borderRadius: 8, overflow: 'hidden' }}><Board fen={c.fen()} size={size} flip={eg.you === 'b'} last={last} arrows={arrows} movable={yourTurn ? eg.you : null} premove={settings.premove && !over && !msg?.warn ? eg.you : null} onMove={onMove} /></View>;
  return (
    <View style={{ flex: 1, backgroundColor: t.bg }}>
      <Header title={eg.nome} onBack={nav.pop} right={<T v="small" muted style={{ marginRight: 12 }}>você joga de {eg.you === 'w' ? 'brancas' : 'pretas'}</T>} />
      {nav.wide
        ? <View style={{ flex: 1, flexDirection: 'row', gap: 24, paddingHorizontal: 24 }}>{board}<ScrollView style={{ maxWidth: 420 }}>{panel}</ScrollView></View>
        : <ScrollView contentContainerStyle={{ paddingHorizontal: 8, paddingBottom: 24, gap: 12 }}>{board}<View style={{ paddingHorizontal: 8 }}>{panel}</View></ScrollView>}
    </View>
  );
}

