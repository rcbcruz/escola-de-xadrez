// Logo do Xequinho: letras gordinhas coloridas com contorno de tinta e sombra de brinquedo,
// cada uma num ângulo, a estrela no lugar do pingo do "i" e o Pepe espiando. Com `animate`, as letras pulam em onda.
import React, { useEffect, useRef } from 'react';
import { Animated, Easing, Platform, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { CharArt } from './Character';
import { useCalm } from './motion';
import { LOGO_LETTERS, LOGO_W } from './logoPaths';

const ND = Platform.OS !== 'web';
const INK = '#26324d';
const COLORS = ['#ff6b6b', '#ffc93c', '#5cb86a', '#7cc8ff', '#9b7fe0', '#ff9a3d', '#ff6b8a', '#ffc93c'];
const ROT = [-8, 5, -3, 6, -4, 4, -6, 7];
const DY = [0, -5, 3, -4, 2, -5, 2, -3];
const TOP = -104, H = 140; // caixa vertical das letras (em unidades da fonte, 100 por em)
const STAR = 'M0 -10 L3 -3 L10 -3 L4.5 1.5 L6.5 9 L0 4.5 L-6.5 9 L-4.5 1.5 L-10 -3 L-3 -3 Z';

function Letter({ i, scale, wave }: { i: number; scale: number; wave: Animated.Value }) {
  const L = LOGO_LETTERS[i];
  const pad = 14, x = L.x0 - pad, w = L.x1 - L.x0 + pad * 2;
  const cx = (L.x0 + L.x1) / 2, cy = (L.top + L.bot) / 2;
  const t = `rotate(${ROT[i]} ${cx} ${cy}) translate(0 ${DY[i]})`;
  const ph = i / LOGO_LETTERS.length;
  const ty = wave.interpolate({ inputRange: [0, ph, Math.min(1, ph + 0.12), Math.min(1, ph + 0.24), 1], outputRange: [0, 0, -14 * scale, 0, 0] });
  return (
    <Animated.View style={{ position: 'absolute', left: (x + 10) * scale, top: 0, transform: [{ translateY: ty }] }}>
      <Svg width={w * scale} height={H * scale} viewBox={`${x} ${TOP} ${w} ${H}`}>
        <Path d={L.d} transform={`translate(0 7) ${t}`} fill={INK} stroke={INK} strokeWidth={10} strokeLinejoin="round" />
        <Path d={L.d} transform={t} fill={COLORS[i]} stroke={INK} strokeWidth={9} strokeLinejoin="round" />
        <Path d={L.d} transform={t} fill={COLORS[i]} />
        {L.ch === 'ı' ? (
          <Path d={STAR} transform={`translate(${cx + 2} ${L.top - 20 + DY[i]}) rotate(14) scale(1.55)`} fill="#ffc93c" stroke={INK} strokeWidth={2.6} strokeLinejoin="round" />
        ) : null}
      </Svg>
    </Animated.View>
  );
}

/** Logo do Xequinho. `height` é a altura das letras; com `pepe`, o Pepe aparece espiando ao lado. */
export function XLogo({ height = 64, animate = true, pepe = true }: { height?: number; animate?: boolean; pepe?: boolean }) {
  const scale = height / H;
  const wave = useRef(new Animated.Value(0)).current;
  const calm = useCalm();
  useEffect(() => {
    if (!animate || calm) return;
    const a = Animated.loop(Animated.sequence([
      Animated.timing(wave, { toValue: 1, duration: 1400, easing: Easing.linear, useNativeDriver: ND }),
      Animated.delay(2600),
      Animated.timing(wave, { toValue: 0, duration: 0, useNativeDriver: ND }),
    ]));
    a.start(); return () => a.stop();
  }, [animate, calm]);
  const w = (LOGO_W + 20) * scale;
  const ps = height * 0.95;
  return (
    <View style={{ flexDirection: 'row', alignItems: 'flex-end' }} accessibilityRole="header" accessibilityLabel="Xequinho">
      {pepe ? <View style={{ marginRight: -ps * 0.12, marginBottom: -ps * 0.02 }}><CharArt kind="p" size={ps} mood="animado" hands="wave" /></View> : null}
      <View style={{ width: w, height: H * scale }}>
        {LOGO_LETTERS.map((_, i) => <Letter key={i} i={i} scale={scale} wave={wave} />)}
      </View>
    </View>
  );
}

/** Ícone do app: o rosto do Pepe num círculo de céu com a estrela. */
export function XIcon({ size = 64 }: { size?: number }) {
  return (
    <View style={{ width: size, height: size, borderRadius: size * 0.28, backgroundColor: '#7cc8ff', borderWidth: Math.max(2, size * 0.04), borderColor: INK, alignItems: 'center', justifyContent: 'flex-end', overflow: 'hidden' }}>
      <View style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: size * 0.3, backgroundColor: '#5cb86a' }} />
      <View style={{ position: 'absolute', right: size * 0.08, top: size * 0.06 }}>
        <Svg width={size * 0.28} height={size * 0.28} viewBox="-12 -12 24 24"><Path d={STAR} fill="#ffc93c" stroke={INK} strokeWidth={2} strokeLinejoin="round" /></Svg>
      </View>
      <CharArt kind="p" size={size * 0.86} mood="feliz" />
    </View>
  );
}
