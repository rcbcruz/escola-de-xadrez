// Efeitos de tabuleiro: peça deslizando de uma casa para outra, peça capturada sumindo e estrelinhas.
import React, { useEffect, useRef } from 'react';
import { Animated, Easing, Platform, View } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';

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
export function Captured({ size, children, burst = false, colors = ['#ffd25e', '#ff9a3d', '#4fb3ff', '#7ac74f', '#ff6b8a', '#b07cff'], effect }: { size: number; children?: React.ReactNode; burst?: boolean; colors?: string[];
  /** Efeito do conjunto de peças no lugar das estrelinhas: fogo, raio, folhas, gelo ou alvo. */ effect?: string }) {
  const v = useRef(new Animated.Value(0)).current;
  const special = burst && !!effect && effect !== 'estrelas';
  useEffect(() => { Animated.timing(v, { toValue: 1, duration: special ? 900 : burst ? 650 : 320, easing: Easing.out(Easing.quad), useNativeDriver: native }).start(); }, []);
  return (
    <View pointerEvents="none" style={{ position: 'absolute', width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
      {children ? (
        <Animated.View style={{ position: 'absolute', opacity: v.interpolate({ inputRange: [0, 1], outputRange: [0.9, 0] }), transform: [{ scale: v.interpolate({ inputRange: [0, 1], outputRange: [1, burst ? 0.2 : 0.6] }) }, { rotate: v.interpolate({ inputRange: [0, 1], outputRange: ['0deg', burst ? '200deg' : '0deg'] }) }] }}>
          {children}
        </Animated.View>
      ) : null}
      {special ? <CaptureFx size={size} effect={effect!} v={v} colors={colors} /> : null}
      {burst && !special ? colors.map((c, i) => {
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

const ink = '#26324d';
const at = (size: number, w: number) => ({ position: 'absolute' as const, width: size * w, height: size * w });
/** Efeitos de captura dos conjuntos dos mestres. `v` vai de 0 a 1. */
function CaptureFx({ size, effect, v, colors }: { size: number; effect: string; v: Animated.Value; colors: string[] }) {
  const fade = v.interpolate({ inputRange: [0, 0.7, 1], outputRange: [1, 1, 0] });
  if (effect === 'fogo') {
    // Chamas que sobem tremendo, de baixo da peça.
    return <>{[-0.28, 0, 0.28, -0.14, 0.14].map((dx, i) => (
      <Animated.View key={i} style={[at(size, i < 3 ? 0.42 : 0.3), { opacity: fade, transform: [{ translateX: size * dx }, { translateY: v.interpolate({ inputRange: [0, 1], outputRange: [size * 0.25, -size * (0.45 + (i % 2) * 0.15)] }) }, { scaleY: v.interpolate({ inputRange: [0, 0.2, 0.4, 0.6, 1], outputRange: [0.3, 1.2, 0.9, 1.15, 0.6] }) }] }]}>
        <Svg width="100%" height="100%" viewBox="-10 -14 20 24"><Path d="M0 -13 Q9 -2 7 4 Q5 10 0 10 Q-5 10 -7 4 Q-8 -2 -2 -6 Q-2 -1 1 0 Q-1 -6 0 -13 Z" fill={i % 2 ? '#ffc93c' : '#ff6a2b'} stroke={ink} strokeWidth={1.2} /><Path d="M0 -3 Q4 3 2 6 Q0 8 -2 6 Q-3 2 0 -3 Z" fill="#ffe38a" /></Svg>
      </Animated.View>
    ))}</>;
  }
  if (effect === 'raio') {
    // Clarão e um raio que cai do alto na casa.
    return <>
      <Animated.View style={[at(size, 1.5), { borderRadius: size, backgroundColor: '#fffbe0', opacity: v.interpolate({ inputRange: [0, 0.08, 0.3, 1], outputRange: [0, 0.9, 0, 0] }) }]} />
      <Animated.View style={[at(size, 0.9), { opacity: v.interpolate({ inputRange: [0, 0.05, 0.6, 1], outputRange: [0, 1, 1, 0] }), transform: [{ translateY: v.interpolate({ inputRange: [0, 0.12, 1], outputRange: [-size * 0.9, -size * 0.1, -size * 0.1] }) }, { scale: v.interpolate({ inputRange: [0, 0.12, 0.2, 1], outputRange: [0.6, 1.1, 1, 1] }) }] }]}>
        <Svg width="100%" height="100%" viewBox="-12 -16 24 32"><Path d="M4 -15 L-8 2 H-1 L-5 15 L9 -3 H2 Z" fill="#ffe14d" stroke={ink} strokeWidth={1.6} strokeLinejoin="round" /></Svg>
      </Animated.View>
      {[0, 1, 2, 3].map(i => { const a = i * Math.PI / 2 + Math.PI / 4; return (
        <Animated.View key={i} style={[at(size, 0.2), { opacity: fade, transform: [{ translateX: v.interpolate({ inputRange: [0, 1], outputRange: [0, Math.cos(a) * size * 0.6] }) }, { translateY: v.interpolate({ inputRange: [0, 1], outputRange: [size * 0.2, size * 0.2 + Math.sin(a) * size * 0.5] }) }] }]}>
          <Svg width="100%" height="100%" viewBox="-5 -5 10 10"><Path d="M0 -5 L1.2 -1.2 L5 0 L1.2 1.2 L0 5 L-1.2 1.2 L-5 0 L-1.2 -1.2 Z" fill={colors[i % colors.length]} /></Svg>
        </Animated.View>
      ); })}
    </>;
  }
  if (effect === 'folhas') {
    // Folhas verdes e amarelas que voam girando para os lados.
    return <>{[0, 1, 2, 3, 4, 5].map(i => { const a = (i / 6) * Math.PI * 2 - Math.PI / 2; return (
      <Animated.View key={i} style={[at(size, 0.3), { opacity: fade, transform: [{ translateX: v.interpolate({ inputRange: [0, 1], outputRange: [0, Math.cos(a) * size * 0.7] }) }, { translateY: v.interpolate({ inputRange: [0, 0.5, 1], outputRange: [0, Math.sin(a) * size * 0.5, Math.sin(a) * size * 0.5 + size * 0.35] }) }, { rotate: v.interpolate({ inputRange: [0, 1], outputRange: ['0deg', `${i % 2 ? 300 : -300}deg`] }) }] }]}>
        <Svg width="100%" height="100%" viewBox="-8 -8 16 16"><Path d="M-6 6 Q-7 -6 6 -6 Q7 6 -6 6 Z" fill={i % 2 ? '#ffd23c' : '#2fa36b'} stroke={ink} strokeWidth={1.2} /><Path d="M-5 5 L4 -4" stroke={ink} strokeWidth={0.9} /></Svg>
      </Animated.View>
    ); })}</>;
  }
  if (effect === 'gelo') {
    // A casa congela (cristal) e depois quebra em caquinhos de gelo.
    return <>
      <Animated.View style={[at(size, 0.95), { opacity: v.interpolate({ inputRange: [0, 0.15, 0.5, 0.6, 1], outputRange: [0, 0.95, 0.95, 0, 0] }), transform: [{ scale: v.interpolate({ inputRange: [0, 0.15, 1], outputRange: [0.4, 1, 1] }) }] }]}>
        <Svg width="100%" height="100%" viewBox="-12 -12 24 24"><Path d="M0 -11 L9.5 -5.5 V5.5 L0 11 L-9.5 5.5 V-5.5 Z" fill="#dff3ff" stroke="#3aa8e0" strokeWidth={1.4} /><Path d="M0 -8 V8 M-7 -4 L7 4 M-7 4 L7 -4" stroke="#7cc8ff" strokeWidth={1.4} strokeLinecap="round" /></Svg>
      </Animated.View>
      {[0, 1, 2, 3, 4, 5].map(i => { const a = (i / 6) * Math.PI * 2; return (
        <Animated.View key={i} style={[at(size, 0.22), { opacity: v.interpolate({ inputRange: [0, 0.55, 0.6, 0.9, 1], outputRange: [0, 0, 1, 1, 0] }), transform: [{ translateX: v.interpolate({ inputRange: [0, 0.55, 1], outputRange: [0, 0, Math.cos(a) * size * 0.65] }) }, { translateY: v.interpolate({ inputRange: [0, 0.55, 1], outputRange: [0, 0, Math.sin(a) * size * 0.65] }) }, { rotate: v.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '180deg'] }) }] }]}>
          <Svg width="100%" height="100%" viewBox="-5 -5 10 10"><Path d="M0 -5 L4 3 L-4 3 Z" fill="#dff3ff" stroke="#3aa8e0" strokeWidth={1} /></Svg>
        </Animated.View>
      ); })}
    </>;
  }
  // alvo: anéis de mira que fecham na casa e uma estrela no meio.
  return <>
    {[0, 1].map(i => (
      <Animated.View key={i} style={[at(size, 1), { opacity: v.interpolate({ inputRange: [0, 0.4, 1], outputRange: [0, 1, 0] }), transform: [{ scale: v.interpolate({ inputRange: [0, 0.4, 1], outputRange: [1.8 - i * 0.4, 0.8 - i * 0.3, 0.8 - i * 0.3] }) }] }]}>
        <Svg width="100%" height="100%" viewBox="-12 -12 24 24"><Circle r={10} fill="none" stroke="#c8323c" strokeWidth={2} /><Path d="M0 -12 V-7 M0 12 V7 M-12 0 H-7 M12 0 H7" stroke="#c8323c" strokeWidth={2} strokeLinecap="round" /></Svg>
      </Animated.View>
    ))}
    <Animated.View style={[at(size, 0.5), { opacity: v.interpolate({ inputRange: [0, 0.4, 0.5, 0.85, 1], outputRange: [0, 0, 1, 1, 0] }), transform: [{ scale: v.interpolate({ inputRange: [0, 0.4, 0.55, 1], outputRange: [0.2, 0.2, 1.3, 1] }) }] }]}>
      <StarShape size={size * 0.5} color={colors[0] ?? '#ffd23c'} />
    </Animated.View>
  </>;
}
