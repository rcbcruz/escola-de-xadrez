// Os personagens do Kids (Pepe, Teca, Bia, Caco, Rita, Beto e os Uvinhas), desenhados em SVG.
// Cada um respira, pisca sozinho e muda de cara conforme o humor. Mesmo desenho do quadro de design.
import React, { memo, useEffect, useRef, useState } from 'react';
import { Animated, Easing, Platform, Pressable } from 'react-native';
import { useCalm } from './motion';
import { sfx } from './sfx';
import { emitKid } from './events';
import Svg, { Circle, Ellipse, G, Path } from 'react-native-svg';
import type { Kind } from './engine';

export type Mood = 'feliz' | 'animado' | 'ops' | 'tonto' | 'vitoria' | 'perigo' | 'dormindo' | 'triste' | 'surpreso' | 'pensando';
export const CHAR = { creme: '#fff4dc', uva: '#6b4fa0', tinta: '#26324d', sol: '#ffc93c', morango: '#ff6b6b', rosa: '#ff8fb1' };
const ND = Platform.OS !== 'web';

const circ = (cx: number, cy: number, r: number) => `M${cx - r} ${cy} a${r} ${r} 0 1 0 ${2 * r} 0 a${r} ${r} 0 1 0 ${-2 * r} 0`;
type Shape = { d: string; fill: string; t?: string; sw?: number };

function shapesOf(kind: Kind, body: string, shade: string, face: string, white: boolean): { back: Shape[]; shapes: Shape[]; fx: number; fy: number; es: number; gap: number } {
  const acc = kind === 'p' ? CHAR.morango : CHAR.sol;
  let back: Shape[] = [], shapes: Shape[] = [], fx = 50, fy = 50, es = 7, gap = 8.5;
  const base = { d: 'M29 80 H71 a7 7 0 0 1 7 7 a7 7 0 0 1 -7 7 H29 a7 7 0 0 1 -7 -7 a7 7 0 0 1 7 -7 Z', fill: body };
  if (kind === 'p') {
    shapes = [{ d: 'M31 83 C33 63 40 54 50 54 C60 54 67 63 69 83 Z', fill: body }, { d: circ(50, 34, 20), fill: body },
      { d: 'M34 52 Q50 60 66 52 L66 58 Q50 66 34 58 Z', fill: acc }, { d: 'M60 58 L70 72 L62 73 Z', fill: acc }, base];
    fy = 35;
  } else if (kind === 'r') {
    shapes = [{ d: 'M27 83 L30 32 L70 32 L73 83 Z', fill: body }, { d: 'M24 18 H34 V25 H45 V18 H55 V25 H66 V18 H76 V34 H24 Z', fill: body }, { d: 'M42 83 V72 Q50 64 58 72 V83', fill: shade }, base];
    fy = 48;
  } else if (kind === 'b') {
    shapes = [{ d: 'M50 12 C70 27 72 50 60 64 L67 83 L33 83 L40 64 C28 50 30 27 50 12 Z', fill: body }, { d: circ(50, 9, 6), fill: acc }, { d: 'M56 22 L47 34', fill: 'none' }, base];
    fy = 45;
  } else if (kind === 'n') {
    shapes = [{ d: 'M30 83 L33 62 C22 57 17 46 24 39 L39 26 C40 16 47 11 55 13 C72 17 79 37 74 58 L72 83 Z', fill: body }, { d: 'M44 16 L41 4 L53 12 Z', fill: body },
      { d: 'M58 13 L66 8 L65 17 L74 15 L70 24 L78 26 L73 33', fill: acc }, { d: circ(25.5, 44, 1.6), fill: face, sw: 1 }, base];
    fx = 46; fy = 33; es = 6.4; gap = 6.5;
  } else if (kind === 'q') {
    // Rita: alta e elegante, vestido rodado com barra rosa, tiara fina com joia e cachinhos.
    const dress = white ? CHAR.rosa : '#c58fe6';
    shapes = [
      { d: 'M33 40 Q26 46 30 54 Q24 54 26 46 Q28 40 33 40 Z', fill: dress, sw: 3 }, { d: 'M67 40 Q74 46 70 54 Q76 54 74 46 Q72 40 67 40 Z', fill: dress, sw: 3 },
      { d: 'M50 24 C68 26 72 44 62 58 C70 64 78 74 80 86 L20 86 C22 74 30 64 38 58 C28 44 32 26 50 24 Z', fill: body },
      { d: 'M24 78 Q50 86 76 78 L80 86 L20 86 Z', fill: dress, sw: 3.5 },
      { d: 'M38 58 Q50 64 62 58 L60 63 Q50 69 40 63 Z', fill: dress, sw: 3 },
      { d: 'M34 26 L37 13 L43 21 L50 6 L57 21 L63 13 L66 26 Q50 31 34 26 Z', fill: acc },
      { d: circ(50, 19, 3.4), fill: CHAR.rosa, sw: 2.5 },
    ];
    fy = 41; es = 6.6; gap = 8;
  } else {
    // Beto: gordinho e fofo, capa vermelha com gola de arminho, coroa grande com veludo e cruz, bigode.
    back = [{ d: 'M22 46 C10 62 12 82 18 88 L82 88 C88 82 90 62 78 46 Z', fill: white ? '#ff6b6b' : '#b6457a' }];
    shapes = [
      { d: 'M50 28 C78 30 84 60 72 76 L74 86 L26 86 L28 76 C16 60 22 30 50 28 Z', fill: body },
      { d: 'M26 60 Q50 72 74 60 L74 67 Q50 79 26 67 Z', fill: '#ffffff', sw: 3 },
      { d: 'M32 22 Q50 2 68 22 Z', fill: white ? '#ff6b6b' : '#b6457a', sw: 3.5 },
      { d: 'M27 34 L29 15 L39 23 L50 12 L61 23 L71 15 L73 34 Q50 40 27 34 Z', fill: acc },
      { d: 'M50 -4 V9 M45 1 H55', fill: 'none', sw: 3.5 },
      { d: circ(39, 29, 2.6), fill: CHAR.morango, sw: 2 }, { d: circ(61, 29, 2.6), fill: '#4f86ff', sw: 2 },
    ];
    fy = 47; es = 6.6; gap = 9;
  }
  return { back, shapes, fx, fy, es, gap };
}

