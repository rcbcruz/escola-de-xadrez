// Corpos próprios de cada conjunto de peças: a skin pode transformar o personagem por inteiro
// (o cavalo vira cavalo-pesadelo, dragão ou cavalo-marinho; a torre vira vulcão, barril ou torre assombrada).
// A essência fica: a mesma silhueta de peça (base, tamanho, onde fica o rosto) e o rosto com os humores.
// Coordenadas do desenho dos personagens: viewBox -4 -8 108 108, base em y 80–94.
import type { Kind } from './engine';
import type { Paint } from './skins';

export type Shape = { d: string; fill: string; t?: string; sw?: number };
export type Body = {
  back?: Shape[]; shapes: Shape[];
  /** Centro do rosto, tamanho dos olhos e distância entre eles. */ fx: number; fy: number; es: number; gap: number;
  /** Ombros dos bracinhos [esq x, y, dir x, y]. */ arms?: [number, number, number, number];
  /** Sem os detalhes do Beto e da Rita (arminho, bigode, cílios, brincos). */ plain?: boolean;
  /** Índice do corpo em `shapes` (onde vai o desenho da roupa). */ main?: number;
};
export type BodyFn = (P: Paint, white: boolean) => Body;
export type Bodies = Partial<Record<Kind, BodyFn>>;

const INK = '#26324d';
const circ = (cx: number, cy: number, r: number) => `M${cx - r} ${cy} a${r} ${r} 0 1 0 ${2 * r} 0 a${r} ${r} 0 1 0 ${-2 * r} 0`;
const base = (fill: string): Shape => ({ d: 'M29 80 H71 a7 7 0 0 1 7 7 a7 7 0 0 1 -7 7 H29 a7 7 0 0 1 -7 -7 a7 7 0 0 1 7 -7 Z', fill });
const line = (d: string, sw = 2.6): Shape => ({ d, fill: 'none', sw });

