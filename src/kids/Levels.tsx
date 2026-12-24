// Os minijogos: coletar/capturar, fugir do ataque, guerra dos peões, xeque ou não e mate em 1.
import { Chess, Square } from 'chess.js';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Text, useWindowDimensions, View } from 'react-native';
import Board from '../components/Board';
import { Dock } from './app/dock';
import { evaluate, within } from '../chess/engine';
import { DARK, ThemeCtx } from '../theme';
import { BurstCtx, PieceFxCtx, PieceSkinCtx, PieceState } from '../components/PieceSkin';
import { skinById, useBoardSkin, useSkinSet } from './skins';
import { KingFall, MoveFx } from './SkinMoves';
import { CaptureFx, capturePause, captureSkin, CheckFx, PromoteFx, stageOf } from './Captures';
import { AttackFx, hitMs } from './Attacks';
import { boardById } from './boards';
import { BoardParticles, BoardPattern, FrameTrim } from './BoardFx';
import { useCalm } from './motion';
import type { Mood } from './Character';
import { BattleL, Collect, Escape, Mate, MoveL, PIECE_INFO, Quiz, RaceL } from './data';
import { afterMove, Battle, battleBot, battleMoves, battlePlay, battleStart, battleWinner, bestStep, BMove, riskyMove, warnAfter, Board as KB, danger, heroMoves, Kind, Race, raceBot, raceMoves, racePlay, raceStart, raceWinner, VALUE } from './engine';
import { jingle, sfx } from './sfx';
import { TryAgain } from './Result';
import { bestMove, Draw, DRAW_TIP, drawReason, drawSlip, drawText } from './arena';
import { useLater } from './later';
import { Faisca } from './Faisca';
import { toneColors, usePrefs } from './prefs';
import { stopSpeak, useFala } from './ui';
import { OOPS } from './talk';
import { Cell, Dots, K, KBtn, KF, FRAME, KidBoard, KidPiece, PieceName, Star } from './ui';

type Done = (stars: number, note?: string) => void;
/** Cara de cada situação no tabuleiro grande (ver `PieceState`). */
const STATE_MOOD: Record<PieceState, Mood> = { escolhida: 'animado', mira: 'perigo', xeque: 'surpreso', mate: 'tonto', ganhou: 'vitoria', perdeu: 'triste', capturou: 'animado', susto: 'surpreso', tonta: 'tonto' };
/** Desenho das peças do tabuleiro grande no Xequinho: os próprios personagens, parados para não pesar. Só se mexem o rei
 *  em xeque e, no xeque-mate, o time que ganhou (o rei que perdeu tomba na casa). */
const kidSkin = (clear: boolean) => (code: string, size: number, state?: PieceState) => {
  const z = clear ? size : size * 0.94;
  const piece = <KidPiece kind={code[1].toLowerCase() as Kind} color={code[0] as 'w' | 'b'} size={z} board={clear} mood={state ? STATE_MOOD[state] : undefined} still={state !== 'xeque' && state !== 'ganhou'} />;
  return state === 'mate' ? <KingFall size={z}>{piece}</KingFall> : piece;
};
const SKIN_CLEAR = kidSkin(true), SKIN_CHARS = kidSkin(false);
/** Moldura do tabuleiro grande: fina e na mesma medida do `KidBoard` (o `px` do KidsApp conta com ela). */
export function Frame({ color, own = color === '#5aa874', children }: { color: string; /** Moldura sem recado (certo, errado, de quem é a vez): aí vale a do tabuleiro da Loja. */ own?: boolean; children: React.ReactNode }) {
  const b = boardById(useBoardSkin().id);
  if (!b || !own) return <View style={{ alignSelf: 'center', borderRadius: 14, overflow: 'hidden', borderWidth: FRAME, borderColor: color }}>{children}</View>;
  return <View style={{ alignSelf: 'center', borderRadius: 14, padding: FRAME, backgroundColor: b.board.frame }}><FrameTrim id={b.id} radius={14} /><View style={{ borderRadius: 9, overflow: 'hidden' }}>{children}</View></View>;
}
/** Tabuleiro grande com as cores e os personagens do Xequinho. */
/** As cores do tabuleiro vêm do conjunto em uso (`SkinCtx`): o da criança, ou o do adversário na Liga. */
export function KidChess({ children, rival }: { children: React.ReactNode; /** Cor do robô, quando há um: mate dele soa diferente. */ rival?: 'w' | 'b' }) {
  const bd = useBoardSkin(); const set = useSkinSet();
  const prefs = usePrefs(); const cb = prefs.colorblind;
  const theme = useMemo(() => ({ ...kidTheme, boardLight: bd.board.light, boardDark: bd.board.dark, ...(cb ? { check: 'rgba(224,138,0,0.85)' } : null) }), [bd, cb]);
  // Cada peça captura e anda do jeito do conjunto dela (o da criança nas brancas, o do adversário nas pretas).
  const calm = useCalm(); const style = prefs.pieces; const chars = style === 'personagens';
  const pfx = useMemo(() => ({
    // Enfeite das casas bem de leve; as partículas só com os personagens (nas outras peças elas confundiam a leitura).
    aura: (size: number) => <><View pointerEvents="none" style={{ position: 'absolute', opacity: chars || boardById(bd.id) ? 1 : 0.5 }}><BoardPattern skin={bd} size={size} /></View>{chars ? <BoardParticles skin={bd} size={size} /> : null}</>,
    kidDots: true, forgive: true, touch: stopSpeak,
    // Modo daltônico: ameaça laranja e dica azul.
    tones: cb ? { perigo: 'rgba(224,138,0,0.95)', dica: 'rgba(47,127,217,0.92)' } : undefined,
    name: (code: string, size: number, x: number, y: number) => <PieceName kind={code[1].toLowerCase() as Kind} s={size} x={x} y={y} n={8} />,
    shake: !calm,
    hit: (type: string, far: number, drop: boolean) => hitMs(type as Kind, far, drop),
    attack: (a: { code: string; size: number; dx: number; dy: number; hit: number; drop: boolean; piece: React.ReactNode }) => <AttackFx kind={a.code[1].toLowerCase() as Kind} skin={skinById(set[a.code[0] as 'w' | 'b'])} size={a.size} dx={a.dx} dy={a.dy} hit={a.hit} drop={a.drop}>{a.piece}</AttackFx>,
    capture: (c: { code: string; size: number; hit: number; x: number; y: number; dir: number; draw: (st: PieceState) => React.ReactNode }) => {
      const [ox, oy] = stageOf(c.x, c.y, 8, c.dir); const kind = c.code[1].toLowerCase() as Kind;
      return <CaptureFx skin={captureSkin(set, c.code[0] as 'w' | 'b', skinById)} size={c.size} info={{ kind, hit: c.hit, ox, oy, points: VALUE[kind], room: [c.x + 0.5, 7.5 - c.x] }} before={c.draw('mira')}>{c.draw('tonta')}</CaptureFx>;
    },
    promote: (code: string, size: number, delay: number, x: number) => <PromoteFx skin={skinById(set[code[0] as 'w' | 'b'])} size={size} delay={delay} room={[x + 0.5, 7.5 - x]} />,
    check: (size: number, mate: boolean, x: number, y: number, delay: number, loser: 'w' | 'b') => <CheckFx size={size} mate={mate} x={x} y={y} delay={delay} lost={!!rival && loser !== rival} />,
    move: (code: string, size: number, dx: number, dy: number, piece: React.ReactNode) => <MoveFx skin={skinById(set[code[0] as 'w' | 'b'])} size={size} dx={dx} dy={dy}>{piece}</MoveFx>,
  }), [set.w, set.b, bd, calm, chars, cb, rival]);
  return <ThemeCtx.Provider value={theme}><PieceSkinCtx.Provider value={style === 'classicas' ? null : chars ? SKIN_CHARS : SKIN_CLEAR}><PieceFxCtx.Provider value={pfx}><BurstCtx.Provider value={bd.burst}>{children}</BurstCtx.Provider></PieceFxCtx.Provider></PieceSkinCtx.Provider></ThemeCtx.Provider>;
}
export const kidTheme = { ...DARK, boardLight: K.light, boardDark: K.dark, lastMove: 'rgba(255,200,60,0.55)', selected: 'rgba(56,160,255,0.78)', check: 'rgba(255,90,90,0.75)' };

