// Peças de montar das animações do Xequinho (Captures.tsx, Attacks.tsx e SkinMoves.tsx): o relógio de cada efeito,
// trechos e curvas, partículas com peso (sobem, giram e caem), fumacinha, anel de choque e palavra de quadrinho.
import React, { useEffect, useRef } from 'react';
import { Animated, Easing, Platform, View } from 'react-native';
import Svg, { Circle, G, Path, Text as SvgText } from 'react-native-svg';
import { Motif, MotifId } from './BoardFx';

export const ND = Platform.OS !== 'web';
export const INK = '#26324d';
export type V = Animated.Value;
export type Anim = V | Animated.AnimatedInterpolation<number>;

/** Relógio de um efeito: vai de 0 a 1 em `ms`, uma vez só. */
export function useRun(ms: number, onStart?: () => void) {
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    onStart?.();
    const a = Animated.timing(v, { toValue: 1, duration: ms, easing: Easing.linear, useNativeDriver: ND }); a.start();
    return () => a.stop();
  }, []);
  return v;
}
/** Trecho da animação: de `a` até `b` vai de `o[0]` a `o[1]` (ou pelos pontos de `o`). */
export const at = (v: Anim, a: number, b: number, o: number[] | string[]) => {
  const n = o.length; const ins = o.map((_, i) => a + ((b - a) * i) / (n - 1));
  return (v as any).interpolate({ inputRange: ins, outputRange: o, extrapolate: 'clamp' });
};
/** Curva qualquer entre `a` e `b`: `f` recebe de 0 a 1. Com `unit`, vira texto ('deg'). */
export const curve = (v: Anim, a: number, b: number, f: (t: number) => number, unit?: 'deg', n = 14) =>
  at(v, a, b, Array.from({ length: n + 1 }, (_, i) => { const y = Math.round(f(i / n) * 1000) / 1000; return unit ? `${y}${unit}` : y; }) as any);
export const E = {
  in: (t: number) => t * t, in3: (t: number) => t * t * t, out: (t: number) => 1 - (1 - t) * (1 - t), out3: (t: number) => 1 - Math.pow(1 - t, 3),
  io: (t: number) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2),
  /** Passa um pouco do ponto e volta. */ back: (t: number) => 1 + 2.7 * Math.pow(t - 1, 3) + 1.7 * Math.pow(t - 1, 2),
  /** Mola: balança cada vez menos até parar em 1. */ spring: (t: number) => 1 - Math.cos(t * Math.PI * 3.5) * Math.pow(1 - t, 2.2),
};
/** Número "ao acaso" que é sempre o mesmo para o mesmo `i` (0 a 1). */
export const rnd = (i: number, salt = 1) => { const x = Math.sin(i * 12.9898 + salt * 78.233) * 43758.5453; return x - Math.floor(x); };

/** Um desenho pequeno preso no centro da casa; `w` é o tamanho em casas. */
export function Bit({ s, w, children, style }: { s: number; w: number; children?: React.ReactNode; style: any }) {
  return <Animated.View pointerEvents="none" style={[{ position: 'absolute', left: s / 2 - (w * s) / 2, top: s / 2 - (w * s) / 2, width: w * s, height: w * s }, style]}>{children}</Animated.View>;
}
/** Desenho em volta de (0,0): `r` é metade do quadro. */
export const Art = ({ r, children }: { r: number; children: React.ReactNode }) => <Svg width="100%" height="100%" viewBox={`${-r} ${-r} ${r * 2} ${r * 2}`}>{children}</Svg>;
export const box = (s: number) => ({ position: 'absolute' as const, left: 0, top: 0, width: s, height: s, alignItems: 'center' as const, justifyContent: 'center' as const });
/** Ângulos espalhados por igual. */
export const spread = (n: number, off = -Math.PI / 2) => Array.from({ length: n }, (_, i) => off + (i / n) * Math.PI * 2);

