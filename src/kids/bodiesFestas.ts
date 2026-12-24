// Corpos dos conjuntos dos eventos da época (season.ts): Natal, praia, Páscoa, festa junina, brinquedos e folclore.
// Mesmas regras de bodies.ts: cada peça continua fácil de reconhecer e usa a cor do time (`P.body`) no corpo.
import { base, BISHOP, Bodies, CARROT, circ, dot, ell, GLASS, GOLD, INK, KING, KNIGHT, line, PAWN, QUEEN, rr, Shape, WHITE } from './bodyKit';

const RED = '#e5483b', GREEN = '#3f9d57', LEAF = '#5fbf6a', WOOD = '#a8703e', STRAW = '#f0c764', PINK = '#ff9ac0', SKY = '#7cc8ff', LILAC = '#b79cf0', FLAME = '#ff8a3d';
const head: Shape['d'] = circ(50, 34, 20);
/** Coroinha dourada (rainha e rei continuam reconhecíveis debaixo de qualquer chapéu). */
const crown = (y: number, w = 11): Shape => ({ d: `M${50 - w} ${y} L${50 - w + 1} ${y - 9} L${50 - w / 2} ${y - 4} L50 ${y - 12} L${50 + w / 2} ${y - 4} L${50 + w - 1} ${y - 9} L${50 + w} ${y} Q50 ${y + 3} ${50 - w} ${y} Z`, fill: GOLD, sw: 2.6 });
/** Barra do vestido. */
const hem = (fill: string): Shape => ({ d: 'M24 78 Q50 86 76 78 L80 86 L20 86 Z', fill, sw: 3.5 });
const cape = (fill: string): Shape => ({ d: 'M22 46 C10 62 12 82 18 88 L82 88 C88 82 90 62 78 46 Z', fill });

// ---------------------------------------------------------------- Natal: duende, chaminé, pinheiro, rena, Mamãe Noel e Papai Noel.
export const natal: Bodies = {
  p: P => ({ shapes: [
    { d: 'M32 38 L16 28 L31 48 Z', fill: P.body, sw: 3 }, { d: 'M68 38 L84 28 L69 48 Z', fill: P.body, sw: 3 },
    { d: PAWN, fill: P.scarf }, { d: head, fill: P.body },
    { d: 'M31 54 L38 65 L44 57 L50 67 L56 57 L62 65 L69 54 Q50 62 31 54 Z', fill: P.acc, sw: 2.8 },
    { d: 'M28 27 Q32 2 60 -4 Q58 8 72 27 Q50 17 28 27 Z', fill: GREEN, sw: 3.4 }, { d: 'M27 28 Q50 17 73 28 L72 34 Q50 24 28 34 Z', fill: WHITE, sw: 2.6 }, dot(61, -3, 4, GOLD, 2.4),
    base(P.body)], fx: 50, fy: 39, es: 6.6, gap: 8, main: -1, top: [60, -6] }),
  r: P => ({ back: [{ d: rr(56, 2, 18, 18, 2), fill: GREEN, sw: 3 }, { d: 'M64 2 H68 V20 H64 Z', fill: GOLD, sw: 1.8 }, { d: 'M66 2 Q56 -8 56 0 Q58 4 66 2 Q74 4 76 0 Q76 -8 66 2 Z', fill: GOLD, sw: 2 }],
    shapes: [{ d: 'M29 83 L31 32 H69 L71 83 Z', fill: P.body }, line('M31 68 H42 M58 68 H70 M34 76 H44 M60 76 H69 M37 68 V76 M64 68 V76', 2),
      { d: 'M23 20 H35 V26 H45 V20 H55 V26 H65 V20 H77 V36 H23 Z', fill: P.acc },
      { d: 'M21 22 Q20 12 30 14 Q35 10 38 16 Q38 24 35 24 Q32 32 28 25 Q22 28 21 22 Z M43 20 Q43 12 50 13 Q57 12 57 20 Q55 27 50 24 Q45 27 43 20 Z M62 17 Q65 10 70 14 Q80 12 79 22 Q78 28 72 25 Q68 32 65 24 Q61 24 62 17 Z', fill: WHITE, sw: 2.6 },
      base(P.shade)], fx: 50, fy: 50, es: 6.8, gap: 8.5, main: -1, top: [50, 12] }),
  b: P => ({ shapes: [{ d: 'M43 66 H57 V84 H43 Z', fill: WOOD, sw: 3 },
    { d: 'M50 4 L63 24 H58 L70 44 H65 L78 72 Q50 80 22 72 L35 44 H30 L42 24 H37 Z', fill: P.body },
    line('M34 66 Q50 72 69 60 M42 26 Q50 30 58 25', 2.4), dot(33, 66, 3.4, RED, 2), dot(50, 70, 3.4, GOLD, 2), dot(66, 63, 3.4, SKY, 2), dot(44, 25, 2.6, GOLD, 1.8), dot(57, 24, 2.6, RED, 1.8),
    { d: 'M50 -7 L53 0 L60 1 L55 6 L56.5 13 L50 9.5 L43.5 13 L45 6 L40 1 L47 0 Z', fill: GOLD, sw: 2.4 }, base(P.shade)],
    fx: 50, fy: 45, es: 6.6, gap: 8, arms: [30, 66, 70, 66], main: -1, top: [50, -7] }),
  n: P => ({ back: [{ d: 'M46 18 Q34 10 34 -4 Q38 -6 40 -1 L41 4 Q42 -6 47 -6 Q50 -4 47 4 Q48 10 52 14 Z', fill: WOOD, sw: 2.8 }, { d: 'M58 16 Q60 2 68 -5 Q73 -5 71 1 L69 5 Q76 -1 80 2 Q80 7 73 9 Q68 12 66 18 Z', fill: WOOD, sw: 2.8 }],
    shapes: [{ d: KNIGHT, fill: P.body }, { d: 'M66 20 Q80 14 82 24 Q78 30 70 28 Z', fill: P.body, sw: 3 },
      { d: 'M32 62 Q52 72 74 60 L73 68 Q54 78 32 70 Z', fill: P.acc, sw: 3 }, dot(44, 73, 3.4, GOLD, 2), dot(56, 74, 3.4, GOLD, 2), dot(66, 71, 3.4, GOLD, 2),
      dot(22, 44, 6, '#ff3b3b', 2.6), dot(20.5, 42, 1.4, WHITE, 0), base(P.shade)], fx: 47, fy: 33, es: 6.4, gap: 6.6, main: -1, top: [56, 10] }),
  q: P => ({ back: [...[[28, 40], [72, 40], [25, 51], [75, 51]].map(([x, y]) => dot(x, y, 8, '#f3f6fa', 3))],
    shapes: [{ d: QUEEN, fill: P.body }, { d: 'M22 76 Q50 86 78 76 L80 86 L20 86 Z', fill: P.dress, sw: 3.5 }, { d: 'M20 83 Q50 92 80 83 L81 89 Q50 97 19 89 Z', fill: WHITE, sw: 2.6 },
      { d: 'M38 58 Q50 64 62 58 L61 65 Q50 71 39 65 Z', fill: WHITE, sw: 2.8 },
      { d: 'M31 26 Q32 4 54 0 Q76 0 80 18 Q70 10 68 26 Z', fill: RED }, { d: rr(28, 22, 44, 9, 4.5), fill: WHITE, sw: 3 }, dot(80, 20, 5, WHITE, 2.8), crown(24, 10)],
    fx: 50, fy: 42, es: 6.6, gap: 8, arms: [38, 64, 62, 64], main: -1, top: [54, -2] }),
  k: P => ({ back: [cape(P.cape)], shapes: [{ d: KING, fill: P.body }, { d: 'M25 74 Q50 82 75 74 L75 81 Q50 88 25 81 Z', fill: INK, sw: 2.4 }, { d: rr(43, 76, 14, 10, 2), fill: GOLD, sw: 2.6 },
      { d: 'M25 48 Q24 76 50 79 Q76 76 75 48 Q68 56 50 55 Q32 56 25 48 Z', fill: '#f7fbff', sw: 3 }, line('M36 64 Q40 70 44 66 M56 66 Q60 70 64 64', 2),
      { d: 'M29 28 Q32 2 56 -4 Q80 0 84 20 Q74 12 71 28 Z', fill: RED }, { d: rr(25, 25, 50, 10, 5), fill: WHITE, sw: 3 }, dot(84, 22, 5.5, WHITE, 3), crown(28, 12)],
    fx: 50, fy: 46, es: 6.6, gap: 9, plain: true, main: -1, mouth: INK, top: [56, -6] }),
};

