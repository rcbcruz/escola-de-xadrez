import { createContext, useContext } from 'react';

export type Theme = {
  dark: boolean;
  bg: string; surf: string; surf2: string; line: string; ink: string; mute: string;
  primary: string; primaryInk: string; warn: string;
  boardLight: string; boardDark: string; lastMove: string; selected: string; check: string;
};

const shared = {
  primary: '#12b886', primaryInk: '#ffffff', warn: '#ff6b5e',
  boardLight: '#e4e5f6', boardDark: '#7a7fc9',
  lastMove: 'rgba(255,205,70,0.55)', selected: 'rgba(18,184,134,0.55)', check: 'rgba(255,90,78,0.75)',
};

export const DARK: Theme = { dark: true, bg: '#14152a', surf: '#1f2140', surf2: '#2a2d52', line: '#34385f', ink: '#eef0ff', mute: '#a4a8cf', ...shared };
export const LIGHT: Theme = { dark: false, bg: '#f4f4fa', surf: '#ffffff', surf2: '#ebebf5', line: '#e0e0ee', ink: '#1a1c3a', mute: '#63678a', ...shared };

export const ThemeCtx = createContext<Theme>(DARK);
export const useTheme = () => useContext(ThemeCtx);

export const F = {
  display: 'Unbounded_700Bold',
  displayMed: 'Unbounded_500Medium',
  body: 'SchibstedGrotesk_400Regular',
  med: 'SchibstedGrotesk_500Medium',
  semi: 'SchibstedGrotesk_600SemiBold',
  bold: 'SchibstedGrotesk_700Bold',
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