/** Desenho parado de um personagem (sem animação). */
const ARMS: Record<Kind, [number, number, number, number]> = { p: [31, 70, 69, 70], r: [27, 62, 73, 62], b: [35, 66, 65, 66], n: [31, 68, 73, 66], q: [38, 62, 62, 62], k: [25, 66, 75, 66] };

export const CharArt = memo(function CharArt({ kind, color = 'w', size, mood = 'feliz', blink = false, look = [0, 0], phase = 0, hands = 'auto' }: {
  kind: Kind; color?: 'w' | 'b'; size: number; mood?: Mood; blink?: boolean;
  /** Para onde as pupilas olham (-1 a 1). */ look?: [number, number];
  /** Fase do aceno (0 ou 1). */ phase?: number;
  hands?: 'auto' | 'wave' | 'none';
}) {
  const white = color === 'w';
  const body = white ? CHAR.creme : CHAR.uva, shade = white ? '#e6d4ae' : '#56408a';
  const ink = CHAR.tinta, face = white ? CHAR.tinta : '#1d1533', cheek = white ? '#ffb3a6' : '#e48ab8';
  const { back, shapes, fx, fy, es: es0, gap } = shapesOf(kind, body, shade, face, white);
  const big = mood === 'perigo' || mood === 'surpreso';
  const es = es0 * (big ? 1.2 : 1);
  const sad = mood === 'triste' || mood === 'ops';
  const up = mood === 'animado' ? -2 : sad ? 1.6 : mood === 'pensando' ? -2.2 : 0;
  const my = fy + 13;
  const lx = (mood === 'pensando' ? 1.6 : look[0] * 1.6), ly = look[1] * 1.2;
  const pr = mood === 'surpreso' ? 0.42 : 0.58;
  // Bracinhos de macarrão: saem do corpo e mudam de pose com o humor.
  const [ax, ay, bx, by] = ARMS[kind];
  const pose = hands === 'wave' ? 'wave' : mood;
  const down = pose === 'tonto' || pose === 'dormindo' || pose === 'triste';
  const hl: [number, number] = pose === 'vitoria' ? [ax - 10, fy - 14 - phase * 3] : pose === 'ops' ? [fx - gap - 9, fy + es + 5] : pose === 'perigo' ? [fx - 9, my + 9] : pose === 'surpreso' ? [fx - gap - 13, fy - 2] : down ? [ax - 3, ay + 13] : [ax - 3, ay + 7];
  const hr: [number, number] = pose === 'vitoria' ? [bx + 10, fy - 14 - (1 - phase) * 3] : pose === 'animado' || pose === 'wave' ? (phase ? [bx + 13, fy - 2] : [bx + 9, fy - 12]) : pose === 'ops' ? [fx + gap + 9, fy + es + 5] : pose === 'perigo' ? [fx + 9, my + 9] : pose === 'surpreso' ? [fx + gap + 13, fy - 2] : pose === 'pensando' ? [fx + 6, my + 6] : down ? [bx + 3, by + 13] : [bx + 3, by + 7];
  const arm = (a: [number, number], h: [number, number]) => `M${a[0]} ${a[1]} Q${(a[0] + h[0]) / 2 + (h[0] < a[0] ? -3 : 3)} ${(a[1] + h[1]) / 2 + 4} ${h[0]} ${h[1]}`;
  const eyesOpen = mood !== 'tonto' && mood !== 'vitoria' && mood !== 'dormindo' && !blink;
  // Sobrancelhas: dizem a emoção antes da boca. Tristes sobem no meio; surpresa sobe tudo; pensando, só uma.
  const brow = (x: number, side: -1 | 1) => {
    const y = fy - es - 4;
    if (mood === 'triste' || mood === 'ops' || mood === 'perigo') return `M${x + side * 5} ${y + 1.5} Q${x} ${y - 0.5} ${x - side * 4} ${y - 3.5}`;
    if (mood === 'surpreso' || mood === 'animado') return `M${x - 5} ${y - 1} Q${x} ${y - 6} ${x + 5} ${y - 1}`;
    if (mood === 'pensando') return side === 1 ? `M${x - 5} ${y - 2} Q${x} ${y - 7} ${x + 5} ${y - 3}` : `M${x - 5} ${y + 1} L${x + 5} ${y + 1}`;
    if (mood === 'tonto' || mood === 'dormindo') return '';
    return `M${x - 5} ${y} Q${x} ${y - 3.5} ${x + 5} ${y}`;
  };
  const mouth = () => {
    if (mood === 'dormindo') return <Path d={circ(fx, my + 1, 2.2)} stroke={face} strokeWidth={2.4} fill="none" />;
    if (mood === 'feliz') return <Path d={`M${fx - 5} ${my} Q${fx} ${my + 5} ${fx + 5} ${my}`} stroke={face} strokeWidth={3} fill="none" strokeLinecap="round" />;
    if (mood === 'animado' || mood === 'vitoria') return <Path d={`M${fx - 6} ${my - 1} Q${fx} ${my + 9} ${fx + 6} ${my - 1} Z`} stroke={face} strokeWidth={3} fill={CHAR.morango} strokeLinejoin="round" />;
    if (mood === 'tonto') return <Path d={circ(fx, my + 1.5, 3.2)} stroke={face} strokeWidth={3} fill={face} />;
    if (mood === 'surpreso') return <Path d={`M${fx} ${my - 2.5} a3.4 4.4 0 1 0 0.01 0 Z`} stroke={face} strokeWidth={3} fill={face} />;
    if (mood === 'triste') return <Path d={`M${fx - 5} ${my + 3} Q${fx} ${my - 2.5} ${fx + 5} ${my + 3}`} stroke={face} strokeWidth={3} fill="none" strokeLinecap="round" />;
    if (mood === 'pensando') return <Path d={`M${fx - 2} ${my + 1} Q${fx + 2} ${my - 0.5} ${fx + 5} ${my + 0.5}`} stroke={face} strokeWidth={3} fill="none" strokeLinecap="round" />;
    return <Path d={`M${fx - 6} ${my + 2} q1.5 -3 3 0 t3 0 t3 0 t3 0`} stroke={face} strokeWidth={3} fill="none" strokeLinecap="round" />;
  };
  return (
    <Svg width={size} height={size} viewBox="-4 -8 108 108">
      {back.map((s, i) => <Path key={'b' + i} d={s.d} fill={s.fill} transform={s.t} stroke={ink} strokeWidth={s.sw ?? 4} strokeLinejoin="round" strokeLinecap="round" />)}
      {shapes.map((s, i) => <Path key={i} d={s.d} fill={s.fill} transform={s.t} stroke={ink} strokeWidth={s.sw ?? 4} strokeLinejoin="round" strokeLinecap="round" />)}
      {kind === 'k' ? [0, 1, 2, 3, 4].map(i => <Circle key={'d' + i} cx={32 + i * 9} cy={66 + (i === 0 || i === 4 ? -1 : 2)} r={1.3} fill={ink} />) : null}
      {[fx - gap, fx + gap].map((x, i) => (
        <G key={x}>
          {eyesOpen ? (
            <>
              <Circle cx={x} cy={fy} r={es} fill="#fff" stroke={ink} strokeWidth={3} />
              <Circle cx={x + 0.6 + lx} cy={fy + 0.8 + up + ly} r={es * pr} fill={face} />
              <Circle cx={x + 2 + lx} cy={fy - 1 + up + ly} r={es * 0.22} fill="#fff" />
              {sad ? <Path d={`M${x - es - 0.5} ${fy - 2} Q${x} ${fy - es - 2} ${x + es + 0.5} ${fy - 2} Z`} fill={body} stroke={ink} strokeWidth={2.5} strokeLinejoin="round" /> : null}
              {kind === 'q' ? <Path d={i === 0 ? `M${x - es + 1} ${fy - es + 2} l-4 -3 M${x - es + 3.5} ${fy - es} l-2.5 -4` : `M${x + es - 1} ${fy - es + 2} l4 -3 M${x + es - 3.5} ${fy - es} l2.5 -4`} stroke={ink} strokeWidth={2.2} strokeLinecap="round" /> : null}
            </>
          ) : mood === 'tonto' ? (
            <Path d={`M${x - 4} ${fy - 4} L${x + 4} ${fy + 4} M${x + 4} ${fy - 4} L${x - 4} ${fy + 4}`} stroke={face} strokeWidth={3.4} strokeLinecap="round" />
          ) : mood === 'vitoria' ? (
            <Path d={`M${x - 5} ${fy + 2} Q${x} ${fy - 6} ${x + 5} ${fy + 2}`} stroke={face} strokeWidth={3.4} fill="none" strokeLinecap="round" />
          ) : (
            <Path d={`M${x - 5} ${fy + 1} Q${x} ${fy + 4} ${x + 5} ${fy + 1}`} stroke={face} strokeWidth={3.4} fill="none" strokeLinecap="round" />
          )}
          {brow(x, i === 0 ? -1 : 1) ? <Path d={brow(x, i === 0 ? -1 : 1)} stroke={face} strokeWidth={2.8} fill="none" strokeLinecap="round" /> : null}
        </G>
      ))}
      <Ellipse cx={fx - gap - 6} cy={fy + es + 2} rx={4} ry={2.4} fill={cheek} opacity={sad ? 0.5 : 1} />
      <Ellipse cx={fx + gap + 6} cy={fy + es + 2} rx={4} ry={2.4} fill={cheek} opacity={sad ? 0.5 : 1} />
      {mouth()}
      {kind === 'k' ? <Path d={`M${fx - 10} ${my - 2} Q${fx - 5} ${my - 7} ${fx} ${my - 3} Q${fx + 5} ${my - 7} ${fx + 10} ${my - 2} Q${fx + 5} ${my + 1} ${fx} ${my - 1} Q${fx - 5} ${my + 1} ${fx - 10} ${my - 2} Z`} fill={white ? '#9a6a44' : '#2b1d44'} stroke={ink} strokeWidth={2} strokeLinejoin="round" /> : null}
      {kind === 'q' ? <><Circle cx={fx - gap - 11} cy={fy + 8} r={2.4} fill={CHAR.sol} stroke={ink} strokeWidth={1.6} /><Circle cx={fx + gap + 11} cy={fy + 8} r={2.4} fill={CHAR.sol} stroke={ink} strokeWidth={1.6} /></> : null}
      {mood === 'triste' ? <Path d={`M${fx - gap - 2} ${fy + es + 1} q3 5 0 8 q-3 -3 0 -8 Z`} fill="#9fd8ff" stroke={ink} strokeWidth={1.8} /> : null}
      {mood === 'perigo' ? <Path d={`M${fx + gap + 9} ${fy - 10} q4 6 0 8 q-4 -2 0 -8 Z`} fill="#9fd8ff" stroke={ink} strokeWidth={2} /> : null}
      {mood === 'pensando' ? <><Circle cx={fx + gap + 14} cy={fy - 14} r={2} fill="#fff" stroke={ink} strokeWidth={1.6} /><Circle cx={fx + gap + 19} cy={fy - 21} r={3} fill="#fff" stroke={ink} strokeWidth={1.6} /></> : null}
      {mood === 'surpreso' ? <Path d={`M${fx + gap + 12} ${fy - 16} v7 M${fx + gap + 12} ${fy - 5} v0.5`} stroke={CHAR.morango} strokeWidth={3.2} strokeLinecap="round" /> : null}
      {mood === 'dormindo' ? <Path d={`M${fx + gap + 8} ${fy - 16} h7 l-7 8 h7 M${fx + gap + 18} ${fy - 26} h5 l-5 6 h5`} stroke={ink} strokeWidth={2.2} fill="none" strokeLinecap="round" strokeLinejoin="round" /> : null}
      {hands !== 'none' ? ([[[ax, ay], hl], [[bx, by], hr]] as [number, number][][]).map(([a, h], i) => (
        <G key={'arm' + i}>
          <Path d={arm(a as any, h as any)} stroke={ink} strokeWidth={8.5} fill="none" strokeLinecap="round" />
          <Path d={arm(a as any, h as any)} stroke={body} strokeWidth={4} fill="none" strokeLinecap="round" />
          <Circle cx={h[0]} cy={h[1]} r={6} fill={body} stroke={ink} strokeWidth={3} />
        </G>
      )) : null}
    </Svg>
  );
});

