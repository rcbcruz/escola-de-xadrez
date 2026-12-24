// Cenário vivo do Xequinho: muda com a hora (dia, entardecer e noite clarinha) e com o evento da época
// (neve no Natal, praia nas férias, bandeirinhas na festa junina...). Céu, sol girando, nuvens passando e morros com árvores e flores.
// Fica atrás das telas das crianças; `tint` pinta o morro do fundo com a cor do mundo.
import React, { useEffect, useRef } from 'react';
import { Animated, Easing, Platform, useWindowDimensions, View } from 'react-native';
import { useCalm } from './motion';
import Svg, { Circle, Defs, Ellipse, LinearGradient, Path, Rect, Stop } from 'react-native-svg';
import { Motif, MotifId } from './BoardFx';
import { activeSeason, SeasonId } from './season';

const ND = Platform.OS !== 'web';
const INK = '#26324d';

function Cloud({ w }: { w: number }) {
  return (
    <Svg width={w} height={w * 0.45} viewBox="0 0 120 54">
      <Path d="M14 46 Q2 46 4 36 Q6 26 18 28 Q20 12 38 14 Q48 2 64 10 Q80 2 88 18 Q104 14 108 28 Q118 30 116 40 Q114 48 102 46 Z" fill="#ffffff" opacity={0.95} />
      <Path d="M18 44 Q40 48 60 44 Q84 48 104 44" stroke="#d9efff" strokeWidth={4} fill="none" strokeLinecap="round" />
    </Svg>
  );
}

function Drift({ top, w, dur, delay, width }: { top: number; w: number; dur: number; delay: number; width: number }) {
  const v = useRef(new Animated.Value(delay)).current;
  const calm = useCalm();
  useEffect(() => {
    if (calm) { v.setValue(delay); return; }
    let loop: Animated.CompositeAnimation | null = null;
    v.setValue(delay);
    Animated.timing(v, { toValue: 1, duration: dur * (1 - delay), easing: Easing.linear, useNativeDriver: ND }).start(({ finished }) => {
      if (!finished) return;
      v.setValue(0);
      loop = Animated.loop(Animated.timing(v, { toValue: 1, duration: dur, easing: Easing.linear, useNativeDriver: ND }));
      loop.start();
    });
    return () => { v.stopAnimation(); loop?.stop(); };
  }, [width, calm]);
  return (
    <Animated.View pointerEvents="none" style={{ position: 'absolute', top, left: 0, transform: [{ translateX: v.interpolate({ inputRange: [0, 1], outputRange: [-w - 20, width + 20] }) }] }}>
      <Cloud w={w} />
    </Animated.View>
  );
}

const Tree = ({ s, fill = '#3f9d57' }: { s: number; fill?: string }) => (
  <Svg width={s} height={s * 1.3} viewBox="0 0 40 52">
    <Rect x={17} y={34} width={6} height={16} rx={2} fill="#9a6a44" stroke={INK} strokeWidth={2.5} />
    <Path d="M20 4 C34 4 38 18 34 26 C38 34 30 40 20 38 C10 40 2 34 6 26 C2 18 6 4 20 4 Z" fill={fill} stroke={INK} strokeWidth={2.5} strokeLinejoin="round" />
    <Path d="M13 16 Q16 11 21 11" stroke="#ffffff" strokeWidth={2.5} fill="none" strokeLinecap="round" opacity={0.6} />
  </Svg>
);
const Flower = ({ s, c }: { s: number; c: string }) => (
  <Svg width={s} height={s} viewBox="0 0 20 20">
    <Path d="M10 12 V19" stroke="#3f9d57" strokeWidth={2} />
    {[0, 72, 144, 216, 288].map(a => <Circle key={a} cx={10 + 4 * Math.cos((a * Math.PI) / 180)} cy={8 + 4 * Math.sin((a * Math.PI) / 180)} r={3.2} fill={c} />)}
    <Circle cx={10} cy={8} r={2.4} fill="#ffc93c" />
  </Svg>
);