/** Mensagem do jogo dita por um personagem, que mostra no rosto o que aconteceu: fica triste no erro e comemora no acerto. */
export function Line({ text, tone, who = 'p', face }: { text: string; tone?: 'ok' | 'bad' | null; who?: Kind; /** Outro rosto no lugar da peça (o mestre, no Caminho do Mestre). */ face?: (mood: 'feliz' | 'animado' | 'pensando' | 'triste') => React.ReactNode }) {
  const prefs = usePrefs(); const tc = toneColors(prefs);
  // Com a voz ligada, cada mensagem nova é falada (para quem ainda não lê).
  useFala(text);
  const mood = tone === 'bad' ? 'triste' : tone === 'ok' ? 'animado' : /\?|pensando/.test(text) ? 'pensando' : 'feliz';
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, minHeight: 62 }}>
      {text ? (face ? face(mood as 'feliz' | 'animado' | 'pensando' | 'triste') : <KidPiece kind={who} size={54} mood={mood} />) : null}
      {/* Sempre num cartão: texto solto ficava por cima dos morros do cenário. */}
      {text ? (
        <View testID="fala" style={{ flex: 1, backgroundColor: tone === 'ok' ? tc.okSoft : tone === 'bad' ? tc.badSoft : K.card, borderRadius: 18, borderBottomLeftRadius: 6, borderWidth: 3, borderColor: tone === 'ok' ? tc.ok : tone === 'bad' ? tc.bad : K.ink, paddingHorizontal: 12, paddingVertical: 8 }}>
          <Text style={{ fontFamily: KF.semi, fontSize: 17, lineHeight: 23, color: K.ink }}>{tone === 'bad' && !/^(Ops|Eita|Hmm|Opa|Oh|Minha|Cuidado|Empate|O adversário|O Robô)/.test(text) ? <Text style={{ fontFamily: KF.title, color: '#d9473f' }}>{OOPS[who]} </Text> : null}{text}</Text>
        </View>
      ) : <View style={{ flex: 1 }} />}
    </View>
  );
}
/** O que cada personagem diz quando a criança toca nele. */
export const PHRASES: Record<Kind, string[]> = {
  p: ['Pra frente, sempre!', 'Eu capturo na diagonal!', 'Um passinho de cada vez!'],
  r: ['Caminho reto, sem curvas!', 'Tchu-tchu! Lá vou eu, reto!'],
  b: ['Na diagonal eu vou longe!', 'Eu fico sempre na mesma cor!'],
  n: ['Dois e um, upa!', 'Eu pulo por cima de tudo!'],
  q: ['Reto ou na diagonal, você escolhe!', 'Eu vou longe para todo lado!'],
  k: ['Só uma casinha, por favor...', 'Cuidado comigo, eu sou o rei!'],
};

/** Banquinho onde os Uvinhas capturados ficam torcendo. */
function Bench({ total, out }: { total: number; out: Kind[] }) {
  // Em celular baixo o banquinho fica menor (e some no muito baixo): a fala e os botões vêm antes.
  const { height } = useWindowDimensions(); const small = height < 760; const s = small ? 30 : 44;
  if (!total || height < 660) return null;
  return (
    <View style={{ alignItems: 'center', gap: 2 }}>
      <View style={{ flexDirection: 'row', alignItems: 'flex-end', gap: 2, minHeight: s + 2, paddingHorizontal: 10 }}>
        {Array.from({ length: total }, (_, i) => i < out.length
          ? <KidPiece key={i} kind={out[i]} color="b" size={s} mood="triste" tickle />
          : <View key={i} style={{ width: s, height: s, alignItems: 'center', justifyContent: 'flex-end' }}><View style={{ width: 26, height: 8, borderRadius: 6, backgroundColor: 'rgba(38,50,77,0.15)' }} /></View>)}
      </View>
      <View style={{ height: 12, alignSelf: 'stretch', marginHorizontal: 24, borderRadius: 6, backgroundColor: '#c98a52', borderWidth: 3, borderColor: K.ink }} />
      {small ? null : <Text style={{ fontFamily: KF.semi, fontSize: 14, color: K.ink }}>Banquinho dos Uvinhas</Text>}
    </View>
  );
}

const starsFor = (mistakes: number) => (mistakes === 0 ? 3 : mistakes <= 2 ? 2 : 1);
const mistNote = (m: number) => (m ? `terminar sem nenhum erro (desta vez foram ${m} ${m === 1 ? 'erro' : 'erros'}).` : undefined);

