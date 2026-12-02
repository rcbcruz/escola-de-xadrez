// Robôs da Liga: cabeça com tela, olhos de luz que mudam com o humor, antena que pisca quando pensam.
import React, { useEffect, useRef } from 'react';
import { Animated, Easing, Platform } from 'react-native';
import Svg, { Circle, G, Line, Path, Rect } from 'react-native-svg';
import { useCalm } from './motion';

export type RobotMood = 'feliz' | 'pensando' | 'triste' | 'tonto' | 'vitoria' | 'perigo';
const I = '#26324d';
const EYE = '#7cf2ff';
const ND = Platform.OS !== 'web';

/** Desenho parado do robô (também usado nas listas). */
export function RobotArt({ color, size = 80, mood = 'feliz' }: { color: string; size?: number; mood?: RobotMood }) {
  const eyes = (() => {
    switch (mood) {
      case 'vitoria': return <><Path d="M36 47 l5 -6 l5 6" stroke={EYE} strokeWidth={3.5} fill="none" strokeLinecap="round" strokeLinejoin="round" /><Path d="M54 47 l5 -6 l5 6" stroke={EYE} strokeWidth={3.5} fill="none" strokeLinecap="round" strokeLinejoin="round" /></>;
      case 'tonto': return <><Path d="M37 38 l8 8 M45 38 l-8 8 M55 38 l8 8 M63 38 l-8 8" stroke={EYE} strokeWidth={3.2} strokeLinecap="round" /></>;
      case 'triste': return <><Path d="M36 42 q5 5 10 0" stroke={EYE} strokeWidth={3.5} fill="none" strokeLinecap="round" /><Path d="M54 42 q5 5 10 0" stroke={EYE} strokeWidth={3.5} fill="none" strokeLinecap="round" /><Path d="M41 48 q-2 4 0 6 q2 -2 0 -6" fill={EYE} /></>;
      case 'perigo': return <><Circle cx={41} cy={42} r={5.5} fill={EYE} /><Circle cx={59} cy={42} r={5.5} fill={EYE} /><Circle cx={41} cy={42} r={2} fill={I} /><Circle cx={59} cy={42} r={2} fill={I} /></>;
      case 'pensando': return <><Rect x={37} y={36} width={8} height={6} rx={3} fill={EYE} /><Rect x={55} y={36} width={8} height={6} rx={3} fill={EYE} /></>;
      default: return <><Rect x={37} y={36} width={8} height={11} rx={4} fill={EYE} /><Rect x={55} y={36} width={8} height={11} rx={4} fill={EYE} /></>;
    }
  })();
  const mouth = mood === 'triste' || mood === 'tonto' ? <Path d="M44 54 q6 -4 12 0" stroke={EYE} strokeWidth={2.5} fill="none" strokeLinecap="round" />
    : mood === 'perigo' ? <Rect x={46} y={51} width={8} height={5} rx={2.5} fill={EYE} />
    : mood === 'pensando' ? <G>{[44, 50, 56].map(x => <Circle key={x} cx={x} cy={53} r={1.6} fill={EYE} />)}</G>
    : <Path d="M43 51 q7 6 14 0" stroke={EYE} strokeWidth={2.5} fill="none" strokeLinecap="round" />;
  const armsUp = mood === 'vitoria' || mood === 'perigo';
  return (
    <Svg width={size} height={size} viewBox="0 0 100 100">
      {/* bracinhos */}
      {armsUp
        ? <Path d="M30 72 L18 58 M70 72 L82 58" stroke={I} strokeWidth={5} strokeLinecap="round" />
        : mood === 'triste' || mood === 'tonto'
          ? <Path d="M30 74 L22 88 M70 74 L78 88" stroke={I} strokeWidth={5} strokeLinecap="round" />
          : <Path d="M30 72 L18 80 M70 72 L82 64" stroke={I} strokeWidth={5} strokeLinecap="round" />}
      <Circle cx={armsUp ? 17 : mood === 'triste' || mood === 'tonto' ? 21 : 17} cy={armsUp ? 56 : mood === 'triste' || mood === 'tonto' ? 90 : 81} r={5} fill={color} stroke={I} strokeWidth={2.5} />
      <Circle cx={armsUp ? 83 : mood === 'triste' || mood === 'tonto' ? 79 : 83} cy={armsUp ? 56 : mood === 'triste' || mood === 'tonto' ? 90 : 62} r={5} fill={color} stroke={I} strokeWidth={2.5} />
      {/* corpo e rodinha */}
      <Rect x={26} y={88} width={48} height={9} rx={4.5} fill="#55627e" stroke={I} strokeWidth={2.5} />
      <Rect x={30} y={64} width={40} height={26} rx={9} fill={color} stroke={I} strokeWidth={3.5} />
      <Circle cx={50} cy={77} r={5} fill="#fff7d6" stroke={I} strokeWidth={2.5} />
      {/* antena */}
      <Line x1={50} y1={22} x2={50} y2={11} stroke={I} strokeWidth={3.5} strokeLinecap="round" />
      {/* orelhas */}
      <Rect x={14} y={36} width={9} height={16} rx={4} fill={color} stroke={I} strokeWidth={3} />
      <Rect x={77} y={36} width={9} height={16} rx={4} fill={color} stroke={I} strokeWidth={3} />
      {/* cabeça e tela */}
      <Rect x={21} y={21} width={58} height={44} rx={13} fill="#eef3f8" stroke={I} strokeWidth={3.5} />
      <Rect x={28} y={28} width={44} height={30} rx={9} fill={I} />
      <Path d="M32 31 h10" stroke="#ffffff" strokeOpacity={0.25} strokeWidth={3} strokeLinecap="round" />
      {eyes}
      {mouth}
      {mood === 'tonto' ? <G><Path d="M22 16 l3 -5 l3 5" stroke="#ffc93c" strokeWidth={2.5} fill="none" /><Path d="M74 14 l3 -5 l3 5" stroke="#ffc93c" strokeWidth={2.5} fill="none" /></G> : null}
    </Svg>
  );
}

