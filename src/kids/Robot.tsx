// Adversários da Liga: robozinhos (Bip, Bop) e os chefões (Capitão Ferrugem, Dragão de Lata, Lorde Bagunça).
// "Assustadores" de brincadeira: sobrancelha brava e olho que brilha, mas nada de terror. Chefão vencido vira amigo.
import React, { useEffect, useRef } from 'react';
import { Animated, Easing, Platform } from 'react-native';
import Svg, { Circle, Ellipse, G, Line, Path, Rect } from 'react-native-svg';
import type { BotLook } from './arena';
import { useCalm } from './motion';

export type RobotMood = 'feliz' | 'bravo' | 'pensando' | 'triste' | 'tonto' | 'vitoria' | 'perigo' | 'amigo';
const I = '#26324d';
const ND = Platform.OS !== 'web';

/** Olhos e boca desenhados na tela do rosto (centro x=50, olhos em y≈42). */
function ScreenFace({ mood, eye, patch }: { mood: RobotMood; eye: string; patch?: boolean }) {
  const lx = 41, rx = 59;
  const eyes = (() => {
    switch (mood) {
      case 'vitoria': return <><Path d={`M${lx - 5} 46 l5 -6 l5 6`} stroke={eye} strokeWidth={3.5} fill="none" strokeLinecap="round" strokeLinejoin="round" /><Path d={`M${rx - 5} 46 l5 -6 l5 6`} stroke={eye} strokeWidth={3.5} fill="none" strokeLinecap="round" strokeLinejoin="round" /></>;
      case 'tonto': return <Path d={`M${lx - 4} 38 l8 8 M${lx + 4} 38 l-8 8 M${rx - 4} 38 l8 8 M${rx + 4} 38 l-8 8`} stroke={eye} strokeWidth={3.2} strokeLinecap="round" />;
      case 'triste': return <><Path d={`M${lx - 5} 41 q5 5 10 0`} stroke={eye} strokeWidth={3.5} fill="none" strokeLinecap="round" /><Path d={`M${rx - 5} 41 q5 5 10 0`} stroke={eye} strokeWidth={3.5} fill="none" strokeLinecap="round" /><Path d={`M${lx} 47 q-2 4 0 6 q2 -2 0 -6`} fill={eye} /></>;
      case 'perigo': return <><Circle cx={lx} cy={42} r={5.5} fill={eye} /><Circle cx={rx} cy={42} r={5.5} fill={eye} /><Circle cx={lx} cy={42} r={2} fill={I} /><Circle cx={rx} cy={42} r={2} fill={I} /></>;
      case 'pensando': return <><Rect x={lx - 4} y={36} width={8} height={6} rx={3} fill={eye} /><Rect x={rx - 4} y={36} width={8} height={6} rx={3} fill={eye} /></>;
      // Bravo: olhos inclinados para dentro, como sobrancelha franzida.
      case 'bravo': return <><Path d={`M${lx - 5} 38 L${lx + 5} 42 L${lx + 5} 47 L${lx - 5} 47 Z`} fill={eye} /><Path d={`M${rx + 5} 38 L${rx - 5} 42 L${rx - 5} 47 L${rx + 5} 47 Z`} fill={eye} /></>;
      default: return <><Rect x={lx - 4} y={36} width={8} height={11} rx={4} fill={eye} /><Rect x={rx - 4} y={36} width={8} height={11} rx={4} fill={eye} /></>;
    }
  })();
  const mouth = mood === 'triste' || mood === 'tonto' ? <Path d="M44 54 q6 -4 12 0" stroke={eye} strokeWidth={2.5} fill="none" strokeLinecap="round" />
    : mood === 'perigo' ? <Rect x={46} y={51} width={8} height={5} rx={2.5} fill={eye} />
    : mood === 'pensando' ? <G>{[44, 50, 56].map(x => <Circle key={x} cx={x} cy={53} r={1.6} fill={eye} />)}</G>
    : mood === 'bravo' ? <Path d="M41 54 l3 -2.5 l3 2.5 l3 -2.5 l3 2.5 l3 -2.5 l3 2.5" stroke={eye} strokeWidth={2.2} fill="none" strokeLinejoin="round" />
    : mood === 'vitoria' ? <Path d="M42 50 q8 9 16 0 Z" fill={eye} />
    : <Path d="M43 51 q7 6 14 0" stroke={eye} strokeWidth={2.5} fill="none" strokeLinecap="round" />;
  return <>{eyes}{mouth}{patch ? <G><Path d="M27 33 L73 48" stroke={I} strokeWidth={3} /><Ellipse cx={lx} cy={42} rx={8} ry={7} fill={I} stroke="#4a5370" strokeWidth={1.5} /></G> : null}</>;
}