/** `teach`: primeira vez na fase; a peça fantasma mostra a primeira jogada até a criança jogar. */
export function CollectGame({ level, px, onDone, teach }: { level: Collect; px: number; onDone: Done; teach?: boolean }) {
  const { later } = useLater(); // saiu antes do fim da comemoração: o resultado não abre por cima da outra tela
  const start = (): KB => ({ size: level.size, hero: level.hero, stars: level.stars ?? [], enemies: level.enemies ?? [], rocks: level.rocks ?? [], guards: level.guards ?? [], holes: level.holes, portals: level.portals, ice: level.ice, start: level.hero.at });
  const [b, setB] = useState<KB>(start);
  const [moves, setMoves] = useState(0);
  const [msg, setMsg] = useState<{ t: string; tone?: 'ok' | 'bad' } | null>(null);
  const [flash, setFlash] = useState<'ok' | 'bad' | null>(null);
  const [showDanger, setShowDanger] = useState(false);
  const [over, setOver] = useState(false);
  const legal = useMemo(() => heroMoves(b), [b]);
  const isKing = b.hero.kind === 'k';
  const [busy, setBusy] = useState(false);
  const [hint, setHint] = useState<string | null>(null);
  // Depois de 2 erros seguidos, a Faísca mostra o caminho sozinha.
  const errs = useRef(0);
  const bad = (t: string) => {
    sfx('bad'); setFlash('bad'); setTimeout(() => setFlash(null), 450);
    errs.current += 1;
    if (errs.current >= 2 && best) { errs.current = 0; setHint(best); setMsg({ t: 'A Faísca veio ajudar: vá até a casa onde ela está!', tone: 'ok' }); sfx('magic'); return; }
    setMsg({ t, tone: 'bad' });
  };
  const [say, setSay] = useState<{ t: string; n: number } | null>(null);
  const best = useMemo(() => (over ? null : bestStep(b)), [b, over]);
  const talk = () => { const l = PHRASES[b.hero.kind]; jingle(b.hero.kind); setSay({ t: l[Math.floor(Math.random() * l.length)], n: Date.now() }); };
  const tap = (a: string) => {
    if (a === b.hero.at && !over) { talk(); return; }
    if (over || busy) return;
    if (!legal.includes(a)) { bad('Essa peça não anda assim. As bolinhas mostram aonde ela pode ir.'); return; }
    const nb: KB = afterMove(b, a);
    if (isKing && danger(nb).has(a)) { setShowDanger(true); setTimeout(() => setShowDanger(false), 1800); bad('Ali a peça preta ataca! O rei nunca pode ir para uma casa atacada.'); return; }
    setHint(null); errs.current = 0;
    const got = b.stars.includes(a) ? 'star' : b.enemies.some(e => e.at === a) ? 'eat' : null;
    const m = moves + 1; setMoves(m);
    sfx(nb.hero.kind !== b.hero.kind ? 'promo' : got === 'star' ? 'star' : got === 'eat' ? 'capture' : 'move');
    const finish = (fb: KB) => {
      if (!fb.stars.length && !fb.enemies.length) {
        setOver(true); setFlash('ok'); setMsg({ t: m <= level.par ? 'Perfeito! Do jeito mais rápido!' : 'Conseguiu!', tone: 'ok' });
        later(() => onDone(m <= level.par ? 3 : m <= level.par + 2 ? 2 : 1, m <= level.par ? undefined : `chegar em ${level.par} jogadas (você usou ${m}).`), got === 'eat' ? 2300 : 1300);
      }
    };
    const t = nb.trap;
    if (t) {
      // Primeiro a peça chega na armadilha; depois escorrega, atravessa o portal ou cai no buraco.
      setBusy(true);
      setB({ ...nb, hero: { ...nb.hero, at: t.at }, stars: nb.stars.filter(s => s !== t.at || t.kind === 'hole'), trap: null });
      setMsg(got === 'star' ? { t: 'Pegou uma estrela!', tone: 'ok' } : null);
      setTimeout(() => {
        setB(nb); setBusy(false);
        sfx(t.kind === 'hole' ? 'fall' : t.kind === 'portal' ? 'warp' : 'slide');
        if (t.kind === 'ice' && b.stars.includes(t.to)) setTimeout(() => sfx('star'), 200);
        setMsg(t.kind === 'hole' ? { t: 'Caiu no buraco! Voltou para o começo.', tone: 'bad' } : t.kind === 'portal' ? { t: 'Zuuum! Passou pelo portal.', tone: 'ok' } : { t: 'Escorregou no gelo!', tone: 'ok' });
        finish(nb);
      }, t.kind === 'ice' ? 260 : 420);
      return;
    }
    setB(nb);
    finish(nb);
    if (!nb.stars.length && !nb.enemies.length) return;
    if (nb.hero.kind !== b.hero.kind) setMsg({ t: 'Uau! O peão chegou do outro lado e virou RAINHA!', tone: 'ok' });
    else setMsg(got === 'star' ? { t: 'Pegou uma estrela!', tone: 'ok' } : got === 'eat' ? { t: 'Capturou!', tone: 'ok' } : null);
  };
  const cells: Record<string, Cell> = {};
  (level.ice ?? []).forEach(s => (cells[s] = { ice: true }));
  (level.holes ?? []).forEach(s => (cells[s] = { hole: true }));
  (level.portals ?? []).flat().forEach(s => (cells[s] = { portal: true }));
  b.stars.forEach(s => (cells[s] = { ...cells[s], star: true }));
  b.rocks.forEach(s => (cells[s] = { rock: true }));
  b.enemies.forEach(e => (cells[e.at] = { ...cells[e.at], kind: e.kind, color: 'b' }));
  b.guards.forEach(g => (cells[g.at] = { kind: g.kind, color: 'b', shield: true }));
  const dz = showDanger ? [...danger(b)] : [];
  return (
    <View style={{ gap: 14 }}>
      <Dock to="top">
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5, backgroundColor: K.card, borderRadius: 10, borderWidth: 2, borderColor: K.ink, paddingHorizontal: 7, marginTop: 2 }}>
          <Text numberOfLines={1} style={{ fontFamily: KF.semi, fontSize: 13, color: K.ink }}>Jogadas <Text style={{ fontFamily: KF.title, color: moves > level.par ? '#d97a2b' : K.ink }}>{moves}</Text></Text>
          <Star size={13} />
          <Text numberOfLines={1} style={{ fontFamily: KF.semi, fontSize: 13, color: K.ink }}>Meta: {level.par}</Text>
        </View>
      </Dock>
      <KidBoard n={level.size} px={px} cells={cells} hero={b.hero} dots={over || busy ? [] : legal} danger={dz} onTap={tap} flash={flash} trap={b.trap} heroMood={b.trap?.kind === 'hole' ? 'triste' : hint ? 'pensando' : msg?.tone === 'ok' ? 'animado' : 'feliz'} hint={hint} gaze={best} say={say} demo={teach && moves === 0 && !hint ? best : null} />
      <Line text={msg?.t ?? (teach && moves === 0 ? 'Olhe a peça clarinha: ela mostra uma jogada!' : '')} tone={msg?.tone} who={b.hero.kind} />
      <Bench total={(level.enemies ?? []).length} out={(level.enemies ?? []).filter(e => !b.enemies.some(x => x.at === e.at)).map(e => e.kind)} />
      {!over ? (
        <Dock><View style={{ flexDirection: 'row', gap: 10 }}>
          <KBtn small kind="white" title="Recomeçar" style={{ flex: 1 }} onPress={() => { setB(start()); setMoves(0); setMsg(null); setBusy(false); setHint(null); }} />
          <KBtn small title="Faísca, me ajuda!" style={{ flex: 1.4 }} onPress={() => { if (!best) return; stopSpeak(); sfx('magic'); setHint(best); setMsg({ t: 'A Faísca voou até uma boa casa!', tone: 'ok' }); }} />
        </View></Dock>
      ) : null}
    </View>
  );
}