// ---------------------------------------------------------------- Férias: banhista de boia, castelo de areia, sorvete, cavalo surfista, sereia e rei abacaxi.
export const ferias: Bodies = {
  p: P => ({ shapes: [{ d: PAWN, fill: P.body }, { d: head, fill: P.body }, { d: rr(72, 8, 7, 32, 3.5), fill: P.acc, sw: 2.6 },
    { d: 'M29 26 Q50 32 71 26 L71 21 Q50 27 29 21 Z', fill: INK, sw: 1.6 }, { d: rr(33, 12, 34, 14, 6), fill: P.acc, sw: 2.8 }, { d: rr(37, 15, 26, 8, 4), fill: GLASS, sw: 2 },
    base(P.shade), { d: ell(50, 73, 34, 10), fill: RED, sw: 3.2 }, { d: 'M22 68 Q26 65 31 64.5 L33 81.5 Q27 81 22 78 Z M78 68 Q74 65 69 64.5 L67 81.5 Q73 81 78 78 Z M45 63.2 H55 V83 H45 Z', fill: WHITE, sw: 2.2 }],
    fx: 50, fy: 39, es: 6.6, gap: 8.2, arms: [32, 58, 68, 58], main: -1, top: [50, 12] }),
  r: P => ({ shapes: [line('M50 24 V-4', 3), { d: 'M50 -4 L66 2 L50 8 Z', fill: RED, sw: 2.6 }, { d: 'M27 83 L31 34 H69 L73 83 Z', fill: P.body },
    { d: 'M23 18 H34 V25 H45 V18 H55 V25 H66 V18 H77 V34 Q50 39 23 34 Z', fill: P.body }, { d: 'M43 83 V74 Q50 66 57 74 V83 Z', fill: P.shade, sw: 3 },
    { d: 'M29 68 l3 -6 l3 6 l-6 -3.5 h7 Z', fill: CARROT, sw: 1.6 }, dot(66, 68, 3.4, PINK, 2), dot(28, 27, 1.2, INK, 0), dot(71, 28, 1.2, INK, 0), dot(38, 74, 1.2, INK, 0), dot(64, 76, 1.2, INK, 0), base(P.shade),
    { d: 'M20 95 V86 Q26 78 32 86 Q38 78 44 86 Q50 78 56 86 Q62 78 68 86 Q74 78 80 86 V95 Z', fill: '#4fc6e0', sw: 2.6 }],
    fx: 50, fy: 50, es: 6.8, gap: 8.5, main: -1, top: [50, -4] }),
  b: P => ({ shapes: [{ d: 'M31 60 H69 L61 86 H39 Z', fill: '#e6ad62' }, line('M38 62 L46 84 M50 62 L57 82 M62 62 L54 84 M50 62 L43 82', 2),
    { d: 'M52 2 Q50 12 60 17 Q68 22 63 30 Q74 36 68 47 Q78 54 70 63 Q50 72 30 63 Q22 54 32 47 Q26 36 37 30 Q32 22 40 16 Q48 12 52 2 Z', fill: P.body },
    line('M38 30 Q50 35 62 30', 2.4), { d: 'M64 14 L78 0 L82 4 L68 19 Z', fill: WOOD, sw: 2.6 }, dot(50, 5, 5.5, '#ff4d5e', 2.8), dot(36, 58, 1.8, RED, 0), dot(64, 59, 1.8, '#4fc6e0', 0), dot(50, 64, 1.8, GOLD, 0), dot(43, 24, 1.8, '#4fc6e0', 0), dot(57, 23, 1.8, RED, 0), base(P.shade)],
    fx: 50, fy: 44, es: 6.6, gap: 8, arms: [33, 60, 67, 60], main: -1, top: [50, 0] }),
  n: P => ({ back: [{ d: ell(80, 44, 11, 46), fill: P.acc, sw: 3.6, t: 'rotate(10 80 44)' }, { d: 'M79 2 L85 4 L79 86 L73 84 Z', fill: WHITE, sw: 1.8 }],
    shapes: [{ d: KNIGHT, fill: P.body }, { d: 'M44 16 L41 4 L53 12 Z', fill: P.body }, { d: 'M52 12 Q62 -2 72 8 Q66 8 66 14 Q80 10 80 22 Q72 20 72 27 Q82 30 76 40 Q70 34 68 30 Q62 18 52 12 Z', fill: '#4fc6e0', sw: 3 },
      ...[[34, 62, PINK], [42, 67, GOLD], [51, 69, RED], [60, 68, GOLD], [69, 64, PINK]].map(([x, y, c]) => dot(+x, +y, 5, c as string, 2.2)), dot(25.5, 44, 1.6, INK, 1), base(P.shade)],
    fx: 46, fy: 33, es: 6.4, gap: 6.5, main: -1, top: [50, 4] }),
  q: P => ({ back: [{ d: 'M34 26 Q14 40 20 72 Q28 70 28 62 Q34 70 36 60 L64 60 Q66 70 72 62 Q72 70 80 72 Q86 40 66 26 Z', fill: '#ff7a5c' }],
    shapes: [{ d: 'M50 24 C68 26 72 44 62 58 C70 66 72 74 66 80 L34 80 C28 74 30 66 38 58 C28 44 32 26 50 24 Z', fill: P.body },
      { d: 'M36 66 Q50 72 64 66 Q72 74 62 82 L82 80 Q80 94 62 93 L50 88 L38 93 Q20 94 18 80 L38 82 Q28 74 36 66 Z', fill: P.dress, sw: 3.4 }, line('M42 74 q4 4 8 0 q4 4 8 0 M46 81 q4 4 8 0', 2),
      { d: 'M32 27 L34 12 L41 20 L44 6 L50 16 L56 6 L59 20 L66 12 L68 27 Q50 33 32 27 Z', fill: '#ff8fa3', sw: 3 }, { d: 'M50 12 L52.6 18 L59 18.6 L54 23 L55.6 29 L50 25.8 L44.4 29 L46 23 L41 18.6 L47.4 18 Z', fill: GOLD, sw: 2.2 }],
    fx: 50, fy: 42, es: 6.6, gap: 8, arms: [38, 62, 62, 62], main: -1, top: [50, 4] }),
  k: P => ({ shapes: [{ d: 'M50 22 L38 -4 L34 14 L22 4 L28 22 L16 20 L32 34 H68 L84 20 L72 22 L78 4 L66 14 L62 -4 Z', fill: LEAF, sw: 3.2 }, line('M50 24 V-2 M40 26 L36 10 M60 26 L64 10', 2.2),
    { d: KING, fill: P.body }, line('M26 62 L46 86 M34 60 L58 86 M50 66 L68 84 M74 62 L54 86 M66 60 L42 86 M50 66 L32 84', 2), { d: 'M29 33 Q50 24 71 33 L71 40 Q50 31 29 40 Z', fill: GOLD, sw: 2.8 }, dot(50, 32, 3, RED, 2), dot(36, 34, 2.2, '#4fc6e0', 1.6), dot(64, 34, 2.2, '#4fc6e0', 1.6)],
    fx: 50, fy: 49, es: 6.8, gap: 9, plain: true, main: -1, top: [50, -4] }),
};

