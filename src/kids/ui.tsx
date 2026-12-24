// Peças com carinha, tabuleiro pequeno animado, voz e cores do setor Kids.
import { DROP_SLACK, nearSquare, TAP_SLACK } from '../components/snap';
import React, { memo, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { StarPop, useShake } from '../components/Fx';
import { Animated, Easing, PanResponder, Platform, Pressable, Text, View } from 'react-native';
import Svg, { Circle, Ellipse, Path, Rect, SvgXml } from 'react-native-svg';
import { PIECES } from '../data/pieces';
import { toneColors, usePrefs } from './prefs';
import { playRecorded, recordedPlaying, stopRecorded } from './voice';
import { acabou, esvaziar, Fila, Passo, pedir, SEM_FALA, trocarTela } from './falas';
import { Character, Mood } from './Character';
import { Faisca } from './Faisca';
import { useCalm } from './motion';
import { sfx } from './sfx';
import { Kind, VALUE, xy } from './engine';
import { skinById, SkinId, useBoardSkin, useSkinSet } from './skins';
import { MoveFx, Trail } from './SkinMoves';
import { CaptureFx, captureSkin, PromoteFx, stageOf } from './Captures';
import { AttackFx, hitMs } from './Attacks';
import { boardById } from './boards';
import { AURA, BoardParticles, FrameTrim, Motif, SquareArt } from './BoardFx';

export const K = {
  bg: '#e3f4ff', card: '#ffffff', ink: '#26324d', mute: '#46526c', line: '#c9dcec',
  yellow: '#ffc93c', yellowEdge: '#d9a21c', light: '#fff4dc', dark: '#5cb86a',
  ok: '#3fae5e', bad: '#ff6b6b', sky: '#7cc8ff', dot: 'rgba(38,50,77,0.32)', danger: 'rgba(255,107,107,0.5)',
  frame: '#26324d', uva: '#6b4fa0',
};
export const KF = { title: 'Fredoka_700Bold', semi: 'Fredoka_600SemiBold', med: 'Fredoka_500Medium' };
const ND = Platform.OS !== 'web';

/** Personagem do Kids (Pepe, Teca, Bia, Caco, Rita, Beto; pretos = Uvinhas). Vivo: respira, pisca e reage ao humor. */
export const KidPiece = memo(function KidPiece({ kind, color = 'w', size, happy = true, mood, still, tickle, gaze, skin, gold, board }: { kind: Kind; color?: 'w' | 'b'; size: number; happy?: boolean; mood?: Mood; still?: boolean; tickle?: boolean; gaze?: [number, number] | null; skin?: SkinId; gold?: boolean; board?: boolean }) {
  return <Character kind={kind} color={color} size={size} mood={mood ?? (happy ? 'feliz' : 'ops')} still={still} tickle={tickle} gaze={gaze} skin={skin} gold={gold} board={board} />;
});

/** Moldura do tabuleiro: fina, para as casas ficarem maiores (o tabuleiro vai de um lado ao outro da tela do celular). */
export const FRAME = 5;

/** Peça no tabuleiro, no desenho escolhido na engrenagem: clara (padrão), personagem ou clássica. */
export function PieceOn({ kind, color = 'w', size, mood, gaze, still, skin, gold }: { kind: Kind; color?: 'w' | 'b'; size: number; mood?: Mood; gaze?: [number, number] | null; still?: boolean; skin?: SkinId; gold?: boolean }) {
  const p = usePrefs();
  if (p.pieces === 'classicas') return <SvgXml xml={PIECES[color + kind.toUpperCase()]} width={size} height={size} />;
  // A clara ocupa a casa toda (o personagem tem espaço para os braços e os enfeites).
  const clear = p.pieces === 'claras';
  return <KidPiece kind={kind} color={color} size={clear ? size * 1.06 : size} mood={mood} gaze={gaze} still={still} skin={skin} gold={gold} board={clear} />;
}

/** O personagem com a peça dele no tabuleiro num quadradinho ao lado ("a Bia é o bispo"), para a criança ligar os dois. */
export function WithBoard({ kind, s, children }: { kind: Kind; s: number; children: React.ReactNode }) {
  const bd = useBoardSkin(); const same = usePrefs().pieces === 'personagens';
  if (same) return <>{children}</>;
  return (
    <View>
      {children}
      <View pointerEvents="none" style={{ position: 'absolute', right: -s * 0.3, bottom: -s * 0.12, width: s + 6, height: s + 6, borderRadius: s * 0.24, borderWidth: 3, borderColor: K.ink, backgroundColor: bd.board.dark, alignItems: 'center', justifyContent: 'center' }}>
        <PieceOn kind={kind} size={s * 0.92} still />
      </View>
    </View>
  );
}

export const PIECE_NAME: Record<Kind, string> = { p: 'Peão', r: 'Torre', n: 'Cavalo', b: 'Bispo', q: 'Rainha', k: 'Rei' };
/** Nome da peça tocada, numa etiqueta que aparece embaixo dela (em cima, na última fileira) e some sozinha (não atrapalha o toque nas casas). */
export function PieceName({ kind, s, x, y, n }: { kind: Kind; s: number; x: number; y: number; n: number }) {
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => { Animated.sequence([Animated.timing(v, { toValue: 1, duration: 130, useNativeDriver: ND }), Animated.delay(1100), Animated.timing(v, { toValue: 0, duration: 260, useNativeDriver: ND })]).start(); }, []);
  const w = 84, h = 30; const left = Math.max(2, Math.min(n * s - w - 2, (x + 0.5) * s - w / 2));
  const up = y >= n - 1; // embaixo da peça: quase sempre ela anda para a frente, e a etiqueta não tapa as bolinhas
  return (
    <Animated.View pointerEvents="none" style={{ position: 'absolute', left, top: up ? y * s - h - 1 : (y + 1) * s + 1, width: w, height: h, zIndex: 9, opacity: v, transform: [{ scale: v.interpolate({ inputRange: [0, 1], outputRange: [0.7, 1] }) }], backgroundColor: '#ffffff', borderRadius: 12, borderWidth: 2.5, borderColor: K.ink, alignItems: 'center', justifyContent: 'center' }}>
      <Text style={{ fontFamily: KF.title, fontSize: 16, lineHeight: 20, color: K.ink }}>{PIECE_NAME[kind]}</Text>
    </Animated.View>
  );
}

