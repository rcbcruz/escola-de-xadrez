// Desenho dos mentores (SVG próprio, mesmo traço dos personagens do Xequinho): Brasa, a raposinha de fogo;
// Onda, o polvinho da água; Casco, a tartaruga de pedra; Zape, o coelhinho do raio.
// Evoluem com as faixas: 0 filhote, 1 aprendiz (lenço), 2 campeão (aura do elemento), 3 mestre (coroa).
import React, { useEffect, useRef } from 'react';
import { Animated, Easing, Platform, Pressable } from 'react-native';
import Svg, { Circle, Ellipse, G, Path } from 'react-native-svg';
import type { MentorId } from './mentors';
import { useCalm } from './motion';
import { sfx } from './sfx';

export type MentorMood = 'feliz' | 'animado' | 'pensando' | 'triste' | 'tonto' | 'vitoria';
const I = '#26324d';
const ND = Platform.OS !== 'web';

/** Olhos grandes com brilho, bochechas e boca, conforme o humor. */
function Face({ x1, x2, y, mood, mouthY }: { x1: number; x2: number; y: number; mood: MentorMood; mouthY: number }) {
  const eye = (x: number) => {
    if (mood === 'vitoria' || mood === 'animado') return <Path key={x} d={`M${x - 5} ${y + 1} q5 -7 10 0`} stroke={I} strokeWidth={3.2} fill="none" strokeLinecap="round" />;
    if (mood === 'tonto') return <Path key={x} d={`M${x - 4} ${y - 4} l8 8 M${x + 4} ${y - 4} l-8 8`} stroke={I} strokeWidth={3} strokeLinecap="round" />;
    if (mood === 'triste') return <G key={x}><Ellipse cx={x} cy={y + 1} rx={4} ry={4.6} fill={I} /><Circle cx={x + 1.4} cy={y - 0.6} r={1.4} fill="#fff" /><Path d={`M${x - 5} ${y - 6} l9 -2`} stroke={I} strokeWidth={2} strokeLinecap="round" transform={x < 50 ? undefined : `scale(-1 1) translate(${-2 * x} 0)`} /></G>;
    const up = mood === 'pensando' ? -2 : 0;
    return <G key={x}><Ellipse cx={x} cy={y} rx={4.4} ry={5.4} fill={I} /><Circle cx={x + 1.5} cy={y - 2 + up} r={1.7} fill="#fff" /></G>;
  };
  const mouth = mood === 'triste' || mood === 'tonto' ? <Path d={`M45 ${mouthY + 3} q5 -4 10 0`} stroke={I} strokeWidth={2.6} fill="none" strokeLinecap="round" />
    : mood === 'animado' || mood === 'vitoria' ? <Path d={`M44 ${mouthY - 1} q6 9 12 0 Z`} fill="#c94a4a" stroke={I} strokeWidth={2.2} strokeLinejoin="round" />
    : mood === 'pensando' ? <Path d={`M46 ${mouthY + 1} h7`} stroke={I} strokeWidth={2.6} strokeLinecap="round" />
    : <Path d={`M45 ${mouthY} q5 5 10 0`} stroke={I} strokeWidth={2.6} fill="none" strokeLinecap="round" />;
  return (
    <>
      {eye(x1)}{eye(x2)}
      <Ellipse cx={x1 - 4} cy={y + 8} rx={4} ry={2.4} fill="#ff8fa3" opacity={0.6} />
      <Ellipse cx={x2 + 4} cy={y + 8} rx={4} ry={2.4} fill="#ff8fa3" opacity={0.6} />
      {mouth}
    </>
  );
}

/** Coroinha do estágio Mestre. */
const Crown = ({ x = 50, y = 8 }: { x?: number; y?: number }) => (
  <Path d={`M${x - 11} ${y + 9} L${x - 12} ${y} L${x - 6} ${y + 5} L${x} ${y - 3} L${x + 6} ${y + 5} L${x + 12} ${y} L${x + 11} ${y + 9} Z`} fill="#ffc93c" stroke={I} strokeWidth={2.4} strokeLinejoin="round" />
);
/** Lenço do estágio Aprendiz em diante. */
const Scarf = ({ y, color }: { y: number; color: string }) => (
  <G>
    <Path d={`M31 ${y} Q50 ${y + 8} 69 ${y} L69 ${y + 6} Q50 ${y + 14} 31 ${y + 6} Z`} fill={color} stroke={I} strokeWidth={2.4} strokeLinejoin="round" />
    <Path d={`M60 ${y + 8} l6 9 l3 -8 Z`} fill={color} stroke={I} strokeWidth={2.2} strokeLinejoin="round" />
  </G>
);

