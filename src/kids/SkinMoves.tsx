// Movimentos de cada conjunto de peças quando a peça só anda (sem capturar): pulinho, rolar com faísca, voo, balanço de barco,
// rastro de fogo, giro, teletransporte, patinação, raio, cometa, trenó, surfe, coelho, dança e arco-íris.
// Captura: o ataque de cada peça fica em Attacks.tsx e o que acontece com a capturada, em Captures.tsx.
// Tudo com Animated (nativo no celular) e respeitando "Animações calmas".
import React from 'react';
import { Animated, View } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';
import { Slide } from '../components/Fx';
import { AURA, Motif } from './BoardFx';
import { at, Bit, box, INK, useRun, V } from './fxKit';
import { isCalm } from './motion';
import { sfx } from './sfx';
import type { Skin, SkinId } from './skins';

const FLAME = 'M1 -10 Q8 -4 6 1 Q8.5 0 8 -3 Q10 5 6 7.5 Q3 9.5 0 9.5 Q-7 9.5 -7 3 Q-7 -1 -4 -4 Q-4 0 -2 0 Q-3 -5 1 -10 Z';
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
