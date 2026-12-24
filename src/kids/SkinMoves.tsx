// Animações de captura e de movimento de cada conjunto de peças (Coleção e Loja).
// Captura: robô solta faíscas e parafusos, drone sai voando, pirata cai na água, dragão pega fogo,
// encapuzado vai no tornado, monstro vira fumaça (e sobe um fantasminha), gelo congela e quebra, astronauta é abduzido.
// Eventos: presente de Natal, onda, ovo que racha, fogos, balões e o gorro do Saci.
// Movimento: pulinho, rolar com faísca, voo, balanço de barco, rastro de fogo, giro, teletransporte, patinação e raio.
// Tudo com Animated (nativo no celular) e respeitando "Animações calmas".
import React, { useEffect, useRef } from 'react';
import { Animated, Easing, Platform, View } from 'react-native';
import Svg, { Circle, Ellipse, Path, Rect } from 'react-native-svg';
import { Captured, Slide } from '../components/Fx';
import { isCalm } from './motion';
import { sfx } from './sfx';
import type { Skin, SkinId } from './skins';
import { AURA, Motif, MotifId } from './BoardFx';

const ND = Platform.OS !== 'web';
const INK = '#26324d';
type V = Animated.Value;

function useRun(ms: number, onStart?: () => void) {
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => { onStart?.(); Animated.timing(v, { toValue: 1, duration: ms, easing: Easing.linear, useNativeDriver: ND }).start(); }, []);
  return v;
}
/** Trecho da animação: de `a` até `b` vai de `o[0]` a `o[1]` (ou pelos pontos de `o`). */
const at = (v: V | Animated.AnimatedInterpolation<number>, a: number, b: number, o: number[] | string[]) => {
  const n = o.length; const ins = o.map((_, i) => a + ((b - a) * i) / (n - 1));
  return (v as any).interpolate({ inputRange: ins, outputRange: o, extrapolate: 'clamp' });
};
/** Uma partícula: um desenho pequeno numa posição (em frações da casa, a partir do centro). */
function Bit({ s, w, children, style }: { s: number; w: number; children: React.ReactNode; style: any }) {
  return <Animated.View pointerEvents="none" style={[{ position: 'absolute', left: s / 2 - (w * s) / 2, top: s / 2 - (w * s) / 2, width: w * s, height: w * s }, style]}>{children}</Animated.View>;
}
const box = (s: number) => ({ position: 'absolute' as const, left: 0, top: 0, width: s, height: s, alignItems: 'center' as const, justifyContent: 'center' as const });
/** Ângulos espalhados. */
const spread = (n: number, off = -Math.PI / 2) => Array.from({ length: n }, (_, i) => off + (i / n) * Math.PI * 2);

// ---------------------------------------------------------------- Capturas
type CapProps = { s: number; piece: React.ReactNode; skin: Skin };

/** Robô: treme, faz "zap" e solta raiozinhos e parafusos que caem. */
function CapZap({ s, piece, skin }: CapProps) {
  const v = useRun(800, () => sfx('zap'));
  return (
    <View pointerEvents="none" style={box(s)}>
      <Animated.View style={{ opacity: at(v, 0.3, 0.45, [1, 0]), transform: [{ translateX: at(v, 0, 0.3, [0, -0.05 * s, 0.05 * s, -0.05 * s, 0.05 * s, 0]) }, { scale: at(v, 0.28, 0.45, [1, 1.15, 0]) }] }}>{piece}</Animated.View>
      {spread(5).map((a, i) => (
        <Bit key={'z' + i} s={s} w={0.36} style={{ opacity: at(v, 0.3, 0.7, [0, 1, 1, 0]), transform: [{ translateX: at(v, 0.3, 0.6, [0, Math.cos(a) * 0.55 * s]) }, { translateY: at(v, 0.3, 0.6, [0, Math.sin(a) * 0.55 * s]) }, { rotate: `${(a * 180) / Math.PI + 90}deg` }] }}>
          <Svg width="100%" height="100%" viewBox="-10 -10 20 20"><Path d="M-2 -9 L3 -2 L-1 -1 L2 9 L-4 0 L0 -1 Z" fill="#ffe14d" stroke={INK} strokeWidth={1.4} strokeLinejoin="round" /></Svg>
        </Bit>
      ))}
      {[-1, 0.2, 1].map((d, i) => (
        <Bit key={'n' + i} s={s} w={0.22} style={{ opacity: at(v, 0.35, 1, [0, 1, 1, 0]), transform: [{ translateX: at(v, 0.35, 1, [0, d * 0.7 * s]) }, { translateY: at(v, 0.35, 1, [0, -0.55 * s, -0.4 * s, 0.1 * s, 0.7 * s]) }, { rotate: at(v, 0.35, 1, ['0deg', `${400 * (d || 1)}deg`]) }] }}>
          <Svg width="100%" height="100%" viewBox="-10 -10 20 20"><Path d="M-8 0 L-4 -7 L4 -7 L8 0 L4 7 L-4 7 Z" fill={skin.b.shade} stroke={INK} strokeWidth={1.8} /><Circle r={3} fill="#ffffff" stroke={INK} strokeWidth={1.4} /></Svg>
        </Bit>
      ))}
    </View>
  );
}

/** Drone: sai voando para o alto, girando, e deixa uma nuvenzinha. */
function CapFly({ s, piece }: CapProps) {
  const v = useRun(850, () => sfx('fly'));
  return (
    <View pointerEvents="none" style={box(s)}>
      <Bit s={s} w={0.9} style={{ opacity: at(v, 0, 0.6, [0, 0.9, 0]), transform: [{ translateY: 0.3 * s }, { scaleX: at(v, 0, 0.6, [0.3, 1.4]) }, { scaleY: at(v, 0, 0.6, [0.2, 0.5]) }] }}>
        <Svg width="100%" height="100%" viewBox="-20 -20 40 40"><Circle r={16} fill="#ffffff" stroke={INK} strokeWidth={2} /></Svg>
      </Bit>
      <Animated.View style={{ opacity: at(v, 0.6, 1, [1, 0]), transform: [{ translateY: at(v, 0, 1, [0, 0.08 * s, -0.4 * s, -1.6 * s]) }, { translateX: at(v, 0, 1, [0, 0, 0.15 * s, 0.4 * s]) }, { rotate: at(v, 0.1, 1, ['0deg', '-25deg', '20deg', '-35deg']) }, { scale: at(v, 0, 1, [1, 0.9, 0.5]) }] }}>{piece}</Animated.View>
      {[-0.18, 0, 0.18].map((x, i) => (
        <Bit key={i} s={s} w={0.06} style={{ opacity: at(v, 0.15, 0.7, [0, 1, 0]), transform: [{ translateX: x * s }, { translateY: at(v, 0.15, 0.7, [0.1 * s, 0.6 * s]) }, { scaleY: 4 }] }}>
          <View style={{ flex: 1, borderRadius: 4, backgroundColor: '#ffffff', borderWidth: 1, borderColor: INK }} />
        </Bit>
      ))}
    </View>
  );
}

/** Pirata: cai na água com um splash, gotas pulando e ondinhas. */
function CapSplash({ s, piece }: CapProps) {
  const v = useRun(950, () => sfx('splash'));
  return (
    <View pointerEvents="none" style={box(s)}>
      <Bit s={s} w={1} style={{ opacity: at(v, 0.05, 1, [0, 1, 1, 0]), transform: [{ translateY: 0.32 * s }, { scaleX: at(v, 0.05, 0.35, [0.2, 1]) }, { scaleY: 0.32 }] }}>
        <Svg width="100%" height="100%" viewBox="-20 -20 40 40"><Circle r={18} fill="#5aa7d6" stroke={INK} strokeWidth={2.4} /><Circle r={11} fill="#8fd0f5" /></Svg>
      </Bit>
      <Animated.View style={{ opacity: at(v, 0.25, 0.6, [1, 0]), transform: [{ translateY: at(v, 0, 0.6, [0, -0.15 * s, 0.5 * s]) }, { rotate: at(v, 0, 0.6, ['0deg', '-10deg', '25deg']) }] }}>{piece}</Animated.View>
      {[-0.5, -0.25, 0, 0.25, 0.5].map((d, i) => (
        <Bit key={i} s={s} w={0.16} style={{ opacity: at(v, 0.35, 1, [0, 1, 1, 0]), transform: [{ translateX: at(v, 0.35, 1, [0, d * 0.9 * s]) }, { translateY: at(v, 0.35, 1, [0.3 * s, -0.45 * s - Math.abs(d) * -0.3 * s, -0.3 * s, 0.4 * s]) }] }}>
          <Svg width="100%" height="100%" viewBox="-10 -10 20 20"><Path d="M0 -9 Q7 2 0 8 Q-7 2 0 -9 Z" fill="#8fd0f5" stroke={INK} strokeWidth={1.6} /></Svg>
        </Bit>
      ))}
      {[0.45, 0.65].map((d, i) => (
        <Bit key={'r' + i} s={s} w={1} style={{ opacity: at(v, d, d + 0.35, [0.9, 0]), transform: [{ translateY: 0.32 * s }, { scaleX: at(v, d, d + 0.35, [0.4, 1.4]) }, { scaleY: at(v, d, d + 0.35, [0.12, 0.45]) }] }}>
          <Svg width="100%" height="100%" viewBox="-20 -20 40 40"><Circle r={17} fill="none" stroke="#ffffff" strokeWidth={3} /></Svg>
        </Bit>
      ))}
    </View>
  );
}