function Brasa({ mood, stage }: { mood: MentorMood; stage: number }) {
  return (
    <>
      {stage >= 2 ? <Path d="M50 4 Q64 16 70 8 Q74 26 86 22 Q80 40 90 50 Q74 50 70 62 L30 62 Q26 50 10 50 Q20 40 14 22 Q26 26 30 8 Q36 16 50 4 Z" fill="#ffb347" opacity={0.55} /> : null}
      {/* rabo de fogo */}
      <Path d="M60 80 Q88 84 92 58 Q85 66 80 61 Q90 48 80 34 Q77 50 68 52 Q74 66 60 72 Z" fill="#ff7a3d" stroke={I} strokeWidth={3} strokeLinejoin="round" />
      <Path d="M64 76 Q82 76 84 62 Q79 66 76 63 Q82 54 77 46 Q74 56 68 58 Q72 68 64 72 Z" fill="#ffc93c" />
      {/* corpo */}
      <Ellipse cx={50} cy={78} rx={18} ry={15} fill="#ff7a3d" stroke={I} strokeWidth={3} />
      <Ellipse cx={50} cy={82} rx={10} ry={9} fill="#fff1dc" />
      <Ellipse cx={41} cy={93} rx={6} ry={3.6} fill="#ff7a3d" stroke={I} strokeWidth={2.4} />
      <Ellipse cx={59} cy={93} rx={6} ry={3.6} fill="#ff7a3d" stroke={I} strokeWidth={2.4} />
      {/* orelhas */}
      <Path d="M28 36 L23 10 L43 26 Z" fill="#ff7a3d" stroke={I} strokeWidth={3} strokeLinejoin="round" />
      <Path d="M72 36 L77 10 L57 26 Z" fill="#ff7a3d" stroke={I} strokeWidth={3} strokeLinejoin="round" />
      <Path d="M29 31 L27 17 L38 26 Z M71 31 L73 17 L62 26 Z" fill="#fff1dc" />
      {/* cabeça */}
      <Ellipse cx={50} cy={46} rx={26} ry={21} fill="#ff7a3d" stroke={I} strokeWidth={3} />
      <Path d="M27 50 Q38 66 50 62 Q62 66 73 50 Q62 58 50 55 Q38 58 27 50 Z" fill="#fff1dc" />
      <Ellipse cx={50} cy={54} rx={3.4} ry={2.6} fill={I} />
      {/* chama no topo da cabeça */}
      <Path d="M44 27 Q46 18 51 12 Q51 19 56 21 Q57 26 52 28 Z" fill="#ffc93c" stroke={I} strokeWidth={2} strokeLinejoin="round" />
      <Face x1={40} x2={60} y={43} mood={mood} mouthY={58} />
      {stage >= 1 ? <Scarf y={63} color="#d9532b" /> : null}
      {stage >= 3 ? <Crown y={4} /> : null}
    </>
  );
}

function Onda({ mood, stage }: { mood: MentorMood; stage: number }) {
  const c = '#3aa8e0';
  return (
    <>
      {stage >= 2 ? <G opacity={0.55}><Circle cx={50} cy={52} r={46} fill="none" stroke="#7fd0ff" strokeWidth={5} strokeDasharray="14 8" /><Circle cx={50} cy={52} r={38} fill="none" stroke="#bfe8ff" strokeWidth={3} /></G> : null}
      {/* tentáculos enroladinhos */}
      {[[24, 1], [36, 1], [50, 0], [64, -1], [76, -1]].map(([x, d], i) => (
        <Path key={i} d={`M${x} 70 Q${x - 6 * d} 86 ${x + 4 * (d || 1)} 92 Q${x + 10 * (d || 1)} 92 ${x + 6 * (d || 1)} 86`} stroke={I} strokeWidth={9} fill="none" strokeLinecap="round" />
      ))}
      {[[24, 1], [36, 1], [50, 0], [64, -1], [76, -1]].map(([x, d], i) => (
        <Path key={'c' + i} d={`M${x} 70 Q${x - 6 * d} 86 ${x + 4 * (d || 1)} 92 Q${x + 10 * (d || 1)} 92 ${x + 6 * (d || 1)} 86`} stroke={c} strokeWidth={5} fill="none" strokeLinecap="round" />
      ))}
      {/* cabeça (manto) */}
      <Path d="M18 66 Q14 22 50 18 Q86 22 82 66 Q66 76 50 74 Q34 76 18 66 Z" fill={c} stroke={I} strokeWidth={3} strokeLinejoin="round" />
      <Circle cx={34} cy={30} r={3} fill="#bfe8ff" /><Circle cx={66} cy={28} r={2.4} fill="#bfe8ff" /><Circle cx={72} cy={40} r={1.8} fill="#bfe8ff" />
      {/* gotinha na cabeça */}
      <Path d="M50 4 Q58 14 50 20 Q42 14 50 4 Z" fill="#bfe8ff" stroke={I} strokeWidth={2.2} strokeLinejoin="round" />
      <Face x1={39} x2={61} y={48} mood={mood} mouthY={61} />
      {/* óculos de estrategista */}
      <G opacity={mood === 'tonto' ? 0 : 1}>
        <Circle cx={39} cy={48} r={8.5} fill="none" stroke={I} strokeWidth={2.4} />
        <Circle cx={61} cy={48} r={8.5} fill="none" stroke={I} strokeWidth={2.4} />
        <Path d="M47.5 48 h5" stroke={I} strokeWidth={2.4} />
      </G>
      {stage >= 1 ? <Scarf y={66} color="#1f7fb5" /> : null}
      {stage >= 3 ? <Crown y={2} /> : null}
    </>
  );
}

