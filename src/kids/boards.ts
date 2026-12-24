// Tabuleiros da Loja: valem com qualquer conjunto de peças (`kid.board`). Cada um tem as duas cores, um desenho clarinho
// próprio nas casas e uma moldura com enfeite. Só dados; quem desenha é o BoardFx.tsx.
// Cor nova: a casa escura não pode ser vermelha, amarela ou azul forte, senão somem o perigo, a bolinha e a peça escolhida
// (o `test:kids` mede todos esses avisos em cada tabuleiro daqui).
import type { Skin } from './skins';

export type BoardId = 'madeira' | 'lousa' | 'chocolate' | 'mar' | 'doces' | 'bosque' | 'lua' | 'salao';
/** Um traço do desenho, em volta de (0,0), numa casa de 40×40. `w` = só o contorno, com essa grossura; `o` = opacidade. */
export type Mark = { d: string; c: string; o: number; w?: number };
export type ShopBoard = {
  id: BoardId; name: string; about: string; /** Moedas. */ price: number;
  board: Skin['board']; burst: string[];
  /** Enfeite da moldura: cor e jeito da linha. */ trim: string; edge: 'solid' | 'dashed' | 'dotted';
  /** Desenhos das casas escuras e das claras (ver `marksAt`). */ dark: Mark[][]; light: Mark[][];
};

const W = '#ffffff';
/** Bolinha em (x, y) de raio r. */
const dot = (x: number, y: number, r: number) => `M${x - r} ${y} a${r} ${r} 0 1 0 ${r * 2} 0 a${r} ${r} 0 1 0 ${-r * 2} 0 Z`;
const line = (d: string, c: string, o: number, w: number): Mark => ({ d, c, o, w });
const fill = (d: string, c: string, o: number): Mark => ({ d, c, o });

// Veios da madeira: deitados nas escuras e em pé nas claras, como tacos de um tabuleiro de verdade.
const GRAIN = ['M-20 -13 C-8 -17 4 -9 20 -13 M-20 -5 C-6 -9 8 0 20 -4 M-20 4 C-10 0 6 9 20 5 M-20 13 C-4 9 10 17 20 13',
  'M-20 -14 C-8 -15 8 -16 20 -13 M-20 -7 C-10 -10 12 -12 20 -5 M-20 7 C-10 11 12 12 20 5 M-20 14 C-6 16 8 15 20 14 M-8 0 C-6 -5 9 -5 11 0 C9 5 -6 5 -8 0 Z M-3 0 C-1 -2 4 -2 6 0',
  'M-20 -11 C-4 -8 6 -15 20 -11 M-20 -2 C-8 2 10 -6 20 -1 M-20 9 C-4 5 6 12 20 8 M-12 16 H8'];
const UP = ['M-13 -20 C-17 -8 -9 4 -13 20 M-3 -20 C1 -8 -7 6 -3 20 M8 -20 C4 -6 12 6 8 20', 'M-10 -20 C-8 -6 -13 8 -9 20 M2 -20 C6 -8 0 8 3 20 M13 -20 C11 -8 16 6 13 20'];