/** Progresso sem números: uma bolinha por pergunta ou rodada (feitas cheias, a da vez maior). */
export function Dots({ n, i, label }: { n: number; i: number; label?: string }) {
  return (
    <View accessibilityLabel={`${label ?? 'Parte'} ${i + 1} de ${n}`} style={{ flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 8 }}>
      {Array.from({ length: n }, (_, k) => {
        const big = k === i;
        return <View key={k} style={{ width: big ? 22 : 16, height: big ? 22 : 16, borderRadius: 11, borderWidth: 3, borderColor: K.ink, backgroundColor: k < i ? '#5cb86a' : big ? K.yellow : '#ffffff' }} />;
      })}
    </View>
  );
}

export const Star = ({ size, on = true }: { size: number; on?: boolean }) => (
  <Svg width={size} height={size} viewBox="-12 -12 24 24"><Path d="M0 -10 L3 -3 L10 -3 L4.5 1.5 L6.5 9 L0 4.5 L-6.5 9 L-4.5 1.5 L-10 -3 L-3 -3 Z" fill={on ? K.yellow : '#dfe7ee'} stroke={on ? K.ink : '#c3cfdb'} strokeWidth={1.8} strokeLinejoin="round" /></Svg>
);
const Rock = ({ size }: { size: number }) => (
  <Svg width={size} height={size} viewBox="0 0 40 40"><Path d="M6 30 L10 16 L20 9 L31 13 L35 28 L28 33 L12 34 Z" fill="#a7a9b4" stroke={K.ink} strokeWidth={2.5} strokeLinejoin="round" /><Path d="M14 18 L20 14" stroke="#fff" strokeWidth={2.5} strokeLinecap="round" /></Svg>
);
const Hole = ({ size }: { size: number }) => (
  <Svg width={size} height={size} viewBox="0 0 40 40"><Ellipse cx={20} cy={22} rx={16} ry={11} fill="#3b2a1e" stroke={K.ink} strokeWidth={2.5} /><Ellipse cx={20} cy={24} rx={11} ry={6} fill="#1a120c" /><Path d="M6 20 q4 -5 8 -1 M26 19 q4 -4 8 1" stroke="#7a5a3a" strokeWidth={2.5} fill="none" strokeLinecap="round" /></Svg>
);
const Portal = ({ size }: { size: number }) => (
  <Svg width={size} height={size} viewBox="0 0 40 40"><Circle cx={20} cy={20} r={16} fill="#8e6fd1" stroke={K.ink} strokeWidth={2.5} /><Path d="M20 8 a12 12 0 1 1 -12 12 a9 9 0 1 1 9 -9 a6 6 0 1 1 -6 6" fill="none" stroke="#fff" strokeWidth={2.6} strokeLinecap="round" /></Svg>
);
const Ice = ({ size }: { size: number }) => (
  <Svg width={size} height={size} viewBox="0 0 40 40"><Rect x={1.5} y={1.5} width={37} height={37} rx={5} fill="#d6f1ff" stroke="#9fd8ff" strokeWidth={2} /><Path d="M9 14 l8 -6 M10 22 l14 -11 M26 31 l6 -5" stroke="#fff" strokeWidth={3} strokeLinecap="round" /></Svg>
);

export type Cell = { kind?: Kind; color?: 'w' | 'b'; star?: boolean; rock?: boolean; shield?: boolean; hole?: boolean; portal?: boolean; ice?: boolean };
type Trap = { kind: 'hole' | 'portal' | 'ice'; at: string; to: string } | null | undefined;

/** Onde está cada peça: "c2wp c5bp" (casa, cor, peça). */
const piecesAt = (cells: Record<string, Cell>, hero?: { kind: Kind; at: string; color?: 'w' | 'b' } | null) =>
  [...Object.entries(cells).flatMap(([a, c]) => (c.kind ? [a + (c.color ?? 'b') + c.kind] : [])), ...(hero ? [hero.at + (hero.color ?? 'w') + hero.kind] : [])].join(' ');

/** Tabuleiro pequeno (n×n) de toque. As casas entram em onda, o herói desliza e reage, e as armadilhas se mexem. */
/** Camada que ocupa a casa inteira, com o desenho no meio. */
const CENTER = { position: 'absolute' as const, left: 0, top: 0, right: 0, bottom: 0, alignItems: 'center' as const, justifyContent: 'center' as const };