const FLAME = 'M1 -10 Q8 -4 6 1 Q8.5 0 8 -3 Q10 5 6 7.5 Q3 9.5 0 9.5 Q-7 9.5 -7 3 Q-7 -1 -4 -4 Q-4 0 -2 0 Q-3 -5 1 -10 Z';
/** Dragão: labaredas sobem, a peça vira cinza e sobra fumacinha. */
function CapFire({ s, piece }: CapProps) {
  const v = useRun(950, () => sfx('fire'));
  const flames = [[-0.3, '#ff6b3d', 0], [-0.12, '#ffc93c', 0.05], [0.08, '#ff9a3d', 0.02], [0.28, '#ff6b3d', 0.08], [0, '#ffe38a', 0.12]] as const;
  return (
    <View pointerEvents="none" style={box(s)}>
      <Animated.View style={{ opacity: at(v, 0.35, 0.75, [1, 0]), transform: [{ translateX: at(v, 0.1, 0.5, [0, -0.03 * s, 0.03 * s, -0.03 * s, 0]) }, { scale: at(v, 0.35, 0.75, [1, 0.3]) }] }}>{piece}</Animated.View>
      {flames.map(([x, c, d], i) => (
        <Bit key={i} s={s} w={0.5} style={{ opacity: at(v, d, 0.85, [0, 1, 1, 0]), transform: [{ translateX: x * s }, { translateY: at(v, d, 0.85, [0.3 * s, 0.05 * s, -0.35 * s]) }, { scale: at(v, d, 0.85, [0.2, 1.1, 1.3, 0.4]) }] }}>
          <Svg width="100%" height="100%" viewBox="-10 -10 20 20"><Path d={FLAME} fill={c} stroke={INK} strokeWidth={1.4} strokeLinejoin="round" /></Svg>
        </Bit>
      ))}
      {[-0.15, 0.15].map((x, i) => (
        <Bit key={'f' + i} s={s} w={0.36} style={{ opacity: at(v, 0.55, 1, [0, 0.9, 0]), transform: [{ translateX: x * s }, { translateY: at(v, 0.55, 1, [0, -0.8 * s]) }, { scale: at(v, 0.55, 1, [0.4, 1.4]) }] }}>
          <Svg width="100%" height="100%" viewBox="-10 -10 20 20"><Circle r={8} fill="#c9d2da" stroke={INK} strokeWidth={1.2} strokeOpacity={0.5} /></Svg>
        </Bit>
      ))}
    </View>
  );
}

/** Lorde Bagunça: um tornado gira a peça e leva embora. */
function CapTwister({ s, piece, skin }: CapProps) {
  const v = useRun(950, () => sfx('twister'));
  return (
    <View pointerEvents="none" style={box(s)}>
      {[0, 1, 2].map(i => (
        <Bit key={i} s={s} w={1.2 - i * 0.25} style={{ opacity: at(v, 0, 1, [0, 1, 1, 0]), transform: [{ translateY: at(v, 0, 1, [0, -(0.2 + i * 0.25) * s]) }, { scaleY: 0.45 }, { rotate: at(v, 0, 1, ['0deg', `${(i % 2 ? -1 : 1) * 900}deg`]) }] }}>
          <Svg width="100%" height="100%" viewBox="-20 -20 40 40"><Path d="M-17 0 A17 17 0 0 1 12 -12 M17 0 A17 17 0 0 1 -12 12" stroke={skin.fx} strokeWidth={3.4} fill="none" strokeLinecap="round" /></Svg>
        </Bit>
      ))}
      <Animated.View style={{ opacity: at(v, 0.6, 1, [1, 0]), transform: [{ translateY: at(v, 0.1, 1, [0, -1.1 * s]) }, { rotate: at(v, 0, 1, ['0deg', '1080deg']) }, { scale: at(v, 0, 1, [1, 0.8, 0.2]) }] }}>{piece}</Animated.View>
    </View>
  );
}

/** Monstro: vira fumaça verde e um fantasminha sobe dando "buuu". */
function CapBoo({ s, piece, skin }: CapProps) {
  const v = useRun(1050, () => sfx('boo'));
  return (
    <View pointerEvents="none" style={box(s)}>
      <Animated.View style={{ opacity: at(v, 0.1, 0.45, [1, 0]), transform: [{ scaleX: at(v, 0, 0.45, [1, 1.2, 0.7]) }, { scaleY: at(v, 0, 0.45, [1, 0.8, 1.3]) }] }}>{piece}</Animated.View>
      {spread(6).map((a, i) => (
        <Bit key={i} s={s} w={0.4} style={{ opacity: at(v, 0.1, 0.8, [0, 0.9, 0]), transform: [{ translateX: at(v, 0.1, 0.8, [0, Math.cos(a) * 0.35 * s]) }, { translateY: at(v, 0.1, 0.8, [0, Math.sin(a) * 0.3 * s - 0.1 * s]) }, { scale: at(v, 0.1, 0.8, [0.3, 1.3]) }] }}>
          <Svg width="100%" height="100%" viewBox="-10 -10 20 20"><Circle r={8} fill={skin.fx} stroke={INK} strokeWidth={1.2} strokeOpacity={0.4} /></Svg>
        </Bit>
      ))}
      <Bit s={s} w={0.5} style={{ opacity: at(v, 0.3, 1, [0, 1, 1, 0]), transform: [{ translateY: at(v, 0.3, 1, [0, -1.1 * s]) }, { translateX: at(v, 0.3, 1, [0, 0.1 * s, -0.1 * s, 0.1 * s]) }] }}>
        <Svg width="100%" height="100%" viewBox="-12 -12 24 24">
          <Path d="M-8 10 V-2 C-8 -12 8 -12 8 -2 V10 L5 7 L2 10 L-1 7 L-4 10 L-6 8 Z" fill="#ffffff" stroke={INK} strokeWidth={1.8} strokeLinejoin="round" />
          <Circle cx={-3} cy={-2} r={1.6} fill={INK} /><Circle cx={3} cy={-2} r={1.6} fill={INK} /><Ellipse cx={0} cy={3} rx={1.6} ry={2.2} fill={INK} />
        </Svg>
      </Bit>
    </View>
  );
}

/** Gelo: um bloco de gelo prende a peça e quebra em caquinhos. */
function CapCrack({ s, piece }: CapProps) {
  const v = useRun(950);
  useEffect(() => { const t = setTimeout(() => sfx('crack'), 400); sfx('slide'); return () => clearTimeout(t); }, []);
  return (
    <View pointerEvents="none" style={box(s)}>
      <Animated.View style={{ opacity: at(v, 0.42, 0.46, [1, 0]) }}>{piece}</Animated.View>
      <Bit s={s} w={0.92} style={{ opacity: Animated.multiply(at(v, 0, 0.2, [0, 0.85]), at(v, 0.42, 0.46, [1, 0])), transform: [{ scale: at(v, 0, 0.2, [0.6, 1]) }] }}>
        <Svg width="100%" height="100%" viewBox="-20 -20 40 40"><Rect x={-18} y={-18} width={36} height={36} rx={6} fill="#d6f1ff" stroke="#7cc8ff" strokeWidth={2.4} /><Path d="M-12 -8 l8 -6 M-12 2 l16 -12 M6 12 l8 -6" stroke="#ffffff" strokeWidth={3} strokeLinecap="round" /></Svg>
      </Bit>
      {spread(7, -1.2).map((a, i) => (
        <Bit key={i} s={s} w={0.24} style={{ opacity: at(v, 0.44, 1, [0, 1, 1, 0]), transform: [{ translateX: at(v, 0.44, 1, [0, Math.cos(a) * 0.75 * s]) }, { translateY: at(v, 0.44, 1, [0, Math.sin(a) * 0.6 * s, Math.sin(a) * 0.6 * s + 0.3 * s]) }, { rotate: at(v, 0.44, 1, ['0deg', `${(i % 2 ? 1 : -1) * 360}deg`]) }] }}>
          <Svg width="100%" height="100%" viewBox="-10 -10 20 20"><Path d={i % 2 ? 'M-7 -6 L8 -2 L-2 8 Z' : 'M-6 -8 L7 0 L-4 6 Z'} fill="#d6f1ff" stroke="#5fb8f0" strokeWidth={1.6} strokeLinejoin="round" /></Svg>
        </Bit>
      ))}
    </View>
  );
}