/** Braços conforme o humor: para cima (vitória, perigo), caídos (triste, tonto) ou um acenando. */
function Arms({ mood, color, hook }: { mood: RobotMood; color: string; hook?: boolean }) {
  const up = mood === 'vitoria' || mood === 'perigo';
  const down = mood === 'triste' || mood === 'tonto';
  const L = up ? [17, 56] : down ? [21, 90] : [17, 81];
  const R = up ? [83, 56] : down ? [79, 90] : [83, 62];
  return (
    <>
      <Path d={`M30 72 L${L[0] + 1} ${L[1] + (up ? 2 : -1)} M70 72 L${R[0] - 1} ${R[1] + (up ? 2 : 1)}`} stroke={I} strokeWidth={5} strokeLinecap="round" />
      <Circle cx={L[0]} cy={L[1]} r={5} fill={color} stroke={I} strokeWidth={2.5} />
      {hook ? <Path d={`M${R[0]} ${R[1] + 4} q6 -2 5 -8 q-1 -5 -6 -4`} stroke="#b8c2cf" strokeWidth={3.5} fill="none" strokeLinecap="round" />
        : <Circle cx={R[0]} cy={R[1]} r={5} fill={color} stroke={I} strokeWidth={2.5} />}
    </>
  );
}

/** Robô de tela (Bip, Bop, Capitão Ferrugem e Lorde Bagunça usam a mesma base). */
function ScreenBot({ color, mood, look, shadow }: { color: string; mood: RobotMood; look: BotLook; shadow?: boolean }) {
  const c = shadow ? '#55627e' : color;
  const head = shadow ? '#6b7690' : look === 'lorde' ? '#3b3357' : '#eef3f8';
  const villain = look !== 'robo' && mood !== 'amigo';
  const eye = look === 'lorde' ? (villain ? '#ff5a5a' : '#7cf2ff') : look === 'pirata' ? (villain ? '#ffc93c' : '#7cf2ff') : '#7cf2ff';
  const faceMood: RobotMood = mood === 'amigo' ? 'feliz' : mood;
  return (
    <>
      {/* capa do Lorde, atrás de tudo */}
      {look === 'lorde' ? <Path d="M28 62 Q14 80 10 98 L90 98 Q86 80 72 62 Z" fill={shadow ? '#4b5470' : '#7d2e4f'} stroke={I} strokeWidth={3} strokeLinejoin="round" /> : null}
      <Arms mood={mood} color={c} hook={look === 'pirata' && !shadow} />
      <Rect x={26} y={88} width={48} height={9} rx={4.5} fill="#55627e" stroke={I} strokeWidth={2.5} />
      <Rect x={30} y={64} width={40} height={26} rx={9} fill={c} stroke={I} strokeWidth={3.5} />
      {look === 'lorde' && !shadow
        ? <Path d="M44 77 a6 6 0 1 1 6 6 a3 3 0 1 1 3 -3" stroke="#e6dcff" strokeWidth={2.5} fill="none" strokeLinecap="round" />
        : <Circle cx={50} cy={77} r={5} fill={shadow ? '#6b7690' : '#fff7d6'} stroke={I} strokeWidth={2.5} />}
      {look === 'robo' ? <Line x1={50} y1={22} x2={50} y2={11} stroke={I} strokeWidth={3.5} strokeLinecap="round" /> : null}
      {/* chifres do Lorde */}
      {look === 'lorde' ? <Path d="M26 28 Q16 18 18 6 Q26 14 34 22 Z M74 28 Q84 18 82 6 Q74 14 66 22 Z" fill={shadow ? '#4b5470' : '#2b2547'} stroke={I} strokeWidth={3} strokeLinejoin="round" /> : null}
      <Rect x={14} y={36} width={9} height={16} rx={4} fill={c} stroke={I} strokeWidth={3} />
      <Rect x={77} y={36} width={9} height={16} rx={4} fill={c} stroke={I} strokeWidth={3} />
      <Rect x={21} y={21} width={58} height={44} rx={13} fill={head} stroke={I} strokeWidth={3.5} />
      <Rect x={28} y={28} width={44} height={30} rx={9} fill={shadow ? '#4b5470' : I} />
      {shadow ? null : <Path d="M32 31 h10" stroke="#ffffff" strokeOpacity={0.25} strokeWidth={3} strokeLinecap="round" />}
      {shadow ? <Path d="M45 38 q5 -5 10 0 q0 5 -5 6 v3 M50 52 v1" stroke="#9fb0c4" strokeWidth={3} fill="none" strokeLinecap="round" /> : <ScreenFace mood={faceMood} eye={eye} patch={look === 'pirata' && mood !== 'amigo'} />}
      {/* sobrancelhas de malvado (de brincadeira) */}
      {villain && !shadow && (mood === 'bravo' || mood === 'vitoria') ? <Path d="M31 33 L45 37 M69 33 L55 37" stroke={eye} strokeWidth={3} strokeLinecap="round" /> : null}
      {/* chapéu do pirata */}
      {look === 'pirata' ? (
        <G>
          {/* copa alta e aba larga, com os cantos para cima (chapéu de pirata) */}
          <Path d="M24 25 C23 8 35 3 50 3 C65 3 77 8 76 25 Z" fill={shadow ? '#4b5470' : '#2b2f45'} stroke={I} strokeWidth={3} strokeLinejoin="round" />
          <Path d="M8 22 Q14 30 30 27 Q50 32 70 27 Q86 30 92 22 Q86 34 70 33 Q50 38 30 33 Q14 34 8 22 Z" fill={shadow ? '#4b5470' : '#2b2f45'} stroke={I} strokeWidth={3} strokeLinejoin="round" />
          {shadow ? null : <><Path d="M26 22 Q50 17 74 22" stroke="#ffc93c" strokeWidth={3} fill="none" /><Circle cx={50} cy={12} r={4.5} fill="#fff" stroke={I} strokeWidth={1.5} /><Path d="M43 8 l14 9 M57 8 l-14 9" stroke="#fff" strokeWidth={2.5} strokeLinecap="round" /><Circle cx={48.4} cy={11.5} r={0.9} fill={I} /><Circle cx={51.6} cy={11.5} r={0.9} fill={I} /></>}
        </G>
      ) : null}
      {/* nuvem de tempestade do Lorde: escura e com raio; quando vira amigo, fica branca com arco-íris */}
      {look === 'lorde' ? (
        <G>
          {mood === 'amigo' && !shadow ? <Path d="M30 12 a20 20 0 0 1 40 0" stroke="#ff6b6b" strokeWidth={3} fill="none" /> : null}
          {mood === 'amigo' && !shadow ? <Path d="M33 12 a17 17 0 0 1 34 0" stroke="#ffc93c" strokeWidth={3} fill="none" /> : null}
          <Path d="M32 22 a7 7 0 0 1 4 -12 a9 9 0 0 1 16 -4 a8 8 0 0 1 14 6 a6 6 0 0 1 2 10 Z" fill={shadow ? '#4b5470' : mood === 'amigo' ? '#ffffff' : '#4a4466'} stroke={I} strokeWidth={3} strokeLinejoin="round" />
          {mood !== 'amigo' && !shadow ? <Path d="M52 21 l-5 8 h5 l-3 7 l8 -10 h-5 l3 -5 Z" fill="#ffc93c" stroke={I} strokeWidth={1.5} strokeLinejoin="round" /> : null}
        </G>
      ) : null}
      {mood === 'tonto' && !shadow ? <G><Path d="M22 16 l3 -5 l3 5" stroke="#ffc93c" strokeWidth={2.5} fill="none" /><Path d="M74 14 l3 -5 l3 5" stroke="#ffc93c" strokeWidth={2.5} fill="none" /></G> : null}
    </>
  );
}

