import React from 'react';
import { Text, View } from 'react-native';
import Svg, { Circle, Path, Rect } from 'react-native-svg';
import { BRAND, F } from '../theme';

/** Marca rcpolgar: o cavalo azul-marinho no ladrilho amarelo, irmão do joinha do pcpolgar. */
export function Mark({ size = 40 }: { size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 64 64">
      <Rect width={64} height={64} rx={15} fill={BRAND.yellow} />
      <Rect x={14.5} y={48.5} width={35} height={7} rx={3.5} fill={BRAND.navy} />
      <Path d="M20.5 44.5 L26.5 33.5 L18.5 35 Q12 35.8 11.6 30.6 L12 27.6 L24.6 14.6 L28.4 7.6 L33.4 12 Q49 15.4 49 32.6 L49 44.5 Z" fill={BRAND.navy} stroke={BRAND.navy} strokeWidth={3} strokeLinejoin="round" />
      <Circle cx={25} cy={21.6} r={2.1} fill={BRAND.yellow} />
      <Path d="M36.2 28.4 H45 M35.2 34.4 H45 M34.2 40.4 H45" stroke={BRAND.yellow} strokeWidth={2.6} strokeLinecap="round" />
    </Svg>
  );
}

/** Marca + nome, como no pcpolgar. */
export function Lockup({ size = 32, color, sub, subColor = BRAND.yellow }: { size?: number; color: string; sub?: string; subColor?: string }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: size * 0.32 }}>
      <Mark size={size} />
      <View>
        <Text style={{ fontFamily: F.display, fontSize: size * 0.62, lineHeight: size * 0.72, color, letterSpacing: -0.2 }}>rcpolgar</Text>
        {sub ? <Text style={{ fontFamily: F.med, fontSize: Math.max(11, size * 0.32), color: subColor }}>{sub}</Text> : null}
      </View>
    </View>
  );
}