export function EscapeGame({ level, px, onDone }: { level: Escape; px: number; onDone: Done }) {
  const [i, setI] = useState(0);
  const [hero, setHero] = useState(level.rounds[0].hero);
  const [enemies, setEnemies] = useState(level.rounds[0].enemies);
  const [mist, setMist] = useState(0);
  const [msg, setMsg] = useState<{ t: string; tone?: 'ok' | 'bad' } | null>(null);
  const [flash, setFlash] = useState<'ok' | 'bad' | null>(null);
  const [dz, setDz] = useState<string[]>([]);
  const [lock, setLock] = useState(false);
  const [errs, setErrs] = useState(0);
  const r = level.rounds[i];
  const b: KB = { size: level.size, hero, stars: [], enemies, rocks: r.rocks ?? [], guards: [] };
  const legal = heroMoves(b);
  const safe = legal.find(a => !danger(b, a).has(a)) ?? null;
  useEffect(() => { setHero(r.hero); setEnemies(r.enemies); setDz([]); setErrs(0); }, [i]);
  const tap = (a: string) => {
    if (lock || a === hero.at) return;
    if (!legal.includes(a)) { setMsg({ t: 'Essa peça não anda assim. Use as bolinhas.', tone: 'bad' }); return; }
    if (danger(b, a).has(a)) {
      sfx('bad'); setMist(m => m + 1); setErrs(e => e + 1); setDz([...danger(b, a)]); setFlash('bad'); setTimeout(() => { setFlash(null); setDz([]); }, 1800);
      setMsg(errs + 1 >= 2 ? { t: 'A Faísca veio ajudar: a casa dela é segura!', tone: 'ok' } : { t: 'Ali ela seria capturada! As casas com ✕ são perigosas.', tone: 'bad' }); return;
    }
    const ate = enemies.some(e => e.at === a); sfx(ate ? 'capture' : 'ok');
    setHero({ ...hero, at: a }); setEnemies(enemies.filter(e => e.at !== a)); setFlash('ok'); setLock(true);
    setMsg({ t: ate ? 'Uau! Capturou quem estava atacando!' : 'Boa! Aí ela está segura.', tone: 'ok' });
    setTimeout(() => {
      setFlash(null); setLock(false); setMsg(null);
      if (i + 1 < level.rounds.length) setI(i + 1); else onDone(starsFor(mist), mistNote(mist));
    }, 1200);
  };
  const cells: Record<string, Cell> = {};
  enemies.forEach(e => (cells[e.at] = { kind: e.kind, color: 'b' }));
  (r.rocks ?? []).forEach(s => (cells[s] = { rock: true }));
  return (
    <View style={{ gap: 14 }}>
      <Dock to="top"><Dots n={level.rounds.length} i={i} label="Rodada" /></Dock>
      <KidBoard key={i} n={level.size} px={px} cells={cells} hero={hero} dots={lock ? [] : legal} danger={dz} onTap={tap} flash={flash} hint={errs >= 2 && !lock ? safe : null} />
      <Line text={msg?.t ?? ''} tone={msg?.tone} who={hero.kind} />
    </View>
  );
}

export function RaceGame({ level, px, onDone }: { level: RaceL; px: number; onDone: Done }) {
  const { later } = useLater();
  const [r, setR] = useState<Race>(() => raceStart(level.size, level.files));
  const [sel, setSel] = useState<string | null>(null);
  const [tries, setTries] = useState(1);
  const [msg, setMsg] = useState<{ t: string; tone?: 'ok' | 'bad' } | null>({ t: 'Você é o branco e começa. Toque num peão.' });
  const [end, setEnd] = useState<'w' | 'b' | null>(null);
  const [oops, setOops] = useState(false);
  const [last, setLast] = useState<{ from: string; to: string; n: number } | null>(null);
  /** Quantas peças havia antes da jogada: se diminuiu, foi captura. */ const count = useRef(99); const took = r.w.length + r.b.length < count.current && count.current < 99;
  useEffect(() => { count.current = r.w.length + r.b.length; }, [r]);
  const again = () => { count.current = 99; setR(raceStart(level.size, level.files)); setLast(null); setEnd(null); setOops(false); setTries(t => t + 1); setMsg({ t: 'Você começa. Boa sorte!' }); };
  const mine = sel ? raceMoves(r, 'w').filter(m => m.from === sel) : [];
  useEffect(() => {
    const w = raceWinner(r);
    if (w) { setEnd(w); setMsg(w === 'w' ? { t: 'Você venceu a Guerra dos Peões!', tone: 'ok' } : { t: 'O adversário chegou primeiro. Vamos de novo?', tone: 'bad' }); if (w === 'b') sfx('bad'); if (w === 'w') later(() => onDone(tries === 1 ? 3 : tries === 2 ? 2 : 1, tries > 1 ? 'vencer logo na primeira tentativa.' : undefined), 1300 + capturePause(took)); else setTimeout(() => setOops(true), capturePause(took)); return; }
    if (r.turn === 'b') { const id = setTimeout(() => { const m = raceBot(r); if (m) { sfx(r.w.includes(m.to) ? 'capture' : 'rival'); setLast(l => ({ from: m.from, to: m.to, n: (l?.n ?? 0) + 1 })); setR(racePlay(r, m)); } }, 650 + capturePause(took)); return () => clearTimeout(id); }
  }, [r]);
  const play = (m: { from: string; to: string; cap: boolean }) => { sfx(m.cap ? 'capture' : 'move'); setLast(l => ({ from: m.from, to: m.to, n: (l?.n ?? 0) + 1 })); setR(racePlay(r, m)); setSel(null); setMsg(m.cap ? { t: 'Capturou na diagonal!', tone: 'ok' } : null); };
  // Arrastar um peão: a jogada vale se for uma das dele.
  const drop = (from: string, to: string) => {
    if (end || r.turn !== 'w') return;
    const m = raceMoves(r, 'w').find(x => x.from === from && x.to === to);
    if (m) play(m); else { setSel(from); setMsg({ t: 'Esse peão não anda assim. Ele vai para frente ou captura na diagonal.', tone: 'bad' }); }
  };
  const tap = (a: string) => {
    if (end || r.turn !== 'w') return;
    const m = mine.find(x => x.to === a);
    if (m) { sfx(m.cap ? 'capture' : 'move'); setLast(l => ({ from: m.from, to: m.to, n: (l?.n ?? 0) + 1 })); setR(racePlay(r, m)); setSel(null); setMsg(m.cap ? { t: 'Capturou na diagonal!', tone: 'ok' } : null); return; }
    if (r.w.includes(a)) { setSel(a); if (!raceMoves(r, 'w').some(x => x.from === a)) setMsg({ t: 'Esse peão está travado. Tente outro!', tone: 'bad' }); return; }
    setSel(null);
  };
  const cells: Record<string, Cell> = {};
  r.w.forEach(p => (cells[p] = { kind: 'p', color: 'w' }));
  r.b.forEach(p => (cells[p] = { kind: 'p', color: 'b' }));
  return (
    <View style={{ gap: 14 }}>
      <KidBoard n={level.size} px={px} cells={cells} last={last} dots={mine.map(m => m.to)} sel={sel} onTap={tap} onDrop={drop} flash={end === 'w' ? 'ok' : end === 'b' ? 'bad' : null} moods={end === 'w' ? { w: 'vitoria', b: 'triste' } : end === 'b' ? { w: 'triste', b: 'vitoria' } : undefined} />
      <Line text={msg?.t ?? (r.turn === 'b' ? 'O adversário está pensando…' : 'Sua vez!')} tone={msg?.tone} who="p" />
      {end === 'b' ? <Dock><KBtn title="Jogar de novo" onPress={again} /></Dock> : null}
      {oops ? <TryAgain who="p" title="Os Uvinhas chegaram primeiro." tip="avance o peão que tem o caminho livre e capture na diagonal quando puder." onRetry={again} onLook={() => setOops(false)} /> : null}
    </View>
  );
}