export function KidBoard({ n, px, cells, hero, dots = [], danger = [], risky = [], sel, onTap, onDrop, flash, last, trap, heroMood, hint, gaze, say, moods, demo, points }: {
  /** Mostra quanto vale a peça capturada ("+3"): só nos jogos que contam pontos. */ points?: boolean;
  n: number; px: number; cells: Record<string, Cell>; hero?: { kind: Kind; at: string; color?: 'w' | 'b' } | null;
  dots?: string[]; danger?: string[]; /** Bolinhas vermelhas: lá a peça pode ser capturada (mini-partidas). */ risky?: string[]; sel?: string | null; onTap: (s: string) => void; flash?: 'ok' | 'bad' | null;
  /** Peça arrastada de `from` até `to`. Sem isso, soltar numa casa vale como tocar nela (o herói já está escolhido). */
  onDrop?: (from: string, to: string) => void;
  /** Último lance de uma peça das casas (Guerra dos Peões): ela desliza de `from` até `to`. */
  last?: { from: string; to: string; n: number } | null;
  /** Armadilha do último lance: portal e buraco fazem o herói sumir e reaparecer em vez de deslizar. */
  trap?: Trap;
  heroMood?: Mood;
  /** Humor das peças das casas por cor (ex.: fim da Guerra dos Peões). */ moods?: { w?: Mood; b?: Mood };
  /** Casa da dica: a Faísca voa até ela. */ hint?: string | null;
  /** Casa para onde o herói olha (a jogada boa). */ gaze?: string | null;
  /** Fala do herói num balãozinho em cima dele. */ say?: { t: string; n: number } | null;
  /** Peça fantasma: uma cópia clarinha do herói desliza até esta casa e volta (mostra o movimento sem texto). */ demo?: string | null;
}) {
  const prefs = usePrefs(); const tc = toneColors(prefs);
  const s = px / n;
  const bd = useBoardSkin(); const skinSet = useSkinSet(); const calm = useCalm();
  // Efeitos: a peça capturada espera a pancada de quem ataca e depois voa para fazer a cena dela; estrela pega sobe e some.
  type Fx = { id: number; sq: string; cell: Cell; star?: boolean; hit: number; on: boolean; ox: number; oy: number };
  const prev = useRef<{ cells: Record<string, Cell>; hero?: string; n: number }>({ cells, hero: hero?.at, n: last?.n ?? 0 });
  const [fx, setFx] = useState<Fx[]>([]);
  const fxId = useRef(0); const [hits, setHits] = useState(0);
  /** Casa onde a criança acabou de soltar uma peça com o dedo (o ataque começa já em cima da casa). */
  const dropAt = useRef<{ to: string; t: number } | null>(null);
  const dropped = (sq: string) => dropAt.current?.to === sq && Date.now() - dropAt.current.t < 500;
  const far = (a: string, b: string) => { const [x1, y1] = xy(a), [x2, y2] = xy(b); return Math.max(Math.abs(x1 - x2), Math.abs(y1 - y2)); };
  /** O herói atacando: enquanto dura, ele é desenhado pelo golpe. */
  const [strike, setStrike] = useState<{ id: number; from: string; to: string; kind: Kind; hit: number; drop: boolean } | null>(null);
  const [promo, setPromo] = useState<{ id: number; sq: string; wait: number } | null>(null); const kindWas = useRef(hero?.kind);
  // A última jogada de uma peça das casas foi captura? (visto uma vez, na hora em que ela chega)
  const lastHit = useRef<{ n: number; hit: number; drop: boolean; took: boolean; /** Jogada desfeita: a peça aparece parada. */ back?: boolean }>({ n: last?.n ?? 0, hit: 0, drop: false, took: false });
  if (!last) lastHit.current = { n: 0, hit: 0, drop: false, took: false };
  else if (last.n < lastHit.current.n) lastHit.current = { n: last.n, hit: 0, drop: false, took: false, back: true };
  if (last && last.n > lastHit.current.n) {
    const o = prev.current.cells[last.to], nw = cells[last.to]; const took = !!o?.kind && !!nw?.kind && o.color !== nw.color; const drop = !!dropped(last.to);
    lastHit.current = { n: last.n, took, drop, hit: took ? hitMs(nw!.kind!, far(last.from, last.to), drop) : 0 };
  }
  const here = useRef(true); useEffect(() => { here.current = true; return () => { here.current = false; }; }, []);
  useLayoutEffect(() => {
    const old = prev.current; const add: Fx[] = []; const moved = !!last && last.n > old.n;
    for (const k of Object.keys(old.cells)) {
      const o = old.cells[k]; const byHero = !!hero && hero.at === k && old.hero !== k;
      if (o.star && !cells[k]?.star) { add.push({ id: ++fxId.current, sq: k, cell: o, star: true, hit: 0, on: true, ox: 0, oy: 0 }); continue; }
      if (!o.kind || !(byHero || (moved && last!.to === k && lastHit.current.took))) continue;
      const from = byHero ? old.hero! : last!.from; const drop = byHero ? !!dropped(k) : lastHit.current.drop;
      const hit = byHero ? hitMs(kindWas.current ?? hero!.kind, far(from, k), drop) : lastHit.current.hit;
      const [x, y] = xy(k); const [ox, oy] = stageOf(x, n - 1 - y, n, Math.sign(x - xy(from)[0]));
      add.push({ id: ++fxId.current, sq: k, cell: o, hit, on: hit <= 0, ox, oy });
      if (byHero && !calm) { const id = fxId.current; setStrike({ id, from, to: k, kind: kindWas.current ?? hero!.kind, hit, drop }); setTimeout(() => here.current && setStrike(q => (q?.id === id ? null : q)), hit + 430); }
    }
    if (hero && kindWas.current !== undefined && kindWas.current !== hero.kind && old.hero !== hero.at) setPromo({ id: ++fxId.current, sq: hero.at, wait: add.some(q => q.sq === hero.at && !q.star) ? add.find(q => q.sq === hero.at)!.hit + 1100 : 380 });
    kindWas.current = hero?.kind;
    prev.current = { cells, hero: hero?.at, n: last?.n ?? 0 };
    if (!add.length) return;
    setFx(f => [...f, ...add]);
    add.forEach(q => {
      if (!q.star) setTimeout(() => { if (!here.current) return; setHits(h => h + 1); setFx(f => f.map(z => (z.id === q.id ? { ...z, on: true } : z))); }, q.hit);
      setTimeout(() => here.current && setFx(f => f.filter(z => z.id !== q.id)), q.star ? 1000 : q.hit + 1750);
    });
  });
  const pos = (a: string) => { const [x, y] = xy(a); return { left: x * s, top: (n - 1 - y) * s }; };
  // Faísca: voa do canto até a casa da dica e fica pulsando ali.
  const fly = useRef(new Animated.ValueXY({ x: px - s * 0.4, y: -s * 0.9 })).current;
  const ringH = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    if (!hint) return;
    const p = pos(hint);
    fly.setValue({ x: px - s * 0.4, y: -s * 0.9 });
    Animated.spring(fly, { toValue: { x: p.left + s * 0.15, y: p.top - s * 0.55 }, speed: 6, bounciness: 9, useNativeDriver: false }).start();
    const a = Animated.loop(Animated.timing(ringH, { toValue: 1, duration: 1100, easing: Easing.out(Easing.quad), useNativeDriver: ND }));
    ringH.setValue(0); a.start(); return () => a.stop();
  }, [hint, px]);
  // Balãozinho de fala do herói.
  const [bubble, setBubble] = useState<string | null>(null);
  const pop = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    if (!say) return;
    setBubble(say.t); pop.setValue(0);
    Animated.spring(pop, { toValue: 1, speed: 14, bounciness: 12, useNativeDriver: ND }).start();
    const t = setTimeout(() => setBubble(null), 2400); return () => clearTimeout(t);
  }, [say?.n]);
  const gz: [number, number] | null = hero && gaze ? (() => { const [hx, hy] = xy(hero.at), [gx, gy] = xy(gaze); return [Math.max(-1, Math.min(1, gx - hx)), Math.max(-1, Math.min(1, hy - gy))]; })() : null;
  // Entrada: as casas aparecem em onda, da diagonal de cima para baixo.
  const enter = useRef(new Animated.Value(0)).current;
  useEffect(() => { if (calm) { enter.setValue(1); return; } enter.setValue(0); Animated.timing(enter, { toValue: 1, duration: 650 + n * 40, easing: Easing.out(Easing.quad), useNativeDriver: ND }).start(); }, [n]);
  // Giro contínuo dos portais e brilho das estrelas.
  const spin = useRef(new Animated.Value(0)).current;
  useEffect(() => { if (calm) return; const a = Animated.loop(Animated.timing(spin, { toValue: 1, duration: 2400, easing: Easing.linear, useNativeDriver: ND })); a.start(); return () => a.stop(); }, [calm]);
  const anim = useRef(new Animated.ValueXY(hero ? { x: pos(hero.at).left, y: pos(hero.at).top } : { x: 0, y: 0 })).current;
  const heroWas = useRef(hero?.at);
  const hop = useRef(new Animated.Value(0)).current;
  const warp = useRef(new Animated.Value(1)).current;
  const [trail, setTrail] = useState<{ id: number; sq: string; dx: number; dy: number } | null>(null);
  const [ripple, setRipple] = useState<{ id: number; sq: string } | null>(null);
  const ring = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    if (!hero) return;
    const p = pos(hero.at);
    if (heroWas.current === undefined || heroWas.current === hero.at) anim.setValue({ x: p.left, y: p.top });
    else if (strike?.to === hero.at) anim.setValue({ x: p.left, y: p.top }); // capturando: o golpe (`AttackFx`) desenha o caminho
    else if (trap && trap.to === hero.at && trap.kind !== 'ice') {
      // Portal e buraco: some (girando ou caindo) e reaparece no outro lugar.
      Animated.timing(warp, { toValue: 0, duration: trap.kind === 'hole' ? 420 : 260, easing: Easing.in(Easing.quad), useNativeDriver: ND }).start(() => {
        anim.setValue({ x: p.left, y: p.top });
        Animated.spring(warp, { toValue: 1, speed: 12, bounciness: 12, useNativeDriver: ND }).start();
      });
    } else {
      const from = pos(heroWas.current);
      if (!calm) setTrail({ id: Date.now(), sq: hero.at, dx: from.left - p.left, dy: from.top - p.top });
      Animated.spring(anim, { toValue: { x: p.left, y: p.top }, useNativeDriver: false, speed: trap?.kind === 'ice' ? 9 : 14, bounciness: 7 }).start();
      hop.setValue(0); Animated.timing(hop, { toValue: 1, duration: 320, easing: Easing.out(Easing.quad), useNativeDriver: false }).start();
      setTimeout(() => { setRipple({ id: Date.now(), sq: hero.at }); ring.setValue(0); Animated.timing(ring, { toValue: 1, duration: 520, easing: Easing.out(Easing.cubic), useNativeDriver: ND }).start(); }, 230);
    }
    heroWas.current = hero.at;
  }, [hero?.at, px]);
  // Peça fantasma: vai até a casa do `demo` e volta, 3 vezes (com "Animações calmas", fica parada lá).
  const ghost = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    if (!demo || !hero) return;
    if (calm) { ghost.setValue(1); return; }
    ghost.setValue(0);
    const one = Animated.sequence([Animated.delay(350), Animated.timing(ghost, { toValue: 1, duration: 700, easing: Easing.inOut(Easing.quad), useNativeDriver: false }), Animated.delay(450), Animated.timing(ghost, { toValue: 0, duration: 0, useNativeDriver: false })]);
    const a = Animated.loop(one, { iterations: 3 }); a.start(); return () => a.stop();
  }, [demo, hero?.at, calm]);
  // Tocar ou arrastar: um só gesto sobre o tabuleiro. Toque = escolher a casa; arrastar uma peça branca = levar até a casa.
  const at = (lx: number, ly: number) => { const x = Math.floor(lx / s), yy = n - 1 - Math.floor(ly / s); return x >= 0 && x < n && yy >= 0 && yy < n ? 'abcdefgh'[x] + (yy + 1) : null; };
  /** Mira com folga: um toque um pouco fora da bolinha vale para ela (menos bolinha arriscada ou buraco, para não errar sem querer). */
  const aim = (sq: string | null, lx: number, ly: number, max: number) => {
    if (sq && (dots.includes(sq) || hero?.at === sq || cells[sq]?.color === 'w')) return sq;
    const ok = dots.filter(d => !risky.includes(d) && !danger.includes(d) && !cells[d]?.hole);
    return nearSquare(lx / s, ly / s, ok.map(d => ({ d, x: xy(d)[0], y: n - 1 - xy(d)[1] })), max)?.d ?? sq;
  };
  const live = useRef({ hero, cells, onTap, onDrop, s, pos, aim });
  live.current = { hero, cells, onTap, onDrop, s, pos, aim };
  const [drag, setDrag] = useState<{ from: string; kind: Kind; color: 'w' | 'b'; over: string | null } | null>(null);
  const dragXY = useRef(new Animated.ValueXY({ x: 0, y: 0 })).current;
  const g = useRef<{ from: string | null; x0: number; y0: number; on: boolean }>({ from: null, x0: 0, y0: 0, on: false });
  const pan = useRef(PanResponder.create({
    onStartShouldSetPanResponderCapture: () => true,
    onMoveShouldSetPanResponderCapture: () => true,
    onPanResponderGrant: e => { stopSpeak(); const { locationX: lx, locationY: ly } = e.nativeEvent; g.current = { from: at(lx, ly), x0: lx, y0: ly, on: false }; },
    onPanResponderMove: (_e, gs) => {
      const L = live.current; const st = g.current; if (!st.from) return;
      const piece = L.hero?.at === st.from ? { kind: L.hero.kind, color: L.hero.color ?? 'w' } : L.cells[st.from]?.kind && L.cells[st.from].color === 'w' ? { kind: L.cells[st.from].kind!, color: 'w' as const } : null;
      if (!piece) return;
      if (!st.on && Math.hypot(gs.dx, gs.dy) > L.s * 0.22) { st.on = true; setDrag({ from: st.from, kind: piece.kind, color: piece.color, over: null }); }
      if (st.on) {
        const x = st.x0 + gs.dx, y = st.y0 + gs.dy;
        dragXY.setValue({ x: x - L.s * 0.6, y: y - L.s * 0.85 });
        if (L.hero?.at === st.from) anim.setValue({ x: x - L.s / 2, y: y - L.s * 0.75 });
        const o = at(x, y); setDrag(d => (d && d.over !== o ? { ...d, over: o } : d));
      }
    },
    onPanResponderRelease: (_e, gs) => {
      const L = live.current; const st = g.current; g.current = { ...st, on: false };
      if (!st.from) return;
      if (!st.on) { L.onTap(L.aim(st.from, st.x0, st.y0, TAP_SLACK)!); return; }
      const over = at(st.x0 + gs.dx, st.y0 + gs.dy); const to = over === st.from ? over : L.aim(over, st.x0 + gs.dx, st.y0 + gs.dy, DROP_SLACK);
      setDrag(null); if (to) dropAt.current = { to, t: Date.now() };
      if (to && to !== st.from) { if (L.onDrop) L.onDrop(st.from, to); else L.onTap(to); }
      // Se a jogada não valeu, o herói volta para a casa dele.
      setTimeout(() => { const h = live.current.hero; if (h) { const p = live.current.pos(h.at); Animated.spring(anim, { toValue: { x: p.left, y: p.top }, speed: 16, bounciness: 6, useNativeDriver: false }).start(); } }, 30);
    },
    onPanResponderTerminate: () => { g.current.on = false; setDrag(null); const h = live.current.hero; if (h) anim.setValue({ x: live.current.pos(h.at).left, y: live.current.pos(h.at).top }); },
  })).current;
  const own = boardById(bd.id); // tabuleiro da Loja: desenho próprio nas casas e na moldura
  const squares: React.ReactNode[] = [];
  for (let y = n - 1; y >= 0; y--) for (let x = 0; x < n; x++) {
    const a = 'abcdefgh'[x] + (y + 1); const c = cells[a];
    const light = (x + y) % 2 === 1;
    const d = (x + (n - 1 - y)) / (2 * n - 2 || 1) * 0.6;
    const sc = enter.interpolate({ inputRange: [d, d + 0.4], outputRange: [0, 1], extrapolate: 'clamp' });
    const capturable = !!c?.kind && c.color !== 'w' && dots.includes(a);
    squares.push(
      <Animated.View key={a} style={{ position: 'absolute', left: x * s, top: (n - 1 - y) * s, width: s, height: s, opacity: sc, transform: [{ scale: sc }] }}>
        <View accessibilityLabel={a} style={{ width: s, height: s, backgroundColor: light ? bd.board.light : bd.board.dark, alignItems: 'center', justifyContent: 'center' }}>
          {own ? c?.ice ? null : <SquareArt id={own.id} x={x} y={n - 1 - y} light={light} size={s} /> : !light && !c?.ice ? <View pointerEvents="none" style={[CENTER, { opacity: prefs.pieces === 'personagens' ? 0.17 : 0.09 }]}><Motif id={AURA[bd.id].m} color="#ffffff" size={s * 0.62} /></View> : null}
          {c?.ice ? <View style={{ position: 'absolute', left: 0, top: 0 }}><Ice size={s} /></View> : null}
          {danger.includes(a) ? <View style={{ position: 'absolute', left: 0, top: 0, right: 0, bottom: 0, backgroundColor: tc.danger, alignItems: 'center', justifyContent: 'center' }}><Text style={{ fontFamily: KF.title, fontSize: s * 0.42, color: '#ffffff', opacity: 0.9 }}>✕</Text></View> : null}
          {sel === a || drag?.from === a ? <View style={{ position: 'absolute', left: 0, top: 0, right: 0, bottom: 0, backgroundColor: 'rgba(124,200,255,0.45)' }} /> : null}
          {drag?.over === a && drag.from !== a ? <View style={{ position: 'absolute', left: 2, top: 2, right: 2, bottom: 2, borderRadius: 10, borderWidth: 4, borderColor: dots.includes(a) ? K.ok : '#ffffff' }} /> : null}
          {/* Cada camada fica centralizada por cima da outra (antes elas se empilhavam e a bolinha ia para baixo do buraco). */}
          {c?.hole ? <View pointerEvents="none" style={CENTER}><Hole size={s * 0.86} /></View> : null}
          {c?.portal ? <View pointerEvents="none" style={CENTER}><Animated.View style={{ transform: [{ rotate: spin.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '360deg'] }) }] }}><Portal size={s * 0.86} /></Animated.View></View> : null}
          {c?.rock ? <View pointerEvents="none" style={CENTER}><Rock size={s * 0.8} /></View> : null}
          {c?.star ? <View pointerEvents="none" style={CENTER}><Animated.View style={{ transform: [{ rotate: spin.interpolate({ inputRange: [0, 0.5, 1], outputRange: ['-8deg', '8deg', '-8deg'] }) }] }}><Star size={s * 0.62} /></Animated.View></View> : null}
          {/* A peça da última jogada fica numa camada por cima (senão passava por baixo das casas ao subir). */}
          {c?.kind ? (last && last.to === a ? null
            : <View style={{ opacity: drag?.from === a ? 0.25 : c.shield ? 0.95 : 1 }}><PieceOn kind={c.kind} color={c.color ?? 'b'} size={s * 0.92} mood={moods?.[c.color ?? 'b'] ?? (capturable ? 'perigo' : 'feliz')} /></View>) : null}
          {dots.includes(a) ? (c?.kind || c?.star
            ? <View pointerEvents="none" style={{ position: 'absolute', left: 3, top: 3, right: 3, bottom: 3, borderRadius: s, borderWidth: 4, borderColor: risky.includes(a) ? tc.bad : K.yellow }} />
            : <View pointerEvents="none" style={CENTER}><View style={{ width: risky.includes(a) ? s * 0.38 : s * 0.3, height: risky.includes(a) ? s * 0.38 : s * 0.3, borderRadius: s, backgroundColor: c?.hole || risky.includes(a) ? tc.bad : K.yellow, borderWidth: 3, borderColor: K.ink, alignItems: 'center', justifyContent: 'center' }}>{risky.includes(a) ? <Text style={{ fontFamily: KF.title, fontSize: s * 0.2, lineHeight: s * 0.24, color: '#ffffff' }}>✕</Text> : null}</View></View>) : null}
        </View>
      </Animated.View>,
    );
  }
  const landed = fx.filter(f => !f.star && f.on); const strong = landed.length ? ({ p: 3.5, n: 5, b: 5, r: 7, q: 9, k: 5 } as Record<Kind, number>)[landed[landed.length - 1].cell.kind!] : 4;
  const shake = useShake(hits, !calm, strong);
  const mood: Mood = flash === 'bad' ? 'ops' : flash === 'ok' ? 'vitoria' : heroMood ?? 'feliz';
  return (
    <Animated.View style={{ width: px + FRAME * 2, height: px + FRAME * 2, padding: FRAME, borderRadius: 18, backgroundColor: flash === 'ok' ? tc.ok : flash === 'bad' ? tc.bad : bd.board.frame, alignSelf: 'center', transform: shake }}>
      {own && !flash ? <FrameTrim id={own.id} radius={18} /> : null}
      <View {...pan.panHandlers} {...(/* o teste do app lê as peças daqui */ { dataSet: { pos: piecesAt(cells, hero) } } as object)} accessibilityLabel="Tabuleiro" style={{ width: px, height: px, borderRadius: 13, overflow: 'hidden', backgroundColor: K.frame }}>
        {squares}
        {prefs.pieces === 'personagens' ? <BoardParticles skin={bd} size={px} opacity={0.45} /> : null}
        {sel && cells[sel]?.kind ? <PieceName key={'nome' + sel} kind={cells[sel].kind!} s={s} x={xy(sel)[0]} y={n - 1 - xy(sel)[1]} n={n} /> : null}
        {trail ? (() => { const p = pos(trail.sq); return <View key={trail.id} pointerEvents="none" style={{ position: 'absolute', left: p.left, top: p.top, width: s, height: s, zIndex: 3 }}><Trail skin={skinById(skinSet[hero?.color ?? 'w'])} s={s} dx={trail.dx} dy={trail.dy} ms={260} /></View>; })() : null}
        {ripple ? (() => { const p = pos(ripple.sq); return (
          <Animated.View key={ripple.id} pointerEvents="none" style={{ position: 'absolute', left: p.left, top: p.top, width: s, height: s, borderRadius: s, borderWidth: 4, borderColor: '#ffffff', opacity: ring.interpolate({ inputRange: [0, 1], outputRange: [0.9, 0] }), transform: [{ scale: ring.interpolate({ inputRange: [0, 1], outputRange: [0.5, 1.5] }) }] }} />
        ); })() : null}
        {last && cells[last.to]?.kind ? (() => {
          const c = cells[last.to]; const p = pos(last.to), q = pos(last.from); const L = lastHit.current; const color = c.color ?? 'b'; const sk = skinById(skinSet[color]);
          const near = c.color !== 'w' && dots.includes(last.to);
          const piece = <PieceOn kind={c.kind!} color={color} size={s * 0.92} mood={moods?.[color] ?? (near ? 'perigo' : L.took && L.n === last.n ? 'animado' : 'feliz')} />;
          return (
            <View key={`${last.from}${last.to}${last.n}`} pointerEvents="none" style={{ position: 'absolute', left: p.left, top: p.top, width: s, height: s, alignItems: 'center', justifyContent: 'center', zIndex: 4, opacity: drag?.from === last.to ? 0.25 : 1 }}>
              {L.took && L.n === last.n ? <AttackFx kind={c.kind!} skin={sk} size={s} dx={q.left - p.left} dy={q.top - p.top} hit={L.hit} drop={L.drop}>{piece}</AttackFx>
                : L.back ? piece : <MoveFx skin={sk} size={s} dx={q.left - p.left} dy={q.top - p.top} ms={260}>{piece}</MoveFx>}
            </View>
          );
        })() : null}
        {strike && hero ? (() => { const p = pos(strike.to), q = pos(strike.from); return (
          <View key={'golpe' + strike.id} pointerEvents="none" style={{ position: 'absolute', left: p.left, top: p.top, width: s, height: s, zIndex: 5 }}>
            <AttackFx kind={strike.kind} skin={skinById(skinSet[hero.color ?? 'w'])} size={s} dx={q.left - p.left} dy={q.top - p.top} hit={strike.hit} drop={strike.drop}><PieceOn kind={hero.kind} color={hero.color ?? 'w'} size={s * 0.95} mood={fx.some(f => f.id === strike.id && f.on) ? 'vitoria' : 'animado'} /></AttackFx>
          </View>
        ); })() : null}
        {promo ? (() => { const p = pos(promo.sq); return <View key={'promo' + promo.id} pointerEvents="none" style={{ position: 'absolute', left: p.left, top: p.top, width: s, height: s, zIndex: 7 }}><PromoteFx size={s} skin={skinById(skinSet.w)} delay={promo.wait} room={[xy(promo.sq)[0] + 0.5, n - xy(promo.sq)[0] - 0.5]} /></View>; })() : null}
        {fx.map(f => { const [fx_, fy] = xy(f.sq); return (
          <View key={f.id} pointerEvents="none" style={{ position: 'absolute', left: fx_ * s, top: (n - 1 - fy) * s, width: s, height: s, alignItems: 'center', justifyContent: 'center', zIndex: f.star || !f.on ? 3 : 6 }}>
            {f.star ? <StarPop size={s}><Star size={s * 0.62} /></StarPop> : <CaptureFx skin={captureSkin(skinSet, f.cell.color ?? 'b', skinById)} size={s} info={{ kind: f.cell.kind!, hit: f.hit, ox: f.ox, oy: f.oy, room: [fx_ + 0.5, n - fx_ - 0.5], points: points ? VALUE[f.cell.kind!] : undefined }} before={<PieceOn kind={f.cell.kind!} color={f.cell.color ?? 'b'} size={s * 0.92} mood="perigo" still />}><PieceOn kind={f.cell.kind!} color={f.cell.color ?? 'b'} size={s * 0.92} mood="tonto" still /></CaptureFx>}
          </View>
        ); })}
        {hero ? (
          <Animated.View pointerEvents="none" style={{ position: 'absolute', width: s, height: s, alignItems: 'center', justifyContent: 'center', zIndex: 4, opacity: strike ? 0 : 1, transform: [...anim.getTranslateTransform(), { scale: hop.interpolate({ inputRange: [0, 0.4, 1], outputRange: [1, 1.22, 1] }) }] }}>
            <Animated.View style={{ opacity: warp, transform: [{ scale: warp }, { rotate: warp.interpolate({ inputRange: [0, 1], outputRange: [trap?.kind === 'hole' ? '540deg' : '-200deg', '0deg'] }) }] }}>
              <View style={{ transform: [{ scale: drag && drag.from === hero.at ? 1.25 : 1 }] }}><PieceOn kind={hero.kind} color={hero.color ?? 'w'} size={s * 0.95} mood={drag && drag.from === hero.at ? 'animado' : mood} gaze={gz} /></View>
            </Animated.View>
          </Animated.View>
        ) : null}
        {demo && hero ? (() => { const p0 = pos(hero.at), p1 = pos(demo); return (
          <Animated.View pointerEvents="none" style={{ position: 'absolute', width: s, height: s, alignItems: 'center', justifyContent: 'center', zIndex: 5, opacity: ghost.interpolate({ inputRange: [0, 0.15, 1], outputRange: [0, 0.55, 0.55] }), left: ghost.interpolate({ inputRange: [0, 1], outputRange: [p0.left, p1.left] }), top: ghost.interpolate({ inputRange: [0, 1], outputRange: [p0.top, p1.top] }) }}>
            <PieceOn kind={hero.kind} color={hero.color ?? 'w'} size={s * 0.95} mood="animado" still />
          </Animated.View>
        ); })() : null}
        {demo && hero ? (() => { const p1 = pos(demo); return <View pointerEvents="none" style={{ position: 'absolute', left: p1.left + 4, top: p1.top + 4, width: s - 8, height: s - 8, borderRadius: s, borderWidth: 3, borderStyle: 'dashed', borderColor: '#ffffff', zIndex: 2 }} />; })() : null}
        {drag && drag.from !== hero?.at ? (
          <Animated.View pointerEvents="none" style={{ position: 'absolute', zIndex: 8, transform: dragXY.getTranslateTransform() }}>
            <PieceOn kind={drag.kind} color={drag.color} size={s * 1.2} mood="animado" still />
          </Animated.View>
        ) : null}
      </View>
      {hint ? (() => { const p = pos(hint); return (
        <Animated.View pointerEvents="none" style={{ position: 'absolute', left: FRAME + p.left, top: FRAME + p.top, width: s, height: s, borderRadius: s, borderWidth: 4, borderColor: K.yellow, opacity: ringH.interpolate({ inputRange: [0, 1], outputRange: [0.95, 0] }), transform: [{ scale: ringH.interpolate({ inputRange: [0, 1], outputRange: [0.6, 1.3] }) }] }} />
      ); })() : null}
      {hint ? (
        <Animated.View pointerEvents="none" style={{ position: 'absolute', left: FRAME, top: FRAME, zIndex: 9, transform: fly.getTranslateTransform() }}>
          <Faisca size={s * 0.7} />
        </Animated.View>
      ) : null}
      {bubble && hero ? (() => {
        const p = pos(hero.at); const bw = Math.min(230, px * 0.7);
        const left = Math.max(0, Math.min(px - bw, p.left + s / 2 - bw / 2)); const below = p.top < s * 1.2;
        return (
          <Animated.View pointerEvents="none" style={{ position: 'absolute', left: FRAME + left, top: below ? FRAME + p.top + s * 0.98 : undefined, bottom: below ? undefined : px + FRAME - p.top + 2, width: bw, zIndex: 10, opacity: pop, transform: [{ scale: pop.interpolate({ inputRange: [0, 1], outputRange: [0.6, 1] }) }] }}>
            <View style={{ backgroundColor: '#ffffff', borderRadius: 16, borderWidth: 3, borderColor: K.ink, paddingHorizontal: 12, paddingVertical: 7 }}>
              <Text style={{ fontFamily: KF.title, fontSize: 16, color: K.ink, textAlign: 'center' }}>{bubble}</Text>
            </View>
          </Animated.View>
        );
      })() : null}
    </Animated.View>
  );
}

