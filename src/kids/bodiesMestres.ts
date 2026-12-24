// As outras quatro peças de cada conjunto de mestre (o cavalo e a peça especial ficam em bodies.ts), no mesmo tema do prêmio.
import { base, BISHOP, Bodies, circ, dot, GOLD, INK, KING, line, PAWN, QUEEN, rr, Shape, WHITE } from './bodyKit';

const HEAD = circ(50, 34, 20);
const LEAF = '#4fb868', WOOD = '#a8703e', STEEL = '#c7ced9', BONE = '#fff3d6', FLAME = '#ff8a3d';
const cape = (fill: string): Shape => ({ d: 'M22 46 C10 62 12 82 18 88 L82 88 C88 82 90 62 78 46 Z', fill });
const hem = (fill: string): Shape => ({ d: 'M24 78 Q50 86 76 78 L80 86 L20 86 Z', fill, sw: 3.5 });
const bolt = (x: number, y: number, k: number, fill: string, sw = 2.4): Shape => ({ d: `M${x + 3 * k} ${y - 10 * k} L${x - 6 * k} ${y + 2 * k} H${x - 0.5 * k} L${x - 3 * k} ${y + 10 * k} L${x + 6 * k} ${y - 2 * k} H${x + 0.5 * k} Z`, fill, sw });
const star = (x: number, y: number, r: number, fill: string, sw = 2.2): Shape => ({ d: Array.from({ length: 10 }, (_, i) => { const a = (i / 10) * Math.PI * 2 - Math.PI / 2, q = i % 2 ? r * 0.48 : r; return `${i ? 'L' : 'M'}${(x + Math.cos(a) * q).toFixed(1)} ${(y + Math.sin(a) * q).toFixed(1)}`; }).join(' ') + ' Z', fill, sw });
/** Asa de dragão dos dois lados. */
const wings = (fill: string): Shape[] => [{ d: 'M30 54 Q8 22 0 42 Q-3 56 4 70 Q8 60 14 70 Q20 62 30 72 Z', fill, sw: 3.2 }, { d: 'M70 54 Q92 22 100 42 Q103 56 96 70 Q92 60 86 70 Q80 62 70 72 Z', fill, sw: 3.2 }];

/** Judit: chaminha, fênix, rainha e rei dragão de fogo. */
export const juditMais: Bodies = {
  p: P => ({ shapes: [{ d: PAWN, fill: P.body }, { d: 'M52 -6 Q54 8 66 14 Q78 28 70 44 Q62 56 50 56 Q36 56 30 44 Q24 30 34 18 Q38 22 41 22 Q38 6 52 -6 Z', fill: P.body }, { d: 'M52 -6 Q54 8 66 14 Q69 18 71 22 Q62 24 58 18 Q54 26 48 20 Q44 27 38 24 Q35 26 31 25 Q32 21 34 18 Q38 22 41 22 Q38 6 52 -6 Z', fill: P.acc, sw: 2.6 },
    { d: 'M34 54 Q50 62 66 54 L70 66 L60 61 L50 69 L40 61 L30 66 Z', fill: P.scarf, sw: 2.8 }, base(P.shade)], fx: 50, fy: 38, es: 6.8, gap: 8.4, main: -1, deco: false }),
  b: P => ({ back: [{ d: 'M38 50 Q18 30 8 40 Q12 44 8 50 Q14 52 12 60 Q20 60 20 68 Q30 66 38 72 Z', fill: P.acc, sw: 3.2 }, { d: 'M62 50 Q82 30 92 40 Q88 44 92 50 Q86 52 88 60 Q80 60 80 68 Q70 66 62 72 Z', fill: P.acc, sw: 3.2 }],
    shapes: [{ d: BISHOP, fill: P.body }, { d: 'M50 18 Q36 8 40 -4 Q46 0 47 4 Q46 -4 53 -8 Q54 0 56 4 Q60 -2 64 0 Q64 10 50 18 Z', fill: P.acc, sw: 2.8 }, { d: 'M46 51 Q50 48 54 51 L50 59 Z', fill: GOLD, sw: 2.2 }, line('M42 66 q4 4 8 0 q4 4 8 0 M40 74 q5 4 10 0 q5 4 10 0', 2.2), base(P.shade)], fx: 50, fy: 41, es: 7, gap: 8.4, main: -1, deco: false }),
  q: P => ({ back: wings(P.acc), shapes: [{ d: QUEEN, fill: P.body }, { d: 'M20 86 L26 73 L32 81 L38 71 L44 81 L50 71 L56 81 L62 71 L68 81 L74 73 L80 86 Z', fill: P.dress, sw: 3 }, { d: 'M35 27 L22 6 L42 20 Z M65 27 L78 6 L58 20 Z', fill: BONE, sw: 2.8 },
    { d: 'M36 29 Q32 16 39 10 Q42 18 45 18 Q44 4 51 -4 Q56 6 56 18 Q59 16 61 10 Q68 18 64 29 Q50 34 36 29 Z', fill: FLAME, sw: 2.8 }, dot(50, 24, 3.2, GOLD, 2)], fx: 50, fy: 42, es: 6.6, gap: 8, arms: [38, 62, 62, 62], main: -1, deco: false }),
  k: P => ({ back: [...wings(P.cape)], shapes: [{ d: KING, fill: P.body }, { d: 'M36 62 Q50 56 64 62 L62 85 H38 Z', fill: P.shade, sw: 2.6 }, line('M39 69 H61 M39 77 H61', 2.2), { d: 'M30 34 Q10 26 14 4 Q22 18 38 24 Z M70 34 Q90 26 86 4 Q78 18 62 24 Z', fill: BONE, sw: 3 },
    { d: 'M32 34 L33 18 L41 25 L50 9 L59 25 L67 18 L68 34 Q50 39 32 34 Z', fill: GOLD }, { d: 'M50 12 Q42 4 50 -8 Q58 4 50 12 Z', fill: FLAME, sw: 2.6 }, dot(50, 29, 3, P.cape, 2)], fx: 50, fy: 48, es: 6.8, gap: 9, plain: true, main: -1, deco: false }),
};