/** "uma torre", "o cavalo"... para as falas das mini-partidas. */
const umA = (k: Kind) => (k === 'r' || k === 'q' ? 'uma ' : 'um ') + PIECE_INFO[k].name.toLowerCase();
const suaA = (k: Kind) => (k === 'r' || k === 'q' ? 'sua ' : 'seu ') + PIECE_INFO[k].name.toLowerCase();
const oPreto = (k: Kind) => (k === 'r' || k === 'q' ? `a ${PIECE_INFO[k].name.toLowerCase()} preta` : `o ${PIECE_INFO[k].name.toLowerCase()} preto`);

/** Mini-partida somando peças: as peças que a criança já conhece, dos dois lados (regras em `battle*`, engine.ts). */
export function BattleGame({ level, px, onDone, short, onStart }: { level: BattleL; px: number; onDone: Done; /** Celular baixo: falas mais curtas. */ short?: boolean; onStart?: () => void }) {
  const { later } = useLater();
  const start = () => battleStart(level.size, level.w, level.b);
  const [g, setG] = useState<Battle>(start);
  const [sel, setSel] = useState<string | null>(null);
  const [tries, setTries] = useState(1);
  const [msg, setMsg] = useState<{ t: string; tone?: 'ok' | 'bad' } | null>({ t: short ? 'Você começa. Toque numa peça!' : 'Você é o branco e começa. Leve um peão até o outro lado ou capture mais pontos!' });
  const [end, setEnd] = useState<'w' | 'b' | 'd' | null>(null);
  const [oops, setOops] = useState(false);
  const [last, setLast] = useState<{ from: string; to: string; n: number } | null>(null);
  // Aviso da Faísca: a jogada deixou peça para ser capturada; o robô espera a criança decidir.
  const [ask, setAsk] = useState<{ prev: Battle; prevLast: typeof last; text: string } | null>(null);
  useFala(ask?.text, true);
  const again = () => { setG(start()); setLast(null); setEnd(null); setOops(false); setSel(null); setAsk(null); setTries(t => t + 1); setMsg({ t: 'Você começa. Boa sorte!' }); };
  const legal = useMemo(() => (g.turn === 'w' ? battleMoves(g, 'w') : []), [g]);
  const mine = sel ? legal.filter(m => m.from === sel) : [];
  const risky = mine.filter(m => riskyMove(g, m)).map(m => m.to);
  /** Peças antes da jogada: se diminuiu, foi captura e o robô espera a cena. */ const count = useRef(0);
  useEffect(() => {
    if (ask) return;
    const took = g.w.length + g.b.length < count.current; count.current = g.w.length + g.b.length;
    const w = battleWinner(g, level.limit);
    if (w) {
      setEnd(w); setSel(null);
      const why = g.w.some(p => p.kind === 'p' && +p.at.slice(1) === level.size) ? 'Seu peão chegou do outro lado!' : !g.b.length ? 'Você capturou todas as peças!' : `Você fez ${g.pts.w} pontos e os Uvinhas ${g.pts.b}.`;
      if (w === 'w') { setMsg({ t: `Você venceu! ${why}`, tone: 'ok' }); later(() => onDone(tries === 1 ? 3 : tries === 2 ? 2 : 1, tries > 1 ? 'vencer logo na primeira tentativa.' : undefined), 1500 + capturePause(took)); }
      else if (w === 'd') { setMsg({ t: `Empate! ${g.pts.w} a ${g.pts.b} nos pontos. Valeu uma estrela!`, tone: 'ok' }); later(() => onDone(1, 'vencer a mini-partida.'), 1800 + capturePause(took)); }
      else { sfx('bad'); setMsg({ t: g.b.some(p => p.kind === 'p' && p.at.endsWith('1')) ? 'Um peão preto chegou do outro lado. Vamos de novo?' : `Os Uvinhas fizeram mais pontos (${g.pts.b} a ${g.pts.w}). Vamos de novo?`, tone: 'bad' }); setTimeout(() => setOops(true), capturePause(took)); }
      return;
    }
    if (g.turn === 'b') {
      const id = setTimeout(() => {
        const m = battleBot(g, level.limit); if (!m) return;
        sfx(m.cap ? 'capture' : 'rival'); setLast(l => ({ from: m.from, to: m.to, n: (l?.n ?? 0) + 1 }));
        if (m.cap) setMsg({ t: `Os Uvinhas capturaram ${suaA(m.cap)}: +${VALUE[m.cap]} para eles.`, tone: 'bad' });
        setG(battlePlay(g, m));
      }, 700 + capturePause(took));
      return () => clearTimeout(id);
    }
  }, [g, ask]);
  const play = (m: BMove) => {
    onStart?.();
    const w = warnAfter(g, m);
    if (w) setAsk({ prev: g, prevLast: last, text: `Cuidado! ${oPreto(w.by)[0].toUpperCase()}${oPreto(w.by).slice(1)} pode capturar ${suaA(w.kind)} (${VALUE[w.kind]} ${VALUE[w.kind] === 1 ? 'ponto' : 'pontos'}). Quer voltar a jogada?` });
    sfx(m.cap ? 'capture' : 'move'); setLast(l => ({ from: m.from, to: m.to, n: (l?.n ?? 0) + 1 })); setSel(null);
    setMsg(m.cap ? { t: `Capturou ${umA(m.cap)}: +${VALUE[m.cap]} ${VALUE[m.cap] === 1 ? 'ponto' : 'pontos'}!`, tone: 'ok' } : null);
    setG(battlePlay(g, m));
  };
  const undo = () => { if (!ask) return; stopSpeak(); sfx('pop'); setG(ask.prev); setLast(ask.prevLast); setAsk(null); setMsg({ t: 'Jogada voltou. Procure uma casa com bolinha amarela!' }); };
  const goOn = () => { stopSpeak(); setAsk(null); };
  const drop = (from: string, to: string) => {
    if (end || ask || g.turn !== 'w') return;
    const m = legal.find(x => x.from === from && x.to === to);
    if (m) play(m); else { setSel(from); setMsg({ t: 'Essa peça não anda assim. Veja as bolinhas.', tone: 'bad' }); }
  };
  const tap = (a: string) => {
    if (end || ask || g.turn !== 'w') return;
    const m = mine.find(x => x.to === a);
    if (m) { play(m); return; }
    if (g.w.some(p => p.at === a)) {
      setSel(a);
      const ms = legal.filter(x => x.from === a);
      if (!ms.length) setMsg({ t: 'Essa peça está presa. Tente outra!', tone: 'bad' });
      else if (ms.some(x => riskyMove(g, x))) setMsg({ t: 'Bolinha com ✕: lá a sua peça pode ser capturada. Prefira a amarela!' });
      return;
    }
    setSel(null);
  };
  const cells: Record<string, Cell> = {};
  g.w.forEach(p => (cells[p.at] = { kind: p.kind, color: 'w' }));
  g.b.forEach(p => (cells[p.at] = { kind: p.kind, color: 'b' }));
  const turnNo = Math.min(level.limit, Math.floor(g.ply / 2) + 1);
  const Score = ({ who, n, c }: { who: string; n: number; c: 'w' | 'b' }) => (
    <View style={{ flex: 1, flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: K.card, borderRadius: 16, borderWidth: 3, borderColor: K.ink, paddingHorizontal: 10, paddingVertical: 4 }}>
      <KidPiece kind="p" color={c} size={30} still />
      <Text style={{ flex: 1, fontFamily: KF.semi, fontSize: 14, color: K.ink }}>{who}</Text>
      <Text style={{ fontFamily: KF.title, fontSize: 20, color: K.ink }}>{n}</Text>
    </View>
  );
  return (
    <View style={{ gap: 12 }}>
      <View style={{ flexDirection: 'row', gap: 8, alignItems: 'center' }}>
        <Score who="Você" n={g.pts.w} c="w" />
        <Score who="Uvinhas" n={g.pts.b} c="b" />
      </View>
      {/* Jogadas que faltam: uma barrinha no topo que vai enchendo (sem precisar ler números). */}
      <Dock to="top">
        <View accessibilityLabel={`Jogada ${turnNo} de ${level.limit}`} style={{ flex: 1, flexDirection: 'row', gap: 2, backgroundColor: K.card, borderRadius: 10, borderWidth: 2, borderColor: K.ink, padding: 3, marginTop: 3 }}>
          {Array.from({ length: level.limit }, (_, k) => <View key={k} style={{ flex: 1, height: 9, borderRadius: 5, backgroundColor: k < turnNo - 1 ? '#5cb86a' : k === turnNo - 1 ? K.yellow : '#e3e9f0' }} />)}
        </View>
      </Dock>
      <KidBoard n={level.size} px={px} cells={cells} last={last} dots={mine.map(m => m.to)} points risky={risky} sel={sel} onTap={tap} onDrop={drop} flash={end === 'w' ? 'ok' : end === 'b' ? 'bad' : null} moods={end === 'w' ? { w: 'vitoria', b: 'triste' } : end === 'b' ? { w: 'triste', b: 'vitoria' } : undefined} />
      {ask ? (
        <>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: '#fff1ef', borderRadius: 18, borderWidth: 3, borderColor: K.ink, padding: 10 }}>
            <Faisca size={44} />
            <Text testID="fala" style={{ flex: 1, fontFamily: KF.semi, fontSize: 16, lineHeight: 22, color: K.ink }}>{ask.text}</Text>
          </View>
          <Dock><View style={{ flexDirection: 'row', gap: 10 }}>
            <KBtn small title="Voltar jogada" onPress={undo} style={{ flex: 1 }} />
            <KBtn small kind="white" title="Seguir assim" onPress={goOn} style={{ flex: 1 }} />
          </View></Dock>
        </>
      ) : null}
      {ask ? null : <Line text={msg?.t ?? (g.turn === 'b' ? 'Os Uvinhas estão pensando…' : 'Sua vez!')} tone={msg?.tone} who={(level.w.find(p => p.kind === 'q') ?? level.w.find(p => p.kind === 'n') ?? level.w.find(p => p.kind === 'b') ?? level.w.find(p => p.kind === 'r') ?? level.w[0]).kind} />}
      {end === 'b' && !oops ? <Dock><KBtn title="Jogar de novo" onPress={again} /></Dock> : null}
      {oops ? <TryAgain who="p" title="Os Uvinhas ganharam desta vez." tip="não deixe peça onde um peão preto pode capturar, e avance o peão que tem caminho livre." onRetry={again} onLook={() => setOops(false)} /> : null}
    </View>
  );
}