/** Lê o texto em voz alta (português do Brasil), quando o aparelho tem voz. */
/** Voz automática do navegador (quando a fala ainda não foi gravada). */
function tts(text: string, fim: () => void) {
  if (Platform.OS !== 'web' || typeof window === 'undefined' || !('speechSynthesis' in window)) { fim(); return; }
  const synth = window.speechSynthesis; synth.cancel();
  const u = new SpeechSynthesisUtterance(text.replace(/[!?]/g, m => m + ' '));
  u.lang = 'pt-BR'; u.rate = 0.95; u.pitch = 1.1;
  const v = synth.getVoices().find(x => x.lang?.toLowerCase().startsWith('pt-br')) ?? synth.getVoices().find(x => x.lang?.toLowerCase().startsWith('pt'));
  if (v) u.voice = v;
  u.onend = fim; u.onerror = fim;
  synth.speak(u);
}
// Fila de falas (regra em `falas.ts`): uma tocando e no máximo uma esperando.
let fila: Fila = SEM_FALA; let vez = 0; let desde = 0; let vigia: ReturnType<typeof setInterval> | null = null;
function calar() { vez++; stopRecorded(); try { if (canSpeak()) window.speechSynthesis.cancel(); } catch {} }
function andar(p: Passo) {
  fila = p.fila;
  if (p.parar) calar();
  if (p.tocar !== null) {
    const minha = ++vez; desde = Date.now(); const text = p.tocar;
    const fim = () => { if (minha === vez) andar(acabou(fila)); };
    if (!playRecorded(text, fim)) tts(text, fim);
  }
  // Alguns navegadores não avisam que a fala acabou: confere de tempos em tempos para a fila não travar.
  if (fila.now && !vigia) vigia = setInterval(() => { if (Date.now() - desde > 1000 && (!talking() || Date.now() - desde > 30000)) andar(acabou(fila)); }, 400);
  if (!fila.now && vigia) { clearInterval(vigia); vigia = null; }
}
/** Fala uma frase já, cortando o que estiver tocando (alto-falante, filmes, aviso com pergunta): a gravação, se existir
 *  (Estúdio de voz ou publicada no site); senão, a voz automática. Sai no próprio toque (o iPhone exige). */