/** Kasparov: guarda do raio, torre com para-raios, mago do trovão e rainha da nuvem. */
export const kasparovMais: Bodies = {
  p: P => ({ shapes: [{ d: PAWN, fill: P.body }, { d: HEAD, fill: P.body }, { d: 'M29 32 Q28 9 50 9 Q72 9 71 32 L63 25 H37 Z', fill: P.acc, sw: 3.2 }, { d: 'M46 11 L50 -6 L54 11 Z', fill: P.cape, sw: 2.8 }, bolt(50, 70, 0.9, P.acc), base(P.shade)], fx: 50, fy: 37, es: 6.8, gap: 8.4, main: -1, top: [50, -4] }),
  r: P => ({ shapes: [line('M50 24 V2', 3.4), dot(50, 0, 5, P.acc, 2.8), line('M42 11 H58 M44 16 H56', 2.8), { d: 'M28 83 L31 34 H69 L72 83 Z', fill: P.body }, { d: 'M23 20 H34 V27 H45 V20 H55 V27 H66 V20 H77 V36 H23 Z', fill: P.acc }, bolt(50, 74, 0.9, P.acc), bolt(18, 12, 0.7, '#fff7c2', 2), bolt(82, 12, 0.7, '#fff7c2', 2), base(P.shade)], fx: 50, fy: 50, es: 6.8, gap: 8.5, main: -1, top: [50, -4] }),
  b: P => ({ back: [{ d: 'M36 58 Q22 66 24 86 H76 Q78 66 64 58 Z', fill: P.cape, sw: 3.2 }], shapes: [{ d: BISHOP, fill: P.body }, { d: 'M34 33 L41 26 L46 32 L50 25 L54 32 L59 26 L66 33 Q64 20 50 10 Q36 20 34 33 Z', fill: P.acc, sw: 2.8 }, bolt(52, 3, 0.95, '#fff7c2'), bolt(50, 72, 0.75, P.acc, 2), base(P.shade)], fx: 50, fy: 44, es: 7, gap: 8.5, main: -1, top: [52, -6] }),
  q: P => ({ back: [dot(30, 34, 11, '#aebcf0', 3.2), dot(70, 34, 11, '#aebcf0', 3.2), dot(24, 49, 9, '#aebcf0', 3.2), dot(76, 49, 9, '#aebcf0', 3.2)], shapes: [{ d: QUEEN, fill: P.body }, { d: 'M20 86 L25 74 L33 80 L39 71 L47 80 L53 71 L61 80 L67 72 L75 79 L80 86 Z', fill: P.dress, sw: 3 }, { d: 'M38 58 Q50 64 62 58 L60 63 Q50 69 40 63 Z', fill: P.acc, sw: 2.8 },
    { d: 'M32 28 L30 10 L39 18 L42 4 L48 15 L54 -4 L56 14 L63 5 L62 18 L70 11 L68 28 Q50 34 32 28 Z', fill: P.acc, sw: 3.2 }, dot(50, 24, 3, P.cape, 2)], fx: 50, fy: 42, es: 6.6, gap: 8, arms: [38, 62, 62, 62], main: -1, top: [54, -4] }),
};

