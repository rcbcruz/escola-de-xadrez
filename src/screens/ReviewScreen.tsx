import { Chess } from 'chess.js';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Platform, Pressable, ScrollView, Text, View } from 'react-native';
import Svg, { Path, Rect } from 'react-native-svg';
import { MATE, ep, moveNo, numbered, pt, uciOf } from '../chess/core';
import { evaluate } from '../chess/engine';
import { explain } from '../chess/explain';
import { parseGame, sideOf } from '../chess/game';
import { buildReview } from '../chess/review';
import Board, { Arrow } from '../components/Board';
import ClassIcon from '../components/ClassIcon';
import Coach from '../components/Coach';
import EvalBar from '../components/EvalBar';
import EvalGraph from '../components/EvalGraph';
import { useNav } from '../nav';
import { useLog } from '../progress';
import { useStore } from '../store';
import { BAD, CLS, Cls, F, useTheme, BRAND } from '../theme';
import { Btn, Header, Row, T } from '../ui';

type Mode = { k: 'normal' } | { k: 'best' } | { k: 'line'; idx: number } | { k: 'retry'; msg?: string; cls?: Cls | null; tries: number; solved?: boolean; fen?: string; last?: { from: string; to: string }; challenge?: boolean };
// Erros que o modo desafio pergunta antes de explicar.
const CHALLENGE: Cls[] = ['mistake', 'blunder', 'miss'];
const NOTABLE: Cls[] = ['brilliant', 'great', ...BAD];

function NavIcon({ d, color }: { d: string; color: string }) {
  return <Svg width={22} height={22} viewBox="0 0 24 24"><Path d={d} fill={color} /></Svg>;
}
const ICONS = { first: 'M6 5h2.4v14H6zM19 5l-9 7 9 7z', prev: 'M16 5l-9 7 9 7z', next: 'M8 5l9 7-9 7z', last: 'M15.6 5H18v14h-2.4zM5 5l9 7-9 7z', flip: 'M7 3l-4 4h3v10h2V7h3zM17 21l4-4h-3V7h-2v10h-3z' };

