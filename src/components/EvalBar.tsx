import React, { useEffect, useRef } from 'react';
import { Animated, Text, View } from 'react-native';
import { fmtEval, winPct } from '../chess/core';
import { F } from '../theme';

/** Barra vertical de avaliação ao lado do tabuleiro: branco = vantagem das brancas. */
export default function EvalBar({ cp, height, width = 16, flip = false }: { cp: number | null; height: number; width?: number; flip?: boolean }) {
  const frac = cp == null ? 0.5 : winPct(cp) / 100;
  const anim = useRef(new Animated.Value(frac)).current;
  useEffect(() => { Animated.timing(anim, { toValue: frac, duration: 300, useNativeDriver: false }).start(); }, [frac]);
  const h = anim.interpolate({ inputRange: [0, 1], outputRange: [0, height] });
  const whiteAhead = frac >= 0.5;
  const label = cp == null ? '' : fmtEval(Math.abs(cp)).replace('+', '');
  return (
    <View style={{ width, height, backgroundColor: '#403f56', borderRadius: 4, overflow: 'hidden' }}>
      <Animated.View style={{ position: 'absolute', left: 0, right: 0, height: h, backgroundColor: '#f4f4fb', ...(flip ? { top: 0 } : { bottom: 0 }) }} />
      {label ? (
        <Text numberOfLines={1} style={{ position: 'absolute', left: -2, right: -2, textAlign: 'center', fontFamily: F.bold, fontSize: 8.5, color: whiteAhead ? '#403f56' : '#f4f4fb',
          ...(whiteAhead !== flip ? { bottom: 3 } : { top: 3 }) }}>{label}</Text>
      ) : null}
    </View>
  );
}
