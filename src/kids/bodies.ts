// Corpos próprios de cada conjunto de peças: a skin transforma o personagem por inteiro
// (o peão vira robozinho, marujo, filhote de dragão, boneco de neve, astronauta ou fantasma...).
// A essência fica: cada peça mantém o que a identifica no tabuleiro (peão pequeno e redondo, torre com ameias,
// bispo pontudo, cavalo com cabeça de cavalo, rainha alta com coroa de pontas, rei o maior, com cruz ou coroa grande),
// a mesma base e o rosto com todos os humores.
// Coordenadas do desenho dos personagens: viewBox -4 -8 108 108, base em y 80–94.
import type { Kind } from './engine';
import type { Paint } from './skins';

export type Shape = { d: string; fill: string; t?: string; sw?: number };
export type Body = {
  back?: Shape[]; shapes: Shape[];
  /** Centro do rosto, tamanho dos olhos e distância entre eles. */ fx: number; fy: number; es: number; gap: number;
  /** Ombros dos bracinhos [esq x, y, dir x, y]. */ arms?: [number, number, number, number];
  /** Sem os detalhes do Beto e da Rita (arminho, bigode, cílios, brincos). */ plain?: boolean;
  /** Índice do corpo em `shapes` (onde vai o desenho da roupa); -1 = sem desenho. */ main?: number;
  /** Topo da cabeça (onde ficam antena, hélice e chifres do `SkinLayer`). */ top?: [number, number];
  /** `false`: o corpo já tem o enfeite da cabeça (a rainha robô já tem antenas). */ deco?: false;
};
export type BodyFn = (P: Paint, white: boolean) => Body;
export type Bodies = Partial<Record<Kind, BodyFn>>;

const INK = '#26324d';
const circ = (cx: number, cy: number, r: number) => `M${cx - r} ${cy} a${r} ${r} 0 1 0 ${2 * r} 0 a${r} ${r} 0 1 0 ${-2 * r} 0`;
const ell = (cx: number, cy: number, rx: number, ry: number) => `M${cx - rx} ${cy} a${rx} ${ry} 0 1 0 ${2 * rx} 0 a${rx} ${ry} 0 1 0 ${-2 * rx} 0`;
/** Retângulo de cantos redondos. */
const rr = (x: number, y: number, w: number, h: number, r: number) => `M${x + r} ${y} H${x + w - r} Q${x + w} ${y} ${x + w} ${y + r} V${y + h - r} Q${x + w} ${y + h} ${x + w - r} ${y + h} H${x + r} Q${x} ${y + h} ${x} ${y + h - r} V${y + r} Q${x} ${y} ${x + r} ${y} Z`;
/** Engrenagem (coroa do rei robô). */
const gear = (cx: number, cy: number, r1: number, r2: number, n: number) => {
  let d = '';
  for (let i = 0; i < n * 2; i++) {
    const a0 = (i / (n * 2)) * Math.PI * 2 - Math.PI / 2, a1 = ((i + 1) / (n * 2)) * Math.PI * 2 - Math.PI / 2; const r = i % 2 ? r1 : r2;
    d += `${i ? 'L' : 'M'}${(cx + Math.cos(a0) * r).toFixed(1)} ${(cy + Math.sin(a0) * r).toFixed(1)} L${(cx + Math.cos(a1) * r).toFixed(1)} ${(cy + Math.sin(a1) * r).toFixed(1)} `;
  }
  return d + 'Z';
};
/** Floco de neve (linhas). */
const flake = (cx: number, cy: number, r: number) => [0, 60, 120].map(a => { const c = Math.cos(a * Math.PI / 180) * r, s = Math.sin(a * Math.PI / 180) * r; return `M${(cx - c).toFixed(1)} ${(cy - s).toFixed(1)} L${(cx + c).toFixed(1)} ${(cy + s).toFixed(1)}`; }).join(' ');
const base = (fill: string): Shape => ({ d: 'M29 80 H71 a7 7 0 0 1 7 7 a7 7 0 0 1 -7 7 H29 a7 7 0 0 1 -7 -7 a7 7 0 0 1 7 -7 Z', fill });
const line = (d: string, sw = 2.6): Shape => ({ d, fill: 'none', sw });
const dot = (cx: number, cy: number, r: number, fill: string, sw = 2): Shape => ({ d: circ(cx, cy, r), fill, sw });
// Cores fixas de alguns detalhes.
const GOLD = '#ffc93c', WHITE = '#ffffff', HAT = '#3a2f45', CARROT = '#ff9a3d', GLASS = '#cfeeff';
// Silhuetas originais, para variações que só trocam detalhes.
const KNIGHT = 'M30 83 L33 62 C22 57 17 46 24 39 L39 26 C40 16 47 11 55 13 C72 17 79 37 74 58 L72 83 Z';
const BISHOP = 'M50 12 C70 27 72 50 60 64 L67 83 L33 83 L40 64 C28 50 30 27 50 12 Z';
const QUEEN = 'M50 24 C68 26 72 44 62 58 C70 64 78 74 80 86 L20 86 C22 74 30 64 38 58 C28 44 32 26 50 24 Z';
const KING = 'M50 28 C78 30 84 60 72 76 L74 86 L26 86 L28 76 C16 60 22 30 50 28 Z';