type Hour = 'dia' | 'tarde' | 'noite';
/** Hora do cenário: entardecer das 17 h às 18h59, noite das 19 h às 5h59. */
export const hourOf = (d = new Date()): Hour => { const h = d.getHours(); return h >= 19 || h < 6 ? 'noite' : h >= 17 ? 'tarde' : 'dia'; };
// A noite é lilás clarinha: os títulos em tinta escura continuam fáceis de ler.
const SKY: Record<Hour, [string, string, string]> = { dia: ['#7cc8ff', '#bfe6ff', '#e3f4ff'], tarde: ['#ffb37a', '#ffd0b0', '#ffeede'], noite: ['#96a4f2', '#bdbcfa', '#e6dcff'] };
type Look = { back?: string; mid: string; front: string; blob: string; fall?: { m: MotifId; c: string[]; way: 'cai' | 'sobe' | 'passa'}; tree: string };
const LOOK: Record<SeasonId | 'normal', Look> = {
  normal: { mid: '#7cc77f', front: '#5cb86a', blob: '#4ea65c', tree: '#3f9d57' },
  natal: { back: '#dcecf8', mid: '#f1f8ff', front: '#ffffff', blob: '#d6e8f6', tree: '#3f9d57', fall: { m: 'floco', c: ['#ffffff'], way: 'cai' } },
  ferias: { back: '#5cc8e0', mid: '#8fe0ec', front: '#fbe3ac', blob: '#efcf8a', tree: '#3f9d57' },
  pascoa: { mid: '#a5dc9a', front: '#86cf86', blob: '#6fbd74', tree: '#ff9ac0', fall: { m: 'folha', c: ['#ffc6d9', '#ffffff'], way: 'cai' } },
  junina: { mid: '#d9b36a', front: '#b98a4e', blob: '#a1743d', tree: '#3f9d57', fall: { m: 'balao', c: ['#ff6b6b', '#ffc93c', '#5aa9ff'], way: 'sobe' } },
  criancas: { mid: '#8fd68f', front: '#6cc67a', blob: '#58b068', tree: '#5aa9ff', fall: { m: 'balao', c: ['#ff6b8a', '#ffc93c', '#3fbf7f', '#b07cff'], way: 'sobe' } },
  saci: { mid: '#5fae78', front: '#3f9565', blob: '#317c53', tree: '#2f8a58', fall: { m: 'folha', c: ['#4fb868', '#ffd23c', '#ff9a3d'], way: 'passa' } },
};

