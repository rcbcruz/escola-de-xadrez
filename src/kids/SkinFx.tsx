// Animações dos conjuntos de peças: luz da antena piscando, hélice girando, pirata balançando como um navio,
// fumacinha do dragão, redemoinho do Lorde e o brilho dourado do baú. Um relógio só para todas as peças
// (barato no tabuleiro grande); cada peça entra numa fase diferente para não ficarem todas iguais.
import React, { useEffect, useMemo, useState } from 'react';
import { Animated, Easing, Platform, View } from 'react-native';
import Svg, { Circle, Ellipse, Path } from 'react-native-svg';
import type { Kind } from './engine';
import { useCalm } from './motion';
import type { Skin, SkinAnim } from './skins';

const ND = Platform.OS !== 'web';
const INK = '#26324d';
/** Topo da cabeça de cada personagem (mesmas coordenadas do desenho: viewBox -4 -8 108 108). */
const TOP: Record<Kind, [number, number]> = { p: [50, 14], r: [50, 18], b: [50, 3], n: [50, 12], q: [50, 6], k: [50, -4] };

// Relógio compartilhado: liga quando a primeira peça animada aparece e desliga quando a última sai.
const clock = new Animated.Value(0);
let users = 0; let loop: Animated.CompositeAnimation | null = null;
function useClock(on: boolean) {
  useEffect(() => {
    if (!on) return;
    if (users++ === 0) { clock.setValue(0); loop = Animated.loop(Animated.timing(clock, { toValue: 1, duration: 2400, easing: Easing.linear, useNativeDriver: ND })); loop.start(); }
    return () => { if (--users === 0) { loop?.stop(); loop = null; } };
  }, [on]);
}
/** Fase própria de cada peça (0 a 1), andando com o relógio. */
const phased = (offset: number) => Animated.modulo(Animated.add(clock, offset), 1);

/** Para onde vão as partículas de cada animação: caem, sobem ou piscam no lugar. */
const PARTICLES: Partial<Record<SkinAnim, 'cai' | 'sobe' | 'pisca'>> = { neve: 'cai', folhas: 'cai', confete: 'cai', brasa: 'sobe', brilha: 'pisca', raio: 'pisca' };
const CONFETTI = ['#ff6b6b', '#ffc93c', '#3fbf7f', '#5aa9ff', '#b07cff'];
function Speck({ anim, i, fx }: { anim: SkinAnim; i: number; fx: string }) {
  if (anim === 'neve') return <><Circle r={6} fill="#5fb8f0" opacity={0.35} /><Path d="M0 -5 V5 M-4.3 -2.5 L4.3 2.5 M-4.3 2.5 L4.3 -2.5" stroke="#ffffff" strokeWidth={2} strokeLinecap="round" /></>;
  if (anim === 'folhas') return <Path d="M-5 5 Q-6 -5 5 -5 Q6 5 -5 5 Z M-5 5 L2 -2" fill={i % 2 ? '#ffd23c' : '#4fb868'} stroke={INK} strokeWidth={1.1} strokeLinejoin="round" />;
  if (anim === 'confete') return <Path d={i % 2 ? 'M-4 -2.5 H4 V2.5 H-4 Z' : 'M0 -4 A4 4 0 1 1 -0.01 -4 Z'} fill={CONFETTI[i % 5]} stroke={INK} strokeWidth={1} />;
  if (anim === 'brasa') return <><Circle r={6} fill="#ff7a3d" opacity={0.35} /><Path d="M0 -6 Q4 -1 3 3 Q2 5.5 0 5.5 Q-2 5.5 -3 3 Q-4 -1 0 -6 Z" fill={i % 2 ? '#ffd23c' : '#ff8a3d'} stroke={INK} strokeWidth={0.8} /></>;
  if (anim === 'raio') return <Path d="M2 -7 L-5 1 H-1 L-2 7 L5 -1 H1 Z" fill="#ffe14d" stroke={INK} strokeWidth={1.2} strokeLinejoin="round" />;
  return <Path d="M0 -6 Q0.8 -0.8 6 0 Q0.8 0.8 0 6 Q-0.8 0.8 -6 0 Q-0.8 -0.8 0 -6 Z" fill={fx} stroke={INK} strokeWidth={0.8} />;
}