// ---------- Cavalos ----------
/** Cavalo-pesadelo: cabeça comprida e ossuda, crina de fogo, orelhas pontudas. Medonho, mas ainda é o Caco. */
const pesadelo: BodyFn = P => ({
  shapes: [
    { d: 'M54 4 L58 -6 L63 4 L70 -4 L71 8 L81 4 L78 16 L89 16 L81 26 L91 31 L82 38 L90 47 L79 49 L84 58 L74 58 Z', fill: P.acc, sw: 3 },
    { d: 'M30 83 L33 62 C21 58 13 48 18 40 L22 37 L18 33 L27 30 L38 21 C39 11 46 6 55 8 C73 12 80 36 75 58 L72 83 Z', fill: P.body },
    { d: 'M42 14 L33 -4 L50 9 Z', fill: P.body }, { d: 'M50 9 L48 -2 L56 7 Z', fill: P.shade, sw: 3 },
    line('M40 62 Q48 66 58 62 M42 70 Q50 74 60 70', 2.4), { d: circ(23, 41, 2.2), fill: P.acc, sw: 1.6 }, base(P.body),
  ],
  fx: 45, fy: 30, es: 6.6, gap: 6.8, arms: [31, 68, 73, 66], main: 1,
});
/** Dragão: focinho comprido, chifres para trás e espinhos no pescoço. */
const dragao: BodyFn = P => ({
  shapes: [
    { d: 'M74 24 L86 25 L78 32 L89 38 L78 43 L87 51 L76 53 L82 60 L73 60 Z', fill: P.acc, sw: 3 },
    { d: 'M28 83 L32 62 C17 60 9 50 15 42 L29 34 C29 22 40 12 54 12 C72 14 80 34 76 58 L72 83 Z', fill: P.body },
    { d: 'M48 14 L54 -6 L60 12 Z', fill: P.acc }, { d: 'M60 16 L74 0 L69 20 Z', fill: P.acc },
    { d: circ(19, 44, 2), fill: P.face, sw: 1 }, line('M15 50 Q24 54 32 50', 2.4), base(P.body),
  ],
  fx: 44, fy: 31, es: 6.4, gap: 6.6, arms: [31, 68, 74, 66], main: 1,
});
/** Cavalo-marinho pirata: focinho de tubo, barbatana nas costas e rabo enrolado. */
const marinho: BodyFn = P => ({
  shapes: [
    { d: 'M66 26 Q84 30 80 44 Q86 52 76 60 L70 46 Z', fill: P.acc, sw: 3 },
    { d: 'M34 83 C40 74 52 72 56 64 C46 60 42 50 44 42 L38 38 L16 40 L16 32 L38 28 C40 16 50 10 60 14 C72 18 74 34 68 44 C78 52 76 68 64 74 C70 78 68 86 60 84 Z', fill: P.body },
    line('M50 50 Q58 52 64 48 M48 58 Q56 60 62 56', 2.4), { d: 'M48 12 L52 0 L58 10 L64 2 L64 14 Z', fill: P.acc, sw: 3 }, base(P.body),
  ],
  fx: 50, fy: 28, es: 6.2, gap: 6.4, arms: [38, 70, 70, 66], main: 1,
});
/** Cavalo-robô: cabeça de lata quadrada, crina de pecinhas e parafusos. */
const roboCavalo: BodyFn = P => ({
  shapes: [
    { d: 'M64 12 h7 v6 h6 v9 h6 v10 h-5 v9 h5 v10 h-6 L73 40 L68 16 Z', fill: P.acc, sw: 3 },
    { d: 'M30 83 L33 62 L20 56 L18 40 L34 28 L34 14 Q34 10 38 10 L62 10 Q68 10 70 16 L76 32 L76 60 L72 83 Z', fill: P.body },
    { d: 'M20 46 H30', fill: 'none', sw: 3 }, { d: circ(24, 52, 1.8), fill: P.face, sw: 1 },
    { d: circ(40, 70, 2.4), fill: P.acc, sw: 1.6 }, { d: circ(62, 70, 2.4), fill: P.acc, sw: 1.6 }, base(P.body),
  ],
  fx: 46, fy: 30, es: 6.6, gap: 7, arms: [31, 68, 75, 66], main: 1,
});
/** Cavalo da tempestade (Lorde Bagunça): crina de redemoinhos e um raio na testa. */
const tempestade: BodyFn = P => ({
  shapes: [
    { d: 'M60 10 q12 -10 18 2 q-8 -2 -8 6 q14 -4 16 10 q-8 -4 -10 4 q12 2 10 14 q-6 -6 -10 0 q8 6 4 16 L72 56 L66 14 Z', fill: P.acc, sw: 3 },
    { d: 'M30 83 L33 62 C22 57 17 46 24 39 L39 26 C40 16 47 11 55 13 C72 17 79 37 74 58 L72 83 Z', fill: P.body },
    { d: 'M44 16 L41 2 L53 12 Z', fill: P.body }, { d: 'M50 16 L45 24 L50 24 L46 32 L55 21 L50 21 L54 16 Z', fill: P.acc, sw: 2 },
    { d: circ(25.5, 44, 1.6), fill: P.face, sw: 1 }, base(P.body),
  ],
  fx: 46, fy: 34, es: 6.4, gap: 6.5, main: 1,
});
/** Unicórnio de gelo: chifre de cristal e crina de lascas de gelo. */
const unicornio: BodyFn = P => ({
  shapes: [
    { d: 'M58 12 L68 4 L67 15 L79 12 L74 23 L84 26 L76 33 L83 42 L74 44 L78 54 L72 56 Z', fill: P.acc, sw: 3 },
    { d: 'M30 83 L33 62 C22 57 17 46 24 39 L39 26 C40 16 47 11 55 13 C72 17 79 37 74 58 L72 83 Z', fill: P.body },
    { d: 'M44 16 L41 4 L53 12 Z', fill: P.body }, { d: 'M40 20 L30 -6 L48 16 Z', fill: '#ffffff', sw: 3 }, line('M36 8 L42 10 M33 0 L39 3', 2),
    { d: circ(25.5, 44, 1.6), fill: P.face, sw: 1 }, base(P.body),
  ],
  fx: 46, fy: 33, es: 6.4, gap: 6.5, main: 1,
});
/** Cavalo alienígena: duas anteninhas com bolinha e pintas na pele. */
const alien: BodyFn = P => ({
  shapes: [
    line('M48 14 Q44 2 38 -2 M58 14 Q62 2 70 -2', 3), { d: circ(38, -2, 4), fill: P.acc, sw: 2.4 }, { d: circ(70, -2, 4), fill: P.acc, sw: 2.4 },
    { d: 'M30 83 L33 62 C22 57 17 46 24 39 L39 26 C40 16 47 11 55 13 C72 17 79 37 74 58 L72 83 Z', fill: P.body },
    { d: circ(64, 46, 3.5), fill: P.shade, sw: 0.1 }, { d: circ(56, 66, 4.5), fill: P.shade, sw: 0.1 }, { d: circ(68, 30, 2.6), fill: P.shade, sw: 0.1 },
    { d: circ(25.5, 44, 1.6), fill: P.face, sw: 1 }, base(P.body),
  ],
  fx: 46, fy: 33, es: 7, gap: 6.8, main: 3,
});