export function QuizGame({ level, px, onDone }: { level: Quiz; px: number; onDone: Done }) {
  const [i, setI] = useState(0);
  const [ans, setAns] = useState<boolean | null>(null);
  const [mist, setMist] = useState(0);
  const q = level.items[i];
  const chess = useMemo(() => new Chess(q.fen), [i]);
  const king = useMemo(() => { for (const row of chess.board()) for (const p of row) if (p && p.type === 'k' && p.color === 'w') return p.square; return 'e1'; }, [i]);
  const att = useMemo(() => chess.attackers(king as Square, 'b'), [i]);
  useFala(ans === null ? 'O rei branco está em xeque?' : '');
  const answer = (v: boolean) => {
    if (ans !== null) return;
    stopSpeak();
    setAns(v); sfx(v === q.check ? 'ok' : 'bad'); if (v !== q.check) setMist(m => m + 1);
  };
  const right = ans !== null && ans === q.check;
  return (
    <View style={{ gap: 14 }}>
      <Dock to="top"><Dots n={level.items.length} i={i} label="Pergunta" /></Dock>
      <KidChess>
        <Frame color={ans === null ? '#5aa874' : right ? K.ok : K.bad}>
          <Board fx fen={q.fen} size={px} coords={false} arrows={ans !== null ? att.map(a => ({ from: a, to: king, color: 'rgba(255,80,80,0.85)', kind: 'perigo' as const })) : []} />
        </Frame>
      </KidChess>
      {/* Depois da resposta, a fala de baixo toma o lugar da pergunta. */}
      {ans === null ? <Text testID="fala" style={{ fontFamily: KF.title, fontSize: 22, color: K.ink, textAlign: 'center', backgroundColor: K.card, borderRadius: 14, borderWidth: 3, borderColor: K.ink }}>O rei branco está em xeque?</Text> : null}
      {ans === null ? (
        <Dock><View style={{ flexDirection: 'row', gap: 12 }}>
          <KBtn title="Sim, xeque!" onPress={() => answer(true)} style={{ flex: 1 }} />
          <KBtn title="Não" kind="white" onPress={() => answer(false)} style={{ flex: 1 }} />
        </View></Dock>
      ) : (
        <>
          <Line who="k" tone={right ? 'ok' : 'bad'} text={(right ? 'Acertou! ' : 'Quase! ') + (q.check ? 'A seta mostra quem ataca o rei.' : 'Nenhuma peça preta alcança o rei.')} />
          <Dock><KBtn kind="green" title={i + 1 < level.items.length ? 'Próxima' : 'Terminar'} onPress={() => { if (i + 1 < level.items.length) { setI(i + 1); setAns(null); } else onDone(starsFor(mist), mistNote(mist)); }} /></Dock>
        </>
      )}
    </View>
  );
}