// ---------------------------------------------------------------- Páscoa: pintinho no ovo, cesta de ovos, ovo pintado, coelho, rainha das flores e rei de chocolate.
export const pascoa: Bodies = {
  p: P => ({ shapes: [{ d: PAWN, fill: P.body }, { d: circ(50, 36, 20), fill: P.body },
    { d: 'M32 24 Q34 4 50 4 Q66 4 68 24 L62 18 L56 26 L50 18 L44 26 L38 18 Z', fill: P.dress, sw: 3.2 }, dot(42, 12, 2, P.acc, 0), dot(56, 11, 2.4, P.acc, 0),
    { d: 'M26 88 V68 L33 76 L41 66 L50 76 L59 66 L67 76 L74 68 V88 Q50 97 26 88 Z', fill: P.dress, sw: 3.4 }, dot(38, 84, 3, P.acc, 0), dot(52, 86, 2.6, P.acc, 0), dot(64, 83, 3, P.acc, 0),
    { d: 'M44 43 Q50 40 56 43 L50 49 Z', fill: CARROT, sw: 2 }], fx: 50, fy: 35, es: 6.8, gap: 9, arms: [31, 64, 69, 64], main: -1, top: [50, 4] }),
  r: P => ({ back: [{ d: 'M27 44 Q24 -4 50 -4 Q76 -4 73 44 L66 44 Q68 4 50 4 Q32 4 34 44 Z', fill: P.acc, sw: 3.2 }],
    shapes: [{ d: ell(32, 34, 8, 11), fill: P.acc, sw: 3 }, { d: ell(50, 30, 8.5, 12), fill: P.dress, sw: 3 }, { d: ell(68, 34, 8, 11), fill: LILAC, sw: 3 }, line('M26 33 l4 -3 l4 3 l4 -3 M44 29 h12 M63 34 l4 3 l5 -4', 2),
      { d: 'M27 83 L23 44 H77 L73 83 Z', fill: P.body }, { d: rr(20, 39, 60, 9, 4.5), fill: P.shade, sw: 3 }, line('M27 74 H40 M60 74 H74 M28 79 H38 M62 79 H72 M34 70 V82 M66 70 V82', 2), base(P.shade)],
    fx: 50, fy: 59, es: 6.6, gap: 8.5, arms: [27, 68, 73, 68], main: -1, top: [50, -4] }),
  b: P => ({ shapes: [{ d: 'M50 1 C68 5 77 40 73 58 C70 80 30 80 27 58 C23 40 32 5 50 1 Z', fill: P.body },
    { d: 'M34.5 21 L40 15 L45 21 L50 15 L55 21 L60 15 L65.5 21 L67.5 27 L60 23 L55 29 L50 23 L45 29 L40 23 L32.5 27 Z', fill: P.acc, sw: 2.2 }, { d: 'M27.5 62 Q50 72 72.5 62 L70 69 Q50 79 30 69 Z', fill: P.dress, sw: 2.6 },
    dot(50, 9, 2.6, LILAC, 0), dot(36, 67, 1.8, P.acc, 0), dot(50, 70.5, 1.8, P.acc, 0), dot(64, 67, 1.8, P.acc, 0), base(P.shade)],
    fx: 50, fy: 44, es: 7, gap: 8.6, arms: [30, 66, 70, 66], main: -1, top: [50, 1] }),
  n: P => ({ back: [dot(78, 76, 9, WHITE, 3.2)], shapes: [
    { d: 'M42 22 Q26 -2 36 -8 Q48 -8 50 18 Z', fill: P.body }, { d: 'M42 15 Q34 0 39 -3 Q45 -1 46 14 Z', fill: PINK, sw: 0 }, { d: 'M54 18 Q56 -8 68 -7 Q78 0 62 24 Z', fill: P.body }, { d: 'M58 15 Q60 -2 67 -2 Q71 3 61 18 Z', fill: PINK, sw: 0 },
    { d: 'M29 83 C29 66 38 58 50 58 C64 58 73 66 71 83 Z', fill: P.body }, { d: 'M42 83 Q42 66 50 66 Q58 66 58 83 Z', fill: P.dress, sw: 0 }, { d: circ(50, 38, 22), fill: P.body },
    { d: 'M36 58 Q50 66 64 58 L70 70 L56 66 L50 70 L44 66 L30 70 Z', fill: P.acc, sw: 2.8 }, { d: 'M46.5 43 H53.5 L50 47 Z', fill: PINK, sw: 1.8 }, line('M30 44 L20 41 M30 48 L20 50 M70 44 L80 41 M70 48 L80 50', 2), base(P.shade)],
    fx: 50, fy: 36, es: 6.6, gap: 8.6, main: -1, top: [52, -8] }),
  q: P => ({ back: [{ d: 'M34 28 Q20 40 24 62 Q30 66 34 58 L36 44 Z M66 28 Q80 40 76 62 Q70 66 66 58 L64 44 Z', fill: '#e6a35c', sw: 3 }],
    shapes: [{ d: QUEEN, fill: P.body }, { d: 'M18 86 Q18 73 28 75 Q32 66 40 73 Q50 65 60 73 Q68 66 72 75 Q82 73 82 86 Q50 96 18 86 Z', fill: P.acc, sw: 3.2 }, line('M30 86 Q30 80 28 76 M50 90 V76 M70 86 Q70 80 72 76', 2),
      { d: 'M31 29 Q50 36 69 29 L68 23 Q50 29 32 23 Z', fill: LEAF, sw: 2.6 }, ...[[35, 19, P.dress], [50, 15, P.acc], [65, 19, LILAC]].map(([x, y, c]): Shape => ({ d: `M${+x - 7} ${+y - 6} L${+x - 3.5} ${+y - 1} L${x} ${+y - 9} L${+x + 3.5} ${+y - 1} L${+x + 7} ${+y - 6} Q${+x + 8} ${+y + 7} ${x} ${+y + 7} Q${+x - 8} ${+y + 7} ${+x - 7} ${+y - 6} Z`, fill: c as string, sw: 2.6 }))],
    fx: 50, fy: 42, es: 6.6, gap: 8, arms: [38, 62, 62, 62], main: -1, top: [50, 4] }),
  k: P => ({ shapes: [{ d: 'M50 22 C80 22 86 60 74 76 L76 87 L24 87 L26 76 C14 60 20 22 50 22 Z', fill: P.body }, { d: 'M22 64 L30 70 L38 63 L46 70 L54 63 L62 70 L70 63 L78 64 L76 75 Q50 86 24 75 Z', fill: P.dress, sw: 3 }, dot(34, 77, 2, P.acc, 0), dot(50, 79, 2, P.acc, 0), dot(66, 77, 2, P.acc, 0),
    { d: 'M50 16 Q28 -6 22 8 Q20 24 50 18 Q80 24 78 8 Q72 -6 50 16 Z', fill: P.acc, sw: 3.2 }, line('M30 10 Q38 12 44 15 M70 10 Q62 12 56 15', 2), dot(50, 16, 6, P.cape, 2.8), crown(32, 15)],
    fx: 50, fy: 46, es: 6.8, gap: 9, plain: true, main: -1, top: [50, 0] }),
};

