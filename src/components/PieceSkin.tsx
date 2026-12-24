// Troca o desenho das peças do tabuleiro grande (o Xequinho usa os personagens no lugar das peças clássicas).
import React, { createContext } from 'react';

/** O que está acontecendo com a peça: escolhida, na mira de quem está jogando, rei em xeque, rei que levou mate, time que ganhou e que perdeu. */
export type PieceState = 'escolhida' | 'mira' | 'xeque' | 'mate' | 'ganhou' | 'perdeu';
/** `code` é cor + peça em maiúscula, como 'wK' ou 'bN'. Sem provedor, o tabuleiro usa as peças clássicas. */
export type PieceSkin = (code: string, size: number, state?: PieceState) => React.ReactNode;
export const PieceSkinCtx = createContext<PieceSkin | null>(null);

/** Cores das estrelinhas da captura (com `fx` no tabuleiro). */
/** Animações próprias de captura e de movimento (o Xequinho usa as de cada conjunto de peças). */
export type PieceFx = {
  capture?: (code: string, size: number, piece: React.ReactNode) => React.ReactNode;
  /** Desenho das casas e partículas, por baixo das peças. */ aura?: (size: number) => React.ReactNode;
  /** O tabuleiro treme na captura. */ shake?: boolean;
  move?: (code: string, size: number, dx: number, dy: number, piece: React.ReactNode) => React.ReactNode;
};
export const PieceFxCtx = createContext<PieceFx | null>(null);
export const BurstCtx = createContext<string[] | undefined>(undefined);
