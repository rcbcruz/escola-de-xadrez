// Cenário vivo do Xequinho: céu, sol girando, nuvens passando e morros com árvores e flores.
// Fica atrás das telas das crianças; `tint` pinta o morro do fundo com a cor do mundo.
import React, { useEffect, useRef } from 'react';
import { Animated, Easing, Platform, useWindowDimensions, View } from 'react-native';
import { useCalm } from './motion';
import Svg, { Circle, Defs, Ellipse, LinearGradient, Path, Rect, Stop } from 'react-native-svg';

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

/** Fundo ilustrado e animado. Coloque como primeiro filho de uma View com flex 1. */
export function Scene({ tint = '#9fd4a6', hills = true }: { tint?: string; hills?: boolean }) {
  const { width, height } = useWindowDimensions();
  const spin = useRef(new Animated.Value(0)).current;
  const calm = useCalm();
  useEffect(() => { if (calm) return; const a = Animated.loop(Animated.timing(spin, { toValue: 1, duration: 30000, easing: Easing.linear, useNativeDriver: ND })); a.start(); return () => a.stop(); }, [calm]);
  const hh = Math.min(220, height * 0.24);
  return (
    <View pointerEvents="none" style={{ position: 'absolute', left: 0, top: 0, right: 0, bottom: 0, overflow: 'hidden' }}>
      <Svg width="100%" height="100%" style={{ position: 'absolute' }}>
        <Defs>
          <LinearGradient id="ceu" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor="#7cc8ff" />
            <Stop offset="0.7" stopColor="#bfe6ff" />
            <Stop offset="1" stopColor="#e3f4ff" />
          </LinearGradient>
        </Defs>
        <Rect x={0} y={0} width="100%" height="100%" fill="url(#ceu)" />
      </Svg>
      {/* O sol espia do canto, longe dos títulos e dos textos. */}
      <Animated.View style={{ position: 'absolute', right: -58, top: -52, transform: [{ rotate: spin.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '360deg'] }) }] }}>
        <Svg width={150} height={150} viewBox="-75 -75 150 150">
          {Array.from({ length: 12 }, (_, i) => <Path key={i} d="M-6 -46 L0 -66 L6 -46 Z" fill="#ffe08a" transform={`rotate(${i * 30})`} />)}
          <Circle r={38} fill="#ffc93c" stroke={INK} strokeWidth={4} />
          <Circle cx={-14} cy={10} r={8} fill="#ffe08a" />
        </Svg>
      </Animated.View>
      <Drift top={height * 0.08} w={110} dur={70000} delay={0.15} width={width} />
      <Drift top={height * 0.2} w={80} dur={52000} delay={0.6} width={width} />
      <Drift top={height * 0.34} w={130} dur={90000} delay={0.4} width={width} />
      {hills ? (
        <View style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: hh }}>
          <Svg width="100%" height={hh} viewBox="0 0 400 200" preserveAspectRatio="none" style={{ position: 'absolute', bottom: 0 }}>
            <Path d="M0 90 Q70 30 150 80 Q230 20 300 70 Q360 40 400 60 V200 H0 Z" fill={tint} opacity={0.75} />
            <Path d="M0 130 Q90 80 190 120 Q290 70 400 115 V200 H0 Z" fill="#7cc77f" stroke={INK} strokeWidth={3} />
            <Path d="M0 165 Q120 130 240 160 Q330 140 400 155 V200 H0 Z" fill="#5cb86a" stroke={INK} strokeWidth={3} />
            <Ellipse cx={80} cy={180} rx={30} ry={6} fill="#4ea65c" />
            <Ellipse cx={300} cy={185} rx={40} ry={6} fill="#4ea65c" />
          </Svg>
          <View style={{ position: 'absolute', left: '8%', bottom: hh * 0.36 }}><Tree s={34} /></View>
          <View style={{ position: 'absolute', left: '15%', bottom: hh * 0.33 }}><Tree s={24} fill="#4ea65c" /></View>
          <View style={{ position: 'absolute', right: '10%', bottom: hh * 0.4 }}><Tree s={30} /></View>
          <View style={{ position: 'absolute', left: '34%', bottom: hh * 0.12 }}><Flower s={16} c="#ff6b6b" /></View>
          <View style={{ position: 'absolute', left: '58%', bottom: hh * 0.08 }}><Flower s={14} c="#ffffff" /></View>
          <View style={{ position: 'absolute', right: '22%', bottom: hh * 0.14 }}><Flower s={16} c="#9b7fe0" /></View>
        </View>
      ) : null}
    </View>
  );
}

export { Tree, Flower };