/** Espaço: um disco voador aparece e abduz a peça num raio de luz. */
function CapBeam({ s, piece }: CapProps) {
  const v = useRun(1100, () => sfx('beam'));
  return (
    <View pointerEvents="none" style={box(s)}>
      <Animated.View pointerEvents="none" style={{ position: 'absolute', left: -0.1 * s, top: -1.5 * s, width: 1.2 * s, height: 2.3 * s, opacity: at(v, 0.1, 1, [0, 0.75, 0.75, 0]) }}>
        <Svg width="100%" height="100%" viewBox="0 0 24 46" preserveAspectRatio="none"><Path d="M8 8 H16 L24 46 H0 Z" fill="#fff3a6" /></Svg>
      </Animated.View>
      <Bit s={s} w={0.8} style={{ opacity: at(v, 0, 1, [0, 1, 1, 1, 0]), transform: [{ translateY: -1.35 * s }, { translateX: at(v, 0, 0.15, [-0.6 * s, 0]) }] }}>
        <Svg width="100%" height="100%" viewBox="-20 -12 40 24"><Ellipse cx={0} cy={-3} rx={8} ry={7} fill="#cfeeff" stroke={INK} strokeWidth={1.8} /><Ellipse cx={0} cy={3} rx={18} ry={6} fill="#b07cff" stroke={INK} strokeWidth={2} />{[-10, 0, 10].map(x => <Circle key={x} cx={x} cy={4} r={1.8} fill="#ffe38a" />)}</Svg>
      </Bit>
      <Animated.View style={{ opacity: at(v, 0.7, 0.85, [1, 0]), transform: [{ translateY: at(v, 0.2, 0.85, [0, -1.2 * s]) }, { scale: at(v, 0.2, 0.85, [1, 0.3]) }, { rotate: at(v, 0.2, 0.85, ['0deg', '20deg', '-20deg', '0deg']) }] }}>{piece}</Animated.View>
    </View>
  );
}

/** Kasparov: clarão e um raio que cai do alto na peça, que sai tonta e some. */
function CapBolt({ s, piece }: CapProps) {
  const v = useRun(900, () => sfx('thunder'));
  return (
    <View pointerEvents="none" style={box(s)}>
      <Bit s={s} w={1.5} style={{ borderRadius: s, backgroundColor: '#fffbe0', opacity: at(v, 0, 0.3, [0, 0.9, 0]) }}><View /></Bit>
      <Animated.View style={{ opacity: at(v, 0.3, 0.6, [1, 0]), transform: [{ translateX: at(v, 0.1, 0.35, [0, -0.04 * s, 0.04 * s, -0.04 * s, 0]) }, { scale: at(v, 0.3, 0.6, [1, 0.4]) }] }}>{piece}</Animated.View>
      <Bit s={s} w={0.9} style={{ opacity: at(v, 0, 0.75, [0, 1, 1, 0]), transform: [{ translateY: at(v, 0, 0.12, [-0.9 * s, -0.15 * s]) }, { scale: at(v, 0.08, 0.2, [0.7, 1.1, 1]) }] }}>
        <Svg width="100%" height="100%" viewBox="-12 -16 24 32"><Path d="M4 -15 L-8 2 H-1 L-5 15 L9 -3 H2 Z" fill="#ffe14d" stroke={INK} strokeWidth={1.6} strokeLinejoin="round" /></Svg>
      </Bit>
      {spread(6, -Math.PI / 4).map((a, i) => (
        <Bit key={i} s={s} w={0.2} style={{ opacity: at(v, 0.15, 0.9, [0, 1, 0]), transform: [{ translateX: at(v, 0.15, 0.9, [0, Math.cos(a) * 0.6 * s]) }, { translateY: at(v, 0.15, 0.9, [0.15 * s, 0.15 * s + Math.sin(a) * 0.5 * s]) }] }}>
          <Svg width="100%" height="100%" viewBox="-5 -5 10 10"><Path d="M0 -5 L1.2 -1.2 L5 0 L1.2 1.2 L0 5 L-1.2 1.2 L-5 0 L-1.2 -1.2 Z" fill={i % 2 ? '#ffffff' : '#ffe14d'} /></Svg>
        </Bit>
      ))}
    </View>
  );
}

/** Mequinho: a peça some num redemoinho de folhas verdes e amarelas. */
function CapLeaves({ s, piece }: CapProps) {
  const v = useRun(950, () => sfx('whoosh'));
  return (
    <View pointerEvents="none" style={box(s)}>
      <Animated.View style={{ opacity: at(v, 0.2, 0.55, [1, 0]), transform: [{ rotate: at(v, 0, 0.55, ['0deg', '-25deg', '20deg']) }, { scale: at(v, 0.2, 0.55, [1, 0.3]) }] }}>{piece}</Animated.View>
      {spread(7).map((a, i) => (
        <Bit key={i} s={s} w={0.3} style={{ opacity: at(v, 0.05, 1, [0, 1, 1, 0]), transform: [{ translateX: at(v, 0.05, 1, [0, Math.cos(a) * 0.7 * s]) }, { translateY: at(v, 0.05, 1, [0, Math.sin(a) * 0.45 * s, Math.sin(a) * 0.45 * s + 0.35 * s]) }, { rotate: at(v, 0.05, 1, ['0deg', `${i % 2 ? 320 : -320}deg`]) }] }}>
          <Svg width="100%" height="100%" viewBox="-8 -8 16 16"><Path d="M-6 6 Q-7 -6 6 -6 Q7 6 -6 6 Z" fill={i % 2 ? '#ffd23c' : '#2fa36b'} stroke={INK} strokeWidth={1.2} /><Path d="M-5 5 L4 -4" stroke={INK} strokeWidth={0.9} /></Svg>
        </Bit>
      ))}
    </View>
  );
}

/** Fischer: a mira fecha na casa, acerta no meio e sobe uma estrela. */
function CapTarget({ s, piece }: CapProps) {
  const v = useRun(900, () => sfx('star'));
  return (
    <View pointerEvents="none" style={box(s)}>
      <Animated.View style={{ opacity: at(v, 0.4, 0.55, [1, 0]), transform: [{ scale: at(v, 0.4, 0.55, [1, 0.2]) }] }}>{piece}</Animated.View>
      {[0, 1].map(i => (
        <Bit key={i} s={s} w={1} style={{ opacity: at(v, 0, 1, [0, 1, 1, 0]), transform: [{ scale: at(v, 0, 0.4, [1.8 - i * 0.4, 0.85 - i * 0.3]) }] }}>
          <Svg width="100%" height="100%" viewBox="-12 -12 24 24"><Circle r={10} fill="none" stroke="#c8323c" strokeWidth={2} /><Path d="M0 -12 V-7 M0 12 V7 M-12 0 H-7 M12 0 H7" stroke="#c8323c" strokeWidth={2} strokeLinecap="round" /></Svg>
        </Bit>
      ))}
      <Bit s={s} w={0.5} style={{ opacity: at(v, 0.42, 1, [0, 1, 1, 0]), transform: [{ translateY: at(v, 0.42, 1, [0, -0.2 * s, -0.55 * s]) }, { scale: at(v, 0.42, 0.6, [0.2, 1.3, 1]) }] }}>
        <Svg width="100%" height="100%" viewBox="-12 -12 24 24"><Path d="M0 -11 L3 -3.5 L11 -3.5 L4.6 1.5 L7 9.5 L0 4.8 L-7 9.5 L-4.6 1.5 L-11 -3.5 L-3 -3.5 Z" fill="#ffd23c" stroke={INK} strokeWidth={1.6} strokeLinejoin="round" /></Svg>
      </Bit>
    </View>
  );
}

