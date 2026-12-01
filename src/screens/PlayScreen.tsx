import { Chess, Move } from 'chess.js';
import React, { useMemo, useRef, useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { numbered, pt, uciOf } from '../chess/core';
import { evaluate, within } from '../chess/engine';
import { quickMove } from '../chess/quick';
import { recFromPgn } from '../chess/game';
import { Judgement, evalPos, judgeMove } from '../chess/judge';
import { lessonById, mainLine } from '../chess/lessons';
import { PosEval } from '../chess/review';
import Board, { Arrow } from '../components/Board';
import Coach, { CoachAvatar } from '../components/Coach';
import { LESSONS } from '../data/lessons';
import { useNav } from '../nav';
import { BotResult, useLog } from '../progress';
import { useStore } from '../store';
import { F, useTheme, BRAND } from '../theme';
import { Btn, Card, Row, Screen, Section, Segmented, T } from '../ui';

export const LEVELS = [
  { n: 1, name: 'Iniciante', elo: '≈ 800', skill: 0, depth: 1 },
  { n: 2, name: 'Casual', elo: '≈ 1100', skill: 2, depth: 3 },
  { n: 3, name: 'Clube', elo: '≈ 1400', skill: 6, depth: 5 },
  { n: 4, name: 'Forte', elo: '≈ 1700', skill: 10, depth: 8 },
  { n: 5, name: 'Expert', elo: '≈ 2000', skill: 15, depth: 11 },
  { n: 6, name: 'Mestre', elo: '2400+', skill: 20, depth: 14 },
];

type Feedback =
  | { k: 'judge'; j: Judgement; ply: number; paused: boolean; hide?: boolean }
  | { k: 'book'; text: string; ok: boolean; paused: boolean }
  | { k: 'info'; text: string };
type Game = { sans: string[]; you: 'w' | 'b'; level: number; lessonId: string | null; coach: boolean; challenge?: boolean; over: string | null; savedId?: string; blunders?: number };

function build(sans: string[]) { const c = new Chess(); const moves: Move[] = []; for (const s of sans) moves.push(c.move(s)); return { c, moves }; }

export default function PlayScreen() {
  const t = useTheme(); const nav = useNav(); const log = useLog();
  const { settings, addGames, getJSON, setJSON } = useStore();
  const [level, setLevel] = useState<number>(getJSON('botLevel', 3));
  const [color, setColor] = useState<'w' | 'b' | 'r'>('w');
  const [lessonId, setLessonId] = useState<string | null>(null);
  const [coachMode, setCoachMode] = useState<'on' | 'challenge' | 'off'>(getJSON('coachMode', 'on'));
  const coachOn = coachMode !== 'off';
  const [g, setG] = useState<Game | null>(null);
  const [fb, setFb] = useState<Feedback | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [hint, setHint] = useState<string | null>(null);
  const [flip, setFlip] = useState(false);
  const gen = useRef(0);
  const pre = useRef<{ fen: string; p: Promise<PosEval> } | null>(null);
  const gRef = useRef<Game | null>(null); gRef.current = g;

  const { c, moves } = useMemo(() => build(g?.sans ?? []), [g?.sans]);
  const lv = LEVELS[(g?.level ?? level) - 1];
  const line = g?.lessonId ? mainLine(lessonById(g.lessonId)!) : null;
  const inBook = (sans: string[]) => !!line && sans.length < line.sans.length && sans.every((s, k) => s === line.sans[k]);

  const finish = (game: Game, sans: string[]) => {
    const { c: cc } = build(sans);
    if (!cc.isGameOver() && !game.over) return game;
    let over = game.over;
    if (!over) over = cc.isCheckmate() ? (cc.turn() === game.you ? 'Você perdeu por xeque-mate.' : 'Xeque-mate! Você venceu.') : 'Empate.';
    const result: BotResult['result'] = over.includes('venceu') ? 'win' : over.includes('perdeu') || over.includes('desistiu') ? 'loss' : 'draw';
    const youName = settings.user || 'Você'; const botName = `Bot ${LEVELS[game.level - 1].name}`;
    cc.setHeader('Event', 'Treino contra o bot'); cc.setHeader('Date', new Date().toISOString().slice(0, 10).replace(/-/g, '.'));
    cc.setHeader('White', game.you === 'w' ? youName : botName); cc.setHeader('Black', game.you === 'b' ? youName : botName);
    cc.setHeader('Result', result === 'draw' ? '1/2-1/2' : (result === 'win') === (game.you === 'w') ? '1-0' : '0-1');
    const id = 'bot-' + Date.now();
    const rec = sans.length >= 2 ? recFromPgn(cc.pgn(), 'bot', { id, endTime: Math.floor(Date.now() / 1000) }) : null;
    if (rec) addGames([rec]);
    const hist = getJSON<BotResult[]>('bot', []);
    const blunders = Math.max(gRef.current?.blunders ?? 0, game.blunders ?? 0);
    setJSON('bot', [...hist, { at: Date.now(), level: game.level, result, color: game.you, coach: game.coach, blunders, moves: Math.ceil(sans.length / 2) }].slice(-300));
    log({ botGames: 1 });
    return { ...game, over, savedId: rec ? id : undefined };
  };

  const prefetch = (fen: string) => { pre.current = { fen, p: evalPos(fen, 12, 2) }; pre.current.p.catch(() => {}); };

  const botMove = async (game: Game, sans: string[]) => {
    const my = gen.current;
    const { c: cc } = build(sans);
    if (cc.isGameOver() || game.over) return;
    setBusy('O bot está pensando…');
    const started = Date.now();
    let san: string | null = null;
    if (inBookFor(game, sans)) san = mainLine(lessonById(game.lessonId!)!).sans[sans.length];
    else {
      const L = LEVELS[game.level - 1];
      try { const r = await within(evaluate(cc.fen(), L.depth, 1, L.skill, true), 7000); if (r?.best) { const m = new Chess(cc.fen()).move({ from: r.best.slice(0, 2), to: r.best.slice(2, 4), promotion: r.best[4] || undefined }); san = m.san; } } catch {}
    }
    await new Promise(r => setTimeout(r, Math.max(0, 450 - (Date.now() - started))));
    if (my !== gen.current) return;
    setBusy(null);
    // Se o motor não responder a tempo, o bot calcula sozinho (busca simples) para a partida não travar.
    if (!san) san = quickMove(cc.fen(), 1200);
    if (!san) return;
    const ns = [...sans, san];
    let ng: Game = { ...game, sans: ns };
    ng = finish(ng, ns);
    setG(ng);
    const { c: after } = build(ns);
    if (!ng.over && game.coach) prefetch(after.fen());
  };
  function inBookFor(game: Game, sans: string[]) {
    if (!game.lessonId) return false;
    const ln = mainLine(lessonById(game.lessonId)!);
    return sans.length < ln.sans.length && sans.every((s, k) => s === ln.sans[k]);
  }

  const start = () => {
    gen.current++;
    const L = lessonId ? lessonById(lessonId)! : null;
    const you: 'w' | 'b' = L ? L.cor : color === 'r' ? (Math.random() < 0.5 ? 'w' : 'b') : color;
    const game: Game = { sans: [], you, level, lessonId, coach: coachOn, challenge: coachMode === 'challenge', over: null };
    setJSON('coachMode', coachMode);
    setJSON('botLevel', level);
    setG(game); setFlip(you === 'b'); setHint(null);
    setFb(L ? { k: 'info', text: `Vamos jogar a ${L.nome}. Enquanto a partida seguir a lição, o bot responde com os lances da teoria e eu aviso se você sair da linha.` } : null);
    if (you === 'b') botMove(game, []); else if (coachOn) prefetch(new Chess().fen());
  };

  const onMove = async (m: { from: string; to: string; promotion?: string }) => {
    if (!g || g.over || busy) return;
    const my = ++gen.current;
    const fenBefore = c.fen(); const ply = g.sans.length;
    let mv: Move; try { mv = new Chess(fenBefore).move(m as any); } catch { return; }
    const ns = [...g.sans, mv.san];
    let ng: Game = finish({ ...g, sans: ns }, ns);
    setG(ng); setHint(null);
    if (ng.over) { setFb(null); return; }

    // Seguindo uma lição de abertura
    if (line && ply < line.sans.length && g.sans.every((s, k) => s === line.sans[k])) {
      if (mv.san === line.sans[ply]) { setFb({ k: 'book', ok: true, text: line.com[ply] || 'Lance da teoria.', paused: false }); botMove(ng, ns); return; }
      setFb({ k: 'book', ok: false, paused: true, text: `A lição joga ${pt(line.sans[ply])} aqui. ${line.com[ply] || ''}` });
      return;
    }
    if (!g.coach) { setFb(null); botMove(ng, ns); return; }
    setBusy('O treinador está analisando seu lance…');
    const before = pre.current?.fen === fenBefore ? (await within(pre.current.p, 5000)) ?? undefined : undefined;
    // O treinador tem no máximo 8 s; se o motor estiver lento, o bot joga sem o comentário.
    const j = await within(judgeMove(fenBefore, m, { ply, before, depth: 12 }), 8000);
    if (my !== gen.current) return;
    setBusy(null);
    if (!j) { botMove(ng, ns); return; }
    const paused = !j.good;
    if (j.cls === 'blunder') { ng = { ...ng, blunders: (ng.blunders ?? 0) + 1 }; setG(ng); gRef.current = ng; }
    setFb({ k: 'judge', j, ply, paused, hide: paused && !!g.challenge });
    if (!paused) botMove(ng, ns);
  };

  const cont = () => { if (!g) return; setFb(f => (f && 'paused' in f ? { ...f, paused: false } as Feedback : f)); botMove(g, g.sans); };
  const undo = () => {
    if (!g) return; gen.current++; setBusy(null);
    const ns = [...g.sans];
    if (ns.length && build(ns).moves.slice(-1)[0]?.color !== g.you) ns.pop();
    if (ns.length) ns.pop();
    const ng = { ...g, sans: ns, over: null };
    setG(ng); setFb(null); setHint(null);
    const { c: cc } = build(ns);
    if (cc.turn() !== g.you) botMove(ng, ns); else if (g.coach) prefetch(cc.fen());
  };
  const showHint = async () => {
    if (!g) return; setBusy('Procurando uma dica…');
    const fen = c.fen();
    const e = pre.current?.fen === fen ? await pre.current.p.catch(() => null) : await evalPos(fen, 14, 1).catch(() => null);
    setBusy(null); if (e?.best) setHint(e.best);
  };
  const resign = () => { if (!g || g.over) return; gen.current++; setBusy(null); setG(finish({ ...g, over: 'Você desistiu.' }, g.sans)); };

  // ---------- Tela de configuração ----------
  if (!g) {
    return (
      <Screen>
        <T v="title" style={{ marginTop: 8 }}>Jogar com o treinador</T>
        <Card style={{ flexDirection: 'row', gap: 12 }}>
          <CoachAvatar size={40} />
          <T style={{ flex: 1 }}>Jogue contra o Stockfish no nível que quiser. A cada lance seu eu digo se foi bom ou ruim e por quê. Nos erros, você pode voltar o lance e tentar de novo.</T>
        </Card>
        <Section title="Nível do bot">
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
            {LEVELS.map(L => (
              <Pressable key={L.n} onPress={() => setLevel(L.n)} style={{ flexBasis: '30%', flexGrow: 1, padding: 12, borderRadius: 12, backgroundColor: level === L.n ? t.primary : t.surf }}>
                <Text style={{ fontFamily: F.bold, fontSize: 15, color: level === L.n ? t.primaryInk : t.ink }}>{L.name}</Text>
                <Text style={{ fontFamily: F.body, fontSize: 13, color: level === L.n ? t.primaryInk : t.mute, opacity: level === L.n ? 0.75 : 1 }}>{L.elo}</Text>
              </Pressable>
            ))}
          </View>
          <T v="small" muted>Os ratings são aproximados. Comece um nível abaixo do seu e suba quando vencer duas seguidas.</T>
        </Section>
        <Section title="Abertura">
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
            {[null, ...LESSONS.map(l => l.id)].map(id => {
              const on = lessonId === id; const L = id ? lessonById(id)! : null;
              return <Pressable key={id ?? 'livre'} onPress={() => setLessonId(id)} style={{ paddingHorizontal: 14, minHeight: 44, justifyContent: 'center', borderRadius: 12, backgroundColor: on ? t.ink : t.surf }}>
                <Text style={{ fontFamily: F.semi, color: on ? t.bg : t.ink }}>{L ? L.nome.replace(/ \(.*\)/, '') : 'Livre'}</Text></Pressable>;
            })}
          </ScrollView>
          <T v="small" muted>{lessonId ? `Você joga de ${lessonById(lessonId)!.cor === 'w' ? 'brancas' : 'pretas'} e o bot segue a teoria até o fim da lição.` : 'Partida normal desde o início.'}</T>
        </Section>
        {!lessonId ? <Section title="Sua cor"><Segmented value={color} onChange={setColor} options={[{ key: 'w', label: 'Brancas' }, { key: 'b', label: 'Pretas' }, { key: 'r', label: 'Sortear' }]} /></Section> : null}
        <Section title="Treinador">
          <Segmented value={coachMode} onChange={setCoachMode} options={[{ key: 'on', label: 'Comentar' }, { key: 'challenge', label: 'Desafio' }, { key: 'off', label: 'Só jogar' }]} />
          <T v="small" muted>{coachMode === 'on' ? 'Comento cada lance seu e, nos erros, mostro o melhor lance e a resposta do bot.' : coachMode === 'challenge' ? 'Nos seus erros eu não entrego a resposta: você volta o lance e tenta achar um melhor. A explicação fica a um toque.' : 'Partida sem comentários. Você pode revisar tudo no final.'}</T>
        </Section>
        <Btn title="Começar partida" onPress={start} style={{ marginTop: 8 }} />
      </Screen>
    );
  }

  // ---------- Partida ----------
  const size = nav.wide ? Math.max(300, Math.min(nav.height - 170, nav.width - 470)) : Math.min(nav.width - 16, 560);
  const last = moves.length ? moves[moves.length - 1] : null;
  const arrows: Arrow[] = [];
  if (hint) arrows.push({ from: hint.slice(0, 2), to: hint.slice(2, 4) });
  let badge = null as any;
  if (fb?.k === 'judge' && last && moves.length - 1 === fb.ply) badge = { square: last.to, cls: fb.j.cls };
  if (fb?.k === 'judge' && fb.paused && !fb.hide && fb.j.before.best) { const b = fb.j.before.best; arrows.push({ from: b.slice(0, 2), to: b.slice(2, 4) }); }
  if (fb?.k === 'judge' && fb.paused && !fb.hide && fb.j.after.best) { const r = fb.j.after.best; arrows.push({ from: r.slice(0, 2), to: r.slice(2, 4), color: 'rgba(255,93,108,0.9)' }); }
  const yourTurn = !g.over && !busy && c.turn() === g.you && !(fb && 'paused' in fb && fb.paused);

  let coach: React.ReactNode;
  if (g.over) {
    coach = (
      <Coach headline={g.over} body={`${moves.length} lances. ${g.savedId ? 'A partida foi salva: faça a revisão completa para ver todos os erros e acertos.' : ''}`}>
        <Row gap={8} style={{ marginTop: 6, flexWrap: 'wrap' }}>
          {g.savedId ? <Btn small title="Revisar partida" onPress={() => nav.push({ name: 'summary', id: g.savedId! })} /> : null}
          <Btn small kind="secondary" title="Jogar de novo" onPress={start} />
          <Btn small kind="ghost" title="Mudar opções" onPress={() => { gen.current++; setG(null); setFb(null); }} />
        </Row>
      </Coach>
    );
  } else if (fb?.k === 'judge' && fb.hide) {
    coach = (
      <Coach cls={fb.j.cls} headline={fb.j.ex.headline} body="Antes de eu explicar, tente achar um lance melhor. Volte o lance e procure: quais xeques, capturas e ameaças existem?">
        <Row gap={8} style={{ marginTop: 6, flexWrap: 'wrap' }}>
          <Btn small title="Voltar e tentar" onPress={undo} />
          <Btn small kind="secondary" title="Mostrar a explicação" onPress={() => setFb({ ...fb, hide: false })} />
          <Btn small kind="ghost" title="Continuar assim" onPress={cont} />
        </Row>
      </Coach>
    );
  } else if (fb?.k === 'judge') {
    const j = fb.j;
    coach = (
      <Coach cls={j.cls} headline={j.ex.headline} body={fb.paused ? `${j.ex.body}\nSeta verde: o melhor lance. Seta vermelha: a resposta do bot.` : j.ex.body}>
        {fb.paused ? (
          <Row gap={8} style={{ marginTop: 6, flexWrap: 'wrap' }}>
            <Btn small title="Voltar o lance" onPress={undo} />
            <Btn small kind="secondary" title="Continuar assim" onPress={cont} />
          </Row>
        ) : null}
      </Coach>
    );
  } else if (fb?.k === 'book') {
    coach = (
      <Coach cls={fb.ok ? 'book' : 'inaccuracy'} headline={fb.ok ? 'Lance da teoria' : 'Você saiu da lição'} body={fb.text}>
        {fb.paused ? <Row gap={8} style={{ marginTop: 6, flexWrap: 'wrap' }}><Btn small title="Voltar o lance" onPress={undo} /><Btn small kind="secondary" title="Seguir assim" onPress={cont} /></Row> : null}
      </Coach>
    );
  } else coach = <Coach headline={busy ?? (yourTurn ? 'Sua vez' : 'Vez do bot')} body={fb?.k === 'info' ? fb.text : yourTurn ? 'Arraste a peça ou toque nela e depois na casa de destino.' : settings.premove ? 'Você já pode deixar um pré-lance: ele sai assim que o bot jogar.' : ''} />;

  const strip = (who: 'you' | 'bot') => (
    <Row style={{ justifyContent: 'space-between', paddingVertical: 6, width: size }}>
      <Row gap={8}>
        <View style={{ width: 22, height: 22, borderRadius: 5, backgroundColor: (who === 'you' ? g.you : g.you === 'w' ? 'b' : 'w') === 'w' ? BRAND.white : BRAND.black, borderWidth: 1, borderColor: t.line }} />
        <T v="label">{who === 'you' ? (settings.user || 'Você') : `Bot ${lv.name} (${lv.elo})`}</T>
      </Row>
      {who === 'bot' && busy?.startsWith('O bot') ? <T v="small" muted>pensando…</T> : null}
    </Row>
  );
  const board = (
    <View style={{ alignItems: 'center' }}>
      {strip(flip === (g.you === 'b') ? 'bot' : 'you')}
      <View style={{ borderRadius: 8, overflow: 'hidden' }}>
        <Board fen={c.fen()} size={size} flip={flip} last={last} arrows={arrows} badge={badge} movable={yourTurn ? g.you : null} premove={settings.premove && !g.over && !(fb && 'paused' in fb && fb.paused) ? g.you : null} onMove={onMove} />
      </View>
      {strip(flip === (g.you === 'b') ? 'you' : 'bot')}
    </View>
  );
  const controls = (
    <Row gap={8} style={{ flexWrap: 'wrap' }}>
      <Btn small kind="secondary" title="Dica" onPress={showHint} disabled={!yourTurn} style={{ flex: 1 }} />
      <Btn small kind="secondary" title="Voltar" onPress={undo} disabled={!g.sans.length || !!g.over} style={{ flex: 1 }} />
      <Btn small kind="secondary" title="⇅" onPress={() => setFlip(f => !f)} style={{ width: 48 }} />
      <Btn small kind="ghost" title={g.over ? 'Nova partida' : 'Desistir'} onPress={g.over ? () => { setG(null); setFb(null); } : resign} />
    </Row>
  );
  const panel = (
    <View style={{ gap: 10 }}>
      {coach}
      {controls}
      {moves.length ? <T v="small" muted>{numbered(g.sans, 0)}</T> : null}
    </View>
  );
  return nav.wide ? (
    <View style={{ flex: 1, flexDirection: 'row', gap: 24, padding: 24, backgroundColor: t.bg }}>
      {board}<ScrollView style={{ flex: 1, maxWidth: 420 }}>{panel}</ScrollView>
    </View>
  ) : (
    <ScrollView style={{ flex: 1, backgroundColor: t.bg }} contentContainerStyle={{ padding: 8, gap: 10, paddingBottom: 24 }}>
      {board}<View style={{ paddingHorizontal: 8 }}>{panel}</View>
    </ScrollView>
  );
}
