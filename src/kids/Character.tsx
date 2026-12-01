// Os personagens do Kids (Pepe, Teca, Bia, Caco, Rita, Beto e os Uvinhas), desenhados em SVG.
// Cada um respira, pisca sozinho e muda de cara conforme o humor. Mesmo desenho do quadro de design.
import React, { memo, useEffect, useRef, useState } from 'react';
import { Animated, Easing, Platform } from 'react-native';
import Svg, { Circle, Ellipse, G, Path } from 'react-native-svg';
import type { Kind } from './engine';

export type Mood = 'feliz' | 'animado' | 'ops' | 'tonto' | 'vitoria' | 'perigo';
export const CHAR = { creme: '#fff4dc', uva: '#6b4fa0', tinta: '#26324d', sol: '#ffc93c', morango: '#ff6b6b' };
const ND = Platform.OS !== 'web';

const circ = (cx: number, cy: number, r: number) => `M${cx - r} ${cy} a${r} ${r} 0 1 0 ${2 * r} 0 a${r} ${r} 0 1 0 ${-2 * r} 0`;
type Shape = { d: string; fill: string; t?: string; sw?: number };

function shapesOf(kind: Kind, body: string, shade: string, face: string): { shapes: Shape[]; fx: number; fy: number; es: number; gap: number } {
  const acc = kind === 'p' ? CHAR.morango : CHAR.sol;
  let shapes: Shape[] = [], fx = 50, fy = 50, es = 7, gap = 8.5;
  if (kind === 'p') {
    shapes = [{ d: 'M31 83 C33 63 40 54 50 54 C60 54 67 63 69 83 Z', fill: body }, { d: circ(50, 34, 20), fill: body },
      { d: 'M34 52 Q50 60 66 52 L66 58 Q50 66 34 58 Z', fill: acc }, { d: 'M60 58 L70 72 L62 73 Z', fill: acc }];
    fy = 35;
  } else if (kind === 'r') {
    shapes = [{ d: 'M27 83 L30 32 L70 32 L73 83 Z', fill: body }, { d: 'M24 18 H34 V25 H45 V18 H55 V25 H66 V18 H76 V34 H24 Z', fill: body }, { d: 'M42 83 V72 Q50 64 58 72 V83', fill: shade }];
    fy = 48;
  } else if (kind === 'b') {
    shapes = [{ d: 'M50 12 C70 27 72 50 60 64 L67 83 L33 83 L40 64 C28 50 30 27 50 12 Z', fill: body }, { d: circ(50, 9, 6), fill: acc }, { d: 'M56 22 L47 34', fill: 'none' }];
    fy = 45;
  } else if (kind === 'n') {
    shapes = [{ d: 'M30 83 L33 62 C22 57 17 46 24 39 L39 26 C40 16 47 11 55 13 C72 17 79 37 74 58 L72 83 Z', fill: body }, { d: 'M44 16 L41 4 L53 12 Z', fill: body },
      { d: 'M58 13 L66 8 L65 17 L74 15 L70 24 L78 26 L73 33', fill: acc }, { d: circ(25.5, 44, 1.6), fill: face, sw: 1 }];
    fx = 46; fy = 33; es = 6.4; gap = 6.5;
  } else if (kind === 'q') {
    shapes = [{ d: 'M50 30 C70 36 72 54 62 66 L69 83 L31 83 L38 66 C28 54 30 36 50 30 Z', fill: body }, { d: 'M30 30 L34 12 L42 24 L50 8 L58 24 L66 12 L70 30 Q50 38 30 30 Z', fill: acc },
      { d: circ(34, 11, 3.5), fill: CHAR.morango, sw: 3 }, { d: circ(50, 7, 3.5), fill: CHAR.morango, sw: 3 }, { d: circ(66, 11, 3.5), fill: CHAR.morango, sw: 3 }];
  } else {
    shapes = [{ d: 'M50 30 C71 35 73 55 62 67 L69 83 L31 83 L38 67 C27 55 29 35 50 30 Z', fill: body },
      { d: 'M26 34 L28 14 L38 22 L50 10 L62 22 L72 14 L74 34 Q50 40 26 34 Z', fill: acc, t: 'rotate(-9 50 24)' }, { d: 'M50 -4 V8 M45 1 H55', fill: 'none', t: 'rotate(-9 50 24)' }];
    fy = 52;
  }
  shapes.push({ d: 'M29 80 H71 a7 7 0 0 1 7 7 a7 7 0 0 1 -7 7 H29 a7 7 0 0 1 -7 -7 a7 7 0 0 1 7 -7 Z', fill: body });
  return { shapes, fx, fy, es, gap };
}

