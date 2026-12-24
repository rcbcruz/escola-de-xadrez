// Peças de montar dos corpos dos conjuntos (bodies.ts, bodiesFestas.ts e bodiesMestres.ts): formas prontas, silhuetas
// originais e cores fixas. Coordenadas do desenho: viewBox -4 -8 108 108, base em y 80–94.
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
  /** Cor da boca, quando ela cai em cima de barba, bico ou focinho claro (senão, a do rosto). */ mouth?: string;
  /** `false`: o corpo já tem o enfeite da cabeça (a rainha robô já tem antenas). */ deco?: false;
};
export type BodyFn = (P: Paint, white: boolean) => Body;
export type Bodies = Partial<Record<Kind, BodyFn>>;

export const INK = '#26324d';
export const circ = (cx: number, cy: number, r: number) => `M${cx - r} ${cy} a${r} ${r} 0 1 0 ${2 * r} 0 a${r} ${r} 0 1 0 ${-2 * r} 0`;
export const ell = (cx: number, cy: number, rx: number, ry: number) => `M${cx - rx} ${cy} a${rx} ${ry} 0 1 0 ${2 * rx} 0 a${rx} ${ry} 0 1 0 ${-2 * rx} 0`;
/** Retângulo de cantos redondos. */
export const rr = (x: number, y: number, w: number, h: number, r: number) => `M${x + r} ${y} H${x + w - r} Q${x + w} ${y} ${x + w} ${y + r} V${y + h - r} Q${x + w} ${y + h} ${x + w - r} ${y + h} H${x + r} Q${x} ${y + h} ${x} ${y + h - r} V${y + r} Q${x} ${y} ${x + r} ${y} Z`;
/** Engrenagem (coroa do rei robô). */
export const gear = (cx: number, cy: number, r1: number, r2: number, n: number) => {
  let d = '';
  for (let i = 0; i < n * 2; i++) {
    const a0 = (i / (n * 2)) * Math.PI * 2 - Math.PI / 2, a1 = ((i + 1) / (n * 2)) * Math.PI * 2 - Math.PI / 2; const r = i % 2 ? r1 : r2;
    d += `${i ? 'L' : 'M'}${(cx + Math.cos(a0) * r).toFixed(1)} ${(cy + Math.sin(a0) * r).toFixed(1)} L${(cx + Math.cos(a1) * r).toFixed(1)} ${(cy + Math.sin(a1) * r).toFixed(1)} `;
  }
  return d + 'Z';
};
/** Floco de neve (linhas). */
export const flake = (cx: number, cy: number, r: number) => [0, 60, 120].map(a => { const c = Math.cos(a * Math.PI / 180) * r, s = Math.sin(a * Math.PI / 180) * r; return `M${(cx - c).toFixed(1)} ${(cy - s).toFixed(1)} L${(cx + c).toFixed(1)} ${(cy + s).toFixed(1)}`; }).join(' ');
export const base = (fill: string): Shape => ({ d: 'M29 80 H71 a7 7 0 0 1 7 7 a7 7 0 0 1 -7 7 H29 a7 7 0 0 1 -7 -7 a7 7 0 0 1 7 -7 Z', fill });
export const line = (d: string, sw = 2.6): Shape => ({ d, fill: 'none', sw });
export const dot = (cx: number, cy: number, r: number, fill: string, sw = 2): Shape => ({ d: circ(cx, cy, r), fill, sw });
// Cores fixas de alguns detalhes.
export const GOLD = '#ffc93c', WHITE = '#ffffff', HAT = '#3a2f45', CARROT = '#ff9a3d', GLASS = '#cfeeff';
// Silhuetas originais, para variações que só trocam detalhes.
export const PAWN = 'M31 83 C33 63 40 54 50 54 C60 54 67 63 69 83 Z';
export const KNIGHT = 'M30 83 L33 62 C22 57 17 46 24 39 L39 26 C40 16 47 11 55 13 C72 17 79 37 74 58 L72 83 Z';
export const BISHOP = 'M50 12 C70 27 72 50 60 64 L67 83 L33 83 L40 64 C28 50 30 27 50 12 Z';
export const QUEEN = 'M50 24 C68 26 72 44 62 58 C70 64 78 74 80 86 L20 86 C22 74 30 64 38 58 C28 44 32 26 50 24 Z';
export const KING = 'M50 28 C78 30 84 60 72 76 L74 86 L26 86 L28 76 C16 60 22 30 50 28 Z';