export function speak(text: string) { andar(pedir(fila, text, true, Date.now())); }
/** Fala quando chegar a vez (recados do jogo): não corta a instrução que está sendo lida. */
export function falar(text: string) { andar(pedir(fila, text, false, Date.now())); }
/** Trocou de tela: cala o que era da tela anterior. */
export function novaTela() { andar(trocarTela(fila, Date.now())); }
/** Com a voz ligada, fala cada texto novo que aparece. `pergunta`: aviso que a criança precisa ouvir antes de decidir. */
export function useFala(text: string | null | undefined, pergunta = false) {
  const on = usePrefs().voice;
  useEffect(() => { if (on && text) (pergunta ? speak : falar)(text); }, [text]);
}
export const canSpeak = () => Platform.OS === 'web' && typeof window !== 'undefined' && 'speechSynthesis' in window;
/** Alguém está falando agora? (a música abaixa) */
export const talking = () => recordedPlaying() || (canSpeak() && window.speechSynthesis.speaking);
/** Para a voz (ao pular uma conversa ou sair da tela). */
export function stopSpeak() { andar(esvaziar()); }

/** Navegação de toda conversa: bolinhas de progresso, "Pular" sempre à esquerda e o botão principal à direita.
 *  Pular some na última fala (aí só falta o botão principal). `dark` é para fundos escuros (história, coroação). */