/** Coisas da época caindo, subindo ou passando no fundo, bem devagar (uma animação só para todas). */
function Falling({ width, height, fall }: { width: number; height: number; fall: NonNullable<Look['fall']> }) {
  const v = useRef(new Animated.Value(0)).current; const calm = useCalm();
  useEffect(() => { if (calm) return; const a = Animated.loop(Animated.timing(v, { toValue: 1, duration: 22000, easing: Easing.linear, useNativeDriver: ND })); a.start(); return () => a.stop(); }, [calm]);
  const n = 12;
  return <>{Array.from({ length: n }, (_, i) => {
    const p = Animated.modulo(Animated.add(v, (i * 0.37) % 1), 1); const size = 13 + (i % 4) * 4; const x = ((i * 0.618) % 1);
    const main = p.interpolate({ inputRange: [0, 1], outputRange: fall.way === 'passa' ? [-30, width + 30] : fall.way === 'cai' ? [-30, height + 30] : [height + 30, -40] });
    const sway = p.interpolate({ inputRange: [0, 0.25, 0.5, 0.75, 1], outputRange: [0, 16, 0, -16, 0] });
    const rot = p.interpolate({ inputRange: [0, 1], outputRange: ['0deg', fall.m === 'balao' ? '0deg' : `${i % 2 ? 360 : -360}deg`] });
    // No topo ficam o nome e o logo: só a neve passa por ali; o resto some antes.
    const opacity = fall.m === 'floco' || fall.way === 'passa' ? 1 : p.interpolate({ inputRange: [0, 0.16, 0.26, 0.7, 0.8, 1], outputRange: fall.way === 'sobe' ? [1, 1, 1, 1, 0, 0] : [0, 0, 1, 1, 1, 1] });
    return <Animated.View key={i} style={{ position: 'absolute', opacity, left: fall.way === 'passa' ? 0 : x * width, top: fall.way === 'passa' ? (0.24 + x * 0.72) * height : 0, transform: fall.way === 'passa' ? [{ translateX: main }, { translateY: sway }, { rotate: rot }] : [{ translateY: main }, { translateX: sway }, { rotate: rot }] }}><Motif id={fall.m} color={fall.c[i % fall.c.length]} size={fall.m === 'balao' ? size * 1.5 : size} stroke={fall.m === 'floco' ? undefined : INK} /></Animated.View>;
  })}</>;
}
/** Estrelinhas do céu da noite, piscando em dois grupos. */
function NightStars({ width, height }: { width: number; height: number }) {
  const v = useRef(new Animated.Value(0)).current; const calm = useCalm();
  useEffect(() => { if (calm) { v.setValue(0.7); return; } const a = Animated.loop(Animated.sequence([Animated.timing(v, { toValue: 1, duration: 2200, easing: Easing.inOut(Easing.sin), useNativeDriver: ND }), Animated.timing(v, { toValue: 0, duration: 2200, easing: Easing.inOut(Easing.sin), useNativeDriver: ND })])); a.start(); return () => a.stop(); }, [calm]);
  return <>{[0, 1].map(g => (
    <Animated.View key={g} style={{ position: 'absolute', left: 0, top: 0, right: 0, bottom: 0, opacity: v.interpolate({ inputRange: [0, 1], outputRange: g ? [1, 0.3] : [0.3, 1] }) }}>
      {Array.from({ length: 12 }, (_, i) => { const k = i * 2 + g; return <View key={k} style={{ position: 'absolute', left: ((k * 0.618) % 1) * width, top: ((k * 0.271) % 0.62) * height }}><Svg width={8 + (k % 3) * 4} height={8 + (k % 3) * 4} viewBox="0 0 20 20"><Path d="M10 0 Q11.5 8.5 20 10 Q11.5 11.5 10 20 Q8.5 11.5 0 10 Q8.5 8.5 10 0 Z" fill="#fffbe0" /></Svg></View>; })}
    </Animated.View>
  ))}</>;
}
const Pine = ({ s }: { s: number; fill?: string }) => (
  <Svg width={s} height={s * 1.3} viewBox="0 0 40 52"><Rect x={17} y={40} width={6} height={11} fill="#9a6a44" stroke={INK} strokeWidth={2.5} /><Path d="M20 2 L30 17 H26 L34 30 H30 L38 43 H2 L10 30 H6 L14 17 H10 Z" fill="#3f9d57" stroke={INK} strokeWidth={2.5} strokeLinejoin="round" /><Path d="M20 2 L27 13 Q23 11 20 14 Q17 11 13 13 Z M10 30 Q15 27 20 30 Q25 27 30 30 L33 29 L26 19 H14 L7 29 Z" fill="#ffffff" opacity={0.85} /></Svg>
);
const Palm = ({ s }: { s: number; fill?: string }) => (
  <Svg width={s} height={s * 1.3} viewBox="0 0 40 52"><Path d="M18 51 Q14 32 21 16" stroke={INK} strokeWidth={8} fill="none" strokeLinecap="round" /><Path d="M18 51 Q14 32 21 16" stroke="#b98a4e" strokeWidth={4} fill="none" strokeLinecap="round" /><Path d="M21 16 Q8 4 1 18 Q10 14 21 16 Z M21 16 Q34 4 40 18 Q31 13 21 16 Z M21 16 Q14 -2 4 5 Q14 8 21 16 Z M21 16 Q26 -2 37 5 Q27 8 21 16 Z" fill="#4fb868" stroke={INK} strokeWidth={2.2} strokeLinejoin="round" /></Svg>
);
/** Cordão de bandeirinhas (festa junina) atravessando a tela logo acima dos morros. */
const Bunting = ({ width }: { width: number }) => (
  <Svg width={width} height={46} viewBox="0 0 400 46" preserveAspectRatio="none"><Path d="M0 4 Q100 34 200 8 Q300 34 400 4" stroke={INK} strokeWidth={2} fill="none" />{Array.from({ length: 14 }, (_, i) => { const x = 14 + i * 28.6; const y = 6 + Math.abs(Math.sin((x / 200) * Math.PI)) * 13; return <Path key={i} d={`M${x - 8} ${y} H${x + 8} V${y + 20} L${x} ${y + 13} L${x - 8} ${y + 20} Z`} fill={['#ff6b6b', '#ffc93c', '#5aa9ff', '#3fbf7f', '#ff9ac0'][i % 5]} stroke={INK} strokeWidth={1.6} strokeLinejoin="round" />; })}</Svg>
);