export function MateGame({ level, px, onDone }: { level: Mate; px: number; onDone: Done }) {
  const { later } = useLater();
  const [i, setI] = useState(0);
  const [fen, setFen] = useState(level.fens[0]);
  const [mist, setMist] = useState(0);
  const [errs, setErrs] = useState(0);
  const [msg, setMsg] = useState<{ t: string; tone?: 'ok' | 'bad' } | null>(null);
  const [lock, setLock] = useState(false);
  const [last, setLast] = useState<{ from: string; to: string } | null>(null);
  const hint = useMemo(() => {
    const c = new Chess(level.fens[i]);
    const m = c.moves({ verbose: true }).find(mv => { const d = new Chess(level.fens[i]); d.move(mv.san); return d.isCheckmate(); });
    return m ? { from: m.from, to: m.to } : null;
  }, [i]);
  useEffect(() => { setFen(level.fens[i]); setErrs(0); setLast(null); setMsg(null); }, [i]);
  const onMove = (m: { from: string; to: string; promotion?: string }) => {
    if (lock) return;
    const c = new Chess(fen); let mv;
    try { mv = c.move(m); } catch { return; }
    setFen(c.fen()); setLast({ from: mv.from, to: mv.to }); setLock(true);
    if (c.isCheckmate()) {
      if (mv.captured) sfx('capture'); sfx('ok'); setMsg({ t: 'XEQUE-MATE! Muito bem!', tone: 'ok' });
      later(() => { setLock(false); if (i + 1 < level.fens.length) setI(i + 1); else onDone(starsFor(mist), mistNote(mist)); }, 2300 + capturePause(!!mv.captured));
    } else {
      sfx('bad'); setMist(x => x + 1); setErrs(x => x + 1);
      setMsg({ t: c.inCheck() ? 'É xeque, mas o rei ainda consegue fugir!' : 'Essa jogada não ataca o rei. Tente de novo!', tone: 'bad' });
      setTimeout(() => { setFen(level.fens[i]); setLast(null); setLock(false); }, 1400);
    }
  };
  return (
    <View style={{ gap: 14 }}>
      <Dock to="top"><Dots n={level.fens.length} i={i} label="Mate" /></Dock>
      <KidChess>
        <Frame color={'#5aa874'}>
          <Board fx fen={fen} size={px} coords={false} last={last} movable={lock ? null : 'w'} onMove={onMove} highlight={errs >= 2 && hint ? [hint.from] : []} arrows={errs >= 2 && hint && !lock ? [{ from: hint.from, to: hint.to, color: 'rgba(47,174,108,0.9)', kind: 'dica' }] : []} />
        </Frame>
      </KidChess>
      <Line who="q" text={msg?.t ?? (errs >= 2 ? 'A Faísca mostrou o caminho: siga a seta!' : 'Você joga com as brancas.')} tone={msg?.tone} />
    </View>
  );
}

export function MoveGame({ level, px, onDone, face }: { level: MoveL; px: number; onDone: Done; face?: (mood: 'feliz' | 'animado' | 'pensando' | 'triste') => React.ReactNode }) {
  const { later } = useLater();
  const [i, setI] = useState(0);
  const [fen, setFen] = useState(level.items[0].fen);
  const [mist, setMist] = useState(0);
  const [msg, setMsg] = useState<{ t: string; tone?: 'ok' | 'bad' } | null>(null);
  const [lock, setLock] = useState(false);
  const [last, setLast] = useState<{ from: string; to: string } | null>(null);
  const [errs, setErrs] = useState(0);
  const q = level.items[i];
  const side = q.fen.split(' ')[1] === 'b' ? 'b' : 'w';
  const right = useMemo(() => { const c = new Chess(q.fen); const m = (c.moves({ verbose: true }) as any[]).find(x => q.accept.includes(x.san)); return m ? { from: m.from as string, to: m.to as string } : null; }, [i]);
  useEffect(() => { setFen(q.fen); setLast(null); setMsg(null); setErrs(0); }, [i]);
  const onMove = (m: { from: string; to: string; promotion?: string }) => {
    if (lock) return;
    const c = new Chess(fen); let mv;
    try { mv = c.move(m); } catch { return; }
    setFen(c.fen()); setLast({ from: mv.from, to: mv.to }); setLock(true);
    if (q.accept.includes(mv.san)) {
      if (mv.captured) sfx('capture'); sfx('ok'); setMsg({ t: `Isso! ${q.why}`, tone: 'ok' });
      later(() => { setLock(false); if (i + 1 < level.items.length) setI(i + 1); else onDone(starsFor(mist), mistNote(mist)); }, (mv.san.includes('#') ? 2400 : 1800) + capturePause(!!mv.captured));
    } else {
      sfx('bad'); setMist(x => x + 1); setErrs(x => x + 1); setMsg({ t: q.wrong ?? 'Essa jogada é permitida, mas não é a jogada especial. Tente de novo!', tone: 'bad' });
      setTimeout(() => { setFen(q.fen); setLast(null); setLock(false); }, 1500);
    }
  };
  return (
    <View style={{ gap: 14 }}>
      <Dock to="top"><Dots n={level.items.length} i={i} /></Dock>
      <KidChess>
        <Frame color={'#5aa874'}>
          <Board fx fen={fen} size={px} coords={false} flip={side === 'b'} last={last} movable={lock ? null : side} onMove={onMove} arrows={errs >= 2 && right && !lock ? [{ ...right, color: 'rgba(47,174,108,0.9)', kind: 'dica' }] : []} />
        </Frame>
      </KidChess>
      <Line who="p" face={face} text={msg?.t ?? (errs >= 2 ? (face ? 'Siga a seta: ela mostra o caminho!' : 'A Faísca mostrou o caminho: siga a seta!') : q.ask)} tone={msg?.tone} />
    </View>
  );
}