/** Desenho parado de um personagem (sem animação). */
export const CharArt = memo(function CharArt({ kind, color = 'w', size, mood = 'feliz', blink = false }: { kind: Kind; color?: 'w' | 'b'; size: number; mood?: Mood; blink?: boolean }) {
  const white = color === 'w';
  const body = white ? CHAR.creme : CHAR.uva, shade = white ? '#e6d4ae' : '#56408a';
  const ink = CHAR.tinta, face = white ? CHAR.tinta : '#1d1533', cheek = white ? '#ffb3a6' : '#e48ab8';
  const { shapes, fx, fy, es: es0, gap } = shapesOf(kind, body, shade, face);
  const es = es0 * (mood === 'perigo' ? 1.18 : 1);
  const up = mood === 'animado' ? -2 : 0;
  const my = fy + 13;
  const eyesOpen = mood !== 'tonto' && mood !== 'vitoria' && !blink;
  return (
    <Svg width={size} height={size} viewBox="-4 -8 108 108">
      {shapes.map((s, i) => <Path key={i} d={s.d} fill={s.fill} transform={s.t} stroke={ink} strokeWidth={s.sw ?? 4} strokeLinejoin="round" strokeLinecap="round" />)}
      {[fx - gap, fx + gap].map(x => (
        <G key={x}>
          {eyesOpen ? (
            <>
              <Circle cx={x} cy={fy} r={es} fill="#fff" stroke={ink} strokeWidth={3} />
              <Circle cx={x + 0.6} cy={fy + 0.8 + up} r={es * 0.58} fill={face} />
              <Circle cx={x + 2} cy={fy - 1 + up} r={es * 0.22} fill="#fff" />
            </>
          ) : mood === 'tonto' ? (
            <Path d={`M${x - 4} ${fy - 4} L${x + 4} ${fy + 4} M${x + 4} ${fy - 4} L${x - 4} ${fy + 4}`} stroke={face} strokeWidth={3.4} strokeLinecap="round" />
          ) : mood === 'vitoria' ? (
            <Path d={`M${x - 5} ${fy + 2} Q${x} ${fy - 6} ${x + 5} ${fy + 2}`} stroke={face} strokeWidth={3.4} fill="none" strokeLinecap="round" />
          ) : (
            <Path d={`M${x - 5} ${fy + 1} Q${x} ${fy + 4} ${x + 5} ${fy + 1}`} stroke={face} strokeWidth={3.4} fill="none" strokeLinecap="round" />
          )}
        </G>
      ))}
      <Ellipse cx={fx - gap - 6} cy={fy + es + 2} rx={4} ry={2.4} fill={cheek} />
      <Ellipse cx={fx + gap + 6} cy={fy + es + 2} rx={4} ry={2.4} fill={cheek} />
      {mood === 'feliz' ? <Path d={`M${fx - 5} ${my} Q${fx} ${my + 5} ${fx + 5} ${my}`} stroke={face} strokeWidth={3} fill="none" strokeLinecap="round" />
        : mood === 'animado' || mood === 'vitoria' ? <Path d={`M${fx - 6} ${my - 1} Q${fx} ${my + 9} ${fx + 6} ${my - 1} Z`} stroke={face} strokeWidth={3} fill={CHAR.morango} strokeLinejoin="round" />
        : mood === 'tonto' ? <Path d={circ(fx, my + 1.5, 3.2)} stroke={face} strokeWidth={3} fill={face} />
        : <Path d={`M${fx - 6} ${my + 1} q1.5 -3 3 0 t3 0 t3 0 t3 0`} stroke={face} strokeWidth={3} fill="none" strokeLinecap="round" />}
      {mood === 'perigo' ? <Path d={`M${fx + gap + 9} ${fy - 10} q4 6 0 8 q-4 -2 0 -8 Z`} fill="#9fd8ff" stroke={ink} strokeWidth={2} /> : null}
    </Svg>
  );
});