// =====================================================================================
// Latinhas do Bip: robôs quadrados de lata, parafusos e painel no peito.
// =====================================================================================
const bip: Bodies = {
  p: P => ({ shapes: [
    { d: 'M34 83 L36 60 H64 L66 83 Z', fill: P.body }, { d: 'M45 51 H55 V61 H45 Z', fill: P.shade, sw: 3 },
    { d: rr(27, 15, 46, 38, 9), fill: P.body }, dot(25, 34, 4, P.acc, 2.5), dot(75, 34, 4, P.acc, 2.5),
    { d: rr(42, 66, 16, 9, 2), fill: P.acc, sw: 2.4 }, base(P.shade),
  ], fx: 50, fy: 32, es: 7, gap: 8.5, arms: [36, 66, 64, 66], main: -1, top: [50, 15] }),
  r: P => ({ shapes: [
    { d: 'M28 83 L30 34 H70 L72 83 Z', fill: P.body }, { d: 'M24 20 H34 V27 H45 V20 H55 V27 H66 V20 H76 V36 H24 Z', fill: P.body },
    line('M40 70 H60 M40 75 H60 M40 80 H60', 2.6), dot(33, 41, 2.2, P.acc, 1.6), dot(67, 41, 2.2, P.acc, 1.6), dot(28, 26, 2, P.acc, 1.4), dot(72, 26, 2, P.acc, 1.4), base(P.shade),
  ], fx: 50, fy: 50, es: 6.8, gap: 8.5, main: -1, top: [50, 20] }),
  b: P => ({ shapes: [
    { d: 'M50 14 C68 22 70 48 60 64 L66 83 L34 83 L40 64 C30 48 32 22 50 14 Z', fill: P.body }, { d: rr(31, 35, 38, 19, 9), fill: P.shade, sw: 3 },
    { d: rr(40, 68, 20, 7, 3), fill: P.acc, sw: 2.2 }, base(P.shade),
  ], fx: 50, fy: 44, es: 6.8, gap: 8.5, main: -1, top: [50, 13] }),
  n: P => ({ shapes: [
    { d: 'M64 12 h7 v6 h6 v9 h6 v10 h-5 v9 h5 v10 h-6 L73 40 L68 16 Z', fill: P.acc, sw: 3 },
    { d: 'M30 83 L33 62 L20 56 L18 40 L34 28 L34 14 Q34 10 38 10 L62 10 Q68 10 70 16 L76 32 L76 60 L72 83 Z', fill: P.body },
    line('M20 46 H30', 3), dot(24, 52, 1.8, P.face, 1), dot(40, 70, 2.4, P.acc, 1.6), dot(62, 70, 2.4, P.acc, 1.6), base(P.shade),
  ], fx: 46, fy: 30, es: 6.6, gap: 7, arms: [31, 68, 75, 66], main: -1, top: [50, 10] }),
  q: P => ({ shapes: [
    { d: 'M37 54 H63 L78 86 H22 Z', fill: P.body }, { d: 'M25 78 H75 L78 86 H22 Z', fill: P.dress, sw: 3 },
    line('M35 22 L31 6 M50 20 V0 M65 22 L69 6', 3), dot(31, 5, 4, P.acc, 2.4), dot(50, -1, 4.5, P.acc, 2.4), dot(69, 5, 4, P.acc, 2.4),
    { d: rr(29, 19, 42, 37, 11), fill: P.body }, { d: rr(42, 64, 16, 8, 3), fill: P.acc, sw: 2.2 },
  ], fx: 50, fy: 37, es: 6.6, gap: 8, arms: [37, 62, 63, 62], main: -1, top: [50, -4], deco: false }),
  k: P => ({ shapes: [
    { d: gear(50, 16, 11, 15, 8), fill: P.acc, sw: 3 }, dot(50, 16, 4.5, P.body, 2.4),
    { d: rr(22, 26, 56, 60, 12), fill: P.body }, { d: rr(33, 66, 34, 14, 4), fill: P.shade, sw: 2.6 },
    dot(41, 73, 2.6, P.acc, 1.6), dot(50, 73, 2.6, P.cape, 1.6), dot(59, 73, 2.6, P.acc, 1.6), dot(20, 52, 4, P.acc, 2.4), dot(80, 52, 4, P.acc, 2.4),
  ], fx: 50, fy: 44, es: 7, gap: 9, arms: [24, 62, 76, 62], plain: true, main: -1, top: [50, 1], deco: false }),
};

// =====================================================================================
// Hélices do Bop: drones redondinhos que voam (hélice na cabeça), com propulsores.
// =====================================================================================
const bop: Bodies = {
  p: P => ({ shapes: [
    { d: 'M22 64 h9 v12 h-9 Z', fill: P.acc, sw: 2.6 }, { d: 'M69 64 h9 v12 h-9 Z', fill: P.acc, sw: 2.6 },
    { d: 'M32 82 C30 64 38 56 50 56 C62 56 70 64 68 82 Z', fill: P.body }, { d: circ(50, 35, 21), fill: P.body },
    { d: ell(50, 70, 7, 5), fill: GLASS, sw: 2.2 }, base(P.shade),
  ], fx: 50, fy: 35, es: 7.2, gap: 8.5, arms: [33, 68, 67, 68], main: -1, top: [50, 14] }),
  r: P => ({ shapes: [
    { d: 'M30 83 L30 42 Q30 30 50 30 Q70 30 70 42 L70 83 Z', fill: P.body },
    { d: 'M24 34 H35 V25 H45 V34 H55 V25 H65 V34 H76 V44 H24 Z', fill: P.acc, sw: 3 },
    { d: circ(50, 73, 7), fill: GLASS, sw: 2.6 }, line('M46 70 L50 74', 2), dot(20, 60, 4, P.acc, 2.4), dot(80, 60, 4, P.acc, 2.4), base(P.shade),
  ], fx: 50, fy: 54, es: 6.6, gap: 8, main: -1, top: [50, 25] }),
  b: P => ({ shapes: [
    { d: 'M40 58 L26 76 L40 72 Z', fill: P.acc, sw: 3 }, { d: 'M60 58 L74 76 L60 72 Z', fill: P.acc, sw: 3 },
    { d: 'M50 6 C64 18 67 44 61 68 L39 68 C33 44 36 18 50 6 Z', fill: P.body }, { d: 'M44 16 Q50 10 56 16 Z', fill: P.acc, sw: 2.4 },
    { d: 'M41 68 H59 L63 83 H37 Z', fill: P.shade, sw: 3 }, base(P.shade),
  ], fx: 50, fy: 40, es: 6.6, gap: 7.6, arms: [38, 60, 62, 60], main: -1, top: [50, 7] }),
  n: P => ({ shapes: [
    { d: rr(68, 34, 14, 26, 5), fill: P.shade, sw: 3 }, { d: 'M70 60 L75 72 L80 60 Z', fill: CARROT, sw: 2.2 },
    { d: KNIGHT, fill: P.body }, { d: 'M44 16 L41 4 L53 12 Z', fill: P.body },
    { d: 'M48 18 Q60 8 72 18 L70 24 Q60 16 50 24 Z', fill: P.acc, sw: 2.6 }, dot(25.5, 44, 1.6, P.face, 1), dot(52, 66, 3, P.acc, 1.8), dot(62, 66, 3, P.acc, 1.8), base(P.shade),
  ], fx: 46, fy: 33, es: 6.6, gap: 6.6, main: -1, top: [56, 10] }),
  q: P => ({ shapes: [
    { d: 'M38 52 H62 L70 78 H30 Z', fill: P.body }, { d: ell(50, 76, 34, 9), fill: P.acc, sw: 3 }, { d: ell(50, 75, 22, 4), fill: GLASS, sw: 2 },
    { d: circ(50, 36, 19), fill: P.body }, dot(36, 18, 3.5, P.acc, 2.2), dot(50, 13, 4, P.dress, 2.2), dot(64, 18, 3.5, P.acc, 2.2),
  ], fx: 50, fy: 37, es: 6.6, gap: 8, arms: [38, 60, 62, 60], main: -1, top: [50, 9] }),
  k: P => ({ shapes: [
    { d: 'M50 24 C76 24 82 56 72 76 L74 86 L26 86 L28 76 C18 56 24 24 50 24 Z', fill: P.body },
    { d: 'M32 28 L35 14 L43 22 L50 8 L57 22 L65 14 L68 28 Q50 34 32 28 Z', fill: P.acc }, dot(50, 8, 3, P.dress, 2),
    { d: 'M27 66 Q50 74 73 66 L72 72 Q50 80 28 72 Z', fill: P.cape, sw: 2.8 }, dot(40, 72, 2, GLASS, 1.4), dot(50, 74, 2, GLASS, 1.4), dot(60, 72, 2, GLASS, 1.4),
  ], fx: 50, fy: 45, es: 7, gap: 9, plain: true, main: -1, top: [50, -2] }),
};