/** Partida completa contra um robô gentil: joga lances fracos de propósito de vez em quando. */
export function FriendlyGame({ px, onDone }: { px: number; onDone: Done }) {
  const game = useRef(null as unknown as Chess); game.current ??= new Chess(); // com histórico, para o empate por repetição
  const [fen, setFen] = useState(() => game.current.fen()); const { later, cancel } = useLater();
  const [last, setLast] = useState<{ from: string; to: string } | null>(null);
  const [think, setThink] = useState(false);
  const [hint, setHint] = useState<{ from: string; to: string } | null>(null);
  const [hints, setHints] = useState(0);
  const [msg, setMsg] = useState<{ t: string; tone?: 'ok' | 'bad' } | null>({ t: 'Você joga com as brancas. Comece!' });
  const [over, setOver] = useState<string | null>(null);
  const [oops, setOops] = useState(false);
  const [ask, setAsk] = useState(false); const [drew, setDrew] = useState<Draw>('preso');
  const why = (d: Draw) => drawText(d, game.current.turn() === 'w' ? 'O seu rei' : 'O rei do Robô');
  const end = (c: Chess) => {
    if (c.isCheckmate()) return c.turn() === 'b' ? 'win' : 'loss';
    if (c.isDraw() || c.isStalemate()) return 'draw';
    return null;
  };
  const finish = (r: string, took = false) => {
    setOver(r);
    if (r === 'win') { setMsg({ t: 'XEQUE-MATE! Você ganhou a partida!', tone: 'ok' }); later(() => onDone(hints <= 2 ? 3 : 2, hints > 2 ? 'ganhar usando no máximo 2 dicas.' : undefined), 2600 + capturePause(took)); }
    else if (r === 'draw') { const d = drawReason(game.current) ?? 'preso'; setDrew(d); setMsg({ t: `Empate! ${why(d)}` }); }
    else setMsg({ t: 'O Robô Amigo ganhou dessa vez. Vamos de novo?', tone: 'bad' });
    if (r !== 'win') later(() => setOops(true), 2000 + capturePause(took));
  };
  const botMove = async (c: Chess, took: boolean) => {
    setThink(true);
    const ms = c.moves({ verbose: true });
    let pick = ms[Math.floor(Math.random() * ms.length)];
    // Em 60% das vezes joga o lance do motor (fraco); no resto, um lance qualquer, que não come nada de graça.
    if (Math.random() < 0.6) {
      try { const r = await within(evaluate(c.fen(), 2, 1, 0, true), 4000); const b = r?.best; const m = b ? ms.find(x => x.from === b.slice(0, 2) && x.to === b.slice(2, 4)) : null; if (m) pick = m; } catch {}
    }
    await new Promise(r => setTimeout(r, 450 + capturePause(took)));
    if (c !== game.current) return; // recomeçou enquanto o robô pensava
    c.move(pick); sfx(pick.captured ? 'capture' : 'rival'); setFen(c.fen()); setLast({ from: pick.from, to: pick.to }); setThink(false);
    const r = end(c); if (r) finish(r, !!pick.captured); else setMsg(c.inCheck() ? { t: 'Cuidado: seu rei está em XEQUE! Salve o rei.', tone: 'bad' } : { t: 'Sua vez!' });
  };
  const onMove = (m: { from: string; to: string; promotion?: string }) => {
    if (think || over || ask) return;
    const c = game.current; let mv;
    try { mv = c.move(m); } catch { return; }
    sfx(mv.captured ? 'capture' : 'move'); setFen(c.fen()); setLast({ from: mv.from, to: mv.to }); setHint(null);
    const slip = drawSlip(c); if (slip) { setAsk(true); setMsg({ t: `Assim dá empate! ${why(slip).replace(' Dá empate.', '')} Quer voltar a jogada?`, tone: 'bad' }); return; }
    const r = end(c); if (r) { finish(r, !!mv.captured); return; }
    setMsg(c.inCheck() ? { t: 'Xeque! Boa!', tone: 'ok' } : mv.captured ? { t: 'Capturou uma peça!', tone: 'ok' } : { t: 'O Robô Amigo está pensando…' });
    botMove(c, !!mv.captured);
  };
  const undo = () => { game.current.undo(); setFen(game.current.fen()); setLast(null); setAsk(false); setMsg({ t: 'Jogada desfeita. Deixe uma casa para o rei do Robô e procure o xeque-mate!' }); };
  const askHint = async () => {
    if (think || over || ask) return;
    setHints(h => h + 1);
    try { const r = await within(evaluate(fen, 8, 1, 20, true), 6000); if (r?.best) setHint({ from: r.best.slice(0, 2), to: r.best.slice(2, 4) }); } catch {}
  };
  const restart = () => { cancel(); game.current = new Chess(); setThink(false); setAsk(false); setFen(game.current.fen()); setLast(null); setHint(null); setOver(null); setOops(false); setMsg({ t: 'Nova partida! Você começa.' }); };
  return (
    <View style={{ gap: 8 }}>
      <KidChess rival="b">
        <Frame color={over === 'win' ? K.ok : '#5aa874'}>
          <Board fx fen={fen} size={px} coords={false} last={last} movable={think || over || ask ? null : 'w'} onMove={onMove} arrows={hint ? [{ ...hint, color: 'rgba(47,174,108,0.9)', kind: 'dica' }] : []} />
        </Frame>
      </KidChess>
      <Line who="k" text={msg?.t ?? ''} tone={msg?.tone} />
      <Dock>{ask ? (
        <View style={{ flexDirection: 'row', gap: 10 }}><KBtn small title="Voltar jogada" onPress={undo} style={{ flex: 1 }} /><KBtn small kind="white" title="Seguir assim" onPress={() => { setAsk(false); finish('draw'); }} style={{ flex: 1 }} /></View>
      ) : (
        <View style={{ flexDirection: 'row', gap: 10 }}>
          {!over ? <KBtn small kind="white" title="Dica" onPress={askHint} style={{ flex: 1 }} /> : null}
          <KBtn small kind={over ? 'yellow' : 'white'} title={over ? 'Jogar de novo' : 'Recomeçar'} onPress={restart} style={{ flex: 1 }} />
        </View>
      )}</Dock>
      {oops ? <TryAgain who="k" draw={over === 'draw'} title={over === 'draw' ? 'Empatou: ninguém ganhou.' : 'O Robô Amigo ganhou dessa vez.'} tip={over === 'draw' ? `${why(drew)} ${DRAW_TIP[drew]}` : 'proteja o seu rei e toque em "Dica" quando ficar difícil.'} onRetry={restart} onLook={() => setOops(false)} /> : null}
    </View>
  );
}