/** Dragão de Lata: focinho, chifres, asas de metal, rebites e fumaça pelo nariz. */
function Dragon({ color, mood, shadow }: { color: string; mood: RobotMood; shadow?: boolean }) {
  const c = shadow ? '#55627e' : color;
  const dark = shadow ? '#4b5470' : '#1f6f61';
  const villain = mood !== 'amigo';
  const eye = villain ? '#ffd25e' : '#7cf2ff';
  const angry = mood === 'bravo' || mood === 'vitoria';
  const eyeL = mood === 'tonto' ? <Path d="M33 40 l8 8 M41 40 l-8 8" stroke={eye} strokeWidth={3} strokeLinecap="round" />
    : mood === 'triste' ? <Path d="M32 44 q5 5 10 0" stroke={eye} strokeWidth={3.5} fill="none" strokeLinecap="round" />
    : angry ? <Path d="M31 40 L43 45 L43 49 L31 49 Z" fill={eye} />
    : <Ellipse cx={37} cy={45} rx={5} ry={mood === 'perigo' ? 6 : 5} fill={eye} />;
  const eyeR = mood === 'tonto' ? <Path d="M59 40 l8 8 M67 40 l-8 8" stroke={eye} strokeWidth={3} strokeLinecap="round" />
    : mood === 'triste' ? <Path d="M58 44 q5 5 10 0" stroke={eye} strokeWidth={3.5} fill="none" strokeLinecap="round" />
    : angry ? <Path d="M69 40 L57 45 L57 49 L69 49 Z" fill={eye} />
    : <Ellipse cx={63} cy={45} rx={5} ry={mood === 'perigo' ? 6 : 5} fill={eye} />;
  return (
    <>
      {/* asas */}
      <Path d="M30 66 L6 48 L10 60 L2 64 L12 70 L8 80 L30 78 Z" fill={dark} stroke={I} strokeWidth={3} strokeLinejoin="round" />
      <Path d="M70 66 L94 48 L90 60 L98 64 L88 70 L92 80 L70 78 Z" fill={dark} stroke={I} strokeWidth={3} strokeLinejoin="round" />
      {/* rabo */}
      <Path d="M66 88 Q86 92 90 80 L94 84 L92 76 L86 78" stroke={I} strokeWidth={3} fill={c} strokeLinejoin="round" />
      {/* corpo e barriga de placas */}
      <Rect x={28} y={60} width={44} height={36} rx={16} fill={c} stroke={I} strokeWidth={3.5} />
      <Path d="M40 70 h20 M38 78 h24 M40 86 h20" stroke={shadow ? '#6b7690' : '#bff0e4'} strokeWidth={3} strokeLinecap="round" />
      {/* chifres e espinhos */}
      <Path d="M30 24 L22 6 L38 18 Z M70 24 L78 6 L62 18 Z" fill={shadow ? '#6b7690' : '#eef3f8'} stroke={I} strokeWidth={3} strokeLinejoin="round" />
      <Path d="M44 16 l6 -9 l6 9 Z" fill={dark} stroke={I} strokeWidth={2.5} strokeLinejoin="round" />
      {/* cabeça e focinho */}
      <Rect x={20} y={16} width={60} height={46} rx={18} fill={c} stroke={I} strokeWidth={3.5} />
      <Rect x={30} y={48} width={40} height={18} rx={9} fill={shadow ? '#6b7690' : '#7fd6c3'} stroke={I} strokeWidth={3} />
      <Circle cx={43} cy={54} r={2.2} fill={I} /><Circle cx={57} cy={54} r={2.2} fill={I} />
      {/* rebites de lata */}
      {[[26, 24], [74, 24], [26, 54], [74, 54]].map(([x, y]) => <Circle key={`${x}${y}`} cx={x} cy={y} r={1.8} fill={shadow ? '#6b7690' : '#e6f7f2'} stroke={I} strokeWidth={1} />)}
      {shadow ? <Path d="M45 38 q5 -5 10 0 q0 5 -5 6 v3" stroke="#9fb0c4" strokeWidth={3} fill="none" strokeLinecap="round" /> : <>{eyeL}{eyeR}</>}
      {angry && !shadow ? <Path d="M29 37 L44 41 M71 37 L56 41" stroke={I} strokeWidth={3.5} strokeLinecap="round" /> : null}
      {/* boca: dentinhos quando bravo ou rindo, sorriso quando amigo */}
      {shadow ? null : mood === 'amigo' || mood === 'feliz' ? <Path d="M42 61 q8 5 16 0" stroke={I} strokeWidth={2.5} fill="none" strokeLinecap="round" />
        : mood === 'triste' || mood === 'tonto' ? <Path d="M43 62 q7 -4 14 0" stroke={I} strokeWidth={2.5} fill="none" strokeLinecap="round" />
        : <><Path d="M40 60 h20" stroke={I} strokeWidth={2.5} strokeLinecap="round" /><Path d="M43 60 l2 4 l2 -4 M53 60 l2 4 l2 -4" fill="#fff" stroke={I} strokeWidth={1.2} strokeLinejoin="round" /></>}
      {/* braços */}
      <Arms mood={mood === 'amigo' ? 'feliz' : mood} color={c} />
    </>
  );
}