/** Personagem vivo: respira, pisca e reage ao humor (pula animado, balança no "ops", dança na vitória, treme em perigo). */
export const Character = memo(function Character({ kind, color = 'w', size, mood = 'feliz', still }: { kind: Kind; color?: 'w' | 'b'; size: number; mood?: Mood; still?: boolean }) {
  const [blink, setBlink] = useState(false);
  const breathe = useRef(new Animated.Value(0)).current;
  const act = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    if (still) return;
    let t: any, alive = true;
    const loop = () => { t = setTimeout(() => { if (!alive) return; setBlink(true); setTimeout(() => alive && setBlink(false), 130); loop(); }, 2200 + Math.random() * 3200); };
    loop();
    const a = Animated.loop(Animated.sequence([
      Animated.timing(breathe, { toValue: 1, duration: 1200 + Math.random() * 300, easing: Easing.inOut(Easing.sin), useNativeDriver: ND }),
      Animated.timing(breathe, { toValue: 0, duration: 1200, easing: Easing.inOut(Easing.sin), useNativeDriver: ND }),
    ]));
    a.start();
    return () => { alive = false; clearTimeout(t); a.stop(); };
  }, [still]);
  useEffect(() => {
    act.stopAnimation(); act.setValue(0);
    if (still) return;
    if (mood === 'ops') Animated.timing(act, { toValue: 1, duration: 520, easing: Easing.linear, useNativeDriver: ND }).start();
    else if (mood === 'animado' || mood === 'vitoria' || mood === 'perigo') {
      const a = Animated.loop(Animated.timing(act, { toValue: 1, duration: mood === 'perigo' ? 140 : mood === 'vitoria' ? 520 : 560, easing: Easing.linear, useNativeDriver: ND }));
      a.start(); return () => a.stop();
    }
  }, [mood, still]);
  const sy = breathe.interpolate({ inputRange: [0, 1], outputRange: [1, 0.97] });
  const sx = breathe.interpolate({ inputRange: [0, 1], outputRange: [1, 1.025] });
  const tf: any[] = [];
  if (mood === 'ops') tf.push({ rotate: act.interpolate({ inputRange: [0, 0.2, 0.4, 0.6, 0.8, 1], outputRange: ['0deg', '-10deg', '9deg', '-6deg', '4deg', '0deg'] }) });
  if (mood === 'animado') tf.push({ translateY: act.interpolate({ inputRange: [0, 0.2, 0.55, 1], outputRange: [0, 0, -size * 0.14, 0] }) });
  if (mood === 'vitoria') tf.push({ translateY: act.interpolate({ inputRange: [0, 0.25, 0.5, 0.75, 1], outputRange: [0, -size * 0.12, 0, -size * 0.12, 0] }) },
    { rotate: act.interpolate({ inputRange: [0, 0.25, 0.5, 0.75, 1], outputRange: ['-8deg', '0deg', '8deg', '0deg', '-8deg'] }) });
  if (mood === 'perigo') tf.push({ translateX: act.interpolate({ inputRange: [0, 0.25, 0.75, 1], outputRange: [0, -size * 0.015, size * 0.015, 0] }) });
  return (
    <Animated.View style={{ width: size, height: size, transform: [...tf, { translateY: size * 0.42 }, { scaleX: sx }, { scaleY: sy }, { translateY: -size * 0.42 }] }}>
      <CharArt kind={kind} color={color} size={size} mood={mood} blink={blink} />
    </Animated.View>
  );
});