/** Clarão de quadrinho atrás da captura: um "estouro" de pontas que cresce e some. */
function Pow({ s, v, color, a = 0, b = 0.4 }: { s: number; v: V; color: string; a?: number; b?: number }) {
  const d = Array.from({ length: 20 }, (_, i) => { const r = i % 2 ? 9 : i % 4 ? 19 : 16, t = (i / 20) * Math.PI * 2; return `${i ? 'L' : 'M'}${(Math.cos(t) * r).toFixed(1)} ${(Math.sin(t) * r).toFixed(1)}`; }).join(' ') + ' Z';
  return <Bit s={s} w={1.5} style={{ opacity: at(v, a, b, [0, 1, 1, 0]), transform: [{ scale: at(v, a, b, [0.3, 1, 1.15]) }, { rotate: at(v, a, b, ['-12deg', '8deg']) }] }}><Svg width="100%" height="100%" viewBox="-21 -21 42 42"><Path d={d} fill={color} stroke={INK} strokeWidth={1.4} strokeLinejoin="round" /></Svg></Bit>;
}
/** Pedacinhos coloridos que voam para os lados e caem. */
function Shower({ s, v, colors, m, a = 0.4, n = 8, reach = 0.8 }: { s: number; v: V; colors: string[]; m?: MotifId; a?: number; n?: number; reach?: number }) {
  return <>{spread(n).map((g, i) => (
    <Bit key={i} s={s} w={m ? 0.26 : 0.15} style={{ opacity: at(v, a, 1, [0, 1, 1, 0]), transform: [{ translateX: at(v, a, 1, [0, Math.cos(g) * reach * s, Math.cos(g) * reach * 1.1 * s]) }, { translateY: at(v, a, 1, [0, Math.sin(g) * reach * s - 0.1 * s, Math.sin(g) * reach * s + 0.3 * s]) }, { rotate: at(v, a, 1, ['0deg', `${i % 2 ? 260 : -260}deg`]) }] }}>
      {m ? <Motif id={m} color={colors[i % colors.length]} size={s * 0.26} stroke={INK} /> : <View style={{ flex: 1, borderRadius: i % 2 ? s : 2, backgroundColor: colors[i % colors.length], borderWidth: 1, borderColor: INK }} />}
    </Bit>
  ))}</>;
}

/** Natal: a peça encolhe para dentro de um presente, a tampa pula e saem flocos e estrelas. */
function CapGift({ s, piece, skin }: CapProps) {
  const v = useRun(1100, () => sfx('gift'));
  return (
    <View pointerEvents="none" style={box(s)}>
      <Animated.View style={{ opacity: at(v, 0.3, 0.4, [1, 0]), transform: [{ translateY: at(v, 0, 0.35, [0, -0.25 * s, 0.25 * s]) }, { scale: at(v, 0.1, 0.38, [1, 0.35]) }] }}>{piece}</Animated.View>
      <Bit s={s} w={0.8} style={{ opacity: at(v, 0.1, 1, [0, 1, 1, 1, 0]), transform: [{ translateY: 0.16 * s }, { scale: at(v, 0.1, 0.6, [0.4, 1, 1.1, 1]) }] }}>
        <Svg width="100%" height="100%" viewBox="-20 -20 40 40"><Rect x={-14} y={-6} width={28} height={23} rx={2} fill="#e5483b" stroke={INK} strokeWidth={2.4} /><Rect x={-3.5} y={-6} width={7} height={23} fill="#ffc93c" stroke={INK} strokeWidth={1.6} /></Svg>
      </Bit>
      <Bit s={s} w={0.8} style={{ opacity: at(v, 0.1, 1, [0, 1, 1, 1, 0]), transform: [{ translateY: at(v, 0.4, 0.95, [0.16 * s, -0.55 * s, -0.2 * s]) }, { translateX: at(v, 0.45, 0.95, [0, 0.45 * s]) }, { rotate: at(v, 0.45, 0.95, ['0deg', '70deg']) }, { scale: at(v, 0.1, 0.4, [0.4, 1]) }] }}>
        <Svg width="100%" height="100%" viewBox="-20 -20 40 40"><Rect x={-16} y={-11} width={32} height={7} rx={2} fill="#e5483b" stroke={INK} strokeWidth={2.4} /><Path d="M0 -11 Q-12 -22 -12 -13 Q-10 -9 0 -11 Q10 -9 12 -13 Q12 -22 0 -11 Z" fill="#ffc93c" stroke={INK} strokeWidth={2} strokeLinejoin="round" /></Svg>
      </Bit>
      <Shower s={s} v={v} colors={skin.burst} m="estrela" a={0.45} />
    </View>
  );
}

/** Férias: uma onda atravessa a casa e leva a peça embora. */
function CapWave({ s, piece }: CapProps) {
  const v = useRun(1050, () => sfx('wave'));
  return (
    <View pointerEvents="none" style={box(s)}>
      <Animated.View style={{ opacity: at(v, 0.6, 0.85, [1, 0]), transform: [{ translateX: at(v, 0.3, 0.9, [0, 0.95 * s]) }, { translateY: at(v, 0.3, 0.9, [0, -0.25 * s, 0.1 * s]) }, { rotate: at(v, 0.3, 0.9, ['0deg', '50deg']) }] }}>{piece}</Animated.View>
      <Bit s={s} w={1.35} style={{ opacity: at(v, 0, 1, [0, 1, 1, 1, 0]), transform: [{ translateX: at(v, 0, 1, [-0.95 * s, 0.85 * s]) }, { translateY: at(v, 0, 1, [0.3 * s, 0, 0.3 * s]) }] }}>
        <Svg width="100%" height="100%" viewBox="-20 -20 40 40"><Path d="M-19 16 Q-14 -14 6 -14 Q18 -13 16 -2 Q10 -8 4 -3 Q-1 4 8 16 Z" fill="#4fc6e0" stroke={INK} strokeWidth={1.8} strokeLinejoin="round" /><Path d="M-13 14 Q-9 -8 5 -10 M-6 14 Q-5 2 0 -3" stroke="#d8f6ff" strokeWidth={2} fill="none" strokeLinecap="round" />{[[6, -15, 3], [13, -13, 2.6], [17, -6, 2.6]].map(([x, y, r]) => <Circle key={x} cx={x} cy={y} r={r} fill="#ffffff" stroke={INK} strokeWidth={0.9} />)}</Svg>
      </Bit>
      <Shower s={s} v={v} colors={['#8fe3f5', '#ffffff']} a={0.35} n={6} reach={0.65} />
    </View>
  );
}

/** Páscoa: a peça vira um ovo pintado, que balança, racha e solta um pintinho. */
function CapEgg({ s, piece, skin }: CapProps) {
  const v = useRun(1250);
  useEffect(() => { sfx('pop'); const t = setTimeout(() => sfx('chick'), 640); return () => clearTimeout(t); }, []);
  const shell = (top: boolean) => <Svg width="100%" height="100%" viewBox="-20 -20 40 40"><Path d={top ? 'M-13 2 C-12 -10 -5 -18 0 -18 C5 -18 12 -10 13 2 L8 -2 L4 3 L0 -2 L-4 3 L-8 -2 Z' : 'M-13 2 L-8 -2 L-4 3 L0 -2 L4 3 L8 -2 L13 2 C14 13 8 18 0 18 C-8 18 -14 13 -13 2 Z'} fill={skin.w.acc} stroke={INK} strokeWidth={2.2} strokeLinejoin="round" /><Circle cx={top ? -3 : 5} cy={top ? -9 : 10} r={2.4} fill="#ffffff" /><Circle cx={top ? 5 : -5} cy={top ? -6 : 8} r={1.8} fill="#ffc93c" /></Svg>;
  const wob = at(v, 0.2, 0.5, ['0deg', '-12deg', '12deg', '-10deg', '0deg']);
  return (
    <View pointerEvents="none" style={box(s)}>
      <Animated.View style={{ opacity: at(v, 0.1, 0.22, [1, 0]), transform: [{ scale: at(v, 0, 0.22, [1, 1.1, 0.5]) }] }}>{piece}</Animated.View>
      <Bit s={s} w={0.55} style={{ opacity: at(v, 0.5, 1, [0, 1, 1, 1, 0]), transform: [{ translateY: at(v, 0.5, 1, [0.1 * s, -0.4 * s, -0.12 * s, -0.75 * s]) }] }}>
        <Svg width="100%" height="100%" viewBox="-14 -14 28 28"><Circle r={10} fill="#ffe14d" stroke={INK} strokeWidth={2} /><Path d="M-10 0 Q-15 -3 -13 4 Q-11 6 -8 5 Z M10 0 Q15 -3 13 4 Q11 6 8 5 Z" fill="#ffc93c" stroke={INK} strokeWidth={1.6} strokeLinejoin="round" /><Circle cx={-3.6} cy={-2} r={1.7} fill={INK} /><Circle cx={3.6} cy={-2} r={1.7} fill={INK} /><Path d="M-2.6 1.5 H2.6 L0 5 Z" fill="#ff9a3d" stroke={INK} strokeWidth={1.2} strokeLinejoin="round" /></Svg>
      </Bit>
      <Bit s={s} w={0.9} style={{ opacity: at(v, 0.1, 1, [0, 1, 1, 1, 0]), transform: [{ rotate: wob }, { scale: at(v, 0.1, 0.24, [0.5, 1]) }] }}>{shell(false)}</Bit>
      <Bit s={s} w={0.9} style={{ opacity: at(v, 0.1, 0.9, [0, 1, 1, 1, 0]), transform: [{ translateY: at(v, 0.5, 0.9, [0, -0.7 * s, -0.4 * s]) }, { translateX: at(v, 0.5, 0.9, [0, -0.5 * s]) }, { rotate: wob }, { rotate: at(v, 0.5, 0.9, ['0deg', '-80deg']) }, { scale: at(v, 0.1, 0.24, [0.5, 1]) }] }}>{shell(true)}</Bit>
      <Shower s={s} v={v} colors={skin.burst} a={0.5} n={8} />
    </View>
  );
}