/** Personagem vivo: respira, pisca, olha em volta, acena e reage ao humor (pula animado, balança no "ops", dança na vitória, treme em perigo).
 *  Com `tickle`, tocar nele faz cócegas: ele ri, pula e acena. */
export const Character = memo(function Character({ kind, color = 'w', size, mood = 'feliz', still, tickle, gaze }: { kind: Kind; color?: 'w' | 'b'; size: number; mood?: Mood; still?: boolean; tickle?: boolean;
  /** Direção para onde o personagem prefere olhar (-1 a 1): o herói olha para a jogada boa. */ gaze?: [number, number] | null }) {
  const gazeRef = useRef(gaze); gazeRef.current = gaze;
  const calm = useCalm();
  const quiet = still || calm;
  const [blink, setBlink] = useState(false);
  const [look, setLook] = useState<[number, number]>([0, 0]);
  const [phase, setPhase] = useState(0);
  const [tick, setTick] = useState(false);
  const breathe = useRef(new Animated.Value(0)).current;
  const act = useRef(new Animated.Value(0)).current;
  const squash = useRef(new Animated.Value(0)).current;
  const m: Mood = tick ? 'animado' : mood;
  useEffect(() => {
    if (still) return;
    let t: any, t2: any, alive = true;
    const loop = () => { t = setTimeout(() => { if (!alive) return; setBlink(true); setTimeout(() => alive && setBlink(false), 130); loop(); }, 2200 + Math.random() * 3200); };
    const eyes = () => { t2 = setTimeout(() => { if (!alive) return; const g = gazeRef.current; setLook(g && Math.random() < 0.65 ? g : Math.random() < 0.4 ? [0, 0] : [Math.round((Math.random() * 2 - 1) * 10) / 10, Math.round((Math.random() * 2 - 1) * 8) / 10]); eyes(); }, 1400 + Math.random() * 2600); };
    loop(); eyes();
    if (calm) return () => { alive = false; clearTimeout(t); clearTimeout(t2); };
    const a = Animated.loop(Animated.sequence([
      Animated.timing(breathe, { toValue: 1, duration: 1200 + Math.random() * 300, easing: Easing.inOut(Easing.sin), useNativeDriver: ND }),
      Animated.timing(breathe, { toValue: 0, duration: 1200, easing: Easing.inOut(Easing.sin), useNativeDriver: ND }),
    ]));
    a.start();
    return () => { alive = false; clearTimeout(t); clearTimeout(t2); a.stop(); };
  }, [still, calm]);
  useEffect(() => {
    if (still || (m !== 'animado' && m !== 'vitoria')) { setPhase(0); return; }
    const id = setInterval(() => setPhase(p => 1 - p), m === 'vitoria' ? 260 : 300);
    return () => clearInterval(id);
  }, [m, still]);
  useEffect(() => {
    act.stopAnimation(); act.setValue(0);
    if (quiet) return;
    if (m === 'ops' || m === 'surpreso') Animated.timing(act, { toValue: 1, duration: m === 'ops' ? 520 : 420, easing: Easing.linear, useNativeDriver: ND }).start();
    else if (m === 'animado' || m === 'vitoria' || m === 'perigo' || m === 'triste' || m === 'pensando') {
      const dur = m === 'perigo' ? 140 : m === 'vitoria' ? 520 : m === 'triste' ? 2600 : m === 'pensando' ? 2200 : 560;
      const a = Animated.loop(Animated.timing(act, { toValue: 1, duration: dur, easing: m === 'triste' || m === 'pensando' ? Easing.inOut(Easing.sin) : Easing.linear, useNativeDriver: ND }));
      a.start(); return () => a.stop();
    }
  }, [m, quiet]);
  // Toda troca de humor ganha um pulinho de "estica e encolhe", para a mudança de cara ser notada.
  const first = useRef(true);
  useEffect(() => {
    if (first.current) { first.current = false; return; }
    if (quiet) return;
    squash.setValue(0); Animated.timing(squash, { toValue: 1, duration: 380, easing: Easing.out(Easing.quad), useNativeDriver: ND }).start();
  }, [m]);
  const onTickle = () => {
    sfx('giggle'); emitKid('tickle'); setTick(true); setTimeout(() => setTick(false), 1300);
    squash.setValue(0); Animated.timing(squash, { toValue: 1, duration: 420, easing: Easing.out(Easing.quad), useNativeDriver: ND }).start();
  };
  const sy = breathe.interpolate({ inputRange: [0, 1], outputRange: [1, 0.97] });
  const sx = breathe.interpolate({ inputRange: [0, 1], outputRange: [1, 1.025] });
  const tf: any[] = [];
  if (m === 'ops') tf.push({ rotate: act.interpolate({ inputRange: [0, 0.2, 0.4, 0.6, 0.8, 1], outputRange: ['0deg', '-10deg', '9deg', '-6deg', '4deg', '0deg'] }) });
  if (m === 'animado') tf.push({ translateY: act.interpolate({ inputRange: [0, 0.2, 0.55, 1], outputRange: [0, 0, -size * 0.14, 0] }) });
  if (m === 'vitoria') tf.push({ translateY: act.interpolate({ inputRange: [0, 0.25, 0.5, 0.75, 1], outputRange: [0, -size * 0.12, 0, -size * 0.12, 0] }) },
    { rotate: act.interpolate({ inputRange: [0, 0.25, 0.5, 0.75, 1], outputRange: ['-8deg', '0deg', '8deg', '0deg', '-8deg'] }) });
  if (m === 'triste') tf.push({ translateY: size * 0.03 }, { rotate: act.interpolate({ inputRange: [0, 0.5, 1], outputRange: ['-3deg', '3deg', '-3deg'] }) });
  if (m === 'pensando') tf.push({ rotate: act.interpolate({ inputRange: [0, 0.5, 1], outputRange: ['0deg', '6deg', '0deg'] }) });
  if (m === 'surpreso') tf.push({ translateY: act.interpolate({ inputRange: [0, 0.35, 1], outputRange: [0, -size * 0.18, 0] }) });
  if (m === 'perigo') tf.push({ translateX: act.interpolate({ inputRange: [0, 0.25, 0.75, 1], outputRange: [0, -size * 0.015, size * 0.015, 0] }) });
  const qx = squash.interpolate({ inputRange: [0, 0.3, 0.6, 1], outputRange: [1, 1.15, 0.94, 1] });
  const qy = squash.interpolate({ inputRange: [0, 0.3, 0.6, 1], outputRange: [1, 0.85, 1.07, 1] });
  const art = (
    <Animated.View style={{ width: size, height: size, transform: [...tf, { translateY: size * 0.42 }, { scaleX: Animated.multiply(sx, qx) }, { scaleY: Animated.multiply(sy, qy) }, { translateY: -size * 0.42 }] }}>
      <CharArt kind={kind} color={color} size={size} mood={m} blink={blink && !tick} look={look} phase={phase} />
    </Animated.View>
  );
  return tickle ? <Pressable accessibilityLabel="Fazer cócegas" onPress={onTickle}>{art}</Pressable> : art;
});