// ---------------------------------------------------------------- Arraiá: caipira, barraca, milho, cavalo enfeitado, noiva e sanfoneiro.
const strawHat = (y: number, w: number, band: string): Shape[] => [{ d: `M${50 - w * 0.5} ${y} Q${50 - w * 0.45} ${y - 20} 50 ${y - 20} Q${50 + w * 0.45} ${y - 20} ${50 + w * 0.5} ${y} Z`, fill: STRAW, sw: 3.2 }, { d: `M${50 - w * 0.49} ${y - 6} Q50 ${y - 11} ${50 + w * 0.49} ${y - 6} L${50 + w * 0.5} ${y} Q50 ${y - 5} ${50 - w * 0.5} ${y} Z`, fill: band, sw: 2.2 },
  { d: `M${50 - w} ${y - 1} Q50 ${y - 10} ${50 + w} ${y - 1} Q${50 + w * 0.7} ${y + 7} 50 ${y + 3} Q${50 - w * 0.7} ${y + 7} ${50 - w} ${y - 1} Z`, fill: STRAW, sw: 3.2 }, line(`M${50 - w * 0.8} ${y + 1} l-4 4 M${50 + w * 0.8} ${y + 1} l4 4`, 2)];
export const junina: Bodies = {
  p: P => ({ shapes: [{ d: PAWN, fill: P.body }, { d: head, fill: P.body }, { d: rr(41, 66, 9, 9, 1.5), fill: P.dress, sw: 2.2, t: 'rotate(-8 45 70)' }, line('M40 69 l2 1 M50 71 l2 -1', 1.6), ...strawHat(26, 31, P.acc),
    { d: 'M33 53 Q50 61 67 53 L66 58 L50 68 L34 58 Z', fill: P.acc, sw: 2.8 }, dot(44, 59, 1.4, WHITE, 0), dot(50, 62, 1.4, WHITE, 0), dot(56, 59, 1.4, WHITE, 0), base(P.shade)], fx: 50, fy: 38, es: 6.6, gap: 8.2, main: -1, top: [50, 6] }),
  r: P => ({ shapes: [line('M24 22 V-2 M76 22 V-2', 3), line('M24 0 Q50 12 76 0', 2), ...[[30, 2.5, RED], [40, 5, SKY], [50, 6, GOLD], [60, 5, LEAF], [70, 2.5, PINK]].map(([x, y, c]): Shape => ({ d: `M${+x - 4} ${y} H${+x + 4} V${+y + 9} L${x} ${+y + 6} L${+x - 4} ${+y + 9} Z`, fill: c as string, sw: 1.8 })),
    { d: 'M29 83 L31 36 H69 L71 83 Z', fill: P.body }, ...[0, 1, 2, 3, 4].map((i): Shape => ({ d: `M${22 + i * 11.2} 20 H${33.2 + i * 11.2} V34 Q${27.6 + i * 11.2} 43 ${22 + i * 11.2} 34 Z`, fill: i % 2 ? WHITE : P.acc, sw: 2.6 })),
    { d: 'M26 70 H74 V76 H26 Z', fill: WOOD, sw: 2.6 }, dot(38, 67, 3, RED, 2), dot(62, 67, 3, GOLD, 2), base(P.shade)], fx: 50, fy: 53, es: 6.6, gap: 8.5, main: -1, top: [50, 0] }),
  b: P => ({ shapes: [{ d: 'M50 0 C66 8 71 44 63 68 H37 C29 44 34 8 50 0 Z', fill: P.body }, line('M42 13 Q50 17 58 13 M39 20 Q50 25 61 20 M45 6 V20 M55 6 V20 M50 2 V24 M36 28 Q50 32 64 28', 2), dot(50, 0, 3, STRAW, 2),
    { d: 'M34 86 Q16 60 30 38 Q42 56 50 86 Z', fill: LEAF, sw: 3.2 }, { d: 'M66 86 Q84 60 70 38 Q58 56 50 86 Z', fill: LEAF, sw: 3.2 }, line('M31 52 Q36 68 42 82 M69 52 Q64 68 58 82', 2), base(P.shade)],
    fx: 50, fy: 42, es: 6.6, gap: 7.8, arms: [32, 68, 68, 68], main: -1, top: [50, -2] }),
  n: P => ({ shapes: [{ d: KNIGHT, fill: P.body }, ...[[62, 14, RED, 30], [71, 24, SKY, 60], [76, 36, GOLD, 85], [76, 49, LEAF, 100]].map(([x, y, c, a]): Shape => ({ d: `M${+x - 5} ${y} H${+x + 5} V${+y - 14} L${x} ${+y - 10} L${+x - 5} ${+y - 14} Z`, fill: c as string, sw: 2.2, t: `rotate(${a} ${x} ${y})` })),
    { d: 'M32 60 Q52 70 74 58 L73 64 L52 78 L32 68 Z', fill: P.acc, sw: 3 }, dot(45, 69, 1.6, WHITE, 0), dot(53, 72, 1.6, WHITE, 0), dot(62, 67, 1.6, WHITE, 0),
    { d: 'M38 18 Q40 0 53 1 Q64 2 64 17 Z', fill: STRAW, sw: 3 }, { d: 'M38 13 Q50 8 64 12 L64 17 Q50 14 38 18 Z', fill: P.acc, sw: 2 }, { d: 'M26 21 Q48 10 76 18 Q66 26 50 22 Q34 27 26 21 Z', fill: STRAW, sw: 3 }, dot(25.5, 45, 1.6, INK, 1), base(P.shade)],
    fx: 46, fy: 35, es: 6.2, gap: 6.5, main: -1, top: [52, 0] }),
  q: P => ({ back: [{ d: 'M34 18 Q8 56 14 90 H86 Q92 56 66 18 Z', fill: '#f7fbff', sw: 3 }, { d: 'M34 36 Q22 48 28 66 Q34 68 35 60 Z M66 36 Q78 48 72 66 Q66 68 65 60 Z', fill: '#8a5a34', sw: 3 }],
    shapes: [{ d: QUEEN, fill: P.body }, hem(P.dress), { d: 'M32 74 L36 70 L40 74 L36 79 Z M46 77 L50 73 L54 77 L50 82 Z M60 74 L64 70 L68 74 L64 79 Z', fill: P.acc, sw: 2 }, dot(30, 62, 3.4, RED, 2), dot(70, 62, 3.4, RED, 2), { d: 'M36 26 L38 12 L45 20 L50 6 L55 20 L62 12 L64 26 Q50 31 36 26 Z', fill: GOLD, sw: 3 },
      ...[[34, 27, RED], [42, 29.5, WHITE], [50, 30, P.acc], [58, 29.5, WHITE], [66, 27, RED]].map(([x, y, c]) => dot(+x, +y, 4, c as string, 2.2))],
    fx: 50, fy: 43, es: 6.6, gap: 8, arms: [38, 62, 62, 62], main: -1, top: [50, 6] }),
  k: P => ({ shapes: [{ d: KING, fill: P.body }, { d: 'M34 64 H66 V84 H34 Z', fill: WHITE, sw: 2.6 }, line('M39 64 V84 M44.5 64 V84 M50 64 V84 M55.5 64 V84 M61 64 V84', 2.4), { d: rr(22, 62, 13, 24, 3), fill: RED, sw: 3 }, { d: rr(65, 62, 13, 24, 3), fill: RED, sw: 3 }, dot(28.5, 68, 1.6, GOLD, 0), dot(28.5, 74, 1.6, GOLD, 0), dot(28.5, 80, 1.6, GOLD, 0), line('M69 67 H74 M69 72 H74 M69 77 H74', 2),
    { d: 'M33 24 Q34 -2 50 -2 Q66 -2 67 24 Z', fill: STRAW, sw: 3.4 }, { d: 'M12 28 Q50 14 88 28 Q74 38 50 33 Q26 38 12 28 Z', fill: STRAW, sw: 3.4 }, crown(26, 16)],
    fx: 50, fy: 47, es: 6.6, gap: 9, arms: [24, 70, 76, 70], plain: true, main: -1, top: [50, -2] }),
};