export function DialogBar({ i, n, cta, onNext, onSkip, dark }: { i: number; n: number; cta: string; onNext: () => void; onSkip: () => void; dark?: boolean }) {
  return (
    <View style={{ gap: 12 }}>
      <View style={{ flexDirection: 'row', justifyContent: 'center', gap: 6 }} accessibilityLabel={`Fala ${i + 1} de ${n}`}>
        {Array.from({ length: n }, (_, k) => <View key={k} style={{ width: k === i ? 22 : 10, height: 10, borderRadius: 5, backgroundColor: k === i ? K.yellow : k < i ? (dark ? 'rgba(255,255,255,0.7)' : K.ink) : dark ? 'rgba(255,255,255,0.3)' : '#c9d6e3', borderWidth: k === i ? 2 : 0, borderColor: K.ink }} />)}
      </View>
      <View style={{ flexDirection: 'row', gap: 10 }}>
        {i + 1 < n ? <KBtn kind="white" title="Pular" onPress={() => { stopSpeak(); onSkip(); }} style={{ flex: 1 }} /> : null}
        <KBtn title={cta} onPress={onNext} style={{ flex: 2 }} />
      </View>
    </View>
  );
}

/** Botão de brinquedo: cor viva, contorno de tinta e "degrau" embaixo que afunda ao tocar. */
export function KBtn({ title, onPress, kind = 'yellow', small, tight, style }: { title: string; onPress: () => void; kind?: 'yellow' | 'white' | 'green'; small?: boolean; tight?: boolean; style?: any }) {
  const bg = kind === 'yellow' ? K.yellow : kind === 'green' ? K.ok : K.card;
  const fg = kind === 'green' ? '#fff' : K.ink;
  return (
    <Pressable onPress={() => { sfx('pop'); onPress(); }} accessibilityRole="button" style={({ pressed }) => [{ borderRadius: 20, backgroundColor: K.ink, paddingBottom: pressed ? 1 : 5, marginTop: pressed ? 4 : 0 }, style]}>
      <View style={{ backgroundColor: bg, borderRadius: 18, borderWidth: 3, borderColor: K.ink, paddingVertical: small ? 9 : 14, paddingHorizontal: tight ? 6 : 20, alignItems: 'center' }}>
        <Text numberOfLines={1} adjustsFontSizeToFit style={{ fontFamily: KF.title, fontSize: tight ? 15 : small ? 17 : 20, color: fg }}>{title}</Text>
      </View>
    </Pressable>
  );
}