/** Arraiá: a peça sobe como um rojão e estoura em fogos coloridos. */
function CapFireworks({ s, piece, skin }: CapProps) {
  const v = useRun(1200, () => sfx('fireworks'));
  const ring = (n: number, r: number, a: number, colors: string[], k: string) => spread(n, a * 3).map((g, i) => (
    <Bit key={k + i} s={s} w={0.14} style={{ opacity: at(v, a, a + 0.5, [0, 1, 1, 0]), transform: [{ translateX: at(v, a, a + 0.5, [0, Math.cos(g) * r * s, Math.cos(g) * r * 1.1 * s]) }, { translateY: at(v, a, a + 0.5, [-0.7 * s, (Math.sin(g) * r - 0.7) * s, (Math.sin(g) * r - 0.5) * s]) }, { rotate: `${(g * 180) / Math.PI + 90}deg` }, { scaleY: at(v, a, a + 0.5, [1, 2.4, 0.6]) }] }}><View style={{ flex: 1, borderRadius: s, backgroundColor: colors[i % colors.length], borderWidth: 1, borderColor: INK }} /></Bit>
  ));
  return (
    <View pointerEvents="none" style={box(s)}>
      {[0, 1, 2].map(i => <Bit key={'t' + i} s={s} w={0.24} style={{ opacity: at(v, 0.05 + i * 0.07, 0.45 + i * 0.07, [0, 1, 0]), transform: [{ translateY: at(v, 0.05 + i * 0.07, 0.45 + i * 0.07, [0.2 * s, 0.6 * s]) }, { translateX: (i - 1) * 0.12 * s }] }}><Motif id="chama" color={i % 2 ? '#ffc93c' : '#ff8a3d'} size={s * 0.24} stroke={INK} /></Bit>)}
      <Animated.View style={{ opacity: at(v, 0.34, 0.42, [1, 0]), transform: [{ translateY: at(v, 0, 0.4, [0, 0.08 * s, -0.2 * s, -0.7 * s]) }, { scale: at(v, 0.1, 0.4, [1, 0.45]) }] }}>{piece}</Animated.View>
      {ring(10, 0.85, 0.4, skin.burst, 'a')}{ring(6, 0.45, 0.48, ['#ffffff', '#ffe38a'], 'b')}
    </View>
  );
}

/** Semana das Crianças: três balões levantam a peça, estouram e chove confete. */
function CapBalloons({ s, piece, skin }: CapProps) {
  const v = useRun(1250);
  useEffect(() => { sfx('fly'); const t = setTimeout(() => sfx('balloon'), 780); return () => clearTimeout(t); }, []);
  const up = at(v, 0.15, 0.62, [0, -0.15 * s, -0.7 * s]);
  return (
    <View pointerEvents="none" style={box(s)}>
      <Bit s={s} w={1.1} style={{ opacity: at(v, 0.02, 0.64, [0, 1, 1, 1, 1, 1, 0]), transform: [{ translateY: Animated.add(up as any, -0.55 * s) }, { scale: at(v, 0.02, 0.18, [0.2, 1]) }, { rotate: at(v, 0.1, 0.62, ['-5deg', '5deg', '-5deg']) }] }}>
        <Svg width="100%" height="100%" viewBox="-20 -20 40 40"><Path d="M-10 0 L0 19 M0 -4 V19 M10 0 L0 19" stroke={INK} strokeWidth={1.2} />{[[-10, -5, '#ff6b8a'], [10, -5, '#5aa9ff'], [0, -10, '#ffc93c']].map(([x, y, c]) => <React.Fragment key={x}><Ellipse cx={+x} cy={+y} rx={7} ry={8.4} fill={c as string} stroke={INK} strokeWidth={1.7} /><Ellipse cx={+x - 2.4} cy={+y - 3} rx={1.6} ry={2.4} fill="#ffffff" opacity={0.8} /></React.Fragment>)}</Svg>
      </Bit>
      <Animated.View style={{ opacity: at(v, 0.58, 0.64, [1, 0]), transform: [{ translateY: up }, { rotate: at(v, 0.15, 0.62, ['0deg', '7deg', '-7deg', '0deg']) }, { scale: at(v, 0.2, 0.62, [1, 0.8]) }] }}>{piece}</Animated.View>
      {spread(12).map((g, i) => (
        <Bit key={i} s={s} w={0.13} style={{ opacity: at(v, 0.6, 1, [0, 1, 1, 0]), transform: [{ translateX: at(v, 0.6, 1, [0, Math.cos(g) * 0.7 * s, Math.cos(g) * 0.8 * s]) }, { translateY: at(v, 0.6, 1, [-0.8 * s, (Math.sin(g) * 0.4 - 0.9) * s, (Math.sin(g) * 0.4 + 0.1) * s]) }, { rotate: at(v, 0.6, 1, ['0deg', `${i * 60}deg`]) }] }}><View style={{ flex: 1, borderRadius: i % 3 ? 2 : s, backgroundColor: skin.burst[i % skin.burst.length], borderWidth: 1, borderColor: INK }} /></Bit>
      ))}
    </View>
  );
}

/** Saci: o redemoinho leva a peça e o gorro vermelho cai devagarinho no lugar. */
function CapSaci(p: CapProps) {
  const v = useRun(1250); const { s } = p;
  return (
    <>
      <CapTwister {...p} />
      <Shower s={s} v={v} colors={['#4fb868', '#ffd23c']} m="folha" a={0.15} n={5} reach={0.7} />
      <Bit s={s} w={0.55} style={{ opacity: at(v, 0.45, 1, [0, 1, 1, 1, 0]), transform: [{ translateY: at(v, 0.45, 0.9, [-0.7 * s, -0.25 * s, 0.22 * s]) }, { translateX: at(v, 0.45, 0.9, [0, 0.14 * s, -0.1 * s, 0]) }, { rotate: at(v, 0.45, 0.9, ['-18deg', '16deg', '0deg']) }] }}>
        <Svg width="100%" height="100%" viewBox="26 -8 60 44"><Path d="M29 27 Q28 4 50 -3 Q74 -6 80 14 Q82 22 76 22 Q72 12 70 27 Q50 34 29 27 Z" fill="#e8392f" stroke={INK} strokeWidth={3.6} strokeLinejoin="round" /></Svg>
      </Bit>
    </>
  );
}

/** Turma: estouro de quadrinho e as estrelinhas do conjunto. */
function CapStars({ s, piece, skin }: CapProps) {
  const v = useRun(750);
  return <View pointerEvents="none" style={box(s)}><Pow s={s} v={v} color="#fff3a6" a={0.05} b={0.6} /><Captured size={s} burst colors={skin.burst}>{piece}</Captured></View>;
}