// ---------------------------------------------------------------- Semana das Crianças: a caixa de brinquedos (festa, blocos, giz de cera, cavalinho de balanço, bailarina e ursinho).
export const criancas: Bodies = {
  p: P => ({ shapes: [{ d: PAWN, fill: P.body }, { d: head, fill: P.body }, { d: 'M34 23 L52 -7 L67 21 Q50 27 34 23 Z', fill: P.acc, sw: 3.2 }, { d: 'M40 13 L60 8 L63.5 14.5 L37 18.5 Z', fill: GOLD, sw: 2 }, dot(52, -4, 4.6, SKY, 2.6),
    { d: 'M38 58 Q50 64 62 58 L66 82 H34 Z', fill: P.dress, sw: 2.8 }, dot(43, 66, 2.2, WHITE, 1.6), dot(57, 66, 2.2, WHITE, 1.6), { d: rr(44, 71, 12, 9, 2), fill: P.scarf, sw: 2.2 }, base(P.shade)],
    fx: 50, fy: 37, es: 6.8, gap: 8.4, main: -1, top: [52, -8] }),
  r: P => ({ shapes: [{ d: rr(22, 16, 16, 18, 3), fill: '#ff6b6b', sw: 3.2 }, { d: rr(42, 16, 16, 18, 3), fill: GOLD, sw: 3.2 }, { d: rr(62, 16, 16, 18, 3), fill: SKY, sw: 3.2 }, { d: rr(26, 32, 48, 34, 5), fill: P.body }, { d: rr(24, 65, 25, 20, 4), fill: LEAF, sw: 3.2 }, { d: rr(51, 65, 25, 20, 4), fill: P.dress, sw: 3.2 },
    { d: 'M36.5 69 L38.6 73 L43 73.4 L39.7 76.4 L40.7 81 L36.5 78.5 L32.3 81 L33.3 76.4 L30 73.4 L34.4 73 Z', fill: WHITE, sw: 1.8 }, dot(63.5, 75, 4.5, WHITE, 1.8), base(P.shade)],
    fx: 50, fy: 47, es: 6.8, gap: 8.5, arms: [27, 58, 73, 58], main: -1, top: [50, 16] }),
  b: P => ({ shapes: [{ d: 'M46 4 Q50 -3 54 4 L62 22 H38 Z', fill: P.acc, sw: 3.4 }, { d: rr(33, 20, 34, 64, 4), fill: P.body }, { d: 'M33 24 H67 V30 H33 Z', fill: P.acc, sw: 2.4 }, { d: 'M33 62 Q38 57 42 62 Q46 67 50 62 Q54 57 58 62 Q62 67 67 62 V72 H33 Z', fill: P.dress, sw: 2.4 }, line('M36 76 H64', 2.2), base(P.shade)],
    fx: 50, fy: 44, es: 6.6, gap: 7.8, arms: [34, 60, 66, 60], main: -1, top: [50, -2] }),
  n: P => ({ shapes: [{ d: 'M12 76 Q50 100 88 76 L90 84 Q50 108 10 84 Z', fill: P.acc, sw: 3.2 }, { d: 'M30 85 L33 62 C22 57 17 46 24 39 L39 26 C40 16 47 11 55 13 C72 17 79 37 74 58 L72 85 Z', fill: P.body }, { d: 'M44 16 L41 4 L53 12 Z', fill: P.body },
    ...[[57, 11, '#ff6b6b'], [66, 16, CARROT], [73, 25, GOLD], [77, 35, LEAF], [77, 46, SKY], [74, 56, LILAC]].map(([x, y, c]) => dot(+x, +y, 6, c as string, 2.6)),
    { d: 'M34 64 Q54 72 73 62 L72 72 Q54 80 33 72 Z', fill: P.dress, sw: 2.8 }, dot(53, 72, 3, WHITE, 1.8), line('M24 50 Q34 54 40 46', 2.6), dot(25.5, 43, 1.6, INK, 1)],
    fx: 46, fy: 33, es: 6.4, gap: 6.5, main: -1, top: [50, 4] }),
  q: P => ({ shapes: [dot(50, 16, 9, '#8a5a34', 3), { d: 'M50 24 C68 26 72 44 62 58 L66 86 H34 L38 58 C28 44 32 26 50 24 Z', fill: P.body }, { d: 'M33 33 Q34 22 50 22 Q66 22 67 33 Q58 27 50 28 Q42 27 33 33 Z', fill: '#8a5a34', sw: 2.6 },
    { d: 'M14 76 Q20 62 38 62 H62 Q80 62 86 76 Q78 84 72 77 Q66 85 58 78 Q50 86 42 78 Q34 85 28 77 Q22 84 14 76 Z', fill: PINK, sw: 3.2 }, { d: 'M24 68 Q32 60 42 60 H58 Q68 60 76 68 Q64 73 50 72 Q36 73 24 68 Z', fill: '#ffd6e6', sw: 2.6 }, crown(25, 14), base(P.shade)],
    fx: 50, fy: 42, es: 6.6, gap: 8, arms: [38, 58, 62, 58], main: -1, top: [50, 6] }),
  k: P => ({ shapes: [dot(27, 27, 11, P.body, 4), dot(73, 27, 11, P.body, 4), dot(27, 27, 5.5, PINK, 0), dot(73, 27, 5.5, PINK, 0), { d: KING, fill: P.body }, { d: ell(50, 78, 16, 9), fill: P.shade, sw: 0 }, { d: ell(50, 58, 13, 9), fill: '#fff3dc', sw: 2.6 }, { d: ell(50, 53, 4, 2.8), fill: INK, sw: 0 },
    { d: 'M50 73 L36 66 V81 Z M50 73 L64 66 V81 Z', fill: P.acc, sw: 2.8 }, dot(50, 73, 3.4, P.dress, 2.4), { d: 'M33 31 L34 13 L42 22 L50 7 L58 22 L66 13 L67 31 Q50 36 33 31 Z', fill: GOLD, sw: 3.4 }, dot(50, 26, 2.8, RED, 1.8)],
    fx: 50, fy: 46, es: 6.4, gap: 10, plain: true, main: -1, mouth: INK, top: [50, 6] }),
};