// ---------- Torres ----------
/** Torre assombrada: torta, rachada, com a porta brilhando. */
const assombrada: BodyFn = P => ({
  shapes: [
    { d: 'M29 83 L33 34 L69 30 L73 83 Z', fill: P.body },
    { d: 'M26 18 L36 19 L36 26 L45 25 L46 17 L55 16 L55 24 L64 23 L65 14 L75 13 L71 32 L31 36 Z', fill: P.body },
    { d: 'M43 83 V72 Q50 63 57 72 V83', fill: P.acc }, line('M64 42 L59 50 L65 55 L61 62', 2.4), line('M36 64 L40 70', 2.4), base(P.shade),
  ],
  fx: 50, fy: 49, es: 6.8, gap: 8.5,
});
/** Vulcão do dragão: lava escorrendo do topo. */
const vulcao: BodyFn = P => ({
  shapes: [
    { d: 'M22 83 L38 24 L62 24 L78 83 Z', fill: P.body },
    { d: 'M37 28 Q40 12 46 20 Q50 6 54 20 Q60 12 63 28 L60 40 Q56 34 54 42 Q50 34 46 40 Q42 34 40 40 Z', fill: P.acc },
    { d: 'M42 83 V73 Q50 65 58 73 V83', fill: P.shade }, base(P.body),
  ],
  fx: 50, fy: 52, es: 6.8, gap: 8.5,
});
/** Barril pirata com bandeirinha. */
const barril: BodyFn = P => ({
  shapes: [
    line('M50 22 V2', 3), { d: 'M50 2 L66 6 L50 11 Z', fill: P.face === INK ? '#26324d' : '#fff4dc', sw: 2.4 },
    { d: 'M30 83 C23 62 23 42 30 22 L70 22 C77 42 77 62 70 83 Z', fill: P.body },
    { d: 'M27 34 Q50 40 73 34 L74 40 Q50 46 26 40 Z', fill: P.acc, sw: 2.6 }, { d: 'M26 68 Q50 74 74 68 L73 74 Q50 80 27 74 Z', fill: P.acc, sw: 2.6 },
    base(P.shade),
  ],
  fx: 50, fy: 52, es: 6.8, gap: 8.5, main: 2,
});