function Casco({ mood, stage }: { mood: MentorMood; stage: number }) {
  const skin = '#8fbf6a';
  return (
    <>
      {stage >= 2 ? <G opacity={0.6}>{[[14, 70], [86, 70], [20, 40], [80, 40]].map(([x, y], i) => <Path key={i} d={`M${x - 6} ${y + 4} L${x - 2} ${y - 5} L${x + 6} ${y - 3} L${x + 6} ${y + 5} Z`} fill="#b9b3a6" stroke={I} strokeWidth={1.5} />)}</G> : null}
      {/* casco de pedra */}
      <Path d="M18 84 Q16 50 50 46 Q84 50 82 84 Z" fill="#a8a196" stroke={I} strokeWidth={3} strokeLinejoin="round" />
      <Path d="M30 82 L34 62 L50 56 L66 62 L70 82 M34 62 L24 70 M66 62 L76 70 M50 56 L50 48" stroke="#7d766b" strokeWidth={2.2} fill="none" />
      <Path d="M24 60 q4 -3 8 0" stroke="#7fae5a" strokeWidth={3} strokeLinecap="round" />
      {stage >= 2 ? <G><Path d="M22 56 L26 46 L36 48 L34 58 Z" fill="#cfc8bb" stroke={I} strokeWidth={2} /><Path d="M78 56 L74 46 L64 48 L66 58 Z" fill="#cfc8bb" stroke={I} strokeWidth={2} /></G> : null}
      {/* barriga, braços e pés */}
      <Ellipse cx={50} cy={78} rx={15} ry={12} fill="#ecdca0" stroke={I} strokeWidth={2.6} />
      <Path d="M40 72 h20 M38 80 h24" stroke="#c9b874" strokeWidth={2} />
      <Ellipse cx={22} cy={72} rx={6} ry={8} fill={skin} stroke={I} strokeWidth={2.6} />
      <Ellipse cx={78} cy={72} rx={6} ry={8} fill={skin} stroke={I} strokeWidth={2.6} />
      <Ellipse cx={38} cy={93} rx={8} ry={4} fill={skin} stroke={I} strokeWidth={2.6} />
      <Ellipse cx={62} cy={93} rx={8} ry={4} fill={skin} stroke={I} strokeWidth={2.6} />
      {/* cabeça */}
      <Ellipse cx={50} cy={34} rx={22} ry={20} fill={skin} stroke={I} strokeWidth={3} />
      <Circle cx={36} cy={22} r={2} fill="#7fae5a" /><Circle cx={62} cy={20} r={1.6} fill="#7fae5a" />
      <Face x1={41} x2={59} y={33} mood={mood} mouthY={45} />
      {stage >= 1 ? <Scarf y={50} color="#8a6a44" /> : null}
      {stage >= 3 ? <Crown y={5} /> : null}
    </>
  );
}