const CAP: Record<SkinId, (p: CapProps) => React.ReactElement> = {
  turma: CapStars, bip: CapZap, bop: CapFly, ferrugem: CapSplash, dragao: CapFire, bagunca: CapTwister, monstros: CapBoo, gelo: CapCrack, espaco: CapBeam,
  judit: CapFire, kasparov: CapBolt, mequinho: CapLeaves, magnus: CapCrack, fischer: CapTarget,
  natal: CapGift, ferias: CapWave, pascoa: CapEgg, junina: CapFireworks, criancas: CapBalloons, saci: CapSaci,
};
/** Conjunto que decide o efeito da captura: o da peça capturada, menos quando quem captura joga com as peças
 *  de um mestre (aí vale o do mestre: fogo da Judit, raio do Kasparov...). */
export const captureSkin = (set: { w: SkinId; b: SkinId }, captured: 'w' | 'b', byId: (id: SkinId) => Skin) => {
  const atk = byId(set[captured === 'w' ? 'b' : 'w']);
  return atk.master ? atk : byId(set[captured]);
};
/** O que acontece com a peça capturada, de acordo com o conjunto dela. */
export function CaptureFx({ skin, size, children }: { skin: Skin; size: number; children: React.ReactNode }) {
  if (isCalm()) return <Captured size={size}>{children}</Captured>;
  const C = CAP[skin.id] ?? CapStars;
  return <C s={size} piece={children} skin={skin} />;
}

// ---------------------------------------------------------------- Movimentos
type MoveProps = { s: number; dx: number; dy: number; ms: number; skin: Skin; children: React.ReactNode };
/** Posição ao longo do caminho (fração `f` do trajeto, a partir da origem). */
const along = (dx: number, dy: number, f: number) => ({ x: dx * (1 - f), y: dy * (1 - f) });
const ease = (v: V, out = true) => v.interpolate({ inputRange: [0, 0.25, 0.5, 0.75, 1], outputRange: out ? [0, 0.44, 0.75, 0.94, 1] : [0, 0.06, 0.25, 0.56, 1] });

/** Turma: pulinho em arco. */
function MvHop({ s, dx, dy, ms, children }: MoveProps) {
  const v = useRun(ms * 1.4); const e = ease(v);
  return <Animated.View style={{ transform: [{ translateX: at(e, 0, 1, [dx, 0]) }, { translateY: at(e, 0, 1, [dy, 0]) }, { translateY: at(v, 0, 1, [0, -0.32 * s, 0]) }, { scaleY: at(v, 0.8, 1, [1, 0.85, 1]) }] }}>{children}</Animated.View>;
}
/** Robô: rola chacoalhando e solta faísca na saída. */
function MvRoll({ s, dx, dy, ms, children }: MoveProps) {
  const v = useRun(ms * 1.5); const e = ease(v);
  return (
    <>
      {[0, 1].map(i => (
        <Bit key={i} s={s} w={0.3} style={{ opacity: at(v, 0, 0.5, [0, 1, 0]), transform: [{ translateX: dx + (i ? 0.2 : -0.2) * s }, { translateY: at(v, 0, 0.5, [dy + 0.2 * s, dy - 0.1 * s]) }, { rotate: i ? '30deg' : '-30deg' }] }}>
          <Svg width="100%" height="100%" viewBox="-10 -10 20 20"><Path d="M-2 -9 L3 -2 L-1 -1 L2 9 L-4 0 L0 -1 Z" fill="#ffe14d" stroke={INK} strokeWidth={1.4} /></Svg>
        </Bit>
      ))}
      <Animated.View style={{ transform: [{ translateX: at(e, 0, 1, [dx, 0]) }, { translateY: at(e, 0, 1, [dy, 0]) }, { rotate: at(v, 0, 1, ['0deg', '-6deg', '6deg', '-6deg', '6deg', '0deg']) }] }}>{children}</Animated.View>
    </>
  );
}
/** Drone: decola, voa em arco alto e pousa amassadinho. */
function MvFly({ s, dx, dy, ms, children }: MoveProps) {
  const v = useRun(ms * 1.8); const e = ease(v, false);
  const tilt = dx > 0 ? -12 : dx < 0 ? 12 : 0;
  return <Animated.View style={{ transform: [{ translateX: at(v, 0.1, 0.9, [dx, 0]) }, { translateY: at(v, 0.1, 0.9, [dy, 0]) }, { translateY: at(v, 0, 1, [0, -0.55 * s, -0.75 * s, -0.5 * s, 0]) }, { rotate: at(v, 0, 1, ['0deg', `${tilt}deg`, `${tilt}deg`, '0deg']) }, { scaleY: at(v, 0.88, 1, [1, 0.82, 1]) }] }}>{children}</Animated.View>;
}
/** Pirata: navega balançando e faz uma ondinha ao chegar. */
function MvSail({ s, dx, dy, ms, children }: MoveProps) {
  const v = useRun(ms * 1.7); const e = ease(v);
  return (
    <>
      <Bit s={s} w={1} style={{ opacity: at(v, 0.75, 1, [0, 0.9, 0]), transform: [{ translateY: 0.32 * s }, { scaleX: at(v, 0.75, 1, [0.4, 1.3]) }, { scaleY: at(v, 0.75, 1, [0.15, 0.4]) }] }}>
        <Svg width="100%" height="100%" viewBox="-20 -20 40 40"><Circle r={17} fill="none" stroke="#5aa7d6" strokeWidth={3} /></Svg>
      </Bit>
      <Animated.View style={{ transform: [{ translateX: at(e, 0, 1, [dx, 0]) }, { translateY: at(e, 0, 1, [dy, 0]) }, { translateY: s * 0.42 }, { rotate: at(v, 0, 1, ['0deg', '-12deg', '10deg', '-8deg', '5deg', '0deg']) }, { translateY: -s * 0.42 }] }}>{children}</Animated.View>
    </>
  );
}
/** Dragão: deixa um rastro de fogo pelo caminho. */
function MvFire({ s, dx, dy, ms, children }: MoveProps) {
  const v = useRun(ms * 1.8); const e = ease(v);
  return (
    <>
      {[0.1, 0.25, 0.4, 0.55, 0.7, 0.85].map((f, i) => { const p = along(dx, dy, f); return (
        <Bit key={i} s={s} w={0.6} style={{ opacity: at(v, f * 0.8, f * 0.8 + 0.35, [0, 1, 0]), transform: [{ translateX: p.x }, { translateY: p.y + 0.2 * s }, { scale: at(v, f * 0.8, f * 0.8 + 0.35, [0.3, 1, 0.5]) }] }}>
          <Svg width="100%" height="100%" viewBox="-10 -10 20 20"><Path d={FLAME} fill={i % 2 ? '#ffc93c' : '#ff9a3d'} stroke={INK} strokeWidth={1.4} /></Svg>
        </Bit>
      ); })}
      <Animated.View style={{ transform: [{ translateX: at(e, 0, 1, [dx, 0]) }, { translateY: at(e, 0, 1, [dy, 0]) }] }}>{children}</Animated.View>
    </>
  );
}
/** Lorde: vai girando no vento. */
function MvSpin({ s, dx, dy, ms, skin, children }: MoveProps) {
  const v = useRun(ms * 1.8); const e = ease(v);
  return (
    <>
      <Bit s={s} w={1.1} style={{ opacity: at(v, 0.6, 1, [0, 1, 0]), transform: [{ scaleY: 0.5 }, { translateY: 0.4 * s }, { rotate: at(v, 0.6, 1, ['0deg', '360deg']) }] }}>
        <Svg width="100%" height="100%" viewBox="-20 -20 40 40"><Path d="M-17 0 A17 17 0 0 1 12 -12 M17 0 A17 17 0 0 1 -12 12" stroke={skin.fx} strokeWidth={3.4} fill="none" strokeLinecap="round" /></Svg>
      </Bit>
      <Animated.View style={{ transform: [{ translateX: at(e, 0, 1, [dx, 0]) }, { translateY: at(e, 0, 1, [dy, 0]) }, { rotate: at(v, 0, 1, ['0deg', '360deg']) }] }}>{children}</Animated.View>
    </>
  );
}
/** Monstro: some numa fumaça e aparece do outro lado. */
function MvGhost({ s, dx, dy, ms, skin, children }: MoveProps) {
  const v = useRun(ms * 2.2);
  const puff = (x: number, y: number, a: number, k: string) => (
    <Bit key={k} s={s} w={0.8} style={{ opacity: at(v, a, a + 0.4, [0, 0.9, 0]), transform: [{ translateX: x }, { translateY: y }, { scale: at(v, a, a + 0.4, [0.3, 1.2]) }] }}>
      <Svg width="100%" height="100%" viewBox="-20 -20 40 40"><Path d="M-14 6 Q-18 -6 -6 -6 Q-4 -16 6 -12 Q16 -12 14 0 Q20 8 10 10 L-10 10 Q-18 10 -14 6 Z" fill={skin.fx} stroke={INK} strokeWidth={1.4} strokeOpacity={0.4} /></Svg>
    </Bit>
  );
  return (
    <>
      {puff(dx, dy, 0, 'a')}
      {puff(0, 0, 0.45, 'b')}
      <Animated.View style={{ opacity: at(v, 0.45, 0.7, [0, 1]), transform: [{ scale: at(v, 0.45, 0.8, [0.5, 1.1, 1]) }] }}>{children}</Animated.View>
    </>
  );
}
/** Gelo: patina rápido, inclinado, deixando cristais no caminho. */
function MvSkate({ s, dx, dy, ms, children }: MoveProps) {
  const v = useRun(ms * 1.4); const e = ease(v);
  const lean = dx > 0 ? 12 : dx < 0 ? -12 : 0;
  return (
    <>
      {[0.25, 0.5, 0.75].map((f, i) => { const p = along(dx, dy, f); return (
        <Bit key={i} s={s} w={0.26} style={{ opacity: at(v, f * 0.7, f * 0.7 + 0.5, [0, 1, 0]), transform: [{ translateX: p.x }, { translateY: p.y + 0.3 * s }, { rotate: at(v, 0, 1, ['0deg', '90deg']) }] }}>
          <Svg width="100%" height="100%" viewBox="-10 -10 20 20"><Path d="M0 -9 V9 M-8 -4.5 L8 4.5 M-8 4.5 L8 -4.5" stroke="#7cc8ff" strokeWidth={2.4} strokeLinecap="round" /></Svg>
        </Bit>
      ); })}
      <Animated.View style={{ transform: [{ translateX: at(e, 0, 1, [dx, 0]) }, { translateY: at(e, 0, 1, [dy, 0]) }, { translateY: s * 0.42 }, { rotate: at(v, 0, 1, ['0deg', `${lean}deg`, `${lean}deg`, '0deg']) }, { translateY: -s * 0.42 }] }}>{children}</Animated.View>
    </>
  );
}
/** Espaço: teletransporte num raio de luz (some na origem e aparece no destino). */
function MvWarp({ s, dx, dy, ms, children }: MoveProps) {
  const v = useRun(ms * 2.2);
  const beam = (x: number, y: number, a: number, k: string) => (
    <Animated.View key={k} pointerEvents="none" style={{ position: 'absolute', left: x + 0.2 * s, top: y - 0.6 * s, width: 0.6 * s, height: 1.6 * s, opacity: at(v, a, a + 0.45, [0, 0.8, 0]) }}>
      <View style={{ flex: 1, borderRadius: s, backgroundColor: '#fff3a6' }} />
    </Animated.View>
  );
  return (
    <>
      {beam(dx, dy, 0, 'a')}
      {beam(0, 0, 0.5, 'b')}
      <Animated.View style={[box(s), { transform: [{ translateX: dx }, { translateY: dy }, { scaleX: at(v, 0, 0.4, [1, 0.1]) }, { scaleY: at(v, 0, 0.4, [1, 1.6]) }], opacity: at(v, 0.3, 0.42, [1, 0]) }]}>{children}</Animated.View>
      <Animated.View style={{ opacity: at(v, 0.55, 0.6, [0, 1]), transform: [{ scaleX: at(v, 0.55, 0.9, [0.1, 1]) }, { scaleY: at(v, 0.55, 0.9, [1.6, 1]) }] }}>{children}</Animated.View>
    </>
  );
}