/** Desenho do conjunto em volta do personagem: enfeite da cabeça parado e as partes que se mexem. */
export function SkinLayer({ skin, kind, color, size, gold, top, nodeco, children }: { skin: Skin; kind: Kind; color: 'w' | 'b'; size: number; gold?: boolean;
  /** Topo da cabeça do corpo próprio do conjunto (bodies.ts). */ top?: [number, number]; nodeco?: boolean; children: React.ReactNode }) {
  const calm = useCalm();
  const moving = !calm && (skin.anim !== 'none' || !!gold);
  useClock(moving);
  const [off] = useState(() => Math.random());
  const t = useMemo(() => phased(off), [off]);
  const u = size / 108; // 1 unidade do desenho em px
  const [ax, ay] = top ?? TOP[kind];
  const X = (x: number) => (x + 4) * u, Y = (y: number) => (y + 8) * u;
  const P = skin[color];
  const at = (x: number, y: number, w: number, h: number) => ({ position: 'absolute' as const, left: X(x) - w / 2, top: Y(y) - h / 2, width: w, height: h });

  // O pirata balança o corpo todo; os outros mexem só o enfeite.
  const body = skin.anim === 'balanca' && moving
    ? <Animated.View style={{ transform: [{ translateY: size * 0.42 }, { rotate: t.interpolate({ inputRange: [0, 0.25, 0.5, 0.75, 1], outputRange: ['0deg', '-7deg', '0deg', '7deg', '0deg'] }) }, { translateY: -size * 0.42 }] }}>{children}</Animated.View>
    : children;

  // `behind` fica atrás do personagem (neve, folhas, brasas...), para nada passar por cima do rosto.
  const parts: React.ReactNode[] = []; const behind: React.ReactNode[] = [];
  if (nodeco) { /* o corpo já tem o enfeite */ } else if (skin.deco === 'antena') {
    const g = 9 * u;
    parts.push(
      <Svg key="a" style={at(ax, ay - 13, 30 * u, 32 * u)} viewBox="-10 -11 20 22"><Path d="M0 11 V-3" stroke={INK} strokeWidth={3} strokeLinecap="round" /><Circle cx={0} cy={-5} r={4.5} fill={P.acc} stroke={INK} strokeWidth={2.4} /></Svg>,
      <Animated.View key="luz" pointerEvents="none" style={[at(ax, ay - 20.5, g * 2.6, g * 2.6), { opacity: moving ? t.interpolate({ inputRange: [0, 0.1, 0.2, 0.3, 0.4, 1], outputRange: [0, 1, 0.2, 1, 0, 0] }) : 0.6 }]}>
        <Svg width="100%" height="100%" viewBox="-10 -10 20 20"><Circle r={9} fill={skin.fx} opacity={0.45} /><Circle r={3.6} fill="#ffffff" /></Svg>
      </Animated.View>,
    );
  } else if (skin.deco === 'helice') {
    parts.push(
      <Svg key="haste" style={at(ax, ay - 7, 17 * u, 20 * u)} viewBox="-6 -7 12 14"><Path d="M0 7 V-4" stroke={INK} strokeWidth={3} strokeLinecap="round" /><Circle cx={0} cy={-4} r={3} fill={P.acc} stroke={INK} strokeWidth={2} /></Svg>,
      <Animated.View key="pas" style={[at(ax, ay - 16, 52 * u, 13 * u), { transform: [{ scaleX: moving ? t.interpolate({ inputRange: [0, 0.0625, 0.125, 0.1875, 0.25, 0.3125, 0.375, 0.4375, 0.5, 0.5625, 0.625, 0.6875, 0.75, 0.8125, 0.875, 0.9375, 1], outputRange: [1, 0.2, -1, 0.2, 1, 0.2, -1, 0.2, 1, 0.2, -1, 0.2, 1, 0.2, -1, 0.2, 1] }) : 1 }] }]}>
        <Svg width="100%" height="100%" viewBox="-20 -5 40 10"><Ellipse cx={-9} cy={0} rx={9} ry={3.4} fill={skin.fx} stroke={INK} strokeWidth={2} /><Ellipse cx={9} cy={0} rx={9} ry={3.4} fill={skin.fx} stroke={INK} strokeWidth={2} /></Svg>
      </Animated.View>,
    );
  } else if (skin.deco === 'chifres') {
    parts.push(
      <Svg key="c" style={at(ax, ay - 4, 58 * u, 24 * u)} viewBox="-22 -9 44 18">
        <Path d="M-12 8 Q-17 -2 -14 -8 Q-9 -1 -5 6 Z" fill={P.acc} stroke={INK} strokeWidth={2.4} strokeLinejoin="round" />
        <Path d="M12 8 Q17 -2 14 -8 Q9 -1 5 6 Z" fill={P.acc} stroke={INK} strokeWidth={2.4} strokeLinejoin="round" />
      </Svg>,
    );
  }
  if (skin.anim === 'fumaca' && moving) {
    [0, 0.5].forEach((d, i) => {
      const p = Animated.modulo(Animated.add(t, d), 1);
      parts.push(
        <Animated.View key={'f' + i} pointerEvents="none" style={[at(ax + 12 + i * 4, ay - 4, 16 * u, 16 * u), {
          opacity: p.interpolate({ inputRange: [0, 0.1, 0.6, 1], outputRange: [0, 0.95, 0.5, 0] }),
          transform: [{ translateY: p.interpolate({ inputRange: [0, 1], outputRange: [0, -30 * u] }) }, { translateX: p.interpolate({ inputRange: [0, 1], outputRange: [0, 8 * u] }) }, { scale: p.interpolate({ inputRange: [0, 1], outputRange: [0.5, 1.5] }) }] }]}>
          <Svg width="100%" height="100%" viewBox="-8 -8 16 16"><Circle r={6.5} fill={skin.fx} stroke={INK} strokeWidth={1.4} strokeOpacity={0.5} /></Svg>
        </Animated.View>,
      );
    });
  }
  // No tabuleiro grande (peças pequenas), menos partículas: mais leve e mais limpo.
  const kindOf = PARTICLES[skin.anim];
  if (kindOf && moving) {
    ([[16, 6, 0], [88, 14, 0.33], [70, -4, 0.62], [6, 44, 0.8], [94, 50, 0.15]] as const).slice(0, size < 60 ? 3 : 5).forEach(([x, y, d], i) => {
      const p = Animated.modulo(Animated.add(t, d), 1);
      const go = (o: number[] | string[], r: number[] = [0, 0.5, 1]) => p.interpolate({ inputRange: r, outputRange: o as any });
      const motion = kindOf === 'cai'
        ? { opacity: go([0, 1, 1, 0], [0, 0.12, 0.8, 1]), transform: [{ translateY: go([0, 23 * u, 46 * u]) }, { translateX: go([0, (i % 2 ? 6 : -6) * u, 0]) }, { rotate: go(['0deg', '120deg', '240deg']) }] }
        : kindOf === 'sobe'
        ? { opacity: go([0, 1, 0.9, 0], [0, 0.12, 0.6, 1]), transform: [{ translateY: go([54 * u, 20 * u, -14 * u]) }, { translateX: go([0, (i % 2 ? 5 : -5) * u, 0]) }, { scale: go([0.6, 1.1, 0.3]) }] }
        : { opacity: go([0, 1, 0.2, 1, 0, 0], [0, 0.06, 0.12, 0.18, 0.28, 1]), transform: [{ scale: go([0.4, 1.2, 0.5, 0.4], [0, 0.18, 0.3, 1]) }] };
      behind.push(<Animated.View key={'n' + i} pointerEvents="none" style={[at(x, y, 15 * u, 15 * u), motion]}><Svg width="100%" height="100%" viewBox="-7 -7 14 14"><Speck anim={skin.anim} i={i} fx={skin.fx} /></Svg></Animated.View>);
    });
  }
  if (skin.anim === 'vento') {
    const r = 58 * u;
    behind.push(
      <Animated.View key="vento" pointerEvents="none" style={[{ position: 'absolute', left: X(50) - r, top: Y(52) - r, width: r * 2, height: r * 2 }, moving ? { transform: [{ rotate: t.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '360deg'] }) }] } : null]}>
        <Svg width="100%" height="100%" viewBox="-60 -60 120 120">
          <Path d="M-52 -8 A52 52 0 0 1 -20 -48" stroke={skin.fx} strokeWidth={4.5} fill="none" strokeLinecap="round" />
          <Path d="M52 8 A52 52 0 0 1 20 48" stroke={skin.fx} strokeWidth={4.5} fill="none" strokeLinecap="round" />
          <Path d="M-22 -48 q6 -4 4 -9" stroke={skin.fx} strokeWidth={3.5} fill="none" strokeLinecap="round" />
          <Path d="M22 48 q-6 4 -4 9" stroke={skin.fx} strokeWidth={3.5} fill="none" strokeLinecap="round" />
        </Svg>
      </Animated.View>,
    );
  }
  if (gold) {
    ([[16, 30, 0], [88, 56, 0.45], [70, 10, 0.75]] as const).forEach(([x, y, d], i) => {
      const p = Animated.modulo(Animated.add(t, d), 1);
      parts.push(
        <Animated.View key={'g' + i} pointerEvents="none" style={[at(x, y, 16 * u, 16 * u), moving ? { opacity: p.interpolate({ inputRange: [0, 0.15, 0.3, 1], outputRange: [0, 1, 0, 0] }), transform: [{ scale: p.interpolate({ inputRange: [0, 0.15, 0.3, 1], outputRange: [0.3, 1.2, 0.3, 0.3] }) }] } : null]}>
          <Svg width="100%" height="100%" viewBox="-8 -8 16 16"><Path d="M0 -8 Q1 -1 8 0 Q1 1 0 8 Q-1 1 -8 0 Q-1 -1 0 -8 Z" fill="#ffe38a" stroke="#d9a21c" strokeWidth={1.2} /></Svg>
        </Animated.View>,
      );
    });
  }
  return (
    <View style={{ width: size, height: size }}>
      {gold ? <View pointerEvents="none" style={{ position: 'absolute', left: size * 0.12, right: size * 0.12, bottom: size * 0.04, height: size * 0.16, borderRadius: size, backgroundColor: '#ffe38a', opacity: 0.8 }} /> : null}
      {behind.length ? <View pointerEvents="none" style={{ position: 'absolute', left: 0, top: 0, width: size, height: size }}>{behind}</View> : null}
      {body}
      {parts.length ? <View pointerEvents="none" style={{ position: 'absolute', left: 0, top: 0, width: size, height: size }}>{parts}</View> : null}
    </View>
  );
}
