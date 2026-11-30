import React, { useMemo, useState } from 'react';
import { View } from 'react-native';
import { moveNo, numbered, pt, pvSan, uciOf } from '../chess/core';
import { parseGame, sideOf } from '../chess/game';
import { Judgement, judgeMove } from '../chess/judge';
import { PosEval, buildReview } from '../chess/review';
import Board, { Arrow } from '../components/Board';
import Coach from '../components/Coach';
import { useNav } from '../nav';
import { useLog } from '../progress';
import { useStore } from '../store';
import { CLS, Cls } from '../theme';
import { Btn, Card, Row, T } from '../ui';

/** Repetição espaçada: acertou de primeira, o erro volta mais tarde (1, 3, 7 dias); errou, volta amanhã. */
export type SRec = { t: number; box: number };
export const norm = (v: SRec | number | undefined): SRec | null => (v == null ? null : typeof v === 'number' ? { t: v, box: 1 } : v);
const DAYS = [0, 1, 3, 7];
export const isDue = (r: SRec | null, now: number) => !r || (r.box < 4 && now - r.t >= DAYS[r.box] * 864e5);

export type Puzzle = { key: string; fen: string; before: PosEval; played: string; playedCls: Cls; color: 'w' | 'b'; ply: number; gameId: string };

export function usePuzzles(): Puzzle[] {
  const { games, settings, getAnalysis, analysisVersion } = useStore();
  return useMemo(() => {
    const out: Puzzle[] = [];
    for (const g of games) {
      const side = sideOf(g, settings.user); const an = getAnalysis(g.id); if (!side || !an) continue;
      const p = parseGame(g); if (!p) continue;
      const r = buildReview(p, an);
      r.moves.forEach((m, i) => {
        if (m.color !== side || !['mistake', 'blunder', 'miss'].includes(m.cls) || !r.evals[i].best) return;
        out.push({ key: g.id + ':' + i, fen: p.fens[i], before: r.evals[i], played: m.san, playedCls: m.cls, color: m.color, ply: i, gameId: g.id });
      });
    }
    return out;
  }, [games, settings.user, analysisVersion]);
}

type St =
  | { k: 'solve'; hint: number; tries: number }
  | { k: 'checking'; hint: number; tries: number }
  | { k: 'wrong'; j: Judgement; hint: number; tries: number }
  | { k: 'solved'; j: Judgement | null; fen: string; last: { from: string; to: string }; san: string; tries: number };