/** Fundo ilustrado e animado. Coloque como primeiro filho de uma View com flex 1. */
export function Scene({ tint = '#9fd4a6', hills = true }: { tint?: string; hills?: boolean }) {
  const { width, height } = useWindowDimensions();
  const spin = useRef(new Animated.Value(0)).current;
  const calm = useCalm();
  useEffect(() => { if (calm) return; const a = Animated.loop(Animated.timing(spin, { toValue: 1, duration: 30000, easing: Easing.linear, useNativeDriver: ND })); a.start(); return () => a.stop(); }, [calm]);
  const hh = Math.min(220, height * 0.24);
  const hour = hourOf(); const sky = SKY[hour]; const night = hour === 'noite';
  const season = activeSeason()?.id; const L = LOOK[season ?? 'normal'];
  const T = season === 'natal' ? Pine : season === 'ferias' ? Palm : Tree;
  return (
    <View pointerEvents="none" style={{ position: 'absolute', left: 0, top: 0, right: 0, bottom: 0, overflow: 'hidden' }}>
      <Svg width="100%" height="100%" style={{ position: 'absolute' }}>
        <Defs>
          <LinearGradient id="ceu" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor={sky[0]} />
            <Stop offset="0.7" stopColor={sky[1]} />
            <Stop offset="1" stopColor={sky[2]} />
          </LinearGradient>
        </Defs>
        <Rect x={0} y={0} width="100%" height="100%" fill="url(#ceu)" />
      </Svg>
      {night ? <NightStars width={width} height={height} /> : null}
      {/* O sol (ou a lua) espia do canto, longe dos títulos e dos textos. */}
      {night ? (
        <View style={{ position: 'absolute', right: -40, top: -36 }}>
          <Svg width={120} height={120} viewBox="-60 -60 120 120"><Circle r={52} fill="#fff6cf" opacity={0.35} /><Circle r={40} fill="#fff1b8" stroke={INK} strokeWidth={4} /><Circle cx={-16} cy={12} r={7} fill="#f0dc90" /><Circle cx={-4} cy={26} r={4.5} fill="#f0dc90" /><Circle cx={-24} cy={-6} r={4} fill="#f0dc90" /></Svg>
        </View>
      ) : (
      <Animated.View style={{ position: 'absolute', right: -58, top: -52, transform: [{ rotate: spin.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '360deg'] }) }] }}>
        <Svg width={150} height={150} viewBox="-75 -75 150 150">
          {Array.from({ length: 12 }, (_, i) => <Path key={i} d="M-6 -46 L0 -66 L6 -46 Z" fill="#ffe08a" transform={`rotate(${i * 30})`} />)}
          <Circle r={38} fill="#ffc93c" stroke={INK} strokeWidth={4} />
          <Circle cx={-14} cy={10} r={8} fill="#ffe08a" />
        </Svg>
      </Animated.View>
      )}
      <Drift top={height * 0.08} w={110} dur={70000} delay={0.15} width={width} />
      <Drift top={height * 0.2} w={80} dur={52000} delay={0.6} width={width} />
      <Drift top={height * 0.34} w={130} dur={90000} delay={0.4} width={width} />
      {hills && season === 'junina' ? <View style={{ position: 'absolute', left: 0, bottom: hh * 0.86 }}><Bunting width={width} /></View> : null}
      {hills ? (
        <View style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: hh }}>
          <Svg width="100%" height={hh} viewBox="0 0 400 200" preserveAspectRatio="none" style={{ position: 'absolute', bottom: 0 }}>
            <Path d="M0 90 Q70 30 150 80 Q230 20 300 70 Q360 40 400 60 V200 H0 Z" fill={L.back ?? tint} opacity={0.75} />
            <Path d="M0 130 Q90 80 190 120 Q290 70 400 115 V200 H0 Z" fill={L.mid} stroke={INK} strokeWidth={3} />
            <Path d="M0 165 Q120 130 240 160 Q330 140 400 155 V200 H0 Z" fill={L.front} stroke={INK} strokeWidth={3} />
            <Ellipse cx={80} cy={180} rx={30} ry={6} fill={L.blob} />
            <Ellipse cx={300} cy={185} rx={40} ry={6} fill={L.blob} />
          </Svg>
          <View style={{ position: 'absolute', left: '8%', bottom: hh * 0.36 }}><T s={34} fill={L.tree} /></View>
          <View style={{ position: 'absolute', left: '15%', bottom: hh * 0.33 }}><T s={24} fill={L.tree} /></View>
          <View style={{ position: 'absolute', right: '10%', bottom: hh * 0.4 }}><T s={30} fill={L.tree} /></View>
          {season === 'natal' ? null : <>
          <View style={{ position: 'absolute', left: '34%', bottom: hh * 0.12 }}><Flower s={16} c="#ff6b6b" /></View>
          <View style={{ position: 'absolute', left: '58%', bottom: hh * 0.08 }}><Flower s={14} c="#ffffff" /></View>
          <View style={{ position: 'absolute', right: '22%', bottom: hh * 0.14 }}><Flower s={16} c="#9b7fe0" /></View>
          </>}
        </View>
      ) : null}
      {L.fall ? <Falling width={width} height={height} fall={L.fall} /> : null}
    </View>
  );
}

export { Tree, Flower };
