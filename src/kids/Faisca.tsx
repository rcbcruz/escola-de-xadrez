// Faísca: a estrelinha viva do logo, ajudante das crianças. Flutua, pisca, deixa brilhinhos
// e voa até a casa certa quando a criança pede uma dica.
import React, { memo, useEffect, useRef, useState } from 'react';
import { Animated, Easing, Platform, View } from 'react-native';
import { useCalm } from './motion';
import Svg, { Circle, Ellipse, G, Path } from 'react-native-svg';

const ND = Platform.OS !== 'web';
const INK = '#26324d';
const STAR = 'M50 6 L62 36 L95 38 L69 59 L78 92 L50 74 L22 92 L31 59 L5 38 L38 36 Z';

export const FaiscaArt = memo(function FaiscaArt({ size, blink = false, happy = true }: { size: number; blink?: boolean; happy?: boolean }) {
  return (
    <Svg width={size} height={size} viewBox="-6 -6 112 112">
      <Path d={STAR} fill="#ffc93c" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
      <Path d="M50 18 L57 36" stroke="#fff3c4" strokeWidth={6} strokeLinecap="round" />
      <G>
        {blink ? (
          <>
            <Path d="M36 52 q5 4 10 0" stroke={INK} strokeWidth={4} fill="none" strokeLinecap="round" />
            <Path d="M56 52 q5 4 10 0" stroke={INK} strokeWidth={4} fill="none" strokeLinecap="round" />
          </>
        ) : (
          <>
            <Ellipse cx={41} cy={51} rx={5} ry={6.5} fill={INK} /><Circle cx={42.5} cy={48.5} r={1.8} fill="#fff" />
            <Ellipse cx={61} cy={51} rx={5} ry={6.5} fill={INK} /><Circle cx={62.5} cy={48.5} r={1.8} fill="#fff" />
          </>
        )}
        <Ellipse cx={33} cy={61} rx={5} ry={3} fill="#ff9a7a" opacity={0.8} />
        <Ellipse cx={69} cy={61} rx={5} ry={3} fill="#ff9a7a" opacity={0.8} />
        {happy ? <Path d="M44 62 Q51 70 58 62" stroke={INK} strokeWidth={4} fill="#ff6b6b" strokeLinecap="round" strokeLinejoin="round" />
          : <Path d="M45 65 Q51 62 57 65" stroke={INK} strokeWidth={4} fill="none" strokeLinecap="round" />}
      </G>
    </Svg>
  );
});

/** Brilhinho de quatro pontas que pisca. */
export function Twinkle({ size, delay = 0, color = '#ffffff' }: { size: number; delay?: number; color?: string }) {
  const v = useRef(new Animated.Value(0)).current;
  const calm = useCalm();
  useEffect(() => {
    if (calm) { v.setValue(0.8); return; }
    const a = Animated.loop(Animated.sequence([
      Animated.delay(delay),
      Animated.timing(v, { toValue: 1, duration: 600, easing: Easing.out(Easing.quad), useNativeDriver: ND }),
      Animated.timing(v, { toValue: 0, duration: 700, easing: Easing.in(Easing.quad), useNativeDriver: ND }),
      Animated.delay(900),
    ]));
    a.start(); return () => a.stop();
  }, [calm]);
  return (
    <Animated.View pointerEvents="none" style={{ opacity: v, transform: [{ scale: v.interpolate({ inputRange: [0, 1], outputRange: [0.3, 1] }) }, { rotate: v.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '45deg'] }) }] }}>
      <Svg width={size} height={size} viewBox="0 0 20 20"><Path d="M10 0 Q11.5 8.5 20 10 Q11.5 11.5 10 20 Q8.5 11.5 0 10 Q8.5 8.5 10 0 Z" fill={color} /></Svg>
    </Animated.View>
  );
}

/** Faísca viva: flutua, pisca e solta brilhinhos em volta. */
export function Faisca({ size = 56, happy = true }: { size?: number; happy?: boolean }) {
  const bob = useRef(new Animated.Value(0)).current;
  const [blink, setBlink] = useState(false);
  const calm = useCalm();
  useEffect(() => {
    const a = Animated.loop(Animated.sequence([
      Animated.timing(bob, { toValue: 1, duration: 1100, easing: Easing.inOut(Easing.sin), useNativeDriver: ND }),
      Animated.timing(bob, { toValue: 0, duration: 1100, easing: Easing.inOut(Easing.sin), useNativeDriver: ND }),
    ]));
    if (!calm) a.start();
    let alive = true; let t: any;
    const loop = () => { t = setTimeout(() => { if (!alive) return; setBlink(true); setTimeout(() => alive && setBlink(false), 140); loop(); }, 2000 + Math.random() * 2500); };
    loop();
    return () => { alive = false; clearTimeout(t); a.stop(); };
  }, [calm]);
  return (
    <Animated.View style={{ width: size, height: size, transform: [{ translateY: bob.interpolate({ inputRange: [0, 1], outputRange: [-size * 0.06, size * 0.06] }) }, { rotate: bob.interpolate({ inputRange: [0, 1], outputRange: ['-8deg', '8deg'] }) }] }}>
      <View pointerEvents="none" style={{ position: 'absolute', left: -size * 0.18, top: size * 0.1 }}><Twinkle size={size * 0.28} color="#fff3c4" /></View>
      <View pointerEvents="none" style={{ position: 'absolute', right: -size * 0.16, bottom: size * 0.08 }}><Twinkle size={size * 0.22} delay={700} color="#ffffff" /></View>
      <FaiscaArt size={size} blink={blink} happy={happy} />
    </Animated.View>
  );
}