// =====================================================================================
// Tripulação do Capitão: marujos de bandana, papagaio, cavalo-marinho, barril, capitã e capitão.
// =====================================================================================
const ferrugem: Bodies = {
  p: P => ({ shapes: [
    { d: 'M31 83 C33 63 40 54 50 54 C60 54 67 63 69 83 Z', fill: P.body }, { d: circ(50, 34, 20), fill: P.body },
    { d: 'M29 30 Q50 6 71 30 Q50 22 29 30 Z', fill: P.dress, sw: 3.2 }, { d: 'M68 24 L82 18 L78 30 Z', fill: P.dress, sw: 2.6 }, { d: 'M70 26 L80 34 L72 34 Z', fill: P.dress, sw: 2.6 },
    base(P.shade),
  ], fx: 50, fy: 37, es: 7, gap: 8.5, main: 0, top: [50, 14] }),
  r: P => ({ shapes: [
    line('M50 22 V0', 3), { d: 'M50 0 L68 5 L50 11 Z', fill: HAT, sw: 2.4 }, dot(57, 5, 1.8, WHITE, 1),
    { d: 'M30 83 C23 62 23 42 30 22 L70 22 C77 42 77 62 70 83 Z', fill: P.body },
    { d: 'M27 34 Q50 40 73 34 L74 40 Q50 46 26 40 Z', fill: P.acc, sw: 2.6 }, { d: 'M26 68 Q50 74 74 68 L73 74 Q50 80 27 74 Z', fill: P.acc, sw: 2.6 },
    base(P.shade),
  ], fx: 50, fy: 52, es: 6.8, gap: 8.5, main: -1, top: [50, 0] }),
  b: P => ({ shapes: [
    { d: 'M34 56 Q20 66 32 80 Q36 70 40 66 Z', fill: P.dress, sw: 3 }, { d: 'M66 56 Q80 66 68 80 Q64 70 60 66 Z', fill: P.dress, sw: 3 },
    { d: BISHOP, fill: P.body }, { d: 'M50 14 L42 -2 L50 6 L54 -6 L58 8 L66 2 L58 16 Z', fill: P.dress, sw: 2.8 },
    { d: 'M45 49 Q57 46 57 55 Q53 52 50 56 Q47 53 45 49 Z', fill: GOLD, sw: 2.4 }, base(P.shade),
  ], fx: 50, fy: 41, es: 7, gap: 8.5, main: 2, top: [52, 0] }),
  n: P => ({ shapes: [
    { d: 'M66 26 Q84 30 80 44 Q86 52 76 60 L70 46 Z', fill: P.acc, sw: 3 },
    { d: 'M34 83 C40 74 52 72 56 64 C46 60 42 50 44 42 L38 38 L16 40 L16 32 L38 28 C40 16 50 10 60 14 C72 18 74 34 68 44 C78 52 76 68 64 74 C70 78 68 86 60 84 Z', fill: P.body },
    line('M50 50 Q58 52 64 48 M48 58 Q56 60 62 56', 2.4), { d: 'M48 12 L52 0 L58 10 L64 2 L64 14 Z', fill: P.acc, sw: 3 }, base(P.shade),
  ], fx: 50, fy: 28, es: 6.2, gap: 6.4, arms: [38, 70, 70, 66], main: -1, top: [56, 2] }),
  q: P => ({ shapes: [
    { d: 'M30 34 Q20 50 28 62 Q22 62 22 52 Q22 40 30 34 Z', fill: P.stache, sw: 3 }, { d: 'M70 34 Q80 50 72 62 Q78 62 78 52 Q78 40 70 34 Z', fill: P.stache, sw: 3 },
    { d: QUEEN, fill: P.body }, { d: 'M24 78 Q50 86 76 78 L80 86 L20 86 Z', fill: P.dress, sw: 3.5 }, { d: 'M38 58 Q50 64 62 58 L60 63 Q50 69 40 63 Z', fill: GOLD, sw: 3 },
    { d: 'M20 28 Q50 2 80 28 Q50 20 20 28 Z', fill: HAT, sw: 3.5 }, { d: 'M70 14 Q90 -2 86 18 Q80 10 72 20 Z', fill: P.acc, sw: 2.6 },
    dot(50, 18, 3.6, WHITE, 2), line('M47 22 L53 24 M53 22 L47 24', 1.6),
  ], fx: 50, fy: 41, es: 6.6, gap: 8, arms: [38, 62, 62, 62], main: 2, top: [50, 8] }),
  k: P => ({ shapes: [
    { d: KING, fill: P.body }, line('M50 58 V84', 2.6), dot(44, 66, 2.4, GOLD, 1.6), dot(44, 76, 2.4, GOLD, 1.6), dot(56, 66, 2.4, GOLD, 1.6), dot(56, 76, 2.4, GOLD, 1.6),
    { d: 'M36 61 Q50 80 64 61 Q57 68 50 66 Q43 68 36 61 Z', fill: P.stache, sw: 2.6 },
    { d: 'M14 32 Q50 -10 86 32 Q50 22 14 32 Z', fill: HAT, sw: 3.5 }, { d: 'M30 26 Q50 20 70 26 L68 30 Q50 24 32 30 Z', fill: GOLD, sw: 2 },
    dot(50, 12, 4.4, WHITE, 2), line('M46 18 L54 21 M54 18 L46 21', 1.8),
  ], fx: 50, fy: 46, es: 6.8, gap: 9, plain: true, main: 0, top: [50, 4] }),
};

