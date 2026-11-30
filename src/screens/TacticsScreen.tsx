import { Chess, Move } from 'chess.js';
import React, { useEffect, useRef, useState } from 'react';
import { Linking, Pressable, ScrollView, Text, View } from 'react-native';
import { numbered, pt, uciOf } from '../chess/core';
import { Judgement, judgeMove } from '../chess/judge';
import Board, { Arrow } from '../components/Board';
import Coach from '../components/Coach';
import { useNav } from '../nav';
import { PlanState, THEMES, WEEKS, themeLabel } from '../plan';
import { useLog } from '../progress';
import { useStore } from '../store';
import { recordTactic, useWeakThemes } from '../weak';
import { BRAND, F, useTheme } from '../theme';
import { Btn, Row, Segmented, T } from '../ui';

export type Pz = { id: string; rating: number; themes: string[]; fen: string; color: 'w' | 'b'; solution: string[]; last: Move | null; ply: number };
type Diff = 'easier' | 'normal' | 'harder';
export type AnyDiff = 'easiest' | Diff | 'hardest';
type St =
  | { k: 'loading' } | { k: 'error'; msg: string }
  | { k: 'solve'; fen: string; step: number; last: Move | null; hint: number; errors: number }
  | { k: 'checking'; fen: string; step: number; last: Move | null; hint: number; errors: number }
  | { k: 'wrong'; fen: string; step: number; last: Move | null; hint: number; errors: number; j: Judgement | null; played: string }
  | { k: 'done'; fen: string; last: Move | null; ok: boolean; errors: number; shown: boolean };

const EXTRA: Record<string, string> = { crushing: 'vantagem decisiva', advantage: 'ganha vantagem', short: 'curto', long: 'longo', veryLong: 'muito longo', oneMove: 'um lance', middlegame: 'meio-jogo', master: 'partida de mestre', mate: 'mate', equality: 'salva o empate', kingsideAttack: 'ataque ao rei', exposedKing: 'rei exposto', rookEndgame: 'final de torres', pawnEndgame: 'final de peões', queenEndgame: 'final de damas', bishopEndgame: 'final de bispos', knightEndgame: 'final de cavalos', promotion: 'promoção', interference: 'interferência', intermezzo: 'lance intermediário', xRayAttack: 'raio X', zugzwang: 'zugzwang', capturingDefender: 'captura o defensor', clearance: 'liberação', doubleCheck: 'xeque duplo', smotheredMate: 'mate abafado', anastasiaMate: 'mate de Anastasia', arabianMate: 'mate árabe', hookMate: 'mate do gancho' };
export const themeName = (k: string) => themeLabel(k)?.toLowerCase() ?? EXTRA[k] ?? null;

export async function fetchPuzzle(theme: string, diff: AnyDiff): Promise<Pz> {
  const r = await fetch(`https://lichess.org/api/puzzle/next?angle=${encodeURIComponent(theme)}&difficulty=${diff}`, { headers: { Accept: 'application/json' } });
  if (!r.ok) throw new Error('lichess ' + r.status);
  const j = await r.json();
  const toks: string[] = j.game.pgn.split(/\s+/).filter(Boolean);
  const sol: string[] = j.puzzle.solution;
  for (const drop of [0, 1]) {
    const c = new Chess(); let last: Move | null = null; let ok = true;
    for (const t of toks.slice(0, toks.length - drop)) { try { last = c.move(t); } catch { ok = false; break; } }
    if (!ok) continue;
    try { new Chess(c.fen()).move({ from: sol[0].slice(0, 2), to: sol[0].slice(2, 4), promotion: sol[0][4] }); } catch { continue; }
    return { id: j.puzzle.id, rating: j.puzzle.rating, themes: j.puzzle.themes || [], fen: c.fen(), color: c.turn(), solution: sol, last, ply: toks.length - drop };
  }
  throw new Error('posição inválida');
}