/** Desenho parado do adversário (também usado nas listas). `shadow` mostra só a silhueta (ainda não liberado). */
export function RobotArt({ color, size = 80, mood = 'feliz', look = 'robo', shadow }: { color: string; size?: number; mood?: RobotMood; look?: BotLook; shadow?: boolean }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 100 100">
      {look === 'dragao' ? <Dragon color={color} mood={mood} shadow={shadow} /> : <ScreenBot color={color} mood={look === 'robo' && mood === 'bravo' ? 'feliz' : mood} look={look} shadow={shadow} />}
    </Svg>
  );
}

/** Adversário animado: balança devagar, a luz da antena pisca quando pensa, e o dragão solta fumaça. */
export function Robot({ color, size = 80, mood = 'feliz', look = 'robo' }: { color: string; size?: number; mood?: RobotMood; look?: BotLook }) {
  const bob = useRef(new Animated.Value(0)).current;
  const blink = useRef(new Animated.Value(1)).current;
  const smoke = useRef(new Animated.Value(0)).current;
  const calm = useCalm();
  useEffect(() => {
    if (calm) return;
    const t = mood === 'pensando' ? 500 : look !== 'robo' && mood === 'bravo' ? 900 : 1300;
    const loop = Animated.loop(Animated.sequence([
      Animated.timing(bob, { toValue: 1, duration: t, easing: Easing.inOut(Easing.sin), useNativeDriver: ND }),
      Animated.timing(bob, { toValue: 0, duration: t, easing: Easing.inOut(Easing.sin), useNativeDriver: ND }),
    ]));
    loop.start(); return () => loop.stop();
  }, [calm, mood, look]);
  useEffect(() => {
    if (mood !== 'pensando' || calm) { blink.setValue(1); return; }
    const loop = Animated.loop(Animated.sequence([Animated.timing(blink, { toValue: 0.25, duration: 260, useNativeDriver: ND }), Animated.timing(blink, { toValue: 1, duration: 260, useNativeDriver: ND })]));
    loop.start(); return () => loop.stop();
  }, [mood, calm]);
  useEffect(() => {
    if (look !== 'dragao' || calm || mood === 'amigo') return;
    const loop = Animated.loop(Animated.timing(smoke, { toValue: 1, duration: 1600, easing: Easing.out(Easing.quad), useNativeDriver: ND }));
    loop.start(); return () => loop.stop();
  }, [look, calm, mood]);
  const light = mood === 'perigo' ? '#ff5a5a' : mood === 'vitoria' ? '#ffc93c' : '#7cf2ff';
  return (
    <Animated.View style={{ width: size, height: size, transform: [{ translateY: bob.interpolate({ inputRange: [0, 1], outputRange: [0, mood === 'tonto' ? 0 : -size * 0.04] }) }, { rotate: mood === 'tonto' ? bob.interpolate({ inputRange: [0, 1], outputRange: ['-5deg', '5deg'] }) : '0deg' }] }}>
      <RobotArt color={color} size={size} mood={mood} look={look} />
      {look === 'robo' ? <Animated.View style={{ position: 'absolute', left: size * 0.445, top: size * 0.04, width: size * 0.11, height: size * 0.11, borderRadius: size, backgroundColor: light, borderWidth: Math.max(2, size * 0.025), borderColor: I, opacity: blink }} /> : null}
      {look === 'dragao' && mood !== 'amigo' ? [0.42, 0.56].map((x, i) => (
        <Animated.View key={x} pointerEvents="none" style={{ position: 'absolute', left: size * x - size * 0.04, top: size * 0.46, width: size * 0.09, height: size * 0.09, borderRadius: size, backgroundColor: '#dfe6ee', borderWidth: 1.5, borderColor: '#9fb0c4',
          opacity: smoke.interpolate({ inputRange: [0, 0.2, 1], outputRange: [0, 0.9, 0] }),
          transform: [{ translateY: smoke.interpolate({ inputRange: [0, 1], outputRange: [0, -size * 0.32] }) }, { translateX: smoke.interpolate({ inputRange: [0, 1], outputRange: [0, (i ? 1 : -1) * size * 0.08] }) }, { scale: smoke.interpolate({ inputRange: [0, 1], outputRange: [0.6, 1.8] }) }] }} />
      )) : null}
    </Animated.View>
  );
}