// =====================================================================================
// Escamas do Dragão: filhote saindo do ovo, vulcão, serpente-dragão, dragão, dragoa e rei dragão (com asas).
// =====================================================================================
const spikes = (fill: string, x0: number, y0: number): Shape => ({ d: `M${x0} ${y0} l9 2 l-6 6 l9 4 l-7 5 l8 5 l-10 2`, fill, sw: 2.8 });
const dragao: Bodies = {
  p: P => ({ shapes: [
    { d: 'M64 76 Q86 74 82 58 Q78 68 66 70 Z', fill: P.body, sw: 3 },
    { d: 'M31 83 C33 63 40 54 50 54 C60 54 67 63 69 83 Z', fill: P.body }, { d: circ(50, 34, 20), fill: P.body },
    { d: 'M38 18 L34 4 L44 15 Z', fill: P.acc, sw: 2.6 }, { d: 'M62 18 L66 4 L56 15 Z', fill: P.acc, sw: 2.6 },
    { d: 'M28 86 L28 68 L34 74 L40 66 L46 74 L52 66 L58 74 L64 66 L70 72 L72 86 Z', fill: '#fff7e6', sw: 3 }, base(P.shade),
  ], fx: 50, fy: 35, es: 7, gap: 8.5, arms: [31, 66, 69, 66], main: -1, top: [50, 12] }),
  r: P => ({ shapes: [
    { d: 'M22 83 L38 24 L62 24 L78 83 Z', fill: P.body },
    { d: 'M37 28 Q40 12 46 20 Q50 6 54 20 Q60 12 63 28 L60 40 Q56 34 54 42 Q50 34 46 40 Q42 34 40 40 Z', fill: P.acc },
    line('M30 66 l6 -4 M68 62 l5 5 M34 76 l5 -3', 2.4), { d: 'M42 83 V73 Q50 65 58 73 V83', fill: P.shade }, base(P.body),
  ], fx: 50, fy: 52, es: 6.8, gap: 8.5, main: -1, top: [50, 12] }),
  b: P => ({ shapes: [
    spikes(P.acc, 63, 24), { d: BISHOP, fill: P.body },
    { d: 'M44 18 L38 2 L49 14 Z', fill: P.acc, sw: 2.6 }, { d: 'M56 18 L62 2 L51 14 Z', fill: P.acc, sw: 2.6 },
    line('M42 68 H58 M41 74 H59 M40 80 H60', 2.4), base(P.shade),
  ], fx: 50, fy: 42, es: 7, gap: 8.5, main: -1, top: [50, 6] }),
  n: P => ({ shapes: [
    { d: 'M74 24 L86 25 L78 32 L89 38 L78 43 L87 51 L76 53 L82 60 L73 60 Z', fill: P.acc, sw: 3 },
    { d: 'M28 83 L32 62 C17 60 9 50 15 42 L29 34 C29 22 40 12 54 12 C72 14 80 34 76 58 L72 83 Z', fill: P.body },
    { d: 'M48 14 L54 -6 L60 12 Z', fill: P.acc }, { d: 'M60 16 L74 0 L69 20 Z', fill: P.acc },
    dot(19, 44, 2, P.face, 1), line('M15 50 Q24 54 32 50', 2.4), line('M44 68 H62 M44 75 H64', 2.2), base(P.shade),
  ], fx: 44, fy: 31, es: 6.4, gap: 6.6, arms: [31, 68, 74, 66], main: -1, top: [54, 6] }),
  q: P => ({ shapes: [
    { d: 'M74 80 Q92 78 90 62 Q84 72 74 74 Z', fill: P.body, sw: 3 },
    { d: QUEEN, fill: P.body }, { d: 'M24 78 Q50 86 76 78 L80 86 L20 86 Z', fill: P.dress, sw: 3.5 }, line('M43 64 H57 M41 70 H59', 2.2),
    { d: 'M36 28 L28 6 L42 22 Z', fill: P.acc, sw: 3 }, { d: 'M64 28 L72 6 L58 22 Z', fill: P.acc, sw: 3 },
    { d: 'M40 28 L44 18 L50 24 L56 18 L60 28 Q50 31 40 28 Z', fill: GOLD, sw: 2.6 },
  ], fx: 50, fy: 42, es: 6.6, gap: 8, arms: [38, 62, 62, 62], main: -1, top: [50, 10] }),
  k: P => ({ shapes: [
    { d: 'M72 80 Q94 80 92 60 Q86 72 72 72 Z', fill: P.body, sw: 3 },
    { d: KING, fill: P.body }, { d: 'M38 58 Q50 54 62 58 L60 84 H40 Z', fill: P.shade, sw: 2.6 }, line('M41 66 H59 M41 74 H59', 2.2),
    { d: 'M30 32 L18 8 L38 26 Z', fill: P.acc, sw: 3 }, { d: 'M70 32 L82 8 L62 26 Z', fill: P.acc, sw: 3 },
    { d: 'M34 32 L36 18 L43 25 L50 14 L57 25 L64 18 L66 32 Q50 37 34 32 Z', fill: GOLD }, dot(50, 27, 2.6, P.cape, 1.8),
  ], fx: 50, fy: 46, es: 6.8, gap: 9, plain: true, main: -1, top: [50, 6] }),
};

// =====================================================================================
// Guarda do Lorde Bagunça: encapuzados do vento, torre de nuvem com raio, feiticeiro, cavalo da tempestade,
// rainha do vento e o rei com chifres e capa de gola alta.
// =====================================================================================
const swirl = (cx: number, cy: number, r: number): Shape => ({ d: `M${cx - r} ${cy} a${r} ${r} 0 1 1 ${r} ${r} a${r / 2} ${r / 2} 0 1 1 ${r / 2} ${-r / 2}`, fill: 'none', sw: 2.4 });
const bagunca: Bodies = {
  p: P => ({ shapes: [
    { d: 'M30 83 C32 62 40 54 50 54 C60 54 68 62 70 83 Z', fill: P.cape },
    { d: 'M27 58 C25 30 40 16 55 4 C56 16 75 26 73 58 Q50 64 27 58 Z', fill: P.body }, swirl(48, 70, 5), base(P.shade),
  ], fx: 50, fy: 40, es: 7, gap: 8.5, arms: [32, 68, 68, 68], main: -1, top: [55, 6] }),
  r: P => ({ shapes: [
    { d: 'M29 83 Q35 58 31 34 L69 34 Q65 58 71 83 Z', fill: P.body },
    { d: 'M22 36 Q20 22 32 22 Q36 10 48 16 Q56 6 66 16 Q80 14 78 36 Z', fill: P.shade },
    { d: 'M52 64 L44 75 L50 75 L46 84 L58 71 L52 71 L56 64 Z', fill: GOLD, sw: 2.2 }, base(P.cape),
  ], fx: 50, fy: 49, es: 6.8, gap: 8.5, main: -1, top: [50, 12] }),
  b: P => ({ shapes: [
    { d: BISHOP, fill: P.body }, { d: 'M36 26 Q50 22 64 26 L62 32 Q50 28 38 32 Z', fill: P.acc, sw: 2.4 },
    { d: 'M50 12 Q62 -8 78 0 Q64 2 58 20 Z', fill: P.body, sw: 3.2 }, dot(78, 0, 3.4, P.acc, 2),
    { d: 'M44 70 L46 66 L48 70 L52 70 L49 73 L50 77 L46 75 L42 77 L43 73 L40 70 Z', fill: GOLD, sw: 1.6 }, base(P.shade),
  ], fx: 50, fy: 44, es: 7, gap: 8.5, main: -1, top: [64, -2] }),
  n: P => ({ shapes: [
    { d: 'M60 10 q12 -10 18 2 q-8 -2 -8 6 q14 -4 16 10 q-8 -4 -10 4 q12 2 10 14 q-6 -6 -10 0 q8 6 4 16 L72 56 L66 14 Z', fill: P.acc, sw: 3 },
    { d: KNIGHT, fill: P.body }, { d: 'M44 16 L41 2 L53 12 Z', fill: P.body }, { d: 'M50 16 L45 24 L50 24 L46 32 L55 21 L50 21 L54 16 Z', fill: GOLD, sw: 2 },
    dot(25.5, 44, 1.6, P.face, 1), base(P.shade),
  ], fx: 46, fy: 34, es: 6.4, gap: 6.5, main: -1, top: [48, 6] }),
  q: P => ({ back: [{ d: 'M24 44 Q8 70 16 90 L84 90 Q92 70 76 44 Z', fill: P.cape }], shapes: [
    { d: QUEEN, fill: P.body }, { d: 'M24 78 Q50 86 76 78 L80 86 L20 86 Z', fill: P.dress, sw: 3.5 },
    { d: 'M34 28 Q30 10 40 6 Q38 16 44 22 Q46 4 56 2 Q52 14 58 22 Q64 8 72 12 Q64 18 66 28 Q50 33 34 28 Z', fill: P.acc, sw: 3 },
    swirl(48, 70, 4.5),
  ], fx: 50, fy: 42, es: 6.6, gap: 8, arms: [38, 62, 62, 62], main: -1, top: [50, 6] }),
  k: P => ({ back: [{ d: 'M20 46 L6 14 L32 34 Q50 30 68 34 L94 14 L80 46 C90 62 88 82 82 88 L18 88 C12 82 10 62 20 46 Z', fill: P.cape }], shapes: [
    { d: KING, fill: P.body }, { d: 'M28 32 Q14 20 16 6 Q26 16 36 24 Z', fill: HAT, sw: 3 }, { d: 'M72 32 Q86 20 84 6 Q74 16 64 24 Z', fill: HAT, sw: 3 },
    { d: 'M34 32 L36 18 L43 25 L50 12 L57 25 L64 18 L66 32 Q50 37 34 32 Z', fill: P.acc }, dot(50, 26, 3, '#ff5a5a', 2),
    swirl(47, 72, 6),
  ], fx: 50, fy: 47, es: 6.8, gap: 9, plain: true, main: -1, top: [50, 4] }),
};