/** Mequinho: torre de bambu, tucano, rainha arara e rei capivara. */
export const mequinhoMais: Bodies = {
  r: P => ({ shapes: [{ d: rr(25, 20, 16, 64, 5), fill: P.body }, { d: rr(59, 20, 16, 64, 5), fill: P.body }, { d: rr(41, 12, 18, 72, 5), fill: P.body }, { d: rr(23, 36, 54, 32, 6), fill: P.body }, line('M25 30 H41 M59 30 H75 M41 24 H59 M25 76 H41 M59 76 H75 M41 74 H59', 2.6),
    { d: 'M30 20 Q18 14 16 2 Q30 2 33 18 Z M50 12 Q46 0 54 -7 Q62 2 52 12 Z M68 20 Q72 4 86 4 Q84 16 70 20 Z', fill: LEAF, sw: 2.8 }, { d: 'M23 60 Q36 70 50 64 Q64 70 77 60 L77 66 Q64 76 50 70 Q36 76 23 66 Z', fill: P.scarf, sw: 2.4 }, base(P.shade)], fx: 50, fy: 48, es: 6.8, gap: 8.5, main: -1, top: [50, 0] }),
  b: P => ({ back: [{ d: 'M36 50 Q20 60 28 82 L42 74 Z M64 50 Q80 60 72 82 L58 74 Z', fill: P.shade, sw: 3 }], shapes: [{ d: BISHOP, fill: P.body }, { d: 'M50 14 Q38 4 40 -6 Q48 -2 50 4 Q54 -4 61 -4 Q62 6 50 14 Z', fill: P.scarf, sw: 2.8 }, { d: 'M37 62 Q50 56 63 62 L65 82 H35 Z', fill: P.acc, sw: 2.6 },
    { d: 'M38 49 Q50 42 62 49 Q64 66 50 77 Q36 66 38 49 Z', fill: FLAME, sw: 3 }, { d: 'M44 70 Q50 66 56 70 Q54 74 50 77 Q46 74 44 70 Z', fill: INK, sw: 1.6 }, base(P.shade)], fx: 50, fy: 39, es: 7, gap: 8.4, main: -1, mouth: INK, top: [50, -6] }),
  q: P => ({ back: [{ d: 'M34 54 Q12 56 10 84 Q22 80 26 88 L40 76 Z', fill: '#4f86ff', sw: 3.2 }, { d: 'M66 54 Q88 56 90 84 Q78 80 74 88 L60 76 Z', fill: '#4f86ff', sw: 3.2 }], shapes: [
    ...([[-34, '#4f86ff'], [-17, GOLD], [34, '#4f86ff'], [17, GOLD], [0, '#ff5a4d']] as [number, string][]).map(([a, c]): Shape => ({ d: 'M50 30 Q42 12 50 -7 Q58 12 50 30 Z', fill: c, sw: 2.6, t: `rotate(${a} 50 34)` })),
    { d: QUEEN, fill: P.body }, hem(P.dress), { d: 'M28 80 l5 -7 l5 9 l5 -8 l7 9 l7 -9 l5 8 l5 -9 l5 7 L78 86 H22 Z', fill: P.acc, sw: 2.6 }, { d: 'M33 30 Q50 21 67 30 L66 35 Q50 27 34 35 Z', fill: GOLD, sw: 2.6 }, dot(50, 28, 2.8, '#ff5a4d', 1.8), { d: 'M44 49 Q50 45 56 49 Q56 58 50 61 Q48 56 44 49 Z', fill: INK, sw: 1.6 }], fx: 50, fy: 41, es: 6.6, gap: 8, arms: [38, 62, 62, 62], plain: true, main: -1, top: [50, -6] }),
  k: P => ({ back: [cape(P.cape)], shapes: [dot(29, 30, 7, P.body, 3.4), dot(71, 30, 7, P.body, 3.4), { d: 'M50 26 C80 26 84 60 72 76 L74 86 L26 86 L28 76 C16 60 20 26 50 26 Z', fill: P.body }, { d: 'M34 86 L70 60 L76 68 L50 86 Z', fill: P.acc, sw: 2.6 }, { d: 'M34 86 L73 64 L76 68 L50 86 Z', fill: LEAF, sw: 0 }, { d: rr(37, 50, 26, 17, 8), fill: '#c98f5a', sw: 2.8 }, dot(45, 55, 1.7, INK, 0), dot(55, 55, 1.7, INK, 0),
    { d: 'M31 33 L30 17 L40 24 L45 12 L50 20 L55 12 L60 24 L70 17 L69 33 Q50 27 31 33 Z', fill: GOLD, sw: 3.2 }, dot(50, 7, 8, '#ff9a3d', 3), { d: 'M50 0 Q56 -8 62 -4 Q58 2 50 0 Z', fill: LEAF, sw: 2 }], fx: 50, fy: 45, es: 6.4, gap: 10.5, plain: true, main: -1, mouth: INK, top: [50, -2] }),
};