// ---------- Monstros: peão, bispo, rainha e rei ----------
/** Peão fantasminha, com a barra ondulada por cima da base. */
const fantasma: BodyFn = P => ({
  shapes: [base(P.shade), { d: 'M30 84 V42 C30 14 70 14 70 42 V84 Q65 77 60 84 Q55 77 50 84 Q45 77 40 84 Q35 77 30 84 Z', fill: P.body }],
  fx: 50, fy: 40, es: 7, gap: 8.5, arms: [31, 60, 69, 60], main: 1,
});
/** Bispo múmia: o mesmo chapéu, todo enfaixado, com uma ponta de faixa solta. */
const mumia: BodyFn = P => ({
  shapes: [
    { d: 'M50 12 C70 27 72 50 60 64 L67 83 L33 83 L40 64 C28 50 30 27 50 12 Z', fill: P.body }, { d: circ(50, 9, 6), fill: P.acc },
    line('M41 24 L59 20 M36 32 L64 27', 2.2), line('M38 68 L62 65 M36 76 L64 72', 2.2), { d: 'M62 66 q10 2 12 10 q-6 -2 -9 -6 Z', fill: P.body, sw: 2.4 }, base(P.body),
  ],
  fx: 50, fy: 45, es: 7, gap: 8.5,
});
/** Rainha bruxa: chapéu pontudo e vestido rodado. */
const bruxa: BodyFn = P => ({
  shapes: [
    { d: 'M50 24 C68 26 72 44 62 58 C70 64 78 74 80 86 L20 86 C22 74 30 64 38 58 C28 44 32 26 50 24 Z', fill: P.body },
    { d: 'M24 78 Q50 86 76 78 L80 86 L20 86 Z', fill: P.dress, sw: 3.5 }, { d: 'M38 58 Q50 64 62 58 L60 63 Q50 69 40 63 Z', fill: P.dress, sw: 3 },
    { d: 'M24 29 Q50 36 76 29 Q50 22 24 29 Z', fill: P.cape, sw: 3 }, { d: 'M36 28 L50 -6 Q56 -9 58 -2 L56 4 L64 27 Z', fill: P.cape, sw: 3.5 },
    { d: 'M39 22 Q50 25 61 22 L62 26 Q50 29 38 26 Z', fill: P.acc, sw: 2.4 },
  ],
  fx: 50, fy: 41, es: 6.6, gap: 8, arms: [38, 62, 62, 62], main: 0,
});
/** Rei vampiro: capa de gola alta, coroa pequena, sem bigode. */
const vampiro: BodyFn = P => ({
  back: [{ d: 'M20 46 L8 16 L32 36 Q50 30 68 36 L92 16 L80 46 C90 62 88 82 82 88 L18 88 C12 82 10 62 20 46 Z', fill: P.cape }],
  shapes: [
    { d: 'M50 28 C78 30 84 60 72 76 L74 86 L26 86 L28 76 C16 60 22 30 50 28 Z', fill: P.body },
    { d: 'M38 60 L50 72 L62 60 L58 80 L42 80 Z', fill: P.shade, sw: 3 },
    { d: 'M34 32 L36 20 L43 26 L50 16 L57 26 L64 20 L66 32 Q50 36 34 32 Z', fill: P.acc }, { d: 'M50 33 L46 40 L54 40 Z', fill: P.shade, sw: 2.4 },
  ],
  fx: 50, fy: 48, es: 6.6, gap: 9, plain: true,
});

// ---------- Dragões: peão no ovo e realeza com asas ----------
const asas = (fill: string): Shape[] => [
  { d: 'M28 52 Q2 30 4 62 Q12 56 16 64 Q20 58 26 66 Z', fill }, { d: 'M72 52 Q98 30 96 62 Q88 56 84 64 Q80 58 74 66 Z', fill },
];
const ovinho: BodyFn = P => ({
  shapes: [
    { d: 'M31 83 C33 63 40 54 50 54 C60 54 67 63 69 83 Z', fill: P.body }, { d: circ(50, 34, 20), fill: P.body },
    { d: 'M28 86 L28 68 L34 74 L40 66 L46 74 L52 66 L58 74 L64 66 L70 72 L72 86 Z', fill: '#fff7e6', sw: 3 }, base(P.shade),
  ],
  fx: 50, fy: 35, es: 7, gap: 8.5, arms: [31, 66, 69, 66],
});

export const BODIES: Record<string, Bodies> = {
  monstros: { p: fantasma, r: assombrada, b: mumia, n: pesadelo, q: bruxa, k: vampiro },
  dragao: { n: dragao, r: vulcao, p: ovinho },
  ferrugem: { n: marinho, r: barril },
  bip: { n: roboCavalo }, bop: { n: roboCavalo },
  bagunca: { n: tempestade },
  gelo: { n: unicornio },
  espaco: { n: alien },
};
/** Asas atrás da rainha e do rei dragão. */
export const WINGS: Record<string, (P: Paint) => Shape[]> = { dragao: P => asas(P.acc) };