// =====================================================================================
// Reino do Gelo: boneco de neve, castelo de gelo com pingentes, bispo de cristal, unicórnio, rainha e rei do gelo.
// =====================================================================================
const icicles = (y: number, xs: number[], fill: string): Shape => ({ d: xs.map(x => `M${x - 3} ${y} L${x} ${y + 8} L${x + 3} ${y} Z`).join(' '), fill, sw: 2 });
const gelo: Bodies = {
  p: P => ({ shapes: [
    { d: 'M30 83 C26 62 37 54 50 54 C63 54 74 62 70 83 Z', fill: P.body }, { d: circ(50, 35, 20), fill: P.body },
    { d: 'M32 54 Q50 62 68 54 L68 60 Q50 68 32 60 Z', fill: P.acc, sw: 2.8 }, { d: 'M62 60 L70 74 L62 74 Z', fill: P.acc, sw: 2.6 },
    { d: 'M51 41 L64 44 L51 46 Z', fill: CARROT, sw: 1.8 }, dot(50, 68, 2.2, P.face, 1), dot(50, 76, 2.2, P.face, 1),
    { d: flake(50, 15, 5), fill: 'none', sw: 2.4 }, base(P.shade),
  ], fx: 50, fy: 34, es: 6.8, gap: 8.5, main: -1, top: [50, 10] }),
  r: P => ({ shapes: [
    { d: 'M28 83 L30 34 H70 L72 83 Z', fill: P.body },
    { d: 'M24 36 L27 16 L33 28 L39 8 L45 28 L50 14 L55 28 L61 8 L67 28 L73 16 L76 36 Z', fill: P.acc },
    icicles(36, [34, 46, 58, 66], P.acc), { d: 'M42 83 V72 Q50 64 58 72 V83', fill: GLASS }, base(P.shade),
  ], fx: 50, fy: 52, es: 6.8, gap: 8.5, main: -1, top: [50, 10] }),
  b: P => ({ shapes: [
    { d: 'M50 4 L66 30 L60 64 L66 83 H34 L40 64 L34 30 Z', fill: P.body }, line('M50 4 L50 24 M34 30 L50 24 L66 30', 2.2),
    { d: 'M40 64 H60', fill: 'none', sw: 2.4 }, { d: flake(50, 74, 5), fill: 'none', sw: 2.2 }, base(P.shade),
  ], fx: 50, fy: 42, es: 6.8, gap: 8.2, main: -1, top: [50, 4] }),
  n: P => ({ shapes: [
    { d: 'M58 12 L68 4 L67 15 L79 12 L74 23 L84 26 L76 33 L83 42 L74 44 L78 54 L72 56 Z', fill: P.acc, sw: 3 },
    { d: KNIGHT, fill: P.body }, { d: 'M44 16 L41 4 L53 12 Z', fill: P.body }, { d: 'M40 20 L30 -6 L48 16 Z', fill: WHITE, sw: 3 }, line('M36 8 L42 10 M33 0 L39 3', 2),
    dot(25.5, 44, 1.6, P.face, 1), base(P.shade),
  ], fx: 46, fy: 33, es: 6.4, gap: 6.5, main: -1, top: [40, -4] }),
  q: P => ({ shapes: [
    { d: QUEEN, fill: P.body }, { d: 'M24 78 Q50 86 76 78 L80 86 L20 86 Z', fill: P.dress, sw: 3.5 },
    { d: 'M38 58 Q50 64 62 58 L60 63 Q50 69 40 63 Z', fill: P.acc, sw: 3 }, { d: flake(50, 74, 4), fill: 'none', sw: 2 },
    { d: 'M33 28 L32 10 L39 22 L42 2 L47 22 L50 -6 L53 22 L58 2 L61 22 L68 10 L67 28 Q50 33 33 28 Z', fill: P.acc, sw: 2.8 },
  ], fx: 50, fy: 41, es: 6.6, gap: 8, arms: [38, 62, 62, 62], main: -1, top: [50, -6] }),
  k: P => ({ back: [{ d: 'M22 46 C10 62 12 82 18 88 L82 88 C88 82 90 62 78 46 Z', fill: P.cape }], shapes: [
    { d: KING, fill: P.body }, { d: 'M26 60 Q50 72 74 60 L74 67 Q50 79 26 67 Z', fill: WHITE, sw: 3 },
    { d: 'M27 34 L26 14 L34 24 L38 4 L44 24 L50 -4 L56 24 L62 4 L66 24 L74 14 L73 34 Q50 40 27 34 Z', fill: P.acc, sw: 3 },
    icicles(35, [36, 50, 64], P.acc),
  ], fx: 50, fy: 48, es: 6.6, gap: 9, main: -1, top: [50, -4] }),
};