/** Magnus: viking de escudo, torre de madeira com neve, druida barbudo e rei viking. */
export const magnusMais: Bodies = {
  p: P => ({ shapes: [{ d: PAWN, fill: P.body }, { d: HEAD, fill: P.body }, { d: 'M31 20 Q18 18 16 4 Q26 12 36 13 Z M69 20 Q82 18 84 4 Q74 12 64 13 Z', fill: BONE, sw: 2.8 }, { d: 'M29 30 Q28 8 50 8 Q72 8 71 30 Q50 24 29 30 Z', fill: STEEL, sw: 3.2 }, { d: 'M46 8 H54 V29 H46 Z', fill: P.acc, sw: 2.2 }, base(P.shade), dot(76, 72, 13, P.cape, 3.2), dot(76, 72, 4.5, STEEL, 2.4), line('M76 60 V67 M76 77 V84 M64 72 H71 M81 72 H88', 2.4)],
    fx: 50, fy: 38, es: 6.6, gap: 8.2, arms: [31, 68, 66, 68], main: -1, top: [50, 6] }),
  r: P => ({ shapes: [{ d: 'M28 83 L31 34 H69 L72 83 Z', fill: P.body }, line('M39 62 V82 M61 62 V82 M31 66 H39 M61 66 H70', 2.2), { d: 'M22 18 H34 V26 H45 V18 H55 V26 H66 V18 H78 V36 H22 Z', fill: WOOD }, { d: 'M20 20 Q20 11 28 13 Q36 10 36 19 Q30 26 26 21 Q22 25 20 20 Z M43 19 Q44 11 50 12 Q57 11 57 19 Q50 25 43 19 Z M64 19 Q64 10 72 13 Q80 11 80 20 Q78 25 74 21 Q70 26 64 19 Z', fill: WHITE, sw: 2.4 },
    dot(50, 75, 9, P.cape, 2.8), dot(50, 75, 3.2, STEEL, 2), line('M50 66 V71 M50 79 V84 M41 75 H46 M54 75 H59', 2), base(P.shade)], fx: 50, fy: 49, es: 6.8, gap: 8.5, main: -1, top: [50, 12] }),
  b: P => ({ back: [{ d: 'M82 8 L88 10 L82 88 L76 88 Z', fill: WOOD, sw: 2.8 }, dot(85, 6, 6.5, P.acc, 2.8)], shapes: [{ d: BISHOP, fill: P.body }, { d: 'M50 6 Q74 20 71 44 L64 36 Q60 24 50 24 Q40 24 36 36 L29 44 Q26 20 50 6 Z', fill: P.acc, sw: 3.2 }, { d: 'M34 50 Q34 74 50 82 Q66 74 66 50 Q58 57 50 56 Q42 57 34 50 Z', fill: '#eef3f7', sw: 2.8 }, line('M44 66 Q46 72 50 76 M56 66 Q54 70 52 73', 2), base(P.shade)],
    fx: 50, fy: 44, es: 6.6, gap: 8, arms: [35, 68, 72, 64], main: -1, mouth: INK, top: [50, 4] }),
  k: P => ({ back: [cape(P.cape)], shapes: [{ d: KING, fill: P.body }, { d: 'M20 62 Q24 54 30 58 Q36 52 42 58 Q50 54 58 58 Q64 52 70 58 Q76 54 80 62 Q78 72 70 70 Q60 76 50 72 Q40 76 30 70 Q22 72 20 62 Z', fill: '#cdb593', sw: 2.8 }, { d: 'M27 48 Q27 72 42 76 L50 86 L58 76 Q73 72 73 48 Q64 57 50 56 Q36 57 27 48 Z', fill: '#e8a24a', sw: 3 }, { d: 'M45 74 H55 V79 H45 Z', fill: STEEL, sw: 2.2 },
    { d: 'M30 24 Q12 20 12 0 Q22 12 36 14 Z M70 24 Q88 20 88 0 Q78 12 64 14 Z', fill: BONE, sw: 3 }, { d: 'M28 34 Q28 6 50 6 Q72 6 72 34 Q50 28 28 34 Z', fill: STEEL }, { d: 'M28 34 L30 21 L38 27 L44 17 L50 25 L56 17 L62 27 L70 21 L72 34 Q50 28 28 34 Z', fill: GOLD, sw: 2.8 }, dot(50, 28, 2.6, P.acc, 1.8)], fx: 50, fy: 46, es: 6.6, gap: 9, plain: true, main: -1, mouth: INK, top: [50, 4] }),
};