export default function Tactics() {
  const t = useTheme(); const nav = useNav(); const log = useLog();
  const { getJSON, setJSON } = useStore();
  const plan = getJSON<PlanState | null>('plan', null);
  const week = WEEKS[Math.min(4, plan?.week ?? 1) - 1];
  const [theme, setTheme] = useState<string>(getJSON('tacticTheme', 'semana'));
  const [diff, setDiff] = useState<Diff>(getJSON('tacticDiff', 'normal'));
  const [pz, setPz] = useState<Pz | null>(null);
  const [st, setSt] = useState<St>({ k: 'loading' });
  const [session, setSession] = useState({ n: 0, ok: 0 });
  const next = useRef<Promise<Pz> | null>(null);
  const timer = useRef<any>(null);
  const size = nav.wide ? Math.min(nav.height - 230, 540) : Math.min(nav.width - 16, 560);

  const weak = useWeakThemes();
  const weakKeys = weak.slice(0, 3).map(w => w.key);
  const pickFrom = (ks: string[]) => ks[Math.floor(Math.random() * ks.length)];
  const pickTheme = () => (theme === 'semana' ? pickFrom(week.themes) : theme === 'fracos' ? pickFrom(weakKeys.length ? weakKeys : week.themes) : theme);
  const load = async (useNext = true) => {
    clearTimeout(timer.current);
    setSt({ k: 'loading' });
    try {
      const p = await (useNext && next.current ? next.current : fetchPuzzle(pickTheme(), diff));
      next.current = fetchPuzzle(pickTheme(), diff); next.current.catch(() => { next.current = null; });
      setPz(p); setSt({ k: 'solve', fen: p.fen, step: 0, last: p.last, hint: 0, errors: 0 });
    } catch { setSt({ k: 'error', msg: 'Não consegui buscar exercícios no Lichess. Confira a internet e tente de novo.' }); }
  };
  useEffect(() => { next.current = null; load(false); setJSON('tacticTheme', theme); setJSON('tacticDiff', diff); }, [theme, diff]);
  useEffect(() => () => clearTimeout(timer.current), []);

  const finish = (fen: string, last: Move | null, ok: boolean, errors: number, shown: boolean) => {
    setSt({ k: 'done', fen, last, ok, errors, shown });
    setSession(s => ({ n: s.n + 1, ok: s.ok + (ok ? 1 : 0) }));
    log({ tactics: 1, tacticsOk: ok ? 1 : 0 });
    if (pz) setJSON('tacticStats', recordTactic(getJSON('tacticStats', {}), pz.themes, ok));
  };

  const onMove = async (m: { from: string; to: string; promotion?: string }) => {
    if (!pz || st.k !== 'solve') return;
    const c = new Chess(st.fen); let mv: Move;
    try { mv = c.move(m as any); } catch { return; }
    const expected = pz.solution[st.step];
    const lastStep = st.step >= pz.solution.length - 1;
    const correct = uciOf(mv) === expected || (lastStep && c.isCheckmate());
    if (correct) {
      const step = st.step + 1;
      if (step >= pz.solution.length) { finish(c.fen(), mv, st.errors === 0 && st.hint === 0, st.errors, false); return; }
      setSt({ ...st, k: 'solve', fen: c.fen(), last: mv, step, hint: 0 });
      timer.current = setTimeout(() => {
        const r = pz.solution[step]; const c2 = new Chess(c.fen());
        const rm = c2.move({ from: r.slice(0, 2), to: r.slice(2, 4), promotion: r[4] });
        const s2 = step + 1;
        if (s2 >= pz.solution.length) finish(c2.fen(), rm, st.errors === 0 && st.hint === 0, st.errors, false);
        else setSt(s => (s.k === 'solve' ? { ...s, fen: c2.fen(), last: rm, step: s2 } : s));
      }, 380);
      return;
    }
    const base = { fen: st.fen, step: st.step, last: st.last, hint: st.hint, errors: st.errors + 1 };
    setSt({ k: 'checking', ...base });
    const j = await judgeMove(st.fen, m, { ply: pz.ply + st.step, depth: 12 }).catch(() => null);
    setSt({ k: 'wrong', ...base, j, played: mv.san });
  };

  const showSolution = () => {
    if (!pz || st.k === 'done' || st.k === 'loading' || st.k === 'error') return;
    const c = new Chess(st.fen); let last: Move | null = st.last;
    for (const u of pz.solution.slice(st.step)) last = c.move({ from: u.slice(0, 2), to: u.slice(2, 4), promotion: u[4] });
    finish(c.fen(), last, false, st.errors, true);
  };

  // ---------- Tabuleiro ----------
  let fen = pz?.fen ?? new Chess().fen(); let last: Move | null = null; let arrows: Arrow[] = []; let highlight: string[] = []; let movable: 'w' | 'b' | null = null; let badge: any = null;
  if (pz && (st.k === 'solve' || st.k === 'checking')) {
    fen = st.fen; last = st.last; movable = st.k === 'solve' ? pz.color : null;
    const e = pz.solution[st.step];
    if (st.hint >= 1) highlight = [e.slice(0, 2)];
    if (st.hint >= 2) arrows = [{ from: e.slice(0, 2), to: e.slice(2, 4) }];
  } else if (pz && st.k === 'wrong') {
    fen = st.fen; last = st.last;
    if (st.j) { fen = st.j.move.after; last = st.j.move; badge = { square: st.j.move.to, cls: st.j.cls }; const r = st.j.after.best; if (r) arrows = [{ from: r.slice(0, 2), to: r.slice(2, 4), color: BRAND.refute }]; }
  } else if (pz && st.k === 'done') { fen = st.fen; last = st.last; badge = last ? { square: last.to, cls: st.ok ? 'best' : 'good' } : null; }

  // ---------- Treinador ----------
  const side = pz?.color === 'b' ? 'pretas' : 'brancas';
  const tags = pz ? pz.themes.map(themeName).filter(Boolean).slice(0, 4).join(', ') : '';
  let coach: React.ReactNode = null;
  if (st.k === 'loading') coach = <Coach headline="Buscando um exercício…" body="Exercícios do banco aberto do Lichess, escolhidos pelo tema e pela dificuldade." />;
  else if (st.k === 'error') coach = <Coach headline="Sem conexão com o Lichess" body={st.msg}><Btn small title="Tentar de novo" onPress={() => load(false)} style={{ alignSelf: 'flex-start', marginTop: 6 }} /></Coach>;
  else if (pz && (st.k === 'solve' || st.k === 'checking')) {
    coach = (
      <Coach headline={st.step === 0 ? `Vez das ${side}: encontre o melhor lance` : 'Boa! Continue a sequência'}
        body={st.k === 'checking' ? 'Conferindo seu lance com o motor…' : st.hint === 0 ? 'Antes de mexer: quais xeques, capturas e ameaças existem aqui?' : st.hint === 1 ? 'Dica: a peça destacada é a que deve se mover.' : 'A seta mostra o lance. Jogue-o no tabuleiro.'}>
        <Row gap={8} style={{ marginTop: 6, flexWrap: 'wrap' }}>
          {st.hint < 2 ? <Btn small kind="secondary" title={st.hint ? 'Mais uma dica' : 'Dica'} onPress={() => setSt({ ...st, k: 'solve', hint: st.hint + 1 })} /> : null}
          <Btn small kind="ghost" title="Ver solução" onPress={showSolution} />
        </Row>
      </Coach>
    );
  } else if (pz && st.k === 'wrong') {
    const reply = st.j?.ex.replyLine;
    coach = (
      <Coach cls={st.j?.cls ?? 'mistake'} headline={st.j ? st.j.ex.headline : `${pt(st.played)} não resolve`}
        body={st.j ? `${st.j.ex.body.replace(/ O melhor era [^.]+\./, '')}${reply?.sans.length ? `\nResposta do adversário (seta vermelha): ${numbered(reply.sans.slice(0, 3), pz.ply + st.step + 1)}.` : ''}` : 'Esse lance não é o da solução.'}>
        <Row gap={8} style={{ marginTop: 6, flexWrap: 'wrap' }}>
          <Btn small title="Tentar de novo" onPress={() => setSt({ k: 'solve', fen: st.fen, step: st.step, last: st.last, hint: st.errors >= 2 ? Math.max(st.hint, 1) : st.hint, errors: st.errors })} />
          <Btn small kind="ghost" title="Ver solução" onPress={showSolution} />
        </Row>
      </Coach>
    );
  } else if (pz && st.k === 'done') {
    const c = new Chess(pz.fen); const sans: string[] = [];
    for (const u of pz.solution) { try { sans.push(c.move({ from: u.slice(0, 2), to: u.slice(2, 4), promotion: u[4] }).san); } catch { break; } }
    coach = (
      <Coach cls={st.ok ? 'best' : st.shown ? 'inaccuracy' : 'good'} headline={st.ok ? 'Resolvido de primeira!' : st.shown ? 'Essa era a solução' : `Resolvido com ${st.errors} erro${st.errors === 1 ? '' : 's'}`}
        body={`Solução: ${numbered(sans, pz.ply)}.${tags ? ` Temas: ${tags}.` : ''}`}>
        <Row gap={8} style={{ marginTop: 6, flexWrap: 'wrap' }}>
          <Btn small title="Próximo exercício" onPress={() => load(true)} />
          <Btn small kind="ghost" title="Ver no Lichess" onPress={() => Linking.openURL(`https://lichess.org/training/${pz.id}`)} />
        </Row>
      </Coach>
    );
  }

  const controls = (
    <View style={{ gap: 10 }}>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 6 }}>
        {[{ key: 'semana', label: `Tema da semana ${plan?.week ?? 1}` }, { key: 'fracos', label: 'Meus pontos fracos' }, ...THEMES].map(o => {
          const on = theme === o.key;
          return <Pressable key={o.key} onPress={() => setTheme(o.key)} style={{ paddingHorizontal: 12, minHeight: 38, justifyContent: 'center', borderRadius: 10, backgroundColor: on ? t.primary : t.surf }}>
            <Text style={{ fontFamily: F.semi, fontSize: 14, color: on ? t.primaryInk : t.ink }}>{o.label}</Text></Pressable>;
        })}
      </ScrollView>
      {theme === 'fracos' ? <T v="small" muted>{weakKeys.length ? `Treinando o que você mais erra: ${weak.slice(0, 3).map(w => w.label.toLowerCase()).join(', ').replace(/, ([^,]*)$/, ' e $1')}.` : 'Ainda não sei seus pontos fracos. Por enquanto vão os temas da semana; conforme você resolve exercícios e analisa partidas, eu ajusto.'}</T> : null}
      <Segmented value={diff} onChange={setDiff} options={[{ key: 'easier', label: 'Fácil' }, { key: 'normal', label: 'Normal' }, { key: 'harder', label: 'Difícil' }]} />
    </View>
  );
  const meta = (
    <Row style={{ justifyContent: 'space-between' }}>
      <T v="small" muted>{pz ? `Nível do exercício: ${pz.rating}` : ' '}</T>
      <T v="small" muted>Hoje nesta sessão: {session.ok}/{session.n} de primeira</T>
    </Row>
  );
  const best = getJSON<number>('rushBest', 0);
  return (
    <View style={{ gap: 12 }}>
      <Pressable onPress={() => nav.push({ name: 'rush' })} style={({ pressed }) => ({ opacity: pressed ? 0.85 : 1, backgroundColor: t.primary, borderRadius: 14, paddingHorizontal: 16, paddingVertical: 12, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 })}>
        <View style={{ flex: 1 }}>
          <Text style={{ fontFamily: F.display, fontSize: 17, color: t.primaryInk }}>Corrida de 3 minutos</Text>
          <Text style={{ fontFamily: F.body, fontSize: 13, color: t.primaryInk }}>Resolva o máximo que conseguir. 3 erros e acaba.</Text>
        </View>
        <Text style={{ fontFamily: F.bold, fontSize: 14, color: t.primaryInk }}>{best ? `Recorde: ${best}` : 'Começar'}</Text>
      </Pressable>
      {controls}
      <View style={{ gap: 12, flexDirection: nav.wide ? 'row' : 'column', alignItems: nav.wide ? 'flex-start' : 'stretch' }}>
        <View style={{ alignSelf: 'center', borderRadius: 8, overflow: 'hidden', opacity: st.k === 'loading' ? 0.55 : 1 }}>
          <Board fen={fen} size={size} flip={pz?.color === 'b'} last={last} movable={movable} onMove={onMove} arrows={arrows} highlight={highlight} badge={badge} />
        </View>
        <View style={{ flex: 1, gap: 10 }}>{meta}{coach}<T v="small" muted>Exercícios do banco aberto do Lichess (licença CC0).</T></View>
      </View>
    </View>
  );
}