/** Robô animado: balança devagar e a luz da antena pisca quando ele pensa. */
export function Robot({ color, size = 80, mood = 'feliz' }: { color: string; size?: number; mood?: RobotMood }) {
  const bob = useRef(new Animated.Value(0)).current;
  const blink = useRef(new Animated.Value(1)).current;
  const calm = useCalm();
  useEffect(() => {
    if (calm) return;
    const loop = Animated.loop(Animated.sequence([
      Animated.timing(bob, { toValue: 1, duration: mood === 'pensando' ? 500 : 1300, easing: Easing.inOut(Easing.sin), useNativeDriver: ND }),
      Animated.timing(bob, { toValue: 0, duration: mood === 'pensando' ? 500 : 1300, easing: Easing.inOut(Easing.sin), useNativeDriver: ND }),
    ]));
    loop.start(); return () => loop.stop();
  }, [calm, mood]);
  useEffect(() => {
    if (mood !== 'pensando' || calm) { blink.setValue(1); return; }
    const loop = Animated.loop(Animated.sequence([Animated.timing(blink, { toValue: 0.25, duration: 260, useNativeDriver: ND }), Animated.timing(blink, { toValue: 1, duration: 260, useNativeDriver: ND })]));
    loop.start(); return () => loop.stop();
  }, [mood, calm]);
  const light = mood === 'perigo' ? '#ff5a5a' : mood === 'vitoria' ? '#ffc93c' : '#7cf2ff';
  return (
    <Animated.View style={{ width: size, height: size, transform: [{ translateY: bob.interpolate({ inputRange: [0, 1], outputRange: [0, mood === 'tonto' ? 0 : -size * 0.04] }) }, { rotate: mood === 'tonto' ? bob.interpolate({ inputRange: [0, 1], outputRange: ['-5deg', '5deg'] }) : '0deg' }] }}>
      <RobotArt color={color} size={size} mood={mood} />
      <Animated.View style={{ position: 'absolute', left: size * 0.445, top: size * 0.04, width: size * 0.11, height: size * 0.11, borderRadius: size, backgroundColor: light, borderWidth: Math.max(2, size * 0.025), borderColor: I, opacity: blink }} />
    </Animated.View>
  );
}