/** Rastro: os desenhinhos do conjunto aparecem pelo caminho, um depois do outro. (dx, dy) = de onde a peça veio. */
export function Trail({ skin, s, dx, dy, ms, n = 5 }: { skin: Skin; s: number; dx: number; dy: number; ms: number; n?: number }) {
  const v = useRun(ms * 2.4); const A = AURA[skin.id]; const colors = skin.burst;
  return (
    <>
      {Array.from({ length: n }, (_, i) => (i + 0.4) / n).map((f, i) => { const p = along(dx, dy, f); return (
        <Bit key={i} s={s} w={0.32} style={{ opacity: at(v, f * 0.4, f * 0.4 + 0.55, [0, 1, 0.8, 0]), transform: [{ translateX: p.x + (i % 2 ? 0.1 : -0.1) * s }, { translateY: at(v, f * 0.4, f * 0.4 + 0.55, [p.y + 0.2 * s, p.y + (A.way === 'sobe' ? -0.15 : 0.32) * s]) }, { rotate: at(v, 0, 1, ['0deg', `${i % 2 ? 140 : -140}deg`]) }, { scale: at(v, f * 0.4, f * 0.4 + 0.55, [0.3, 1.1, 0.5]) }] }}>
          <Motif id={A.p ?? A.m} color={colors[i % colors.length]} size={s * 0.32} stroke={INK} />
        </Bit>
      ); })}
    </>
  );
}
/** Poeirinha dos dois lados quando a peça pousa. */
function Dust({ s, ms }: { s: number; ms: number }) {
  const v = useRun(ms * 2.8);
  return <>{[-1, 1].map(d => <Bit key={d} s={s} w={0.2} style={{ opacity: at(v, 0.5, 0.95, [0, 0.85, 0]), transform: [{ translateX: at(v, 0.5, 0.95, [d * 0.22 * s, d * 0.55 * s]) }, { translateY: at(v, 0.5, 0.95, [0.38 * s, 0.3 * s]) }, { scale: at(v, 0.5, 0.95, [0.4, 1.2]) }] }}><View style={{ flex: 1, borderRadius: s, backgroundColor: '#ffffff' }} /></Bit>)}</>;
}
/** Pulinho com o rastro do conjunto (folhas do Mequinho). */
function MvHopTrail(p: MoveProps) { return <><Trail skin={p.skin} s={p.s} dx={p.dx} dy={p.dy} ms={p.ms} /><MvHop {...p} /></>; }
/** Kasparov: vira um raio que risca o tabuleiro até a casa. */
function MvBolt({ s, dx, dy, ms, children }: MoveProps) {
  const v = useRun(ms * 2);
  const len = Math.hypot(dx, dy) || 1, ang = (Math.atan2(-dy, -dx) * 180) / Math.PI;
  const zig = Array.from({ length: 7 }, (_, i) => `${i ? 'L' : 'M'}${(i / 6) * 100} ${i === 0 || i === 6 ? 10 : i % 2 ? 2 : 18}`).join(' ');
  return (
    <>
      <Animated.View pointerEvents="none" style={{ position: 'absolute', left: s / 2 + dx / 2 - len / 2, top: s / 2 + dy / 2 - s * 0.2, width: len, height: s * 0.4, opacity: at(v, 0.05, 0.8, [0, 1, 0.4, 1, 0]), transform: [{ rotate: `${ang}deg` }] }}>
        <Svg width="100%" height="100%" viewBox="0 0 100 20" preserveAspectRatio="none"><Path d={zig} stroke={INK} strokeWidth={7} fill="none" strokeLinejoin="round" vectorEffect="non-scaling-stroke" /><Path d={zig} stroke="#ffe14d" strokeWidth={4} fill="none" strokeLinejoin="round" vectorEffect="non-scaling-stroke" /></Svg>
      </Animated.View>
      <Bit s={s} w={1.2} style={{ borderRadius: s, backgroundColor: '#fffbe0', opacity: at(v, 0.3, 0.75, [0, 0.85, 0]) }}><View /></Bit>
      <Animated.View style={{ transform: [{ translateX: at(v, 0.15, 0.4, [dx, 0]) }, { translateY: at(v, 0.15, 0.4, [dy, 0]) }, { scaleX: at(v, 0, 0.6, [1, 1.25, 0.9, 1]) }, { scaleY: at(v, 0, 0.6, [1, 0.8, 1.12, 1]) }] }}>{children}</Animated.View>
    </>
  );
}
/** Fischer: um cometa, girando com um rastro de estrelas. */
function MvComet({ s, dx, dy, ms, skin, children }: MoveProps) {
  const v = useRun(ms * 1.8); const e = ease(v);
  return (
    <>
      <Trail skin={skin} s={s} dx={dx} dy={dy} ms={ms} n={7} />
      <Animated.View style={{ transform: [{ translateX: at(e, 0, 1, [dx, 0]) }, { translateY: at(e, 0, 1, [dy, 0]) }, { translateY: at(v, 0, 1, [0, -0.45 * s, 0]) }, { rotate: at(v, 0, 1, ['0deg', `${dx > 0 ? -360 : 360}deg`]) }, { scale: at(v, 0, 1, [1, 0.8, 1]) }] }}>{children}</Animated.View>
    </>
  );
}
/** Natal: desce de trenó, com neve espirrando. */
function MvSleigh({ s, dx, dy, ms, skin, children }: MoveProps) {
  const v = useRun(ms * 1.9); const e = ease(v);
  return (
    <>
      <Trail skin={skin} s={s} dx={dx} dy={dy} ms={ms} n={6} />
      <Animated.View style={{ transform: [{ translateX: at(e, 0, 1, [dx, 0]) }, { translateY: at(e, 0, 1, [dy, 0]) }, { translateY: at(v, 0, 1, [0, -0.08 * s, 0, -0.08 * s, 0]) }, { rotate: at(v, 0, 1, ['0deg', '-7deg', '5deg', '-4deg', '0deg']) }] }}>
        {children}
        <Animated.View pointerEvents="none" style={{ position: 'absolute', left: -0.08 * s, top: 0.52 * s, width: 1.08 * s, height: 0.5 * s, opacity: at(v, 0, 1, [1, 1, 1, 1, 0]), transform: [{ scaleX: dx < 0 ? 1 : -1 }] }}>
          <Svg width="100%" height="100%" viewBox="0 0 54 25"><Path d="M4 6 Q2 18 12 18 H42 Q50 18 49 8 Q44 12 38 11 H12 Q8 11 4 6 Z" fill="#e5483b" stroke={INK} strokeWidth={2.2} strokeLinejoin="round" /><Path d="M6 23 H46 Q53 23 52 17 M14 18 V23 M38 18 V23" stroke="#ffc93c" strokeWidth={2.4} fill="none" strokeLinecap="round" /></Svg>
        </Animated.View>
      </Animated.View>
    </>
  );
}
/** Férias: surfa numa onda até a casa. */
function MvSurf({ s, dx, dy, ms, children }: MoveProps) {
  const v = useRun(ms * 2); const e = ease(v);
  return (
    <Animated.View style={{ transform: [{ translateX: at(e, 0, 1, [dx, 0]) }, { translateY: at(e, 0, 1, [dy, 0]) }, { translateY: at(v, 0, 1, [0, -0.16 * s, -0.04 * s, -0.16 * s, 0]) }] }}>
      <Animated.View style={{ transform: [{ rotate: at(v, 0, 1, ['0deg', '-11deg', '9deg', '-6deg', '0deg']) }] }}>{children}</Animated.View>
      <Animated.View pointerEvents="none" style={{ position: 'absolute', left: -0.18 * s, top: 0.6 * s, width: 1.3 * s, height: 0.45 * s, opacity: at(v, 0, 1, [0, 1, 1, 1, 0]), transform: [{ scaleX: dx < 0 ? -1 : 1 }] }}>
        <Svg width="100%" height="100%" viewBox="0 0 60 20"><Path d="M2 18 Q6 4 16 10 Q24 16 32 8 Q42 0 50 6 Q58 12 58 18 Z" fill="#4fc6e0" stroke={INK} strokeWidth={2} strokeLinejoin="round" /><Path d="M8 14 Q14 9 20 14 M34 12 Q42 5 49 11" stroke="#ffffff" strokeWidth={2} fill="none" strokeLinecap="round" /></Svg>
      </Animated.View>
    </Animated.View>
  );
}
/** Páscoa: dois pulos de coelho, amassando ao tocar no chão. */
function MvBunny({ s, dx, dy, ms, skin, children }: MoveProps) {
  const v = useRun(ms * 2.1);
  return (
    <>
      <Trail skin={skin} s={s} dx={dx} dy={dy} ms={ms} n={4} />
      <Animated.View style={{ transform: [{ translateX: at(v, 0, 0.9, [dx, 0]) }, { translateY: at(v, 0, 0.9, [dy, 0]) }, { translateY: at(v, 0, 0.9, [0, -0.42 * s, 0, -0.42 * s, 0]) }, { scaleY: at(v, 0, 1, [0.85, 1.1, 0.85, 1.1, 0.88, 1]) }, { scaleX: at(v, 0, 1, [1.1, 0.95, 1.1, 0.95, 1.1, 1]) }] }}>{children}</Animated.View>
    </>
  );
}
/** Arraiá: vai dançando quadrilha, de um lado para o outro. */
function MvDance({ s, dx, dy, ms, skin, children }: MoveProps) {
  const v = useRun(ms * 2.1); const e = ease(v);
  return (
    <>
      <Trail skin={skin} s={s} dx={dx} dy={dy} ms={ms} />
      <Animated.View style={{ transform: [{ translateX: at(e, 0, 1, [dx, 0]) }, { translateY: at(e, 0, 1, [dy, 0]) }, { translateY: at(v, 0, 1, [0, -0.12 * s, 0, -0.12 * s, 0, -0.12 * s, 0]) }, { rotate: at(v, 0, 1, ['0deg', '-15deg', '15deg', '-15deg', '12deg', '0deg']) }, { scaleX: at(v, 0.3, 0.7, [1, 0.1, 1]) }] }}>{children}</Animated.View>
    </>
  );
}
/** Semana das Crianças: escorrega por um arco-íris. */
function MvRainbow({ s, dx, dy, ms, children }: MoveProps) {
  const v = useRun(ms * 2.2); const e = ease(v);
  const len = Math.hypot(dx, dy) || 1, ang = (Math.atan2(-dy, -dx) * 180) / Math.PI;
  return (
    <>
      <Animated.View pointerEvents="none" style={{ position: 'absolute', left: s / 2 + dx / 2 - len / 2, top: s / 2 + dy / 2 - s * 0.25, width: len, height: s * 0.5, transform: [{ rotate: `${ang}deg` }] }}>
        <Animated.View style={{ flex: 1, borderRadius: 6, overflow: 'hidden', opacity: at(v, 0, 1, [0, 1, 1, 0]) }}>{['#ff6b6b', '#ff9a3d', '#ffc93c', '#3fbf7f', '#5aa9ff', '#b07cff'].map(c => <View key={c} style={{ flex: 1, backgroundColor: c }} />)}</Animated.View>
      </Animated.View>
      <Animated.View style={{ transform: [{ translateX: at(e, 0, 1, [dx, 0]) }, { translateY: at(e, 0, 1, [dy, 0]) }, { translateY: at(v, 0, 1, [0, -0.25 * s, 0]) }, { scaleY: at(v, 0.8, 1, [1, 0.85, 1]) }] }}>{children}</Animated.View>
    </>
  );
}