function Zape({ mood, stage }: { mood: MentorMood; stage: number }) {
  const fur = '#a98bff';
  return (
    <>
      {stage >= 2 ? <G opacity={0.7}>{[[12, 30], [86, 26], [10, 64], [90, 66]].map(([x, y], i) => <Path key={i} d={`M${x} ${y} l-4 8 h5 l-3 8 l9 -11 h-5 l3 -5 Z`} fill="#ffc93c" stroke={I} strokeWidth={1.4} strokeLinejoin="round" />)}</G> : null}
      {/* orelhas compridas, com risco de raio */}
      <Path d="M36 32 Q26 6 34 2 Q44 4 44 30 Z" fill={fur} stroke={I} strokeWidth={3} strokeLinejoin="round" />
      <Path d="M64 32 Q74 6 66 2 Q56 4 56 30 Z" fill={fur} stroke={I} strokeWidth={3} strokeLinejoin="round" />
      <Path d="M37 26 Q32 10 36 7 Q40 9 40 26 Z M63 26 Q68 10 64 7 Q60 9 60 26 Z" fill="#fff4c2" />
      {/* rabinho de raio */}
      <Path d="M70 84 l8 -6 l-1 5 l8 -2 l-9 9 l1 -4 Z" fill="#ffc93c" stroke={I} strokeWidth={2} strokeLinejoin="round" />
      {/* corpo */}
      <Ellipse cx={50} cy={78} rx={17} ry={15} fill={fur} stroke={I} strokeWidth={3} />
      <Ellipse cx={50} cy={81} rx={10} ry={10} fill="#f3eeff" />
      <Ellipse cx={40} cy={93} rx={7} ry={3.8} fill={fur} stroke={I} strokeWidth={2.4} />
      <Ellipse cx={60} cy={93} rx={7} ry={3.8} fill={fur} stroke={I} strokeWidth={2.4} />
      {/* cabeça */}
      <Ellipse cx={50} cy={46} rx={23} ry={20} fill={fur} stroke={I} strokeWidth={3} />
      {/* raio na testa */}
      <Path d="M52 28 l-6 9 h5 l-3 8 l9 -11 h-5 l3 -6 Z" fill="#ffc93c" stroke={I} strokeWidth={1.8} strokeLinejoin="round" />
      <Ellipse cx={50} cy={55} rx={3} ry={2.2} fill="#ff8fb1" stroke={I} strokeWidth={1.2} />
      <Face x1={40} x2={60} y={46} mood={mood} mouthY={59} />
      {stage >= 1 ? <Scarf y={63} color="#ffc93c" /> : null}
      {stage >= 3 ? <Crown y={-1} /> : null}
    </>
  );
}

/** Desenho parado do mentor. */
export function MentorArt({ id, size = 90, mood = 'feliz', stage = 0 }: { id: MentorId; size?: number; mood?: MentorMood; stage?: number }) {
  const Body = id === 'brasa' ? Brasa : id === 'onda' ? Onda : id === 'casco' ? Casco : Zape;
  return <Svg width={size} height={size} viewBox="0 -4 100 104"><Body mood={mood} stage={stage} /></Svg>;
}

/** Mentor animado: respira, pula ao ser tocado. */
export function Mentor({ id, size = 90, mood = 'feliz', stage = 0, onPress }: { id: MentorId; size?: number; mood?: MentorMood; stage?: number; onPress?: () => void }) {
  const calm = useCalm();
  const bob = useRef(new Animated.Value(0)).current;
  const hop = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    if (calm) return;
    const loop = Animated.loop(Animated.sequence([
      Animated.timing(bob, { toValue: 1, duration: 1200, easing: Easing.inOut(Easing.sin), useNativeDriver: ND }),
      Animated.timing(bob, { toValue: 0, duration: 1200, easing: Easing.inOut(Easing.sin), useNativeDriver: ND }),
    ]));
    loop.start(); return () => loop.stop();
  }, [calm]);
  const jump = () => {
    sfx('pop'); onPress?.();
    if (calm) return;
    hop.setValue(0);
    Animated.sequence([Animated.timing(hop, { toValue: 1, duration: 160, easing: Easing.out(Easing.quad), useNativeDriver: ND }), Animated.timing(hop, { toValue: 0, duration: 260, easing: Easing.bounce, useNativeDriver: ND })]).start();
  };
  return (
    <Pressable onPress={jump} accessibilityLabel="Mentor">
      <Animated.View style={{ transform: [
        { translateY: Animated.add(bob.interpolate({ inputRange: [0, 1], outputRange: [0, -size * 0.03] }), hop.interpolate({ inputRange: [0, 1], outputRange: [0, -size * 0.22] })) },
        { scaleY: bob.interpolate({ inputRange: [0, 1], outputRange: [1, 1.02] }) },
      ] }}>
        <MentorArt id={id} size={size} mood={mood} stage={stage} />
      </Animated.View>
    </Pressable>
  );
}