// =====================================================================================
// Patrulha Espacial: as brancas são astronautas (macacão, painel e mochila), as pretas, alienígenas (antenas e pintas).
// O capacete vem do `deco: 'capacete'`.
// =====================================================================================
const panel = (y: number, P: Paint): Shape[] => [{ d: rr(42, y, 16, 10, 3), fill: P.shade, sw: 2.2 }, dot(46, y + 5, 1.8, '#ff5a5a', 1), dot(54, y + 5, 1.8, '#5cb86a', 1)];
const antennae = (x: number, y: number, P: Paint): Shape[] => [line(`M${x - 6} ${y} Q${x - 10} ${y - 10} ${x - 14} ${y - 14} M${x + 6} ${y} Q${x + 10} ${y - 10} ${x + 14} ${y - 14}`, 3), dot(x - 14, y - 14, 3.6, P.acc, 2.2), dot(x + 14, y - 14, 3.6, P.acc, 2.2)];
const espaco: Bodies = {
  p: (P, white) => ({ shapes: [
    ...(white ? [{ d: rr(62, 58, 12, 22, 4), fill: P.shade, sw: 2.6 }] : []),
    { d: 'M31 83 C33 63 40 54 50 54 C60 54 67 63 69 83 Z', fill: P.body }, { d: circ(50, 34, 20), fill: P.body },
    ...(white ? panel(64, P) : [dot(40, 70, 3, P.shade, 0.1), dot(58, 66, 2.4, P.shade, 0.1), ...antennae(50, 16, P)]), base(P.shade),
  ], fx: 50, fy: 35, es: 7, gap: 8.5, main: -1, top: [50, 4] }),
  r: (P, white) => ({ shapes: [
    { d: 'M30 83 L30 36 H70 L70 83 Z', fill: P.body },
    white ? { d: 'M24 36 V22 H34 V28 H44 V22 H56 V28 H66 V22 H76 V36 Z', fill: P.acc } : { d: 'M24 38 Q24 14 50 14 Q76 14 76 38 Z', fill: GLASS },
    ...(white ? [line('M18 52 H30 M70 52 H82', 3), { d: rr(8, 46, 10, 12, 2), fill: '#4f6bd8', sw: 2.2 }, { d: rr(82, 46, 10, 12, 2), fill: '#4f6bd8', sw: 2.2 }] : [dot(38, 24, 2.4, P.acc, 1.4), dot(62, 24, 2.4, P.acc, 1.4)]),
    { d: circ(50, 74, 6), fill: white ? GLASS : P.acc, sw: 2.4 }, base(P.shade),
  ], fx: 50, fy: 52, es: 6.8, gap: 8.5, main: -1, top: [50, 14] }),
  b: P => ({ shapes: [
    { d: 'M40 58 L26 76 L40 72 Z', fill: P.acc, sw: 3 }, { d: 'M60 58 L74 76 L60 72 Z', fill: P.acc, sw: 3 },
    { d: 'M50 6 C64 18 67 44 61 68 L39 68 C33 44 36 18 50 6 Z', fill: P.body }, { d: 'M44 16 Q50 10 56 16 Z', fill: P.acc, sw: 2.4 },
    { d: 'M41 68 H59 L63 83 H37 Z', fill: P.shade, sw: 3 }, base(P.shade),
  ], fx: 50, fy: 40, es: 6.6, gap: 7.6, arms: [38, 60, 62, 60], main: -1, top: [50, 7] }),
  n: P => ({ shapes: [
    line('M48 14 Q44 2 38 -2 M58 14 Q62 2 70 -2', 3), dot(38, -2, 4, P.acc, 2.4), dot(70, -2, 4, P.acc, 2.4),
    { d: KNIGHT, fill: P.body }, dot(64, 46, 3.5, P.shade, 0.1), dot(56, 66, 4.5, P.shade, 0.1), dot(68, 30, 2.6, P.shade, 0.1),
    dot(25.5, 44, 1.6, P.face, 1), base(P.shade),
  ], fx: 46, fy: 33, es: 7, gap: 6.8, main: -1, top: [54, -4] }),
  q: (P, white) => ({ shapes: [
    { d: QUEEN, fill: P.body }, { d: 'M24 78 Q50 86 76 78 L80 86 L20 86 Z', fill: P.dress, sw: 3.5 },
    ...(white ? panel(62, P) : [dot(40, 72, 2.6, P.shade, 0.1), dot(60, 70, 2.2, P.shade, 0.1)]),
    { d: 'M36 28 L40 14 L45 24 L50 8 L55 24 L60 14 L64 28 Q50 32 36 28 Z', fill: P.acc }, { d: 'M50 4 l2 4 l4 1 l-3 3 l1 4 l-4 -2 l-4 2 l1 -4 l-3 -3 l4 -1 Z', fill: GOLD, sw: 1.6 },
  ], fx: 50, fy: 41, es: 6.6, gap: 8, arms: [38, 62, 62, 62], main: -1, top: [50, 2] }),
  k: (P, white) => ({ back: white ? [{ d: rr(16, 44, 68, 40, 10), fill: P.shade }] : [], shapes: [
    { d: KING, fill: P.body }, ...(white ? panel(66, P) : [dot(36, 70, 3, P.shade, 0.1), dot(64, 66, 2.6, P.shade, 0.1), dot(52, 78, 2.2, P.shade, 0.1)]),
    { d: 'M30 32 L32 16 L41 24 L50 10 L59 24 L68 16 L70 32 Q50 38 30 32 Z', fill: P.acc },
    { d: 'M50 -2 l2.4 5 l5.4 0.8 l-4 3.8 l1 5.4 l-4.8 -2.6 l-4.8 2.6 l1 -5.4 l-4 -3.8 l5.4 -0.8 Z', fill: GOLD, sw: 1.8 },
  ], fx: 50, fy: 47, es: 6.8, gap: 9, plain: true, main: -1, top: [50, -4] }),
};

// =====================================================================================
// Monstros da Noite: fantasminha, torre assombrada, múmia, cavalo-pesadelo, bruxa e rei vampiro.
// =====================================================================================
const monstros: Bodies = {
  p: P => ({ shapes: [base(P.shade), { d: 'M30 84 V42 C30 14 70 14 70 42 V84 Q65 77 60 84 Q55 77 50 84 Q45 77 40 84 Q35 77 30 84 Z', fill: P.body }],
    fx: 50, fy: 40, es: 7, gap: 8.5, arms: [31, 60, 69, 60], main: -1, top: [50, 16] }),
  r: P => ({ shapes: [
    { d: 'M29 83 L33 34 L69 30 L73 83 Z', fill: P.body },
    { d: 'M26 18 L36 19 L36 26 L45 25 L46 17 L55 16 L55 24 L64 23 L65 14 L75 13 L71 32 L31 36 Z', fill: P.body },
    { d: 'M43 83 V72 Q50 63 57 72 V83', fill: P.acc }, line('M64 42 L59 50 L65 55 L61 62', 2.4), line('M36 64 L40 70', 2.4), base(P.shade),
  ], fx: 50, fy: 49, es: 6.8, gap: 8.5, main: -1, top: [50, 16] }),
  b: P => ({ shapes: [
    { d: BISHOP, fill: P.body }, dot(50, 9, 6, P.acc),
    line('M41 24 L59 20 M36 32 L64 27', 2.2), line('M38 68 L62 65 M36 76 L64 72', 2.2), { d: 'M62 66 q10 2 12 10 q-6 -2 -9 -6 Z', fill: P.body, sw: 2.4 }, base(P.body),
  ], fx: 50, fy: 45, es: 7, gap: 8.5, main: -1, top: [50, 3] }),
  n: P => ({ shapes: [
    { d: 'M54 4 L58 -6 L63 4 L70 -4 L71 8 L81 4 L78 16 L89 16 L81 26 L91 31 L82 38 L90 47 L79 49 L84 58 L74 58 Z', fill: P.acc, sw: 3 },
    { d: 'M30 83 L33 62 C21 58 13 48 18 40 L22 37 L18 33 L27 30 L38 21 C39 11 46 6 55 8 C73 12 80 36 75 58 L72 83 Z', fill: P.body },
    { d: 'M42 14 L33 -4 L50 9 Z', fill: P.body }, { d: 'M50 9 L48 -2 L56 7 Z', fill: P.shade, sw: 3 },
    line('M40 62 Q48 66 58 62 M42 70 Q50 74 60 70', 2.4), dot(23, 41, 2.2, P.acc, 1.6), base(P.body),
  ], fx: 45, fy: 30, es: 6.6, gap: 6.8, arms: [31, 68, 73, 66], main: -1, top: [50, 4] }),
  q: P => ({ shapes: [
    { d: QUEEN, fill: P.body },
    { d: 'M24 78 Q50 86 76 78 L80 86 L20 86 Z', fill: P.dress, sw: 3.5 }, { d: 'M38 58 Q50 64 62 58 L60 63 Q50 69 40 63 Z', fill: P.dress, sw: 3 },
    { d: 'M24 29 Q50 36 76 29 Q50 22 24 29 Z', fill: P.cape, sw: 3 }, { d: 'M36 28 L50 -6 Q56 -9 58 -2 L56 4 L64 27 Z', fill: P.cape, sw: 3.5 },
    { d: 'M39 22 Q50 25 61 22 L62 26 Q50 29 38 26 Z', fill: P.acc, sw: 2.4 },
  ], fx: 50, fy: 41, es: 6.6, gap: 8, arms: [38, 62, 62, 62], main: -1, top: [54, -6] }),
  k: P => ({ back: [{ d: 'M20 46 L8 16 L32 36 Q50 30 68 36 L92 16 L80 46 C90 62 88 82 82 88 L18 88 C12 82 10 62 20 46 Z', fill: P.cape }], shapes: [
    { d: KING, fill: P.body }, { d: 'M38 60 L50 72 L62 60 L58 80 L42 80 Z', fill: P.shade, sw: 3 },
    { d: 'M34 32 L36 20 L43 26 L50 16 L57 26 L64 20 L66 32 Q50 36 34 32 Z', fill: P.acc }, { d: 'M50 33 L46 40 L54 40 Z', fill: P.shade, sw: 2.4 },
  ], fx: 50, fy: 48, es: 6.6, gap: 9, plain: true, main: -1, top: [50, 14] }),
};