// ---------------------------------------------------------------- Folclore: Saci, árvore da mata, Boitatá, Mula de fogo, Iara e Curupira.
const whirl = (P: { shade: string }): Shape[] => [{ d: ell(50, 72, 19, 6), fill: '#d6f5e8', sw: 2.6 }, { d: ell(50, 80, 25, 7), fill: '#b6ecd6', sw: 2.6 }, { d: ell(50, 88, 31, 7), fill: '#8fdcc0', sw: 2.8 }, line('M38 73 Q50 78 60 73 M34 81 Q48 87 64 81 M32 89 Q50 95 66 89', 2)];
export const saci: Bodies = {
  p: P => ({ shapes: [{ d: 'M34 78 C34 62 41 54 50 54 C59 54 66 62 66 78 Z', fill: P.body }, { d: head, fill: P.body }, { d: 'M36 68 Q50 74 64 68 L66 79 H34 Z', fill: RED, sw: 2.8 }, ...whirl(P),
    { d: 'M29 27 Q28 4 50 -3 Q74 -6 80 14 Q82 22 76 22 Q72 12 70 27 Q50 17 29 27 Z', fill: '#e8392f', sw: 3.4 }, line('M34 23 Q38 10 50 5', 2)], fx: 50, fy: 37, es: 6.8, gap: 8.4, arms: [35, 62, 65, 62], main: -1, top: [54, -4] }),
  r: P => ({ shapes: [{ d: 'M26 86 Q35 74 32 34 H68 Q65 74 74 86 Z', fill: P.body }, line('M37 66 Q39 74 36 82 M62 68 Q61 76 65 82', 2.2), { d: 'M17 36 Q11 20 25 18 Q27 5 40 11 Q50 0 60 11 Q73 5 75 18 Q89 20 83 36 Q74 43 66 36 Q58 44 50 37 Q42 44 34 36 Q26 43 17 36 Z', fill: GREEN, sw: 3.6 },
    line('M28 26 Q33 20 38 25 M46 18 Q51 12 56 18 M62 27 Q67 21 72 26', 2.4), dot(27, 32, 3, RED, 2), dot(72, 32, 3, RED, 2), dot(50, 29, 3, RED, 2), { d: 'M66 56 Q80 50 82 60 Q74 66 66 60 Z', fill: LEAF, sw: 2.4 }, base(P.shade)], fx: 50, fy: 52, es: 6.8, gap: 8.4, main: -1, top: [50, 6] }),
  b: P => ({ back: [{ d: 'M50 -7 Q60 4 60 12 Q70 8 70 20 Q82 28 74 40 Q86 52 74 66 L26 66 Q14 52 26 40 Q18 28 30 20 Q30 8 40 12 Q42 2 50 -7 Z', fill: FLAME, sw: 3.4 }, { d: 'M50 4 Q56 12 62 24 Q72 36 66 60 H34 Q28 36 38 24 Q46 14 50 4 Z', fill: GOLD, sw: 0 }],
    shapes: [{ d: BISHOP, fill: P.body }, line('M41 66 q4.5 4 9 0 q4.5 4 9 0 M38 74 q6 4 12 0 q6 4 12 0 M44 24 q3 3 6 0 q3 3 6 0', 2.2), base(P.shade)], fx: 50, fy: 43, es: 7, gap: 8.5, main: -1, top: [50, -6] }),
  n: P => ({ back: [{ d: 'M46 16 Q46 0 56 -7 Q56 0 62 0 Q72 -6 72 6 Q86 4 82 18 Q96 24 86 36 Q96 46 84 54 Q88 64 72 64 L64 20 Z', fill: FLAME, sw: 3.2 }], shapes: [{ d: 'M54 12 Q62 4 68 12 Q78 14 76 24 Q86 34 78 42 Q82 54 74 58 L68 28 Z', fill: GOLD, sw: 0 }, { d: KNIGHT, fill: P.body }, { d: 'M44 16 L41 4 L53 12 Z', fill: P.body },
    { d: 'M46 16 Q42 24 48 28 Q46 20 54 22 Q56 14 50 12 Z', fill: FLAME, sw: 2.4 }, { d: 'M22 46 Q30 52 38 47 L37 42 Q30 46 23 42 Z', fill: RED, sw: 2 }, dot(25, 42, 1.6, INK, 1), { d: 'M29 84 H72 L74 90 H27 Z', fill: FLAME, sw: 2.4 }, base(P.shade)], fx: 47, fy: 34, es: 6.4, gap: 6.5, main: -1, top: [56, -4] }),
  q: P => ({ back: [{ d: 'M34 22 Q12 36 16 82 Q24 86 28 76 L34 60 H66 L72 76 Q76 86 84 82 Q88 36 66 22 Z', fill: '#1f6e5a' }], shapes: [{ d: 'M50 24 C68 26 72 44 62 58 C70 66 72 74 66 80 L34 80 C28 74 30 66 38 58 C28 44 32 26 50 24 Z', fill: P.body },
    { d: 'M36 66 Q50 72 64 66 Q72 74 62 82 L82 80 Q80 94 62 93 L50 88 L38 93 Q20 94 18 80 L38 82 Q28 74 36 66 Z', fill: '#35c4a4', sw: 3.4 }, line('M42 74 q4 4 8 0 q4 4 8 0 M46 81 q4 4 8 0', 2),
    { d: 'M32 27 Q28 14 38 14 Q38 4 46 12 Q50 0 54 12 Q62 4 62 14 Q72 14 68 27 Q50 33 32 27 Z', fill: PINK, sw: 3 }, { d: 'M42 26 Q40 17 50 14 Q60 17 58 26 Q50 29 42 26 Z', fill: '#ffe0ec', sw: 2.2 }, dot(50, 23, 3, GOLD, 1.8)], fx: 50, fy: 42, es: 6.6, gap: 8, arms: [38, 62, 62, 62], main: -1, top: [50, 2] }),
  k: P => ({ back: [{ d: 'M18 40 Q6 60 16 88 H84 Q94 60 82 40 Z', fill: GREEN }], shapes: [{ d: 'M22 42 Q10 34 18 24 Q14 12 26 14 Q26 0 38 6 Q46 -10 54 3 Q66 -6 68 9 Q82 4 80 18 Q92 26 78 42 Z', fill: FLAME, sw: 3.4 }, { d: 'M30 34 Q24 24 33 20 Q36 10 44 15 Q50 4 57 15 Q66 11 67 21 Q76 26 70 34 Z', fill: GOLD, sw: 0 }, { d: KING, fill: P.body },
    { d: 'M26 64 L34 76 L42 66 L50 79 L58 66 L66 76 L74 64 L74 58 Q50 70 26 58 Z', fill: LEAF, sw: 2.8 }, { d: 'M28 38 Q26 28 36 30 Q38 22 44 30 Q50 20 56 30 Q62 22 64 30 Q74 28 72 38 Q50 31 28 38 Z', fill: LEAF, sw: 2.8 }, dot(50, 31, 3, RED, 2)], fx: 50, fy: 48, es: 6.8, gap: 9, plain: true, main: -1, top: [50, -6] }),
};
