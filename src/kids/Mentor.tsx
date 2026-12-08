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

const SKIN = '#f6d2b0', SKIN_D = '#e3b48c';
const W = 3; // traço igual ao das peças do Xequinho

/** Olhos grandes com brilho, iguais aos das peças do Xequinho. `lid` = pálpebra caída (olhar tranquilo do Magnus).
 *  `narrow` = olhar firme (pálpebra reta em cima, do Kasparov). */
function Eyes({ mood, x1, x2, y, r = 5.2, lid = 0, narrow = false, skin = SKIN }: { mood: MentorMood; x1: number; x2: number; y: number; r?: number; lid?: number; narrow?: boolean; skin?: string }) {
  const happy = mood === 'vitoria' || mood === 'animado';
  const eye = (x: number, i: number) => {
    if (happy) return <Path key={x} d={`M${x - r} ${y + 1.5} Q${x} ${y - r - 2} ${x + r} ${y + 1.5}`} stroke={I} strokeWidth={W} fill="none" strokeLinecap="round" />;
    if (mood === 'tonto') return <Path key={x} d={`M${x - 3.5} ${y - 3.5} l7 7 M${x + 3.5} ${y - 3.5} l-7 7`} stroke={I} strokeWidth={W} strokeLinecap="round" />;
    const look = mood === 'pensando' ? 1.4 : 0;
    const sad = mood === 'triste';
    const top = sad ? 0.55 : narrow ? 0.38 : lid;
    return (
      <G key={x}>
        <Circle cx={x} cy={y} r={r} fill="#fff" stroke={I} strokeWidth={2.4} />
        <Circle cx={x + 0.4 + look} cy={y + 0.8 - (mood === 'pensando' ? 1.6 : 0)} r={r * 0.6} fill={I} />
        <Circle cx={x + 1.8 + look} cy={y - 1 - (mood === 'pensando' ? 1.6 : 0)} r={r * 0.24} fill="#fff" />
        {top > 0 ? <Path d={sad
          ? (i === 0 ? `M${x - r - 1} ${y - r * 0.2} L${x + r + 1} ${y - r - 1} L${x + r + 1} ${y - r - 3} L${x - r - 1} ${y - r - 3} Z` : `M${x - r - 1} ${y - r - 1} L${x + r + 1} ${y - r * 0.2} L${x + r + 1} ${y - r - 3} L${x - r - 1} ${y - r - 3} Z`)
          : `M${x - r - 1} ${y - r + top * 2 * r} L${x + r + 1} ${y - r + top * 2 * r} L${x + r + 1} ${y - r - 2} L${x - r - 1} ${y - r - 2} Z`}
          fill={skin} /> : null}
        {top > 0 && !sad ? <Path d={`M${x - r * 0.92} ${y - r + top * 2 * r} Q${x} ${y - r + top * 2 * r + 1.2} ${x + r * 0.92} ${y - r + top * 2 * r}`} stroke={I} strokeWidth={2} fill="none" strokeLinecap="round" /> : null}
        <Circle cx={x} cy={y} r={r} fill="none" stroke={I} strokeWidth={2.4} />
      </G>
    );
  };
  return <>{eye(x1, 0)}{eye(x2, 1)}</>;
}
/** Sobrancelhas: `tilt` > 0 = firme (pontas de dentro para baixo); tristeza inverte. */
const Brows = ({ mood, x1, x2, y, color, w, tilt = 0, len = 6 }: { mood: MentorMood; x1: number; x2: number; y: number; color: string; w: number; tilt?: number; len?: number }) => {
  const t = (mood === 'triste' || mood === 'tonto' ? -1.2 : 1) * tilt + (mood === 'animado' || mood === 'vitoria' ? -1.5 : 0);
  return (
    <G>
      <Path d={`M${x1 - len} ${y - t} Q${x1} ${y - 2.5 - (mood === 'animado' || mood === 'vitoria' ? 2 : 0)} ${x1 + len} ${y + t}`} stroke={color} strokeWidth={w} fill="none" strokeLinecap="round" />
      <Path d={`M${x2 - len} ${y + t} Q${x2} ${y - 2.5 - (mood === 'animado' || mood === 'vitoria' ? 2 : 0)} ${x2 + len} ${y - t}`} stroke={color} strokeWidth={w} fill="none" strokeLinecap="round" />
    </G>
  );
};
/** Boca: cada um tem a sua no humor normal; triste e tonto são iguais para todos. */
type MouthKind = 'sorrisao' | 'firme' | 'leve' | 'ladinho' | 'reto';
function Mouth({ mood, kind, x = 50, y }: { mood: MentorMood; kind: MouthKind; x?: number; y: number }) {
  if (mood === 'triste' || mood === 'tonto') return <Path d={`M${x - 6} ${y + 3} Q${x} ${y - 3} ${x + 6} ${y + 3}`} stroke={I} strokeWidth={W} fill="none" strokeLinecap="round" />;
  if (mood === 'pensando') return <Path d={`M${x - 4} ${y + 1} Q${x + 1} ${y - 1} ${x + 6} ${y}`} stroke={I} strokeWidth={W} fill="none" strokeLinecap="round" />;
  const open = mood === 'vitoria' || mood === 'animado';
  if (kind === 'sorrisao' || open) {
    const w = kind === 'sorrisao' ? 10 : 8;
    return <G><Path d={`M${x - w} ${y - 1} Q${x} ${y + 13} ${x + w} ${y - 1} Z`} fill="#c94a4a" stroke={I} strokeWidth={2.6} strokeLinejoin="round" /><Path d={`M${x - w + 2} ${y} H${x + w - 2} L${x + w - 3} ${y + 2.6} H${x - w + 3} Z`} fill="#fff" /></G>;
  }
  if (kind === 'firme') return <Path d={`M${x - 8} ${y} Q${x} ${y + 5} ${x + 8} ${y - 1}`} stroke={I} strokeWidth={W} fill="none" strokeLinecap="round" />;
  if (kind === 'ladinho') return <Path d={`M${x - 6} ${y + 1} Q${x + 2} ${y + 4} ${x + 8} ${y - 3}`} stroke={I} strokeWidth={W} fill="none" strokeLinecap="round" />;
  if (kind === 'reto') return <Path d={`M${x - 6} ${y + 1} Q${x} ${y + 3} ${x + 6} ${y}`} stroke={I} strokeWidth={W} fill="none" strokeLinecap="round" />;
  return <Path d={`M${x - 7} ${y} Q${x} ${y + 7} ${x + 7} ${y}`} stroke={I} strokeWidth={W} fill="none" strokeLinecap="round" />;
}
const Cheeks = ({ x1, x2, y }: { x1: number; x2: number; y: number }) => (
  <><Ellipse cx={x1} cy={y} rx={4} ry={2.4} fill="#ff8fa3" opacity={0.55} /><Ellipse cx={x2} cy={y} rx={4} ry={2.4} fill="#ff8fa3" opacity={0.55} /></>
);
const Shirt = ({ color }: { color: string }) => <Path d="M22 86 Q50 74 78 86 L80 100 L20 100 Z" fill={color} stroke={I} strokeWidth={W} strokeLinejoin="round" />;