/** Fischer: estrelinha, arranha-céu iluminado, cometa e rei das estrelas. */
export const fischerMais: Bodies = {
  p: P => ({ shapes: [{ d: PAWN, fill: P.body }, { d: 'M50 -1 Q53 -1 55 4 L60 16 L74 17 Q80 19 76 24 L66 33 L70 47 Q70 54 63 51 L50 47 L37 51 Q30 54 30 47 L34 33 L24 24 Q20 19 26 17 L40 16 L45 4 Q47 -1 50 -1 Z', fill: P.acc, sw: 3.6 }, { d: circ(50, 32, 16), fill: P.body, sw: 2.6 }, { d: 'M36 54 Q50 62 64 54 L64 60 Q50 68 36 60 Z', fill: P.scarf, sw: 2.8 }, base(P.shade)], fx: 50, fy: 30, es: 6.2, gap: 7.2, main: -1, top: [50, -2] }),
  r: P => ({ shapes: [line('M50 16 V-6', 3), dot(50, -4, 3, P.scarf, 2), { d: 'M27 83 V34 H73 V83 Z', fill: P.body }, { d: 'M23 36 V22 H34 V28 H42 V14 H58 V28 H66 V22 H77 V36 Z', fill: P.body }, ...[[31, 66], [31, 75], [63, 66], [63, 75], [47, 20]].map(([x, y], i): Shape => ({ d: `M${x} ${y} h6 v6 h-6 Z`, fill: i % 3 === 1 ? '#8fb8ff' : '#ffe38a', sw: 2 })), { d: 'M44 83 V72 H56 V83 Z', fill: P.scarf, sw: 2.6 }, base(P.shade)], fx: 50, fy: 49, es: 6.8, gap: 8.5, main: -1, top: [50, -4] }),
  b: P => ({ back: [{ d: 'M46 14 Q66 -8 98 -4 Q86 2 88 8 Q78 8 78 16 Q70 16 66 26 Z', fill: P.acc, sw: 3 }, { d: 'M52 14 Q66 0 82 1 Q72 8 64 20 Z', fill: '#fff3c4', sw: 0 }], shapes: [{ d: BISHOP, fill: P.body }, star(50, 9, 10, P.acc, 2.8), star(44, 70, 4, P.acc, 1.6), star(57, 76, 3.4, P.acc, 1.6), base(P.shade)], fx: 50, fy: 44, es: 7, gap: 8.5, main: -1, top: [50, 0] }),
  k: P => ({ back: [cape(P.cape), star(18, 72, 4.5, WHITE, 0), star(82, 72, 4.5, WHITE, 0)], shapes: [{ d: KING, fill: P.body }, { d: 'M26 60 Q50 72 74 60 L74 67 Q50 79 26 67 Z', fill: WHITE, sw: 3 }, star(50, 74, 8.5, P.acc, 2.4), { d: 'M28 35 L29 18 L39 25 L50 14 L61 25 L71 18 L72 35 Q50 41 28 35 Z', fill: P.acc }, star(29, 14, 6, WHITE, 2.2), star(71, 14, 6, WHITE, 2.2), star(50, 6, 9.5, WHITE, 2.6), dot(39, 31, 2.4, '#ff6b6b', 1.8), dot(61, 31, 2.4, '#7cc8ff', 1.8)], fx: 50, fy: 48, es: 6.6, gap: 9, plain: true, main: -1, top: [50, -3] }),
};
