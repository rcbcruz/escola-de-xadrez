// Baú do prêmio do mestre: fechado com cadeado até terminar o Caminho do Mestre; aberto, brilha.
// Tocar no baú fechado faz ele balançar (o cadeado não abre).
import React, { useRef } from 'react';
import { Animated, Easing, Platform, Pressable } from 'react-native';
import Svg, { Circle, G, Path, Rect } from 'react-native-svg';
import { useCalm } from './motion';
import { sfx } from './sfx';

const I = '#26324d';
const ND = Platform.OS !== 'web';

export function ChestArt({ open, size = 80, glow = '#ffc93c' }: { open: boolean; size?: number; glow?: string }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 100 100">
      {open ? <G>
        {/* tampa aberta, para trás, e a luz do tesouro */}
        <Path d="M16 50 L22 16 Q50 8 78 16 L84 50 Z" fill="#a8652e" stroke={I} strokeWidth={3} strokeLinejoin="round" />
        <Path d="M26 46 L30 22 Q50 16 70 22 L74 46 Z" fill="#7a4520" />
        <Path d="M20 50 Q50 30 80 50 Z" fill="#fff3b0" />
      </G> : <Path d="M14 50 Q14 26 50 24 Q86 26 86 50 Z" fill="#b8733a" stroke={I} strokeWidth={3} strokeLinejoin="round" />}
      {!open ? <Path d="M14 44 Q50 38 86 44" stroke="#ffc93c" strokeWidth={5} fill="none" /> : null}
      {/* caixa */}
      <Rect x={14} y={48} width={72} height={40} rx={5} fill="#c98447" stroke={I} strokeWidth={3} />
      <Path d="M14 60 H86 M14 76 H86" stroke="#a8652e" strokeWidth={2} />
      <Rect x={24} y={48} width={8} height={40} fill="#ffc93c" stroke={I} strokeWidth={2} />
      <Rect x={68} y={48} width={8} height={40} fill="#ffc93c" stroke={I} strokeWidth={2} />
      {open ? <G>{[[10, 30], [90, 30], [50, 4], [24, 8], [76, 8]].map(([x, y], i) => <Path key={i} d={`M${x} ${y - 6} L${x + 1.6} ${y - 1.6} L${x + 6} ${y} L${x + 1.6} ${y + 1.6} L${x} ${y + 6} L${x - 1.6} ${y + 1.6} L${x - 6} ${y} L${x - 1.6} ${y - 1.6} Z`} fill={glow} stroke={I} strokeWidth={1.2} />)}</G> : null}
      {open ? null : <G>
        {/* cadeado */}
        <Path d="M42 52 V44 Q42 34 50 34 Q58 34 58 44 V52" stroke={I} strokeWidth={4} fill="none" />
        <Path d="M42 52 V44 Q42 34 50 34 Q58 34 58 44 V52" stroke="#c7ced9" strokeWidth={2} fill="none" />
        <Rect x={38} y={50} width={24} height={20} rx={4} fill="#ffc93c" stroke={I} strokeWidth={2.6} />
        <Circle cx={50} cy={58} r={3} fill={I} /><Path d="M50 60 V65" stroke={I} strokeWidth={2.6} strokeLinecap="round" />
      </G>}
    </Svg>
  );
}

/** Baú que balança ao tocar (fechado) ou pula (aberto). */
export function PrizeChest({ open, size = 80, glow, onPress }: { open: boolean; size?: number; glow?: string; onPress?: () => void }) {
  const calm = useCalm();
  const v = useRef(new Animated.Value(0)).current;
  const tap = () => {
    sfx(open ? 'magic' : 'pop'); onPress?.();
    if (calm) return;
    v.setValue(0);
    Animated.timing(v, { toValue: 1, duration: 500, easing: Easing.linear, useNativeDriver: ND }).start();
  };
  const rotate = v.interpolate({ inputRange: [0, 0.2, 0.4, 0.6, 0.8, 1], outputRange: ['0deg', '-8deg', '8deg', '-6deg', '4deg', '0deg'] });
  return (
    <Pressable onPress={tap} accessibilityLabel={open ? 'Baú aberto' : 'Baú trancado'}>
      <Animated.View style={{ transform: [{ rotate }] }}><ChestArt open={open} size={size} glow={glow} /></Animated.View>
    </Pressable>
  );
}
