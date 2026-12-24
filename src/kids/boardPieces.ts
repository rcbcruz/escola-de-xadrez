// Peças do tabuleiro ("Fáceis de ver"): no tabuleiro a criança precisa saber na hora qual peça é qual, então aqui manda a
// silhueta do xadrez, não o rosto. Cada peça tem um topo só dela, alturas diferentes (peão pequeno, rei o maior), as claras
// são sempre claras e as escuras sempre escuras; o conjunto entra nas cores e nos efeitos.
// Coordenadas: viewBox 0 0 100 100 (a casa inteira), base em y 82–95. Só comandos absolutos M L H V C Q Z, porque o
// `test:kids` mede o quanto as silhuetas se parecem.
import type { Kind } from './engine';
import type { Paint } from './skins';

/** `c` = de onde vem a cor: corpo, base/gola do conjunto, ouro (só rei e rainha) e traço. */
export type Part = { d: string; c: 'body' | 'trim' | 'gold' | 'ink'; sw?: number; /** Só traço, sem preencher. */ line?: boolean };
export type BoardShape = { parts: Part[]; /** Centro do rosto e distância entre os olhos (0 = um olho só, de perfil). */ fx: number; fy: number; gap: number; /** Topo da peça. */ top: number };

const k = 0.5523;
const oval = (x: number, y: number, a: number, b = a) => `M${x - a} ${y} C${x - a} ${y - b * k} ${x - a * k} ${y - b} ${x} ${y - b} C${x + a * k} ${y - b} ${x + a} ${y - b * k} ${x + a} ${y} C${x + a} ${y + b * k} ${x + a * k} ${y + b} ${x} ${y + b} C${x - a * k} ${y + b} ${x - a} ${y + b * k} ${x - a} ${y} Z`;
const box = (x: number, y: number, w: number, h: number, r: number) => `M${x + r} ${y} H${x + w - r} Q${x + w} ${y} ${x + w} ${y + r} V${y + h - r} Q${x + w} ${y + h} ${x + w - r} ${y + h} H${x + r} Q${x} ${y + h} ${x} ${y + h - r} V${y + r} Q${x} ${y} ${x + r} ${y} Z`;

export const BOARD_SHAPES: Record<Kind, BoardShape> = {
  // Peão: pequeno, cabeça de bolinha.
  p: { fx: 50, fy: 46, gap: 6.5, top: 28, parts: [
    { d: 'M40 62 C40 72 33 76 30 86 H70 C67 76 60 72 60 62 Z', c: 'body' },
    { d: box(25, 82, 50, 13, 6), c: 'trim' },
    { d: oval(50, 46, 18), c: 'body' },
    { d: box(33, 60, 34, 8, 4), c: 'trim' },
  ] },
  // Torre: castelo largo e reto, com três dentes grandes.
  r: { fx: 50, fy: 57, gap: 8, top: 17, parts: [
    { d: 'M31 40 H69 L73 86 H27 Z', c: 'body' },
    { d: box(20, 82, 60, 13, 6), c: 'trim' },
    { d: 'M21 17 H36 V27 H43 V17 H57 V27 H64 V17 H79 V36 L71 44 H29 L21 36 Z', c: 'body' },
  ] },
  // Cavalo: cabeça de perfil, com focinho comprido, orelha e crina colorida.
  n: { fx: 45, fy: 34, gap: 0, top: 6, parts: [
    { d: 'M50 12 C58 6 66 10 68 16 C76 16 82 24 80 31 C87 36 88 46 84 52 C88 60 86 70 80 76 L64 74 L52 26 Z', c: 'trim' },
    { d: 'M32 86 C32 72 46 66 48 55 C42 60 35 59 31 63 C26 68 16 66 13 58 C11 52 15 47 19 42 C23 34 28 26 37 21 L38 6 L51 17 C68 22 77 40 75 60 C74 70 73 78 73 86 Z', c: 'body' },
    { d: 'M19 55 L22 52', c: 'ink', line: true, sw: 4.5 },
    { d: box(21, 82, 60, 13, 6), c: 'trim' },
  ] },
  // Bispo: chapéu pontudo de bispo, com o corte na diagonal e a bolinha em cima.
  b: { fx: 48, fy: 48.5, gap: 6.5, top: 5, parts: [
    { d: 'M41 66 C41 74 32 77 28 86 H72 C68 77 59 74 59 66 Z', c: 'body' },
    { d: box(23, 82, 54, 13, 6), c: 'trim' },
    // O corte é um recorte de verdade no contorno: aparece em qualquer tamanho e nas duas cores.
    { d: 'M50 14 C54 17 57 20 60 23 L49 38 L57 44 L68 33 C73 42 72 49 69 53 Q64 63 50 63 Q36 63 31 53 C26 40 35 25 50 14 Z', c: 'body' },
    { d: oval(50, 11.5, 6), c: 'trim' },
    { d: box(30, 61, 40, 8, 4), c: 'trim' },
  ] },
  // Rainha: coroa aberta de ouro, cinco pontas com bolinhas, mais larga que o corpo.
  q: { fx: 50, fy: 64, gap: 7.5, top: 5, parts: [
    { d: 'M34 48 C38 62 30 74 24 86 H76 C70 74 62 62 66 48 Z', c: 'body' },
    { d: box(19, 82, 62, 13, 6), c: 'trim' },
    { d: 'M30 49 L13 24 L31 30 L32 14 L43.5 27 L50 11 L56.5 27 L68 14 L69 30 L87 24 L70 49 Z', c: 'body', sw: 4 },
    { d: box(27, 45, 46, 10, 5), c: 'gold' },
    { d: oval(13.5, 22, 5.6), c: 'gold', sw: 3.4 }, { d: oval(31.5, 13, 5.6), c: 'gold', sw: 3.4 }, { d: oval(50, 10.5, 5.6), c: 'gold', sw: 3.4 }, { d: oval(68.5, 13, 5.6), c: 'gold', sw: 3.4 }, { d: oval(86.5, 22, 5.6), c: 'gold', sw: 3.4 },
  ] },
  // Rei: o maior, coroa fechada e uma cruz grande em cima.
  k: { fx: 50, fy: 65, gap: 8, top: 5, parts: [
    { d: 'M28 50 C28 62 24 74 21 86 H79 C76 74 72 62 72 50 Z', c: 'body' },
    { d: box(17, 82, 66, 13, 6), c: 'trim' },
    { d: 'M46 5 H54 V10.5 H61 V18.5 H54 V30 H46 V18.5 H39 V10.5 H46 Z', c: 'gold', sw: 3.8 },
    { d: 'M28 47 C12 30 34 17 50 32 C66 17 88 30 72 47 Z', c: 'body' },
    { d: box(23, 44, 54, 11, 5), c: 'gold' },
  ] },
};