export const BOARDS: ShopBoard[] = [
  { id: 'madeira', name: 'Mesa de Madeira', price: 40, about: 'Tacos de madeira com veios, como nos tabuleiros dos campeões.',
    board: { light: '#f2deb8', dark: '#a1785a', frame: '#5a3a24' }, trim: '#d8a868', edge: 'solid', burst: ['#d8a868', '#f2deb8', '#ffffff', '#a1785a'],
    dark: GRAIN.map(d => [line(d, '#4a2a16', 0.26, 1.7)]), light: UP.map(d => [line(d, '#a1785a', 0.24, 1.6)]) },
  { id: 'lousa', name: 'Quadro da Escola', price: 50, about: 'Rabiscos de giz: estrela, coração, coroa e carinha feliz.',
    board: { light: '#e7efe6', dark: '#567059', frame: '#8d5f3a' }, trim: '#e8c794', edge: 'solid', burst: ['#ffffff', '#ffe38a', '#ffb3c6', '#bfe6ff'],
    dark: [
      [line('M0 -12 L3.4 -4 L12 -3.6 L5.4 2 L7.6 10.4 L0 5.6 L-7.6 10.4 L-5.4 2 L-12 -3.6 L-3.4 -4 Z', W, 0.36, 2.2)],
      [line('M0 11 C-15 1 -11 -11 -4 -10 Q0 -9 0 -4 Q0 -9 4 -10 C11 -11 15 1 0 11 Z', W, 0.36, 2.2)],
      [line('M-12 8 L-13 -7 L-6 0 L0 -10 L6 0 L13 -7 L12 8 Z', W, 0.36, 2.2)],
      [line(dot(0, 0, 11) + ' M-5 -4 V-1 M5 -4 V-1 M-6 4 Q0 10 6 4', W, 0.36, 2.2)],
      [line('M0 0 q3 -4 6 0 q1 7 -6 7 q-9 -1 -8 -9 q2 -9 11 -8 q9 2 9 10', W, 0.36, 2.2)],
    ],
    light: [[line('M-5 -5 L5 5 M5 -5 L-5 5', '#567059', 0.2, 2.2)], [line(dot(0, 0, 6), '#567059', 0.2, 2.2)]] },
  { id: 'chocolate', name: 'Barra de Chocolate', price: 60, about: 'Quadradinhos de chocolate preto e branco, com papel dourado em volta.',
    board: { light: '#f8e6cd', dark: '#6f4433', frame: '#4a2419' }, trim: '#f0c65a', edge: 'dashed', burst: ['#6f4433', '#f8e6cd', '#f0c65a', '#a86a4a'],
    dark: [[line('M-13.5 13.5 V-13.5 H13.5', W, 0.3, 2.8), line('M13.5 -13.5 V13.5 H-13.5', '#1d0c06', 0.42, 2.8), line('M-20 -20 L-13.5 -13.5 M20 20 L13.5 13.5 M20 -20 L13.5 -13.5 M-20 20 L-13.5 13.5', '#1d0c06', 0.24, 1.4)]],
    light: [[line('M-13.5 13.5 V-13.5 H13.5', W, 0.95, 2.8), line('M13.5 -13.5 V13.5 H-13.5', '#a86a4a', 0.38, 2.8), line('M-20 -20 L-13.5 -13.5 M20 20 L13.5 13.5 M20 -20 L13.5 -13.5 M-20 20 L-13.5 13.5', '#a86a4a', 0.22, 1.4)]] },
  { id: 'mar', name: 'Fundo do Mar', price: 70, about: 'Peixinhos, algas, conchas e bolhas passeando entre as casas.',
    board: { light: '#dff6f2', dark: '#2a969b', frame: '#17555f' }, trim: '#ffb08a', edge: 'dotted', burst: ['#ffffff', '#bff4ee', '#ffb08a', '#2a969b'],
    dark: [
      [fill('M-13 0 Q-3 -11 7 -1.5 L13 -8 Q11 0 13 8 L7 1.5 Q-3 11 -13 0 Z', W, 0.3), fill(dot(-6.5, -1.5, 1.7), '#17555f', 0.6), line('M-1 -4 Q2 0 -1 4', '#17555f', 0.35, 1.6)],
      [line('M-6 16 Q-13 9 -6 2 T-6 -13 M5 16 Q12 10 5 4 T5 -7', W, 0.3, 3.2)],
      [fill('M0 12 L-13 -2 Q-12 -12 0 -12 Q12 -12 13 -2 Z', W, 0.28), line('M0 11 V-11 M-1 11 L-7 -9 M1 11 L7 -9', '#17555f', 0.32, 1.6)],
      [line(dot(-4, 4, 7) + ' ' + dot(8, -6, 4.2) + ' ' + dot(-6, -11, 2.6), W, 0.36, 2.2)],
    ],
    light: [[line(dot(3, 2, 5) + ' ' + dot(-6, -6, 2.8), '#2a969b', 0.24, 1.8)], [line('M-11 -3 q5.5 -6 11 0 t11 0 M-11 6 q5.5 -6 11 0 t11 0', '#2a969b', 0.2, 2)]] },
  { id: 'doces', name: 'Terra dos Doces', price: 90, about: 'Pirulito, bala, rosquinha e bolinho, com moldura de bengala doce.',
    board: { light: '#fff4f8', dark: '#e79ac4', frame: '#c2447f' }, trim: '#ffffff', edge: 'dashed', burst: ['#ffffff', '#ff9ac0', '#9fe0c8', '#ffe38a', '#c9b3f2'],
    dark: [
      [line('M2.5 5 L8 16', W, 0.42, 3), fill(dot(-1, -4, 10.5), W, 0.3), line('M-1 -4 q2.5 -3.5 5 0 q.5 6 -5 6 q-7.5 -1 -6.5 -8 q2 -7 9.5 -6', '#c2447f', 0.34, 1.8)],
      [fill('M-7 0 L-16 -7 Q-13 0 -16 7 Z M7 0 L16 -7 Q13 0 16 7 Z', W, 0.32), fill(dot(0, 0, 8), W, 0.3), line('M-4 -6 Q0 0 -4 6 M3 -7 Q7 0 3 7', '#c2447f', 0.32, 1.8)],
      [{ d: dot(0, 0, 9), c: W, o: 0.32, w: 8 }, line('M-9 -4 l2 -2 M2 -10 l2 1 M9 1 l-1 3 M-3 9 l3 0 M-10 5 l1 2', '#c2447f', 0.36, 1.8)],
      [fill('M-10 1 H10 L7 14 H-7 Z', W, 0.36), fill('M-12 1 Q-14 -6 -6 -7 Q-5 -14 1 -13 Q8 -13 7 -7 Q14 -6 12 1 Z', W, 0.36), line('M-4 3 L-3 12 M4 3 L3 12', '#c2447f', 0.32, 1.6)],
    ],
    light: [[line('M-9 -7 l4 2', '#e4589a', 0.4, 2.4), line('M6 -10 l1 4', '#4fb391', 0.42, 2.4), line('M8 5 l-4 2', '#e0a92c', 0.45, 2.4), line('M-6 8 l3 3', '#8e6fd1', 0.38, 2.4)],
      [line('M-4 -10 l3 3', '#8e6fd1', 0.38, 2.4), line('M10 -3 l-4 1', '#e4589a', 0.4, 2.4), line('M-10 3 l1 4', '#e0a92c', 0.45, 2.4), line('M3 9 l4 -1', '#4fb391', 0.42, 2.4)]] },
  { id: 'bosque', name: 'Bosque Encantado', price: 110, about: 'Cogumelos, folhas, trevos e bolotas num chão de musgo.',
    board: { light: '#f3f2d6', dark: '#7f9b5c', frame: '#5b4327' }, trim: '#c7e08a', edge: 'dashed', burst: ['#c7e08a', '#ffffff', '#e8825f', '#ffe38a'],
    dark: [
      [fill('M-4 1 H4 L5.5 12 Q0 15 -5.5 12 Z', W, 0.5), fill('M-14 2 Q-13 -13 0 -13 Q13 -13 14 2 Q0 6 -14 2 Z', W, 0.34), fill(dot(-6, -3, 2.4) + ' ' + dot(2, -7, 2.8) + ' ' + dot(8, -1, 2), '#4c6630', 0.45)],
      [fill('M-11 11 Q-14 -11 11 -11 Q14 11 -11 11 Z', W, 0.32), line('M-13 13 L6 -6 M-3 3 V-5 M-3 3 H6', '#4c6630', 0.42, 1.8)],
      [fill(`${dot(0, -7, 5.6)} ${dot(-6.4, 2, 5.6)} ${dot(6.4, 2, 5.6)}`, W, 0.34), line('M0 1 Q1 9 5 14', W, 0.42, 2.4)],
      [fill('M-8 -2 H8 Q8 9 0 14 Q-8 9 -8 -2 Z', W, 0.32), fill('M-10 -2 Q-10 -9 0 -9 Q10 -9 10 -2 Z', W, 0.5), line('M0 -9 Q0 -13 4 -14', W, 0.5, 2.2)],
    ],
    light: [[line('M-7 8 Q-8 1 -11 -2 M-6 8 Q-6 0 -5 -4 M-5 8 Q-3 2 1 0', '#7f9b5c', 0.4, 1.9)], [fill(`${dot(5, -5, 2.4)} ${dot(9, -2, 2.4)} ${dot(8, 3, 2.4)} ${dot(3, 3, 2.4)} ${dot(1, -2, 2.4)}`, '#e8825f', 0.3), fill(dot(5.2, -0.4, 2), '#e0a92c', 0.5)]] },
  { id: 'lua', name: 'Passeio na Lua', price: 130, about: 'Crateras, foguete, planeta e estrelas, com luzinhas em volta.',
    board: { light: '#eceef5', dark: '#858aa6', frame: '#23274a' }, trim: '#ffe38a', edge: 'dotted', burst: ['#ffe38a', '#ffffff', '#b9c0e6', '#ff9a3d'],
    dark: [
      [fill('M-14 -2 a10 7 0 1 0 20 0 a10 7 0 1 0 -20 0 Z', '#23274a', 0.22), line('M-14 -2 a10 7 0 0 1 20 0', W, 0.38, 2), fill('M4 11 a5 3.4 0 1 0 10 0 a5 3.4 0 1 0 -10 0 Z', '#23274a', 0.22), line('M4 11 a5 3.4 0 0 1 10 0', W, 0.38, 1.8)],
      [fill('M0 -14 Q8 -6 6 7 H-6 Q-8 -6 0 -14 Z', W, 0.42), fill('M-6 1 L-12 9 L-5 7 Z M6 1 L12 9 L5 7 Z', W, 0.34), fill(dot(0, -3, 2.8), '#23274a', 0.45), fill('M-3 9 H3 L0 15 Z', '#ffe38a', 0.6)],
      [fill(dot(0, 0, 8), W, 0.36), line('M-6.5 4.5 Q-17 10 -13 4 M6.5 -4.5 Q17 -10 13 -4 M-14 7 Q-2 7 14 -7', W, 0.42, 2.2)],
      [fill('M0 -11 Q1.4 -1.4 11 0 Q1.4 1.4 0 11 Q-1.4 1.4 -11 0 Q-1.4 -1.4 0 -11 Z', '#fff3c4', 0.48), fill(dot(10, -10, 1.8) + ' ' + dot(-10, 10, 1.5), W, 0.5)],
    ],
    light: [[line('M-9 1 a6 4 0 1 0 12 0 a6 4 0 1 0 -12 0 Z', '#858aa6', 0.3, 1.8), line('M4 -8 a3.4 2.3 0 1 0 6.8 0 a3.4 2.3 0 1 0 -6.8 0 Z', '#858aa6', 0.28, 1.6)], [fill(dot(-6, -6, 1.6) + ' ' + dot(7, 2, 2) + ' ' + dot(-3, 8, 1.4), '#858aa6', 0.36)]] },
  { id: 'salao', name: 'Salão do Rei', price: 200, about: 'Mármore e tapete real com coroas de ouro. O mais chique da Loja!',
    board: { light: '#f7f0e2', dark: '#77638f', frame: '#c8952a' }, trim: '#fff0b8', edge: 'solid', burst: ['#ffd98a', '#ffffff', '#c9b3f2', '#c8952a'],
    dark: [
      [fill('M-12 9 L-14 -8 L-6 -1 L0 -12 L6 -1 L14 -8 L12 9 Z', '#ffd98a', 0.34), fill(`${dot(-14, -9, 2)} ${dot(0, -13, 2.2)} ${dot(14, -9, 2)}`, '#ffd98a', 0.46), line('M-11 13 H11', '#ffd98a', 0.38, 2.4)],
      [fill('M0 -14 Q6 -6 2.6 3 H-2.6 Q-6 -6 0 -14 Z M4.5 3 Q6 -8 12 -7 Q17 -4 12.5 1 Q12 -3 9 -1 Q7 0 7.5 3 Z M-4.5 3 Q-6 -8 -12 -7 Q-17 -4 -12.5 1 Q-12 -3 -9 -1 Q-7 0 -7.5 3 Z M-2.6 7 H2.6 L5 14 L0 11.5 L-5 14 Z', '#ffd98a', 0.34), line('M-8 5 H8', '#ffd98a', 0.46, 2.4)],
    ],
    light: [[line('M-20 -8 Q-10 -10 -5 -2 T8 5 T20 14', '#a08f78', 0.34, 1.4), line('M-5 -2 Q2 -10 12 -20 M8 5 Q6 14 10 20', '#a08f78', 0.24, 1.1)], [line('M-14 20 Q-10 8 -1 5 T10 -8 T20 -12', '#a08f78', 0.34, 1.4), line('M-1 5 Q-10 -4 -20 -4 M10 -8 Q8 -16 4 -20', '#a08f78', 0.24, 1.1)]] },
];

export const boardById = (id?: string | null) => BOARDS.find(b => b.id === id) ?? null;
/** O desenho de uma casa (sempre o mesmo para a mesma casa, espalhado: casas vizinhas na diagonal não repetem). */
export const marksAt = (b: ShopBoard, x: number, y: number, light: boolean) => { const l = light ? b.light : b.dark; return l[((x >> 1) + y * 2) % l.length]; };