export default function ReviewScreen({ id, ply: startPly = 0, onlyMine = false }: { id: string; ply?: number; onlyMine?: boolean }) {
  const t = useTheme();
  const nav = useNav();
  const { games, settings, setSettings, getAnalysis, getJSON, setJSON } = useStore();
  const log = useLog();
  const rec = games.find(g => g.id === id)!;
  const p = useMemo(() => parseGame(rec)!, [rec]);
  const an = getAnalysis(id);
  const review = useMemo(() => (an ? buildReview(p, an) : null), [p, an]);
  const side = sideOf(rec, settings.user);
  const [ply, setPly] = useState(startPly);
  useEffect(() => {
    if (!side || !an) return;
    const today = new Date().toISOString().slice(0, 10);
    const r = getJSON<{ d: string; ids: string[] }>('reviewed', { d: '', ids: [] });
    const ids = r.d === today ? r.ids : [];
    if (ids.includes(id)) return;
    setJSON('reviewed', { d: today, ids: [...ids, id] }); log({ reviews: 1 });
  }, []);
  const [flip, setFlip] = useState(side === 'b');
  const [mode, setMode] = useState<Mode>({ k: 'normal' });
  const [mineOnly, setMineOnly] = useState(onlyMine && !!side);
  const N = p.moves.length;
  const listRef = useRef<any>(null);
  const chipX = useRef<Record<number, number>>({});
  useEffect(() => { if (!nav.wide) listRef.current?.scrollTo({ x: Math.max(0, (chipX.current[ply] ?? 0) - nav.width / 2 + 40), animated: true }); }, [ply]);

  const key = useMemo(() => (review ? review.moves.filter(m => BAD.includes(m.cls) && (!side || m.color === side)).map(m => m.ply + 1) : []), [review, side]);
  useEffect(() => { if (onlyMine && key.length && startPly === 0) setPly(key[0]); }, [key.length]);
  // Modo desafio: nos seus erros, primeiro você procura o lance; a explicação vem depois.
  const asked = useRef(new Set<number>());
  useEffect(() => {
    const m = review && ply > 0 ? review.moves[ply - 1] : null;
    if (settings.challenge && m && side && m.color === side && CHALLENGE.includes(m.cls) && !asked.current.has(ply)) {
      asked.current.add(ply); setFlip(m.color === 'b'); setMode({ k: 'retry', tries: 0, challenge: true });
    } else setMode({ k: 'normal' });
  }, [ply, !!review, settings.challenge]);

  const go = (d: number | 'first' | 'last') => {
    if (d === 'first') return setPly(0);
    if (d === 'last') return setPly(N);
    if (mineOnly && key.length) {
      const nxt = d > 0 ? key.find(k => k > ply) : [...key].reverse().find(k => k < ply);
      if (nxt != null) setPly(nxt);
      return;
    }
    setPly(x => Math.max(0, Math.min(N, x + d)));
  };
  useEffect(() => {
    if (Platform.OS !== 'web') return;
    const h = (e: KeyboardEvent) => { if (e.key === 'ArrowRight') go(1); if (e.key === 'ArrowLeft') go(-1); };
    window.addEventListener('keydown', h); return () => window.removeEventListener('keydown', h);
  });

  if (!review) return <View style={{ flex: 1, backgroundColor: t.bg }}><Header title="Revisão" onBack={nav.pop} /><T style={{ padding: 16 }}>Esta partida ainda não foi analisada.</T></View>;

  const i = ply - 1; // índice do lance que levou à posição
  const mv = i >= 0 ? review.moves[i] : null;
  const ex = i >= 0 ? explain(p, review, i) : null;
  const moverIsMe = mv && side ? mv.color === side : true;

  // O que mostrar no tabuleiro
  let fen = p.fens[ply]; let last: { from: string; to: string } | null = i >= 0 ? p.moves[i] : null;
  let arrows: Arrow[] = []; let badge = mv && i >= 0 ? { square: p.moves[i].to, cls: mv.cls } : null;
  let movable: 'w' | 'b' | null = null;
  let evalCp: number | null = review.evals[ply].cp;
  if (mv && ex?.bestLine && ex.bestSan && mode.k === 'normal' && BAD.includes(mv.cls)) {
    const b = review.evals[i].best!; arrows = [{ from: b.slice(0, 2), to: b.slice(2, 4) }];
  }
  if (mode.k === 'best' && ex?.bestLine?.moves[0]) {
    const bm = ex.bestLine.moves[0]; fen = ex.bestLine.fens[0]; last = bm; badge = { square: bm.to, cls: 'best' }; evalCp = review.evals[i].cp;
  }
  if (mode.k === 'line' && ex?.bestLine) {
    const k = Math.min(mode.idx, ex.bestLine.fens.length - 1); const m = ex.bestLine.moves[k];
    fen = ex.bestLine.fens[k]; last = m; badge = k === 0 ? { square: m.to, cls: 'best' } : null; evalCp = review.evals[i].cp;
  }
  if (mode.k === 'retry') {
    fen = mode.solved && mode.fen ? mode.fen : p.fens[i]; last = mode.solved && mode.last ? mode.last : i > 0 ? p.moves[i - 1] : null; badge = null; arrows = []; movable = mode.solved ? null : p.moves[i].color; evalCp = review.evals[i].cp;
  }

  const tryMove = async (m: { from: string; to: string; promotion?: string }) => {
    if (mode.k !== 'retry') return;
    const c = new Chess(p.fens[i]); let played: any;
    try { played = c.move(m as any); } catch { return; }
    const uci = uciOf(played); const best = review.evals[i].best;
    const won = { solved: true, fen: c.fen(), last: { from: played.from, to: played.to } };
    if (uci === best) { setMode({ k: 'retry', challenge: mode.challenge, tries: mode.tries + 1, cls: 'best', msg: `Isso! ${pt(played.san)} é o melhor lance.`, ...won }); return; }
    if (uci === mv!.uci) { setMode({ ...mode, tries: mode.tries + 1, cls: mv!.cls, msg: 'Esse foi o lance da partida. Procure outro.' }); return; }
    setMode({ ...mode, msg: 'Conferindo com o motor…', cls: null });
    try {
      const r = await evaluate(c.fen(), 14, 1);
      const l = r.lines[0]; const raw = l ? (l.mate != null ? Math.sign(l.mate || -1) * (MATE - Math.abs(l.mate) * 10) : l.cp ?? 0) : 0;
      const cpMover = -raw; // a posição é do adversário
      const sign = played.color === 'w' ? 1 : -1;
      const loss = Math.max(0, ep(sign * review.evals[i].cp) - ep(cpMover));
      if (loss < 0.03) setMode({ k: 'retry', challenge: mode.challenge, tries: mode.tries + 1, ...won, cls: 'excellent', msg: `Muito bem! ${pt(played.san)} também funciona. O motor prefere ${pt(ex!.bestSan!)}.` });
      else { const c2: Cls = loss < 0.05 ? 'good' : loss < 0.1 ? 'inaccuracy' : loss < 0.2 ? 'mistake' : 'blunder'; setMode({ k: 'retry', challenge: mode.challenge, tries: mode.tries + 1, cls: c2, msg: `${pt(played.san)} ${CLS[c2].title}. Tente de novo.${mode.tries >= 1 ? ` Dica: mexa ${['o peão', 'o cavalo', 'o bispo', 'a torre', 'a dama', 'o rei'][['p', 'n', 'b', 'r', 'q', 'k'].indexOf(ex!.bestLine!.moves[0].piece)]}.` : ''}` }); }
    } catch { setMode({ ...mode, msg: 'O motor não respondeu. Tente de novo.' }); }
  };

  // ---------- Tamanhos ----------
  const panelW = nav.wide ? 400 : 0;
  const barW = 14;
  const boardSize = nav.wide
    ? Math.max(280, Math.min(nav.height - 150, nav.width - panelW - barW - 80))
    : Math.min(nav.width - barW - 22, 640);

  const clockOf = (color: 'w' | 'b') => { for (let k = Math.min(ply, N) - 1; k >= 0; k--) if (p.moves[k].color === color) return p.clocks[k]; return null; };
  const strip = (color: 'w' | 'b') => {
    const name = color === 'w' ? rec.white : rec.black; const elo = color === 'w' ? rec.whiteElo : rec.blackElo; const clk = clockOf(color);
    return (
      <Row style={{ justifyContent: 'space-between', paddingVertical: 6, width: boardSize + barW + 6 }}>
        <Row gap={8}>
          <View style={{ width: 22, height: 22, borderRadius: 5, backgroundColor: color === 'w' ? BRAND.white : BRAND.black, borderWidth: 1, borderColor: t.line }} />
          <T v="label" numberOfLines={1}>{name}{elo ? ` (${elo})` : ''}{side === color ? ', você' : ''}</T>
        </Row>
        {clk ? <View style={{ backgroundColor: t.surf2, borderRadius: 6, paddingHorizontal: 8, paddingVertical: 2 }}><Text style={{ fontFamily: F.bold, fontSize: 14, color: t.ink, fontVariant: ['tabular-nums'] }}>{clk}</Text></View> : null}
      </Row>
    );
  };

  // ---------- Treinador ----------
  let coach: React.ReactNode;
  if (!mv) {
    coach = <Coach headline="Vamos rever a partida" body={`${review.opening?.name ? `Abertura: ${review.opening.name}. ` : ''}Avance os lances com ▶. Nos seus erros eu explico o que aconteceu e você pode tentar achar o lance certo. Com o modo desafio ligado, você procura o lance antes de ver a explicação.`} />;
  } else if (mode.k === 'retry') {
    coach = (
      <Coach cls={mode.cls ?? null} headline={mode.solved ? 'Você encontrou!' : mode.challenge ? 'Desafio: ache um lance melhor' : 'Encontre o melhor lance'}
        body={mode.msg ?? (mode.challenge ? `Na partida você jogou ${pt(mv.san)} aqui e perdeu pontos. Antes de eu explicar: qual lance você jogaria? Arraste ou toque na peça.` : `Você joga de ${p.moves[i].color === 'w' ? 'brancas' : 'pretas'}. Arraste a peça ou toque nela e depois na casa de destino.`)} evalCp={null}>
        <Row gap={8} style={{ marginTop: 6, flexWrap: 'wrap' }}>
          {!mode.solved ? <Btn small kind="secondary" title="Mostrar a resposta" onPress={() => setMode({ k: 'best' })} /> : <Btn small kind="secondary" title="Ver continuação" onPress={() => setMode({ k: 'line', idx: 0 })} />}
          <Btn small kind="ghost" title={mode.challenge ? 'Ver o que aconteceu' : 'Voltar'} onPress={() => setMode({ k: 'normal' })} />
        </Row>
      </Coach>
    );
  } else if ((mode.k === 'best' || mode.k === 'line') && ex?.bestLine) {
    const k = mode.k === 'line' ? Math.min(mode.idx, ex.bestLine.sans.length - 1) : 0;
    coach = (
      <Coach cls="best" headline={`${pt(ex.bestSan!)} era o melhor`} evalCp={review.evals[i].cp}
        body={mode.k === 'line' ? `Continuação: ${numbered(ex.bestLine.sans.slice(0, k + 1), i)}` : `Continuação sugerida: ${numbered(ex.bestLine.sans.slice(0, 6), i)}`}>
        <Row gap={8} style={{ marginTop: 6, flexWrap: 'wrap' }}>
          {mode.k === 'line'
            ? <><Btn small kind="secondary" title="◀" onPress={() => setMode({ k: 'line', idx: Math.max(0, k - 1) })} /><Btn small kind="secondary" title="▶" onPress={() => setMode({ k: 'line', idx: Math.min(ex.bestLine!.sans.length - 1, k + 1) })} /></>
            : <Btn small kind="secondary" title="Ver continuação" onPress={() => setMode({ k: 'line', idx: 0 })} />}
          <Btn small kind="ghost" title="Voltar à partida" onPress={() => setMode({ k: 'normal' })} />
        </Row>
      </Coach>
    );
  } else if (ex) {
    const bad = BAD.includes(mv.cls);
    coach = (
      <Coach cls={mv.cls} headline={ex.headline} body={ex.body} evalCp={review.evals[ply].cp}>
        {(bad || ['good', 'excellent'].includes(mv.cls)) && ex.bestSan ? (
          <Row gap={8} style={{ marginTop: 6, flexWrap: 'wrap' }}>
            <Btn small kind="secondary" title="Melhor lance" onPress={() => setMode({ k: 'best' })} />
            {bad ? <Btn small kind="secondary" title="Tentar de novo" onPress={() => { setFlip(p.moves[i].color === 'b'); setMode({ k: 'retry', tries: 0 }); }} /> : null}
          </Row>
        ) : null}
        {!moverIsMe && bad ? <T v="small" muted style={{ marginTop: 4 }}>Erro do adversário: veja se você aproveitou no lance seguinte.</T> : null}
      </Coach>
    );
  }

  // ---------- Lista de lances ----------
  const moveList = (
    <ScrollView ref={listRef} horizontal={!nav.wide} showsHorizontalScrollIndicator={false} style={nav.wide ? { flex: 1 } : { flexGrow: 0 }}
      contentContainerStyle={nav.wide ? { flexDirection: 'row', flexWrap: 'wrap' } : { gap: 4, paddingVertical: 4, alignItems: 'center' }}>
      {review.moves.map((m, k) => {
        const on = ply === k + 1; const showIcon = NOTABLE.includes(m.cls) || m.cls === 'best';
        const btn = (
          <Pressable key={k} onLayout={e => { chipX.current[k + 1] = e.nativeEvent.layout.x; }} onPress={() => setPly(k + 1)} style={[{ flexDirection: 'row', alignItems: 'center', gap: 5, borderRadius: 8, paddingHorizontal: 8, minHeight: 34, backgroundColor: on ? t.ink : nav.wide ? 'transparent' : t.surf }, nav.wide && { width: '42%' }]}>
            {NOTABLE.includes(m.cls) ? <ClassIcon cls={m.cls} size={16} /> : null}
            <Text style={{ fontFamily: F.semi, fontSize: 15, color: on ? t.bg : t.ink }}>{pt(m.san)}</Text>
          </Pressable>
        );
        return m.color === 'w'
          ? <React.Fragment key={k}><Text style={[{ fontFamily: F.med, fontSize: 13, color: t.mute }, nav.wide ? { width: '16%', paddingVertical: 8 } : { marginLeft: 4 }]}>{Math.floor(k / 2) + 1}.</Text>{btn}</React.Fragment>
          : btn;
      })}
    </ScrollView>
  );

  const controls = (
    <View style={{ gap: 8 }}>
      {side ? (
        <Row gap={16} style={{ flexWrap: 'wrap' }}>
          {([[mineOnly, () => setMineOnly(x => !x), `Só os meus erros (${key.length})`], [settings.challenge, () => { asked.current.clear(); setSettings({ challenge: !settings.challenge }); }, 'Modo desafio']] as const).map(([on, fn, label]) => (
            <Pressable key={label} onPress={fn} style={{ flexDirection: 'row', alignItems: 'center', gap: 8, minHeight: 34 }}>
              <View style={{ width: 20, height: 20, borderRadius: 5, borderWidth: 2, borderColor: on ? t.primary : t.mute, backgroundColor: on ? t.primary : 'transparent' }} />
              <T v="label">{label}</T>
            </Pressable>
          ))}
        </Row>
      ) : null}
      <Row gap={8}>
        {([['first', 'first'], ['prev', -1], ['next', 1], ['last', 'last']] as const).map(([ic, d]) => (
          <Pressable key={ic} accessibilityLabel={ic} onPress={() => go(d as any)} style={({ pressed }) => ({ flex: 1, height: 48, borderRadius: 12, backgroundColor: ic === 'next' ? t.primary : t.surf2, alignItems: 'center', justifyContent: 'center', opacity: pressed ? 0.8 : 1 })}>
            <NavIcon d={ICONS[ic]} color={ic === 'next' ? t.primaryInk : t.ink} />
          </Pressable>
        ))}
        <Pressable accessibilityLabel="Virar tabuleiro" onPress={() => setFlip(f => !f)} style={{ width: 48, height: 48, borderRadius: 12, backgroundColor: t.surf2, alignItems: 'center', justifyContent: 'center' }}><NavIcon d={ICONS.flip} color={t.ink} /></Pressable>
      </Row>
    </View>
  );

  const boardBlock = (
    <View style={{ alignItems: 'center' }}>
      {strip(flip ? 'w' : 'b')}
      <Row gap={6} style={{ alignItems: 'flex-start' }}>
        <EvalBar cp={evalCp} height={boardSize} width={barW} flip={flip} />
        <View style={{ borderRadius: 6, overflow: 'hidden' }}>
          <Board fen={fen} size={boardSize} flip={flip} last={last} arrows={arrows} badge={badge} movable={movable} onMove={tryMove} />
        </View>
      </Row>
      {strip(flip ? 'b' : 'w')}
    </View>
  );

  if (nav.wide) {
    return (
      <View style={{ flex: 1, backgroundColor: t.bg }}>
        <Header title={`${rec.white} × ${rec.black}`} onBack={nav.pop} />
        <View style={{ flex: 1, flexDirection: 'row', gap: 24, paddingHorizontal: 24, paddingBottom: 16 }}>
          <View style={{ flex: 1, alignItems: 'center' }}>{boardBlock}</View>
          <View style={{ width: panelW, gap: 12 }}>
            {coach}
            <View style={{ flex: 1, backgroundColor: t.surf, borderRadius: 16, padding: 10, minHeight: 120 }}>{moveList}</View>
            <EvalGraph review={review} ply={ply} onSeek={setPly} height={80} side={side} />
            {controls}
          </View>
        </View>
      </View>
    );
  }
  return (
    <View style={{ flex: 1, backgroundColor: t.bg }}>
      <Header title={`${moveNo(Math.max(0, i))} ${mv ? pt(mv.san) : 'Início'}`} onBack={nav.pop} right={<T v="small" muted style={{ marginRight: 12 }}>{ply}/{N}</T>} />
      <ScrollView style={{ flex: 1 }} contentContainerStyle={{ paddingHorizontal: 8, paddingBottom: 12, gap: 10 }}>
        {boardBlock}
        <View style={{ paddingHorizontal: 4, gap: 10 }}>
          {moveList}
          {coach}
          <EvalGraph review={review} ply={ply} onSeek={setPly} height={70} side={side} />
        </View>
      </ScrollView>
      <View style={{ paddingHorizontal: 12, paddingTop: 8, paddingBottom: 10, borderTopWidth: 1, borderTopColor: t.line, backgroundColor: t.bg }}>{controls}</View>
    </View>
  );
}