const hex = (c: string) => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16));
export const mixc = (a: string, b: string, t: number) => { const B = hex(b); return '#' + hex(a).map((x, i) => Math.round(x * (1 - t) + B[i] * t).toString(16).padStart(2, '0')).join(''); };
export const lum = (c: string) => { const [r, g, b] = hex(c); return (r * 0.299 + g * 0.587 + b * 0.114) / 255; };

export type BoardPaint = Record<Part['c'], string> & { /** Contorno de fora (só nas escuras) e cor do rosto. */ rim: string | null; face: string; out: string };
/** Cores da peça no tabuleiro: mantém o tom do conjunto, mas a clara fica sempre bem clara e a escura sempre bem escura. */
export function boardPaint(P: Paint, white: boolean): BoardPaint {
  let body = P.body;
  for (let i = 0; i < 20 && (white ? lum(body) < 0.93 : lum(body) > 0.25); i++) body = mixc(body, white ? '#ffffff' : '#12101f', 0.16);
  // Base, gola e crina: a cor mais viva do conjunto, num meio-tom que aparece tanto na clara quanto na escura.
  // O amarelo fica de fora: ouro é só do rei e da rainha.
  const yellow = (c: string) => { const [r, g, b] = hex(c); return r > 190 && g > 160 && b < 150; };
  const all = [P.dress, P.cape, P.scarf, P.acc].filter(c => /^#[0-9a-f]{6}$/i.test(c) && !yellow(c));
  const vivid = (c: string) => { const v = hex(c); return Math.max(...v) - Math.min(...v); };
  let trim = all.sort((a, b) => vivid(b) - vivid(a))[0] ?? '#ff6b6b';
  for (let i = 0; i < 12 && lum(trim) > 0.66; i++) trim = mixc(trim, '#7a2a00', 0.1);
  for (let i = 0; i < 12 && lum(trim) < (white ? 0.3 : 0.42); i++) trim = mixc(trim, '#ffffff', 0.12);
  return { body, trim, gold: '#ffc531', ink: white ? '#26324d' : '#f4efff', out: white ? '#26324d' : '#0c0a17', rim: white ? null : '#ffffff', face: white ? '#26324d' : '#ffffff' };
}