/** Pedacinhos com peso: cada um sai com força e ângulo próprios, gira e cai (`g` > 0) ou sobe (`g` < 0).
 *  `m` = desenho do conjunto; `draw` = desenho próprio; sem os dois, confete. `cone` limita o leque (em radianos, para cima). */
export function Burst({ s, v, a = 0, b = 1, n = 10, reach = 0.9, g = 1.1, up = 0.45, size = 0.17, colors, m, draw, seed = 1, cone = Math.PI * 2, x = 0, y = 0 }: {
  s: number; v: Anim; a?: number; b?: number; n?: number; reach?: number; g?: number; up?: number; size?: number; colors: string[]; m?: MotifId; draw?: (i: number, color: string) => React.ReactNode; seed?: number; cone?: number; x?: number; y?: number;
}) {
  return <>{Array.from({ length: n }, (_, i) => {
    const ang = -Math.PI / 2 + ((i + 0.5) / n - 0.5) * cone + (rnd(i, seed) - 0.5) * (cone / n) * 1.3;
    const sp = reach * (0.55 + rnd(i, seed + 2) * 0.6); const w = size * (0.7 + rnd(i, seed + 3) * 0.65);
    const life = a + (b - a) * (0.72 + rnd(i, seed + 4) * 0.28); const c = colors[i % colors.length];
    // Sai rápido e freia no ar; o peso puxa cada vez mais.
    const px = (t: number) => (x + Math.cos(ang) * sp * E.out(t)) * s, py = (t: number) => (y + (Math.sin(ang) * sp - up) * E.out(t) + g * t * t) * s;
    return (
      <Bit key={i} s={s} w={w} style={{ opacity: at(v, a, life, [0, 1, 1, 1, 1, 0]), transform: [{ translateX: curve(v, a, life, px, undefined, 8) }, { translateY: curve(v, a, life, py, undefined, 8) }, { rotate: at(v, a, life, ['0deg', `${(rnd(i, seed + 5) - 0.5) * 900}deg`]) }, { scale: at(v, a, life, [0.4, 1.15, 1, 0.9, 0.45]) }] }}>
        {draw ? draw(i, c) : m ? <Motif id={m} color={c} size={w * s} stroke={INK} /> : <View style={{ flex: 1, borderRadius: i % 3 === 0 ? s : 2, marginVertical: i % 3 === 1 ? '24%' : 0, backgroundColor: c, borderWidth: 1, borderColor: INK }} />}
      </Bit>
    );
  })}</>;
}
/** Nuvenzinha de "puf": bolas que incham, se afastam e somem. */
export function Puff({ s, v, a, b, color = '#ffffff', reach = 0.42, size = 0.5, x = 0, y = 0, n = 7 }: { s: number; v: Anim; a: number; b: number; color?: string; reach?: number; size?: number; x?: number; y?: number; n?: number }) {
  // A primeira bola fica no meio, para a nuvem não ter buraco.
  return <>{spread(n, 0.3).map((g, i) => ({ g, i, reach: i ? reach : 0 })).map(({ g, i, reach }) => (
    <Bit key={i} s={s} w={size * (i ? 0.75 + rnd(i, 9) * 0.5 : 1.35)} style={{ opacity: at(v, a, b, [0, 1, 0.9, 0]), transform: [{ translateX: curve(v, a, b, t => (x + Math.cos(g) * reach * E.out3(t)) * s) }, { translateY: curve(v, a, b, t => (y + Math.sin(g) * reach * 0.8 * E.out3(t) - 0.15 * t) * s) }, { scale: at(v, a, b, [0.25, 1, 1.15, 0.7]) }] }}>
      <Art r={11}><Circle r={9.5} fill={color} stroke={INK} strokeWidth={1.4} strokeOpacity={0.55} /><Path d="M-5 -3 Q-3 -6.5 1 -6.5" stroke="#ffffff" strokeWidth={1.8} fill="none" strokeLinecap="round" opacity={0.8} /></Art>
    </Bit>
  ))}</>;
}
/** Anel de choque que se abre. */
export function Ring({ s, v, a, b, to = 1.8, color = '#ffffff', w = 5, flat }: { s: number; v: Anim; a: number; b: number; to?: number; color?: string; w?: number; flat?: boolean }) {
  return <Bit s={s} w={1} style={{ borderRadius: s, borderWidth: w, borderColor: color, opacity: at(v, a, b, [0, 1, 0.7, 0]), transform: [{ translateY: flat ? 0.36 * s : 0 }, { scaleX: curve(v, a, b, t => 0.2 + (to - 0.2) * E.out3(t)) }, { scaleY: curve(v, a, b, t => (0.2 + (to - 0.2) * E.out3(t)) * (flat ? 0.32 : 1)) }] }} />;
}
/** Raios de sol girando atrás de um prêmio ou de uma captura grande. */
export function Sunburst({ s, v, a, b, color = '#fff3a6', w = 2.6, n = 12, hole = 0 }: { s: number; v: Anim; a: number; b: number; color?: string; w?: number; n?: number; /** Miolo livre, em casas (para não riscar a peça do meio). */ hole?: number }) {
  const h = (hole / w) * 40;
  const d = Array.from({ length: n }, (_, i) => { const t = (i / n) * Math.PI * 2, k = Math.PI / n / 1.7; const q = (r: number, z: number) => `${(r * Math.cos(z)).toFixed(1)} ${(r * Math.sin(z)).toFixed(1)}`; return `M${q(h, t - k)} L${q(20, t - k)} L${q(20, t + k)} L${q(h, t + k)} Z`; }).join(' ');
  return <Bit s={s} w={w} style={{ opacity: at(v, a, b, [0, 0.9, 0.8, 0]), transform: [{ scale: at(v, a, b, [0.2, 1, 1.05, 1.1]) }, { rotate: at(v, a, b, ['0deg', '70deg']) }] }}><Art r={20}><Path d={d} fill={color} /></Art></Bit>;
}
/** Palavra de quadrinho (ZAP!, POF!): letra gorda com contorno, que salta, treme e some. `x`, `y` em casas, a partir do centro. */
export function Word({ s, v, a, b, text, color = '#ffc93c', x = 0, y = 0, size = 0.46, tilt = -8 }: { s: number; v: Anim; a: number; b: number; text: string; color?: string; x?: number; y?: number; size?: number; tilt?: number }) {
  const w = Math.max(1.4, text.length * 0.72) * size * 1.15;
  const f = { fontFamily: 'Fredoka_700Bold', fontSize: 20, textAnchor: 'middle' as const, x: 0, y: 7 };
  const k = 20 / size; // unidades do desenho por casa
  return (
    <Animated.View pointerEvents="none" style={{ position: 'absolute', left: s / 2 - (w * s) / 2, top: s / 2 - (size * 1.6 * s) / 2, width: w * s, height: size * 1.6 * s, opacity: at(v, a, b, [0, 1, 1, 1, 1, 1, 0]), transform: [{ translateX: x * s }, { translateY: curve(v, a, b, t => (y - 0.16 * E.out(t)) * s) }, { rotate: curve(v, a, b, t => tilt * (1 + Math.cos(t * 22) * 0.5 * (1 - t)), 'deg') }, { scale: curve(v, a, b, t => (t < 0.3 ? 0.2 + 0.8 * E.back(t / 0.3) * 1.12 : 1.12 - 0.12 * E.out((t - 0.3) / 0.7))) }] }}>
      <Svg width="100%" height="100%" viewBox={`${(-w * k) / 2} ${-size * 0.8 * k} ${w * k} ${size * 1.6 * k}`}>
        <G><SvgText {...f} fill="#ffffff" stroke="#ffffff" strokeWidth={7} strokeLinejoin="round">{text}</SvgText><SvgText {...f} fill={INK} stroke={INK} strokeWidth={4.4} strokeLinejoin="round">{text}</SvgText><SvgText {...f} fill={color}>{text}</SvgText></G>
      </Svg>
    </Animated.View>
  );
}
