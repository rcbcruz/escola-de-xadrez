// Troca o desenho das peças do tabuleiro grande (o Xequinho usa os personagens no lugar das peças clássicas).
import React, { createContext } from 'react';

/** `code` é cor + peça em maiúscula, como 'wK' ou 'bN'. Sem provedor, o tabuleiro usa as peças clássicas. */
export type PieceSkin = (code: string, size: number) => React.ReactNode;
export const PieceSkinCtx = createContext<PieceSkin | null>(null);

/** Cores das estrelinhas da captura (com `fx` no tabuleiro). */
/** Animações próprias de captura e de movimento (o Xequinho usa as de cada conjunto de peças). */
export type PieceFx = {
  capture?: (code: string, size: number, piece: React.ReactNode) => React.ReactNode;
  move?: (code: string, size: number, dx: number, dy: number, piece: React.ReactNode) => React.ReactNode;
};
export const PieceFxCtx = createContext<PieceFx | null>(null);
export const BurstCtx = createContext<string[] | undefined>(undefined);
