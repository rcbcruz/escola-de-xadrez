// Efeitos de tabuleiro: peça deslizando de uma casa para outra, peça capturada sumindo e estrelinhas.
import React, { useEffect, useRef } from 'react';
import { Animated, Easing, Platform, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';

const native = Platform.OS !== 'web';

/** Anima a peça vindo do deslocamento (dx, dy) até a casa dela. */
export function Slide({ dx, dy, children, ms = 190 }: { dx: number; dy: number; children: React.ReactNode; ms?: number }) {
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => { Animated.timing(v, { toValue: 1, duration: ms, easing: Easing.out(Easing.cubic), useNativeDriver: native }).start(); }, []);
  return (
    <Animated.View style={{ transform: [{ translateX: v.interpolate({ inputRange: [0, 1], outputRange: [dx, 0] }) }, { translateY: v.interpolate({ inputRange: [0, 1], outputRange: [dy, 0] }) }, { scale: v.interpolate({ inputRange: [0, 0.5, 1], outputRange: [1, 1.08, 1] }) }] }}>
      {children}
    </Animated.View>
  );
}

const StarShape = ({ size, color }: { size: number; color: string }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24"><Path d="M12 2.5l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.4 6.1 20.5l1.2-6.5L2.5 9.4l6.6-.9z" fill={color} /></Svg>
);

/** Peça capturada: encolhe girando e some; com `burst`, solta estrelinhas para os lados. */
export function Captured({ size, children, burst = false, colors = ['#ffd25e', '#ff9a3d', '#4fb3ff', '#7ac74f', '#ff6b8a', '#b07cff'] }: { size: number; children?: React.ReactNode; burst?: boolean; colors?: string[] }) {
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => { Animated.timing(v, { toValue: 1, duration: burst ? 650 : 320, easing: Easing.out(Easing.quad), useNativeDriver: native }).start(); }, []);
  return (
    <View pointerEvents="none" style={{ position: 'absolute', width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
      {children ? (
        <Animated.View style={{ position: 'absolute', opacity: v.interpolate({ inputRange: [0, 1], outputRange: [0.9, 0] }), transform: [{ scale: v.interpolate({ inputRange: [0, 1], outputRange: [1, burst ? 0.2 : 0.6] }) }, { rotate: v.interpolate({ inputRange: [0, 1], outputRange: ['0deg', burst ? '200deg' : '0deg'] }) }] }}>
          {children}
        </Animated.View>
      ) : null}
      {burst ? colors.map((c, i) => {
        const a = (i / colors.length) * Math.PI * 2 - Math.PI / 2; const d = size * 0.75;
        return (
          <Animated.View key={i} style={{ position: 'absolute', opacity: v.interpolate({ inputRange: [0, 0.7, 1], outputRange: [1, 1, 0] }), transform: [{ translateX: v.interpolate({ inputRange: [0, 1], outputRange: [0, Math.cos(a) * d] }) }, { translateY: v.interpolate({ inputRange: [0, 1], outputRange: [0, Math.sin(a) * d] }) }, { scale: v.interpolate({ inputRange: [0, 0.3, 1], outputRange: [0.3, 1, 0.6] }) }] }}>
            <StarShape size={size * 0.28} color={c} />
          </Animated.View>
        );
      }) : null}
    </View>
  );
}

/** Estrela pega: cresce, sobe e some. */
export function StarPop({ size, children }: { size: number; children: React.ReactNode }) {
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => { Animated.timing(v, { toValue: 1, duration: 600, easing: Easing.out(Easing.cubic), useNativeDriver: native }).start(); }, []);
  return (
    <Animated.View pointerEvents="none" style={{ position: 'absolute', width: size, height: size, alignItems: 'center', justifyContent: 'center', opacity: v.interpolate({ inputRange: [0, 0.6, 1], outputRange: [1, 1, 0] }), transform: [{ translateY: v.interpolate({ inputRange: [0, 1], outputRange: [0, -size * 0.8] }) }, { scale: v.interpolate({ inputRange: [0, 0.4, 1], outputRange: [1, 1.7, 1.2] }) }] }}>
      {children}
    </Animated.View>
  );
}

/** Tremida do tabuleiro na pancada de uma captura (`k` muda a cada pancada; `amp` = força em pixels). Devolve o `transform` para um `Animated.View`. */
export function useShake(k: string | number | null | undefined, on: boolean, amp = 4) {
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    if (!on || !k) return;
    v.setValue(0); Animated.timing(v, { toValue: 1, duration: 300 + amp * 22, easing: Easing.out(Easing.quad), useNativeDriver: native }).start();
  }, [k]);
  const r = [0, 0.1, 0.24, 0.38, 0.54, 0.72, 0.88, 1];
  return [{ translateX: v.interpolate({ inputRange: r, outputRange: [0, -1, 0.9, -0.65, 0.45, -0.25, 0.1, 0].map(q => q * amp) }) }, { translateY: v.interpolate({ inputRange: r, outputRange: [0, 0.8, -0.4, 0.4, -0.2, 0.12, 0, 0].map(q => q * amp) }) }];
}
