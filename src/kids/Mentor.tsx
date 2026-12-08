// Emblema de cada estilo (no lugar dos antigos mentores bichinhos): medalha na cor do estilo com uma caricatura
// carinhosa do jogador, cara de emoji (SVG próprio, nunca foto), e o ícone do jeito de jogar. A medalha cresce com a criança:
// 0 iniciante, 1 aprendiz (aro), 2 craque (estrelas), 3 mestre (coroa).
import React, { useEffect, useRef } from 'react';
import { Animated, Easing, Platform, Pressable } from 'react-native';
import Svg, { Circle, ClipPath, Ellipse, G, Path } from 'react-native-svg';
import { mentorById, MentorId, StyleIcon } from './mentors';
import { useCalm } from './motion';
import { sfx } from './sfx';

export type MentorMood = 'feliz' | 'animado' | 'pensando' | 'triste' | 'tonto' | 'vitoria';
const I = '#26324d';
const ND = Platform.OS !== 'web';

/** Ícone do estilo, desenhado em volta de (0,0), uns 20 de largura. */
function Icon({ kind }: { kind: StyleIcon }) {
  const p = { fill: '#fff8e6', stroke: I, strokeWidth: 2, strokeLinejoin: 'round' as const };
  if (kind === 'chama') return <Path d="M0 -11 Q9 -2 6 5 Q4 11 0 11 Q-4 11 -6 5 Q-8 -1 -3 -5 Q-3 0 0 1 Q-1 -5 0 -11 Z" {...p} />;
  if (kind === 'raio') return <Path d="M3 -11 L-7 2 H-1 L-4 11 L7 -2 H1 Z" {...p} />;
  if (kind === 'escudo') return <Path d="M0 -11 L9 -7 Q9 6 0 11 Q-9 6 -9 -7 Z" {...p} />;
  if (kind === 'ampulheta') return <G><Path d="M-7 -11 H7 M-7 11 H7" stroke={I} strokeWidth={2.4} strokeLinecap="round" /><Path d="M-6 -10 H6 Q6 -3 0 0 Q6 3 6 10 H-6 Q-6 3 0 0 Q-6 -3 -6 -10 Z" {...p} /></G>;
  return <G><Circle r={10} {...p} /><Circle r={6} fill="none" stroke={I} strokeWidth={2} /><Circle r={2.2} fill={I} /></G>;
}

const SKIN = '#f6d2b0';

/** Olhos e boca conforme o humor (cara de emoji). `smirk` = sorriso de lado. */
function Expr({ mood, y = 54, smirk = false, brow, browY = 44 }: { mood: MentorMood; y?: number; smirk?: boolean; brow?: { color: string; w: number; tilt: number }; browY?: number }) {
  const happy = mood === 'vitoria' || mood === 'animado';
  const eye = (x: number) => happy
    ? <Path key={x} d={`M${x - 4} ${y + 1} q4 -6 8 0`} stroke={I} strokeWidth={2.6} fill="none" strokeLinecap="round" />
    : mood === 'tonto' ? <Path key={x} d={`M${x - 3} ${y - 3} l6 6 M${x + 3} ${y - 3} l-6 6`} stroke={I} strokeWidth={2.4} strokeLinecap="round" />
    : <G key={x}><Circle cx={x} cy={y} r={3.2} fill={I} /><Circle cx={x + 1.1} cy={y - 1.2} r={1.1} fill="#fff" /></G>;
  const sad = mood === 'triste' || mood === 'tonto';
  const mouth = sad ? <Path d={`M44 ${y + 14} q6 -5 12 0`} stroke={I} strokeWidth={2.4} fill="none" strokeLinecap="round" />
    : happy ? <Path d={`M41 ${y + 9} q9 11 18 0 Z`} fill="#c94a4a" stroke={I} strokeWidth={2} strokeLinejoin="round" />
    : mood === 'pensando' ? <Path d={`M46 ${y + 12} h8`} stroke={I} strokeWidth={2.4} strokeLinecap="round" />
    : smirk ? <Path d={`M43 ${y + 11} q8 3 14 -3`} stroke={I} strokeWidth={2.4} fill="none" strokeLinecap="round" />
    : <Path d={`M43 ${y + 10} q7 7 14 0`} stroke={I} strokeWidth={2.4} fill="none" strokeLinecap="round" />;
  const t = (sad ? -1 : 1) * (brow?.tilt ?? 0);
  return (
    <>
      {brow ? <G>
        <Path d={`M36 ${browY - t} L46 ${browY + t}`} stroke={brow.color} strokeWidth={brow.w} strokeLinecap="round" />
        <Path d={`M54 ${browY + t} L64 ${browY - t}`} stroke={brow.color} strokeWidth={brow.w} strokeLinecap="round" />
      </G> : null}
      {eye(41)}{eye(59)}
      <Ellipse cx={35} cy={y + 7} rx={3.6} ry={2.2} fill="#ff8fa3" opacity={0.55} />
      <Ellipse cx={65} cy={y + 7} rx={3.6} ry={2.2} fill="#ff8fa3" opacity={0.55} />
      {mouth}
    </>
  );
}
const Head = ({ y = 56, rx = 20, ry = 22 }: { y?: number; rx?: number; ry?: number }) => (
  <G>
    <Ellipse cx={30} cy={y + 2} rx={4} ry={5.5} fill={SKIN} stroke={I} strokeWidth={2} />
    <Ellipse cx={70} cy={y + 2} rx={4} ry={5.5} fill={SKIN} stroke={I} strokeWidth={2} />
    <Ellipse cx={50} cy={y} rx={rx} ry={ry} fill={SKIN} stroke={I} strokeWidth={2.4} />
  </G>
);