/** Balão de fala do personagem, com botão de ouvir. Tocar no personagem faz cócegas. */
export function Bubble({ kind, color, text, onSpeak, onPress, faceless }: { kind: Kind; color: string; text: string; onSpeak?: () => void; onPress?: () => void; faceless?: boolean }) {
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => { v.setValue(0); Animated.timing(v, { toValue: 1, duration: 300, easing: Easing.out(Easing.back(1.8)), useNativeDriver: false }).start(); }, [text]);
  return (
    <View style={{ flexDirection: faceless ? 'column' : 'row', alignItems: faceless ? 'stretch' : 'flex-end', gap: faceless ? 0 : 8 }}>
      {/* Sem rosto: o personagem grande já está em cima, então o balão aponta para ele. */}
      {faceless ? <View style={{ alignSelf: 'center', width: 0, height: 0, borderLeftWidth: 13, borderRightWidth: 13, borderBottomWidth: 15, borderLeftColor: 'transparent', borderRightColor: 'transparent', borderBottomColor: K.ink }} />
        : <View style={{ width: 70, height: 70, borderRadius: 35, backgroundColor: color, borderWidth: 3, borderColor: K.ink, alignItems: 'center', justifyContent: 'center' }}><KidPiece kind={kind} size={58} mood="animado" tickle /></View>}
      <Animated.View style={{ flex: faceless ? undefined : 1, backgroundColor: K.card, borderRadius: 20, borderBottomLeftRadius: faceless ? 20 : 6, borderWidth: 3, borderColor: K.ink, padding: 13, gap: 6, opacity: v, transform: [{ scale: v.interpolate({ inputRange: [0, 1], outputRange: [0.9, 1] }) }] }}>
        <Pressable disabled={!onPress} onPress={onPress} accessibilityHint={onPress ? 'Toque para a próxima fala' : undefined}>
          <Text style={{ fontFamily: KF.semi, fontSize: 18, lineHeight: 24, color: K.ink }}>{text}</Text>
        </Pressable>
        {onSpeak && canSpeak() ? (
          <Pressable onPress={onSpeak} hitSlop={8} style={{ alignSelf: 'flex-start', flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: '#e3f4ff', borderRadius: 12, borderWidth: 2, borderColor: K.ink, paddingHorizontal: 10, paddingVertical: 4 }}>
            <Svg width={16} height={16} viewBox="0 0 24 24"><Path d="M4 9v6h4l5 4V5L8 9z" fill={K.ink} /><Path d="M16 8.5c1.5 1.8 1.5 5.2 0 7M18.5 6c3 3.3 3 8.7 0 12" stroke={K.ink} strokeWidth={1.8} fill="none" strokeLinecap="round" /></Svg>
            <Text style={{ fontFamily: KF.semi, fontSize: 14, color: K.ink }}>Ouvir</Text>
          </Pressable>
        ) : null}
      </Animated.View>
    </View>
  );
}