// =====================================================================================
// Conjuntos dos mestres (prêmio do Caminho do Mestre): o cavalo e mais uma peça com desenho próprio.
// As outras peças são os personagens de sempre com a pintura do mestre.
// =====================================================================================
const PAWN = 'M31 83 C33 63 40 54 50 54 C60 54 67 63 69 83 Z';
const ROYAL = { morango: '#ff6b6b', azul: '#4f86ff' };
const judit: Bodies = {
  // Dragão de fogo: focinho comprido, crista de espinhos e asa.
  n: P => ({ back: [{ d: 'M64 46 Q86 20 100 40 Q90 40 92 50 Q84 46 82 58 Q76 50 70 62 Z', fill: P.dress, sw: 3.5 }],
    shapes: [{ d: 'M30 83 L33 62 C18 60 8 50 14 42 L34 28 C38 16 47 11 55 13 C72 17 79 37 74 58 L72 83 Z', fill: P.body },
      { d: 'M58 13 L68 6 L66 16 L78 13 L72 24 L82 26 L74 34 L82 40 L74 44', fill: P.acc },
      line('M14 46 Q22 50 30 46'), dot(18, 41, 1.8, P.face, 1), base(P.body)],
    fx: 46, fy: 31, es: 6.4, gap: 6.5, main: 0, top: [50, 12] }),
  // Torre-vulcão em erupção, com lava escorrendo.
  r: P => ({ back: [{ d: 'M34 28 Q20 12 34 10 Q32 -6 48 0 Q54 -10 64 2 Q80 2 68 28 Z', fill: P.acc, sw: 3 }, { d: 'M42 26 Q38 14 46 14 Q48 6 54 12 Q62 12 58 26 Z', fill: '#ffe38a', sw: 0 }],
    shapes: [{ d: 'M20 83 L38 26 H62 L80 83 Z', fill: P.body },
      { d: 'M38 26 H62 L58 34 Q54 30 50 36 Q46 30 42 34 Z', fill: P.acc, sw: 2.6 },
      { d: 'M57 33 Q63 44 60 52 Q65 56 66 64 L69 64 Q68 54 64 50 Q66 42 60 31 Z', fill: P.acc, sw: 2.4 },
      { d: 'M40 35 Q36 44 38 50 L35 50 Q34 42 38 33 Z', fill: P.acc, sw: 2.4 },
      line('M30 72 Q40 68 46 74 M56 70 Q64 68 70 72', 2.4), base(P.body)],
    fx: 50, fy: 52, es: 6.8, gap: 8.5, main: 0, deco: false }),
};
const kasparov: Bodies = {
  // Corcel de raio: crina em zigue-zague e um raio no peito.
  n: P => ({ shapes: [{ d: KNIGHT, fill: P.body }, { d: 'M44 16 L41 4 L53 12 Z', fill: P.body },
      { d: 'M54 12 L66 2 L63 13 L78 8 L70 21 L84 20 L74 32 L86 36 L74 42 L80 50 L72 50', fill: P.acc, sw: 3.5 },
      { d: 'M46 58 L38 70 H45 L40 80 L53 65 H46 L51 58 Z', fill: P.acc, sw: 2.8 }, dot(25.5, 44, 1.6, P.face, 1), base(P.body)],
    fx: 46, fy: 33, es: 6.4, gap: 6.5, main: 0, top: [48, 6] }),
  // Rei de coroa de raio: pontas em zigue-zague e um raio no lugar da cruz.
  k: P => ({ back: [{ d: 'M22 46 C10 62 12 82 18 88 L82 88 C88 82 90 62 78 46 Z', fill: P.cape }],
    shapes: [{ d: KING, fill: P.body }, { d: 'M26 60 Q50 72 74 60 L74 67 Q50 79 26 67 Z', fill: WHITE, sw: 3 },
      { d: 'M32 22 Q50 2 68 22 Z', fill: P.cape, sw: 3.5 },
      { d: 'M27 34 L28 14 L35 24 L40 8 L46 20 L50 4 L54 20 L60 8 L65 24 L72 14 L73 34 Q50 40 27 34 Z', fill: P.acc },
      { d: 'M55 -8 L44 4 H50 L46 14 L58 1 H52 Z', fill: P.acc, sw: 2.4 },
      dot(39, 29, 2.6, ROYAL.morango), dot(61, 29, 2.6, ROYAL.azul)],
    fx: 50, fy: 47, es: 6.6, gap: 9, main: 0, deco: false }),
};
const mequinho: Bodies = {
  // Onça-pintada de frente; as pretas são pantera.
  n: (P, white) => {
    const fur = white ? '#f4b942' : P.body, sh = white ? '#dc9a28' : P.shade, spot = white ? '#6b3f17' : P.acc;
    return { back: [{ d: 'M66 80 Q86 78 84 58 Q90 64 90 72 Q88 88 66 88 Z', fill: fur, sw: 3.5 }],
      shapes: [{ d: 'M31 83 C31 66 38 58 50 58 C62 58 69 66 69 83 Z', fill: fur },
        { d: 'M31 24 L28 6 L44 15 Z', fill: fur }, { d: 'M69 24 L72 6 L56 15 Z', fill: fur }, { d: 'M32 20 L31 11 L39 16 Z M68 20 L69 11 L61 16 Z', fill: sh, sw: 0 },
        { d: circ(50, 36, 22), fill: fur },
        { d: 'M41 46 Q50 41 59 46 Q60 53 50 54 Q40 53 41 46 Z', fill: white ? '#fff3d6' : sh, sw: 2.4 }, { d: 'M46 44 L54 44 L50 48 Z', fill: '#c94a4a', sw: 1.8 },
        ...[[34, 30], [64, 28], [30, 44], [70, 44], [42, 70], [58, 72], [50, 64]].map(([x, y]) => dot(x, y, 2.6, spot, 0)), base(fur)],
      fx: 50, fy: 34, es: 6.2, gap: 8.5, main: -1, top: [50, 14] };
  },
  // Peão de chuteira, com a bola do lado.
  p: P => ({ shapes: [{ d: PAWN, fill: P.body }, { d: circ(50, 34, 20), fill: P.body },
      { d: 'M34 52 Q50 60 66 52 L66 58 Q50 66 34 58 Z', fill: P.scarf }, { d: 'M60 58 L70 72 L62 73 Z', fill: P.scarf }, base(P.body),
      { d: 'M28 80 H46 Q48 87 44 88 H26 Q24 84 28 80 Z', fill: INK, sw: 2.6 }, { d: 'M54 80 H72 Q76 84 74 88 H56 Q52 87 54 80 Z', fill: INK, sw: 2.6 },
      line('M29 83 H43 M57 83 H71', 1.6), dot(84, 80, 9, WHITE, 2.6), { d: 'M84 76 L87.5 78.5 L86 82.5 H82 L80.5 78.5 Z', fill: INK, sw: 1.2 }],
    fx: 50, fy: 35, es: 7, gap: 8.5, main: 0, top: [50, 14] }),
};
const magnus: Bodies = {
  // Alce de cachecol.
  n: P => ({ back: [{ d: 'M46 18 Q36 6 26 8 Q28 2 34 1 Q30 -5 38 -5 Q40 0 43 -2 Q42 -8 49 -7 Q50 2 52 14 Z', fill: '#c89b63', sw: 3 },
      { d: 'M58 15 Q62 0 72 -2 Q70 -8 77 -7 Q78 -2 82 -4 Q86 2 80 4 Q86 6 82 10 Q72 10 64 18 Z', fill: '#c89b63', sw: 3 }],
    shapes: [{ d: 'M30 83 L33 62 C20 60 14 50 17 41 C20 34 30 32 38 26 C40 16 47 11 55 13 C72 17 79 37 74 58 L72 83 Z', fill: P.body },
      line('M17 44 Q16 52 24 54'), dot(21, 42, 1.8, P.face, 1),
      { d: 'M34 62 Q54 70 72 60 L72 67 Q54 77 34 69 Z', fill: P.scarf, sw: 3 }, { d: 'M64 68 L72 82 L64 82 Z', fill: P.scarf, sw: 2.6 }, base(P.body)],
    fx: 47, fy: 32, es: 6.2, gap: 6.5, main: 0, deco: false }),
  // Rainha viking: capacete com chifres e tranças loiras.
  q: P => ({ back: [{ d: 'M33 36 Q24 50 28 66 Q32 70 34 64 Q30 50 38 40 Z', fill: '#ffd36b', sw: 3 }, { d: 'M67 36 Q76 50 72 66 Q68 70 66 64 Q70 50 62 40 Z', fill: '#ffd36b', sw: 3 }],
    shapes: [{ d: QUEEN, fill: P.body }, { d: 'M24 78 Q50 86 76 78 L80 86 L20 86 Z', fill: P.dress, sw: 3.5 }, { d: 'M38 58 Q50 64 62 58 L60 63 Q50 69 40 63 Z', fill: P.dress, sw: 3 },
      { d: 'M33 28 Q33 10 50 10 Q67 10 67 28 Q50 32 33 28 Z', fill: '#c7ced9' }, line('M33 26 Q50 30 67 26 M50 10 V29', 2),
      { d: 'M34 20 Q20 18 18 2 Q26 10 36 14 Z', fill: '#fff3d6', sw: 3 }, { d: 'M66 20 Q80 18 82 2 Q74 10 64 14 Z', fill: '#fff3d6', sw: 3 }],
    fx: 50, fy: 41, es: 6.6, gap: 8, main: 0, deco: false }),
};
const fischer: Bodies = {
  // Águia: bico curvo amarelo e topete de penas.
  n: P => ({ back: [{ d: 'M60 52 Q84 54 84 82 Q72 76 62 66 Z', fill: P.shade, sw: 3.5 }],
    shapes: [{ d: 'M30 83 L33 60 C26 52 26 38 34 28 C42 16 60 14 70 24 C80 36 78 58 72 83 Z', fill: P.body },
      { d: 'M60 18 L72 8 L69 19 L82 15 L75 26 L84 30 L76 34', fill: P.shade },
      { d: 'M33 32 C20 31 13 39 15 49 C19 44 24 44 28 46 L36 41 Z', fill: P.acc, sw: 3 },
      line('M36 62 Q52 68 68 62', 2.4), line('M38 70 Q52 76 66 70', 2.4), base(P.body)],
    fx: 47, fy: 31, es: 6.4, gap: 7, main: 0, top: [56, 14] }),
  // Rainha Liberdade: coroa de raios e tocha erguida.
  q: P => ({ back: [{ d: 'M76 58 L80 22 L86 22 L84 58 Z', fill: '#c89b63', sw: 2.6 }, { d: 'M76 22 Q74 14 80 14 H86 Q92 14 90 22 Z', fill: GOLD, sw: 2.6 },
      { d: 'M83 13 Q76 4 82 -2 Q83 4 86 2 Q90 8 83 13 Z', fill: '#ff9a3d', sw: 2.4 }],
    shapes: [{ d: QUEEN, fill: P.body }, { d: 'M24 78 Q50 86 76 78 L80 86 L20 86 Z', fill: P.dress, sw: 3.5 }, line('M38 64 Q44 74 40 84 M62 64 Q56 74 60 84', 2.2),
      { d: 'M34 28 L28 12 L38 22 L40 6 L46 20 L50 2 L54 20 L60 6 L62 22 L72 12 L66 28 Q50 32 34 28 Z', fill: P.acc },
      dot(50, 24, 2.4, '#7cc8ff', 2)],
    fx: 50, fy: 41, es: 6.6, gap: 8, main: 0, arms: [38, 62, 66, 60], deco: false }),
};

export const BODIES: Record<string, Bodies> = { bip, bop, ferrugem, dragao, bagunca, gelo, espaco, monstros, judit, kasparov, mequinho, magnus, fischer };
/** Asas atrás da rainha e do rei dragão. */
export const WINGS: Record<string, (P: Paint) => Shape[]> = {
  dragao: P => [
    { d: 'M28 52 Q2 30 4 62 Q12 56 16 64 Q20 58 26 66 Z', fill: P.acc }, { d: 'M72 52 Q98 30 96 62 Q88 56 84 64 Q80 58 74 66 Z', fill: P.acc },
  ],
};
export { INK };