const MOVE: Record<SkinId, (p: MoveProps) => React.ReactElement> = {
  turma: MvHop, bip: MvRoll, bop: MvFly, ferrugem: MvSail, dragao: MvFire, bagunca: MvSpin, monstros: MvGhost, gelo: MvSkate, espaco: MvWarp,
  judit: MvFire, kasparov: MvBolt, mequinho: MvHopTrail, magnus: MvSkate, fischer: MvComet,
  natal: MvSleigh, ferias: MvSurf, pascoa: MvBunny, junina: MvDance, criancas: MvRainbow, saci: MvSpin,
};
/** A peça indo de (dx, dy) até a casa dela, do jeito do conjunto. */
export function MoveFx({ skin, size, dx, dy, ms = 190, children }: { skin: Skin; size: number; dx: number; dy: number; ms?: number; children: React.ReactNode }) {
  if (isCalm() || (!dx && !dy)) return <Slide dx={dx} dy={dy} ms={ms}>{children}</Slide>;
  const M = MOVE[skin.id] ?? MvHop;
  return <View pointerEvents="none" style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}><Dust s={size} ms={ms} /><M s={size} dx={dx} dy={dy} ms={ms} skin={skin}>{children}</M></View>;
}

/** Xeque-mate: o rei balança e tomba na casa dele, com um "tum". */
export function KingFall({ size, children }: { size: number; children: React.ReactNode }) {
  const v = useRun(1100, () => { setTimeout(() => sfx('stomp'), 560); });
  if (isCalm()) return <>{children}</>;
  return <Animated.View style={{ width: size, height: size, transform: [{ translateX: at(v, 0.4, 0.65, [0, -0.06 * size]) }, { translateY: size * 0.42 }, { rotate: at(v, 0, 1, ['0deg', '8deg', '-6deg', '12deg', '40deg', '84deg', '74deg', '80deg']) }, { translateY: -size * 0.42 }] }}>{children}</Animated.View>;
}
