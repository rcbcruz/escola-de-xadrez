import { createContext, useContext } from 'react';

/** Identidade rcpolgar: irmã do pcpolgar (azul-marinho + amarelo "polegar", Archivo largo). */
export type Theme = {
  dark: boolean;
  bg: string; surf: string; surf2: string; line: string; ink: string; mute: string;
  accent: string; primary: string; primaryInk: string; primaryEdge: string; warn: string; ok: string; info: string; alert: string;
  boardLight: string; boardDark: string; lastMove: string; selected: string; check: string;
};

export const BRAND = { navy: '#121a2b', yellow: '#ffd25e', white: '#eef2f8', black: '#0b1120', best: 'rgba(95,211,154,0.92)', refute: 'rgba(255,93,108,0.9)', hint: 'rgba(132,169,255,0.55)' };

const shared = {
  primary: '#ffd25e', primaryInk: '#121a2b', primaryEdge: '#d4a63a', warn: '#ff5d6c', ok: '#5fd39a', info: '#84a9ff', alert: '#ff8a4c',
  boardLight: '#efe3c2', boardDark: '#50638f',
  lastMove: 'rgba(255,196,40,0.62)', selected: 'rgba(132,169,255,0.6)', check: 'rgba(255,93,108,0.8)',
};

export const DARK: Theme = { dark: true, bg: '#121a2b', surf: '#172238', surf2: '#1c2943', line: '#263552', ink: '#e9eef7', mute: '#93a1ba', accent: '#ffd25e', ...shared };
export const LIGHT: Theme = { dark: false, bg: '#eef1f6', surf: '#ffffff', surf2: '#e3e8f0', line: '#d5dce7', ink: '#121a2b', mute: '#5b6a85', accent: '#9a6b00', ...shared };

export const ThemeCtx = createContext<Theme>(DARK);
export const useTheme = () => useContext(ThemeCtx);

export const F = {
  display: 'ArchivoX-Bold',
  displayMed: 'ArchivoX-SemiBold',
  black: 'ArchivoX-Black',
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