/** Cartão de brinquedo (fundo branco, contorno de tinta). */
/** Cadeado para o que ainda não abriu (no lugar de deixar o cartão transparente). */
export const Lock = ({ size = 22, color = '#55627e' }: { size?: number; color?: string }) => (
  <Svg width={size} height={size * 1.15} viewBox="0 0 20 23"><Path d="M5 10 V7 a5 5 0 0 1 10 0 V10" stroke={color} strokeWidth={2.6} fill="none" strokeLinecap="round" /><Rect x={2} y={10} width={16} height={12} rx={3} fill={color} /><Circle cx={10} cy={15.5} r={1.8} fill="#fff" /></Svg>
);

export const KCard = ({ children, style }: { children: React.ReactNode; style?: any }) => (
  <View style={[{ backgroundColor: K.card, borderRadius: 22, borderWidth: 3, borderColor: K.ink, padding: 14 }, style]}>{children}</View>
);

export const BeltIcon = ({ color, tip, size = 40 }: { color: string; tip?: string; size?: number }) => (
  <Svg width={size} height={size * 0.6} viewBox="0 0 50 30"><Rect x={1} y={9} width={48} height={10} rx={3} fill={color} stroke="#26324d" strokeWidth={1.5} />{tip ? <><Rect x={4} y={10.5} width={5} height={7} fill={tip} /><Rect x={41} y={10.5} width={5} height={7} fill={tip} /></> : null}<Path d="M20 19l-5 10M30 19l5 10" stroke="#26324d" strokeWidth={6} strokeLinecap="round" /><Path d="M20 19l-5 10M30 19l5 10" stroke={color} strokeWidth={3.5} strokeLinecap="round" />{tip ? <Path d="M15.5 28l1-2M34.5 28l-1-2" stroke={tip} strokeWidth={3} strokeLinecap="round" /> : null}<Rect x={19} y={7} width={12} height={14} rx={3} fill={color} stroke="#26324d" strokeWidth={1.5} /></Svg>
);

/** Moeda do Xequinho (ganha nas partidas, gasta na Loja). */
export const Coin = ({ size }: { size: number }) => (
  <Svg width={size} height={size} viewBox="-12 -12 24 24">
    <Circle r={10} fill="#ffc93c" stroke={K.ink} strokeWidth={2} />
    <Circle r={6.5} fill="none" stroke="#d9a21c" strokeWidth={1.6} />
    <Path d="M-2.5 -3.5 L0 -5 L2.5 -3.5 V3.5 L0 5 L-2.5 3.5 Z" fill="#fff4dc" stroke={K.ink} strokeWidth={1.2} strokeLinejoin="round" />
  </Svg>
);