/** Caricaturas carinhosas no traço das peças do Xequinho. Cada um tem formato de rosto, nariz, boca e cabelo
 *  próprios, para dar para reconhecer até pequeno (o que mais pesa é a silhueta do cabelo). */
/** Fundo de fogo da Judit: vinho escuro com labaredas grandes subindo dos dois lados e por trás. */
const FLAME = (x: number, y: number, w: number, h: number) => `M${x} ${y} Q${x - w} ${y - h * 0.45} ${x - w * 0.35} ${y - h * 0.75} Q${x - w * 0.2} ${y - h * 0.55} ${x} ${y - h} Q${x + w * 0.25} ${y - h * 0.6} ${x + w * 0.4} ${y - h * 0.72} Q${x + w} ${y - h * 0.4} ${x} ${y} Z`;
function FireBg() {
  const big: [number, number, number, number][] = [[18, 92, 16, 62], [82, 92, 16, 62], [32, 62, 12, 44], [68, 62, 12, 44], [50, 52, 14, 34], [40, 46, 8, 22], [60, 46, 8, 22]];
  return (
    <G>
      <Path d="M0 100 Q50 60 100 100 Z" fill="#8a2414" />
      {big.map(([x, y, w, h], i) => <Path key={'o' + i} d={FLAME(x, y, w, h)} fill="#ff6a2b" stroke={I} strokeWidth={2.2} strokeLinejoin="round" />)}
      {big.map(([x, y, w, h], i) => <Path key={'y' + i} d={FLAME(x, y - 4, w * 0.55, h * 0.6)} fill="#ffc93c" />)}
      {[[14, 36], [86, 36], [28, 22], [72, 22], [50, 14]].map(([x, y], i) => <Circle key={'b' + i} cx={x} cy={y} r={1.8} fill="#ffe38a" />)}
    </G>
  );
}
function Judit({ mood }: { mood: MentorMood }) {
  // Cabelo acobreado (mais escuro que as chamas do fundo) e um pouco mais estreito, para o fogo aparecer dos lados.
  const h = '#b8452a', hd = '#7a2a18', hl = '#e07a4e';
  return (
    <G>
      {/* juba ruiva bem cheia: a silhueta que reconhece a Judit */}
      <Path d="M50 18 Q26 16 22 42 Q19 60 16 74 Q20 80 19 88 Q30 94 36 88 L64 88 Q70 94 81 88 Q80 80 84 74 Q81 60 78 42 Q74 16 50 18 Z" fill={h} stroke={I} strokeWidth={W} strokeLinejoin="round" />
      <Path d="M24 56 q5 8 -2 16 M76 56 q-5 8 2 16 M27 40 q4 6 0 12 M73 40 q-4 6 0 12" stroke={hd} strokeWidth={2} fill="none" strokeLinecap="round" />
      <Shirt color="#2f6fb5" />
      {/* rosto redondo e bochechudo */}
      <Circle cx={50} cy={58} r={20} fill={SKIN} stroke={I} strokeWidth={W} />
      {/* franja repartida no meio, em duas ondas */}
      <Path d="M50 30 Q34 28 30 44 Q30 52 32 58 Q36 44 44 40 Q48 37 50 33 Q52 37 56 40 Q64 44 68 58 Q70 52 70 44 Q66 28 50 30 Z" fill={h} stroke={I} strokeWidth={2.6} strokeLinejoin="round" />
      <Path d="M36 36 q5 -4 10 -4 M56 32 q6 0 9 4" stroke={hl} strokeWidth={2.2} fill="none" strokeLinecap="round" />
      <Brows mood={mood} x1={42} x2={58} y={47} color={hd} w={2.4} tilt={0.4} len={5} />
      <Eyes mood={mood} x1={42} x2={58} y={55} r={5.4} />
      {/* narizinho e sardas */}
      <Path d="M49 61 q1.5 2 3 0" stroke={I} strokeWidth={1.8} fill="none" strokeLinecap="round" />
      {[[36, 63], [39, 65.5], [61, 65.5], [64, 63]].map(([x, y], i) => <Circle key={i} cx={x} cy={y} r={0.9} fill="#b06a3d" />)}
      <Cheeks x1={35} x2={65} y={67} />
      <Mouth mood={mood} kind="sorrisao" y={68} />
    </G>
  );
}
function Kasparov({ mood }: { mood: MentorMood }) {
  const h = '#2b2420';
  return (
    <G>
      <Shirt color="#b52a40" />
      <Path d="M44 80 L50 88 L56 80" stroke="#fff" strokeWidth={2.4} fill="none" />
      {/* orelhas e rosto quadrado, queixo largo */}
      <Ellipse cx={27} cy={58} rx={4.2} ry={6} fill={SKIN} stroke={I} strokeWidth={2.4} />
      <Ellipse cx={73} cy={58} rx={4.2} ry={6} fill={SKIN} stroke={I} strokeWidth={2.4} />
      <Path d="M28 46 Q28 32 50 32 Q72 32 72 46 L72 64 Q72 80 58 82 L42 82 Q28 80 28 64 Z" fill={SKIN} stroke={I} strokeWidth={W} strokeLinejoin="round" />
      <Path d="M40 78 Q50 82 60 78" stroke={SKIN_D} strokeWidth={2} fill="none" />
      {/* cabelão escuro, cheio e ondulado, com bico na testa */}
      <Path d="M24 52 Q18 24 40 20 Q50 14 62 19 Q84 24 76 52 Q74 40 68 38 Q62 33 56 38 L50 45 L44 38 Q38 33 32 38 Q26 42 24 52 Z" fill={h} stroke={I} strokeWidth={W} strokeLinejoin="round" />
      <Path d="M34 24 q5 -3 9 0 M52 21 q5 -3 9 0 M64 26 q4 0 6 3" stroke="#57493f" strokeWidth={1.6} fill="none" strokeLinecap="round" />
      {/* sobrancelhas grossas e olhar firme */}
      <Brows mood={mood} x1={41} x2={59} y={46} color={h} w={5} tilt={2.6} len={7} />
      <Eyes mood={mood} x1={41} x2={59} y={53} r={5.2} lid={0.18} />
      {/* nariz grande, a marca da caricatura */}
      <Path d="M51 52 Q48 62 44 65 Q47 69 52 67 Q55 69 57 66" stroke={I} strokeWidth={2.4} fill={SKIN_D} strokeLinecap="round" strokeLinejoin="round" />
      <Cheeks x1={33} x2={67} y={64} />
      <Mouth mood={mood} kind="firme" y={73} />
    </G>
  );
}
function Mequinho({ mood }: { mood: MentorMood }) {
  const h = '#3a2418';
  return (
    <G>
      {/* camisa verde de gola aberta, com detalhe amarelo */}
      <Shirt color="#2fa36b" />
      <Path d="M42 80 L50 90 L58 80" stroke="#ffd23c" strokeWidth={3.4} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      {/* rosto fino e comprido */}
      <Path d="M32 48 Q32 30 50 30 Q68 30 68 48 L67 66 Q65 82 50 83 Q35 82 33 66 Z" fill={SKIN} stroke={I} strokeWidth={W} strokeLinejoin="round" />
      {/* cabelo anos 70: "capacete" volumoso com franja reta e costeletas */}
      <Path d="M22 74 Q14 40 28 26 Q40 14 56 16 Q80 18 80 44 Q82 60 78 74 L70 74 L69 54 Q68 48 66 46 L34 46 Q32 48 31 54 L30 74 Z" fill={h} stroke={I} strokeWidth={W} strokeLinejoin="round" />
      <Path d="M34 46 L66 46" stroke={h} strokeWidth={2} />
      <Path d="M28 28 Q40 20 54 22 M60 20 Q70 24 74 32" stroke="#62402c" strokeWidth={1.8} fill="none" strokeLinecap="round" />
      <Brows mood={mood} x1={42} x2={58} y={50} color={h} w={3.4} tilt={0} len={5} />
      <Eyes mood={mood} x1={42} x2={58} y={57} r={4.8} />
      <Path d="M50 59 L48 67 Q50 69 53 67" stroke={I} strokeWidth={2.2} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <Cheeks x1={37} x2={63} y={67} />
      <Mouth mood={mood} kind="leve" y={73} />
    </G>
  );
}
function Magnus({ mood }: { mood: MentorMood }) {
  const h = '#a8743e';
  return (
    <G>
      {/* moletom com capuz e cordinhas */}
      <Path d="M18 88 Q50 72 82 88 L84 100 L16 100 Z" fill="#26324d" stroke={I} strokeWidth={W} strokeLinejoin="round" />
      <Path d="M24 86 Q34 76 40 86 M76 86 Q66 76 60 86" stroke="#3b4a6e" strokeWidth={3} fill="none" />
      <Path d="M44 84 L43 96 M56 84 L57 96" stroke="#fff8e6" strokeWidth={2} strokeLinecap="round" />
      {/* rosto comprido com queixo marcado */}
      <Ellipse cx={29} cy={58} rx={3.8} ry={5.6} fill={SKIN} stroke={I} strokeWidth={2.4} />
      <Ellipse cx={71} cy={58} rx={3.8} ry={5.6} fill={SKIN} stroke={I} strokeWidth={2.4} />
      <Path d="M30 48 Q30 30 50 30 Q70 30 70 48 L69 64 Q66 80 54 84 L46 84 Q34 80 31 64 Z" fill={SKIN} stroke={I} strokeWidth={W} strokeLinejoin="round" />
      {/* franja bagunçada caindo para o lado */}
      <Path d="M27 52 Q22 26 48 22 Q76 22 73 50 Q70 42 66 40 L62 46 L58 38 L53 45 L49 37 L44 44 L40 38 L36 45 L33 41 Q29 44 27 52 Z" fill={h} stroke={I} strokeWidth={W} strokeLinejoin="round" />
      <Path d="M36 28 Q46 24 56 26" stroke="#c9945a" strokeWidth={2} fill="none" strokeLinecap="round" />
      <Brows mood={mood} x1={41} x2={59} y={47} color="#7a5226" w={2.6} tilt={0.3} len={5} />
      {/* olhar tranquilo, meio fechado */}
      <Eyes mood={mood} x1={41} x2={59} y={54} r={5.2} lid={0.28} />
      <Path d="M50 56 L48 64 Q50 66 53 64" stroke={I} strokeWidth={2.2} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <Cheeks x1={35} x2={65} y={64} />
      <Mouth mood={mood} kind="ladinho" y={71} />
    </G>
  );
}
function Fischer({ mood }: { mood: MentorMood }) {
  const h = '#1e1a18';
  return (
    <G>
      {/* terno, camisa branca e gravata, anos 70 */}
      <Path d="M18 88 Q50 74 82 88 L84 100 L16 100 Z" fill="#2b3550" stroke={I} strokeWidth={W} strokeLinejoin="round" />
      <Path d="M40 84 L50 98 L60 84 Z" fill="#fff" stroke={I} strokeWidth={2} />
      <Path d="M47.5 85 L52.5 85 L51.5 98 L48.5 98 Z" fill="#c94a4a" stroke={I} strokeWidth={1.4} />
      {/* orelhas grandes e rosto bem comprido, testa alta */}
      <Ellipse cx={29} cy={60} rx={5.2} ry={7.5} fill={SKIN} stroke={I} strokeWidth={2.4} />
      <Ellipse cx={71} cy={60} rx={5.2} ry={7.5} fill={SKIN} stroke={I} strokeWidth={2.4} />
      <Path d="M32 46 Q32 28 50 28 Q68 28 68 46 L67 68 Q64 86 50 86 Q36 86 33 68 Z" fill={SKIN} stroke={I} strokeWidth={W} strokeLinejoin="round" />
      {/* topete alto penteado para trás, risca de lado */}
      <Path d="M30 46 Q24 14 52 12 Q78 14 70 44 Q68 32 60 28 Q50 25 42 27 Q34 32 30 46 Z" fill={h} stroke={I} strokeWidth={W} strokeLinejoin="round" />
      <Path d="M40 16 L44 27 M48 14 Q62 14 68 24 M50 19 Q60 19 65 27" stroke="#5a524c" strokeWidth={1.6} fill="none" strokeLinecap="round" />
      <Brows mood={mood} x1={42} x2={58} y={47} color={h} w={2.8} tilt={1} len={5} />
      <Eyes mood={mood} x1={42} x2={58} y={54} r={4.8} />
      {/* nariz comprido e reto */}
      <Path d="M50 55 L49 67 Q51 69 54 67" stroke={I} strokeWidth={2.2} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <Cheeks x1={37} x2={63} y={66} />
      <Mouth mood={mood} kind="reto" y={75} />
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
      <Circle cx={50} cy={56} r={33} fill={id === 'judit' ? '#4a1208' : '#fff8e6'} />
      <ClipPath id={`clip-${id}`}><Circle cx={50} cy={56} r={33} /></ClipPath>
      <G clipPath={`url(#clip-${id})`}>{id === 'judit' ? <FireBg /> : null}<G transform={id === 'judit' ? 'translate(50 66) scale(0.7) translate(-50 -56)' : 'translate(50 58) scale(0.9) translate(-50 -56)'}><Face mood={mood} /></G></G>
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