/** Caricaturas carinhosas, cara de emoji, com os traços mais conhecidos de cada um exagerados. */
function Judit({ mood }: { mood: MentorMood }) {
  const h = '#dd6a3d', hd = '#a8452a', hl = '#f4a073';
  return (
    <G>
      {/* cabelão ruivo e ondulado que desce até os ombros */}
      <Path d="M50 24 Q24 22 22 50 Q20 64 16 74 Q22 78 20 86 Q30 90 34 84 L66 84 Q70 90 80 86 Q78 78 84 74 Q80 64 78 50 Q76 22 50 24 Z" fill={h} stroke={I} strokeWidth={2.2} strokeLinejoin="round" />
      <Path d="M25 58 q5 7 -1 14 M75 58 q-5 7 1 14 M27 44 q4 6 0 11 M73 44 q-4 6 0 11" stroke={hd} strokeWidth={1.8} fill="none" strokeLinecap="round" />
      <Path d="M30 36 q6 -8 14 -9 M70 36 q-6 -8 -14 -9" stroke={hl} strokeWidth={2.4} fill="none" strokeLinecap="round" />
      {/* blusa */}
      <Path d="M32 84 Q50 92 68 84 L70 96 L30 96 Z" fill="#2f6fb5" stroke={I} strokeWidth={2} />
      <Ellipse cx={50} cy={58} rx={17} ry={20} fill={SKIN} stroke={I} strokeWidth={2.2} />
      {/* repartido no meio, duas mechas grandes */}
      <Path d="M50 32 Q37 31 33 42 Q31 50 33 57 Q37 45 44 41 Q48 38 50 35 Q52 38 56 41 Q63 45 67 57 Q69 50 67 42 Q63 31 50 32 Z" fill={h} stroke={I} strokeWidth={2} strokeLinejoin="round" />
      <Path d="M38 38 q4 -3 8 -3" stroke={hl} strokeWidth={1.8} fill="none" strokeLinecap="round" />
      {/* sardinhas */}
      {[[38, 63], [41, 65], [59, 65], [62, 63]].map(([x, y], i) => <Circle key={i} cx={x} cy={y} r={0.9} fill="#c98a5e" />)}
      <Expr mood={mood} y={56} brow={{ color: hd, w: 2.2, tilt: 0.6 }} browY={49} />
    </G>
  );
}
function Kasparov({ mood }: { mood: MentorMood }) {
  const h = '#2b2420';
  return (
    <G>
      <Path d="M26 84 Q50 95 74 84 L76 96 L24 96 Z" fill="#b52a40" stroke={I} strokeWidth={2} />
      <Head y={59} rx={21} ry={22} />
      {/* cabelo cheio e ondulado, com bico na testa */}
      <Path d="M27 58 Q20 30 40 24 Q50 18 62 23 Q82 30 73 58 Q71 46 66 43 Q60 40 56 44 L50 49 L44 44 Q40 40 34 43 Q29 47 27 58 Z" fill={h} stroke={I} strokeWidth={2} strokeLinejoin="round" />
      <Path d="M38 28 q4 -3 8 0 M54 26 q4 -3 8 0" stroke="#4a3f38" strokeWidth={1.4} fill="none" strokeLinecap="round" />
      {/* nariz marcante */}
      <Path d="M48 63 Q50 68 53 66" stroke={I} strokeWidth={1.8} fill="none" strokeLinecap="round" />
      {/* sobrancelhas enormes, olhar de concentração */}
      <Expr mood={mood} y={57} brow={{ color: h, w: 5.2, tilt: 2.6 }} browY={48} />
    </G>
  );
}
function Mequinho({ mood }: { mood: MentorMood }) {
  const h = '#3a2418';
  return (
    <G>
      {/* camisa verde de gola aberta, com detalhe amarelo */}
      <Path d="M26 84 Q50 95 74 84 L76 96 L24 96 Z" fill="#2fa36b" stroke={I} strokeWidth={2} />
      <Path d="M42 85 L50 94 L58 85" stroke="#ffd25e" strokeWidth={3.2} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <Head y={59} rx={18} ry={23} />
      {/* cabelo anos 70: volumoso, ondulado, cobrindo as orelhas */}
      <Path d="M25 70 Q16 44 30 30 Q42 20 58 24 Q80 28 76 52 Q78 62 75 70 L69 70 Q69 56 67 50 Q64 42 56 41 Q46 47 34 44 Q32 52 32 70 Z" fill={h} stroke={I} strokeWidth={2} strokeLinejoin="round" />
      <Path d="M30 34 Q40 28 52 30 M58 28 Q66 30 70 36" stroke="#5c3b29" strokeWidth={1.6} fill="none" strokeLinecap="round" />
      <Expr mood={mood} y={59} brow={{ color: h, w: 3.4, tilt: 0 }} browY={51} />
    </G>
  );
}
function Magnus({ mood }: { mood: MentorMood }) {
  const h = '#a8743e';
  return (
    <G>
      {/* moletom com capuz */}
      <Path d="M24 84 Q50 96 76 84 L78 96 L22 96 Z" fill="#26324d" stroke={I} strokeWidth={2} />
      <Path d="M40 86 L42 94 M60 86 L58 94" stroke="#fff8e6" strokeWidth={1.6} strokeLinecap="round" />
      {/* rosto comprido, queixo marcado */}
      <Path d="M30 52 Q30 34 50 34 Q70 34 70 52 L69 66 Q66 80 50 81 Q34 80 31 66 Z" fill={SKIN} stroke={I} strokeWidth={2.2} strokeLinejoin="round" />
      <Ellipse cx={30} cy={60} rx={3.6} ry={5.2} fill={SKIN} stroke={I} strokeWidth={2} />
      <Ellipse cx={70} cy={60} rx={3.6} ry={5.2} fill={SKIN} stroke={I} strokeWidth={2} />
      {/* franja bagunçada caindo na testa */}
      <Path d="M28 54 Q24 28 50 26 Q76 28 72 54 Q70 46 66 44 L64 49 L60 42 L56 48 L52 41 L47 47 L43 41 L39 48 L36 43 Q31 46 28 54 Z" fill={h} stroke={I} strokeWidth={2} strokeLinejoin="round" />
      <Expr mood={mood} y={58} smirk brow={{ color: '#7a5226', w: 2.6, tilt: 0.4 }} browY={51} />
    </G>
  );
}
function Fischer({ mood }: { mood: MentorMood }) {
  const h = '#1e1a18';
  return (
    <G>
      {/* terno, camisa branca e gravata, anos 70 */}
      <Path d="M24 84 Q50 96 76 84 L78 96 L22 96 Z" fill="#2b3550" stroke={I} strokeWidth={2} />
      <Path d="M40 84 L50 96 L60 84 Z" fill="#fff" stroke={I} strokeWidth={1.6} />
      <Path d="M47.5 85 L52.5 85 L51.5 96 L48.5 96 Z" fill="#c94a4a" stroke={I} strokeWidth={1} />
      {/* rosto comprido e orelhas grandes */}
      <Ellipse cx={29} cy={60} rx={5} ry={7} fill={SKIN} stroke={I} strokeWidth={2} />
      <Ellipse cx={71} cy={60} rx={5} ry={7} fill={SKIN} stroke={I} strokeWidth={2} />
      <Path d="M32 52 Q32 34 50 34 Q68 34 68 52 L67 68 Q64 82 50 82 Q36 82 33 68 Z" fill={SKIN} stroke={I} strokeWidth={2.2} strokeLinejoin="round" />
      {/* topete penteado para trás com gel, risca de lado */}
      <Path d="M31 50 Q27 22 52 20 Q74 22 70 48 Q68 38 60 34 Q50 31 42 33 Q34 38 31 50 Z" fill={h} stroke={I} strokeWidth={2} strokeLinejoin="round" />
      <Path d="M40 24 L43 33 M48 22 Q60 22 66 30 M50 26 Q60 26 64 32" stroke="#5a524c" strokeWidth={1.3} fill="none" strokeLinecap="round" />
      <Expr mood={mood} y={58} smirk brow={{ color: h, w: 2.6, tilt: 0.8 }} browY={50} />
    </G>
  );
}
const FACES: Record<MentorId, (p: { mood: MentorMood }) => React.ReactElement> = { judit: Judit, kasparov: Kasparov, mequinho: Mequinho, magnus: Magnus, fischer: Fischer };

