import { createContext, useContext } from 'react';

/** Identidade rcpolgar, versão "clube de xadrez": feltro verde-escuro da mesa, tabuleiro de madeira (bordo e nogueira),
 *  o amarelo "polegar" da marca como latão, títulos em serifa de livro de xadrez antigo (Young Serif) e texto em Archivo. */
export type Theme = {
  dark: boolean;
  bg: string; surf: string; surf2: string; line: string; ink: string; mute: string;
  accent: string; primary: string; primaryInk: string; primaryEdge: string; warn: string; ok: string; info: string; alert: string;
  boardLight: string; boardDark: string; lastMove: string; selected: string; check: string;
};

export const BRAND = { navy: '#0e1f18', yellow: '#ffd25e', white: '#f3f1e8', black: '#0a1611', best: 'rgba(95,211,154,0.92)', refute: 'rgba(255,93,108,0.9)', hint: 'rgba(132,169,255,0.55)' };

const shared = {
  primary: '#ffd25e', primaryInk: '#0e1f18', primaryEdge: '#d4a63a', warn: '#ff5d6c', ok: '#5fd39a', info: '#84a9ff', alert: '#ff8a4c',
  boardLight: '#ecd6ac', boardDark: '#a97a50',
  lastMove: 'rgba(240,190,40,0.6)', selected: 'rgba(46,150,118,0.62)', check: 'rgba(255,93,108,0.8)',
};

export const DARK: Theme = { dark: true, bg: '#0e1f18', surf: '#152a21', surf2: '#1c3429', line: '#284537', ink: '#eeede3', mute: '#a2b2a6', accent: '#ffd25e', ...shared };
export const LIGHT: Theme = { dark: false, bg: '#f3efe4', surf: '#fffcf5', surf2: '#e9e3d3', line: '#dad2bd', ink: '#13261d', mute: '#5e6c62', accent: '#9a6b00', ...shared };

export const ThemeCtx = createContext<Theme>(DARK);
export const useTheme = () => useContext(ThemeCtx);

export const F = {
  display: 'YoungSerif_400Regular',
  displayMed: 'ArchivoX-SemiBold',
  black: 'YoungSerif_400Regular',
  /** Só na marca "rcpolgar", igual ao pcpolgar. */
  brand: 'ArchivoX-Bold',
  body: 'Archivo_400Regular',
  med: 'Archivo_500Medium',
  semi: 'Archivo_600SemiBold',
  bold: 'Archivo_700Bold',
};

/* Classificação de lances, no espírito do Game Review do chess.com */
export type Cls = 'brilliant' | 'great' | 'best' | 'excellent' | 'good' | 'book' | 'inaccuracy' | 'mistake' | 'miss' | 'blunder';
export const CLS_ORDER: Cls[] = ['brilliant', 'great', 'best', 'excellent', 'good', 'book', 'inaccuracy', 'mistake', 'miss', 'blunder'];
export const CLS: Record<Cls, { label: string; title: string; color: string; sym: string }> = {
  brilliant: { label: 'Brilhante', title: 'é brilhante', color: '#1fb3a8', sym: '!!' },
  great: { label: 'Ótimo', title: 'é um ótimo lance', color: '#4f86c6', sym: '!' },
  best: { label: 'Melhor', title: 'é o melhor lance', color: '#7cb342', sym: 'star' },
  excellent: { label: 'Excelente', title: 'é excelente', color: '#8bbf4d', sym: 'check2' },
  good: { label: 'Bom', title: 'é um bom lance', color: '#93a88c', sym: 'check' },
  book: { label: 'Livro', title: 'é lance de livro', color: '#a07856', sym: 'book' },
  inaccuracy: { label: 'Imprecisão', title: 'é uma imprecisão', color: '#e8b937', sym: '?!' },
  mistake: { label: 'Erro', title: 'é um erro', color: '#ef8a2b', sym: '?' },
  miss: { label: 'Chance perdida', title: 'deixa passar uma chance', color: '#ff6b5e', sym: 'x' },
  blunder: { label: 'Capivarada', title: 'é uma capivarada', color: '#d63a3a', sym: '??' },
};
export const BAD: Cls[] = ['inaccuracy', 'mistake', 'miss', 'blunder'];
