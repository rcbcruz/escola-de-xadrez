// Troca o desenho das peças do tabuleiro grande (o Xequinho usa os personagens no lugar das peças clássicas).
import React, { createContext } from 'react';

/** `code` é cor + peça em maiúscula, como 'wK' ou 'bN'. Sem provedor, o tabuleiro usa as peças clássicas. */
export type PieceSkin = (code: string, size: number) => React.ReactNode;
export const PieceSkinCtx = createContext<PieceSkin | null>(null);

/** Cores das estrelinhas da captura (com `fx` no tabuleiro). */
export const BurstCtx = createContext<string[] | undefined>(undefined);

/** Efeito de captura de cada cor (fogo, raio...), quem captura decide. */
export const CaptureFxCtx = createContext<{ w?: string; b?: string }>({});