const Crown = () => (
  <Path d="M39 17 L38 6 L44 11 L50 3 L56 11 L62 6 L61 17 Z" fill="#ffc93c" stroke={I} strokeWidth={2.4} strokeLinejoin="round" />
);
const Sparkle = ({ x, y, s = 1 }: { x: number; y: number; s?: number }) => (
  <Path d={`M${x} ${y - 6 * s} L${x + 1.6 * s} ${y - 1.6 * s} L${x + 6 * s} ${y} L${x + 1.6 * s} ${y + 1.6 * s} L${x} ${y + 6 * s} L${x - 1.6 * s} ${y + 1.6 * s} L${x - 6 * s} ${y} L${x - 1.6 * s} ${y - 1.6 * s} Z`} fill="#ffc93c" stroke={I} strokeWidth={1.2} strokeLinejoin="round" />
);

/** Emblema parado do estilo. */
export function MentorArt({ id, size = 90, mood = 'feliz', stage = 0 }: { id: MentorId; size?: number; mood?: MentorMood; stage?: number }) {
  const m = mentorById(id);
  if (!m) return null;
  const glow = mood === 'vitoria' || mood === 'animado';
  const Face = FACES[id];
  return (
    <Svg width={size} height={size} viewBox="0 0 100 100">
      {/* estrelas do craque em volta */}
      {stage >= 2 ? <G>{[[12, 30], [88, 30], [10, 72], [90, 72]].map(([x, y], i) => <Sparkle key={i} x={x} y={y} s={0.9} />)}</G> : null}
      {glow ? <Circle cx={50} cy={56} r={44} fill="none" stroke="#ffc93c" strokeWidth={3} strokeDasharray="6 7" /> : null}
      {/* medalha */}
      <Circle cx={50} cy={56} r={38} fill={m.color} stroke={I} strokeWidth={3} />
      {stage >= 1 ? <Circle cx={50} cy={56} r={35.5} fill="none" stroke="#fff8e6" strokeWidth={2.4} strokeDasharray={stage >= 3 ? undefined : '5 4'} /> : null}
      <Circle cx={50} cy={56} r={33} fill="#fff8e6" />
      <ClipPath id={`clip-${id}`}><Circle cx={50} cy={56} r={33} /></ClipPath>
      <G clipPath={`url(#clip-${id})`}><G transform="translate(50 58) scale(0.9) translate(-50 -56)"><Face mood={mood} /></G></G>
      <Circle cx={50} cy={56} r={33} fill="none" stroke={I} strokeWidth={2.4} />
      {/* ícone do estilo embaixo */}
      <Circle cx={82} cy={84} r={11} fill={m.dark} stroke={I} strokeWidth={2.4} />
      <G transform="translate(82 84) scale(0.62)"><Icon kind={m.icon} /></G>
      {stage >= 3 ? <Crown /> : null}
    </Svg>
  );
}

/** Emblema com vida: flutua de leve e pula ao ser tocado. */
export function Mentor({ id, size = 90, mood = 'feliz', stage = 0, onPress }: { id: MentorId; size?: number; mood?: MentorMood; stage?: number; onPress?: () => void }) {
  const calm = useCalm();
  const bob = useRef(new Animated.Value(0)).current;
  const hop = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    if (calm) return;
    const loop = Animated.loop(Animated.sequence([
      Animated.timing(bob, { toValue: 1, duration: 1400, easing: Easing.inOut(Easing.sin), useNativeDriver: ND }),
      Animated.timing(bob, { toValue: 0, duration: 1400, easing: Easing.inOut(Easing.sin), useNativeDriver: ND }),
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
    <Pressable onPress={jump} accessibilityLabel="Estilo">
      <Animated.View style={{ transform: [
        { translateY: Animated.add(bob.interpolate({ inputRange: [0, 1], outputRange: [0, -size * 0.03] }), hop.interpolate({ inputRange: [0, 1], outputRange: [0, -size * 0.18] })) },
      ] }}>
        <MentorArt id={id} size={size} mood={mood} stage={stage} />
      </Animated.View>
    </Pressable>
  );
}