export default function Puzzles() {
  const nav = useNav(); const { getJSON, setJSON } = useStore(); const log = useLog();
  const list = usePuzzles();
  const solved = getJSON<Record<string, SRec | number>>('solved', {});
  const now = Date.now();
  const recOf = (k: string) => norm(solved[k]);
  const pending = list.filter(p => isDue(recOf(p.key), now));
  const fresh = pending.filter(p => !recOf(p.key)).length;
  const mastered = list.filter(p => (recOf(p.key)?.box ?? 0) >= 4).length;
  const [curKey, setCurKey] = useState<string | null>(null);
  const [idx, setIdx] = useState(0);
  const [st, setSt] = useState<St>({ k: 'solve', hint: 0, tries: 0 });
  const pz = (curKey ? list.find(p => p.key === curKey) : null) ?? pending[idx % Math.max(1, pending.length)] ?? null;
  const size = nav.wide ? Math.min(nav.height - 200, 540) : Math.min(nav.width - 16, 560);

  if (!list.length) return <Card><T muted>Aqui aparecem as posições em que você errou nas suas partidas analisadas. Busque suas partidas do chess.com na aba Revisar e analise algumas: cada erro seu vira um exercício aqui, e eles voltam em 1, 3 e 7 dias até você fixar.</T></Card>;
  if (!pz) return <Card style={{ gap: 10 }}><T v="strong">Nada para revisar hoje.</T><T muted>{mastered} de {list.length} erros já estão fixados. Os outros voltam nos próximos dias (depois de 1, 3 e 7 dias). Analise mais partidas para ganhar exercícios novos.</T><Btn kind="secondary" small title="Treinar todos agora" onPress={() => setJSON('solved', {})} /></Card>;

  const best = pz.before.best!;
  const bestSan = pvSan(pz.fen, [best]).sans[0] ?? best;
  const sideName = pz.color === 'w' ? 'brancas' : 'pretas';

  const onMove = async (m: { from: string; to: string; promotion?: string }) => {
    if (st.k !== 'solve') return;
    const tries = st.tries + 1;
    setSt({ k: 'checking', hint: st.hint, tries });
    const j = await judgeMove(pz.fen, m, { ply: pz.ply, before: pz.before, depth: 14 }).catch(() => null);
    if (!j) { setSt({ k: 'solve', hint: st.hint, tries }); return; }
    const ok = uciOf(j.move) === best || j.loss < 0.03;
    log({ puzzles: 1, puzzlesOk: ok ? 1 : 0 });
    if (ok) {
      setSt({ k: 'solved', j, fen: j.move.after, last: j.move, san: j.move.san, tries });
      const firstTry = tries === 1 && st.hint === 0;
      setJSON('solved', { ...solved, [pz.key]: { t: Date.now(), box: firstTry ? (recOf(pz.key)?.box ?? 0) + 1 : 1 } });
      setCurKey(pz.key);
    } else setSt({ k: 'wrong', j, hint: st.hint, tries });
  };
  const next = () => { const nx = pending.find(p => p.key !== pz.key); setCurKey(nx ? nx.key : null); setIdx(i => i + 1); setSt({ k: 'solve', hint: 0, tries: 0 }); };
  const showSolution = () => {
    const line = pvSan(pz.fen, pz.before.pv, 6);
    setSt({ k: 'solved', j: null, fen: line.fens[0], last: line.moves[0], san: line.sans[0], tries: (st as any).tries ?? 0 });
    setCurKey(pz.key); setJSON('solved', { ...solved, [pz.key]: { t: Date.now(), box: 1 } });
  };

  // Tabuleiro
  let fen = pz.fen; let last: { from: string; to: string } | null = null; let arrows: Arrow[] = []; let highlight: string[] = [];
  let badge: { square: string; cls: Cls } | null = null; let movable: 'w' | 'b' | null = null;
  if (st.k === 'solve' || st.k === 'checking') {
    movable = st.k === 'solve' ? pz.color : null;
    if (st.hint >= 1) highlight = [best.slice(0, 2)];
    if (st.hint >= 2) arrows = [{ from: best.slice(0, 2), to: best.slice(2, 4) }];
  } else if (st.k === 'wrong') {
    fen = st.j.move.after; last = st.j.move; badge = { square: st.j.move.to, cls: st.j.cls };
    const r = st.j.after.best; if (r) arrows = [{ from: r.slice(0, 2), to: r.slice(2, 4), color: 'rgba(255,93,108,0.9)' }];
  } else if (st.k === 'solved') {
    fen = st.fen; last = st.last; badge = { square: st.last.to, cls: st.j?.cls === 'great' ? 'great' : 'best' };
  }

  // Treinador
  let coach: React.ReactNode;
  if (st.k === 'solve' || st.k === 'checking') {
    coach = (
      <Coach headline={`Encontre o melhor lance das ${sideName}`}
        body={st.k === 'checking' ? 'Conferindo seu lance com o motor…' : `Na partida você jogou ${moveNo(pz.ply)} ${pt(pz.played)}, ${CLS[pz.playedCls].title.replace(/^é /, '').replace('deixa', 'que deixou')}. ${st.hint === 0 ? 'Procure capturas, xeques e ameaças.' : st.hint === 1 ? 'Dica: a peça destacada é a que deve se mover.' : 'A seta mostra o lance. Jogue-o no tabuleiro.'}`}>
        <Row gap={8} style={{ marginTop: 6, flexWrap: 'wrap' }}>
          {st.hint < 2 ? <Btn small kind="secondary" title={st.hint === 0 ? 'Dica' : 'Mais uma dica'} onPress={() => setSt({ ...st, k: 'solve', hint: st.hint + 1 })} /> : null}
          <Btn small kind="ghost" title="Ver solução" onPress={showSolution} />
        </Row>
      </Coach>
    );
  } else if (st.k === 'wrong') {
    const reply = st.j.ex.replyLine;
    coach = (
      <Coach cls={st.j.cls} headline={st.j.ex.headline}
        body={`${st.j.ex.body.replace(/ O melhor era [^.]+\./, '')}${reply?.sans.length ? `\nResposta do adversário (seta vermelha): ${numbered(reply.sans.slice(0, 3), pz.ply + 1)}.` : ''}`}>
        <Row gap={8} style={{ marginTop: 6, flexWrap: 'wrap' }}>
          <Btn small title="Tentar de novo" onPress={() => setSt({ k: 'solve', hint: Math.min(2, st.hint + (st.tries >= 2 ? 1 : 0)), tries: st.tries })} />
          <Btn small kind="ghost" title="Ver solução" onPress={showSolution} />
        </Row>
      </Coach>
    );
  } else {
    const line = pvSan(pz.fen, pz.before.pv, 6);
    const why = st.j && st.j.ex.body && st.j.cls !== 'best' ? st.j.ex.body : '';
    coach = (
      <Coach cls={st.j ? (st.j.cls === 'great' ? 'great' : 'best') : 'best'} headline={st.j ? (st.tries === 1 ? 'Acertou de primeira!' : 'Resolvido!') : `A solução é ${pt(bestSan)}`}
        body={`${st.j && uciOf(st.j.move) !== best ? `${pt(st.san)} também funciona. O motor prefere ${pt(bestSan)}. ` : ''}Continuação: ${numbered(line.sans, pz.ply)}.${why ? ' ' + why : ''}`}>
        <Row gap={8} style={{ marginTop: 6, flexWrap: 'wrap' }}>
          <Btn small title="Próximo exercício" onPress={next} />
          <Btn small kind="ghost" title="Ver na partida" onPress={() => nav.push({ name: 'review', id: pz.gameId, ply: pz.ply + 1 })} />
        </Row>
      </Coach>
    );
  }

  return (
    <View style={{ gap: 12, flexDirection: nav.wide ? 'row' : 'column', alignItems: nav.wide ? 'flex-start' : 'stretch' }}>
      <View style={{ alignSelf: 'center', borderRadius: 8, overflow: 'hidden' }}>
        <Board fen={fen} size={size} flip={pz.color === 'b'} last={last} movable={movable} onMove={onMove} arrows={arrows} highlight={highlight} badge={badge} />
      </View>
      <View style={{ flex: 1, gap: 10 }}>
        {coach}
        <T v="small" muted style={{ paddingHorizontal: 4 }}>Para hoje: {pending.length} ({fresh} novo{fresh === 1 ? '' : 's'}, {pending.length - fresh} para revisar). Fixados: {mastered} de {list.length}. Vez das {sideName}.</T>
        {st.k === 'solve' ? <Btn small kind="ghost" title="Pular este" onPress={next} style={{ alignSelf: 'flex-start' }} /> : null}
      </View>
    </View>
  );
}
