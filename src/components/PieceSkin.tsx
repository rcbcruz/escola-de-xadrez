// Troca o desenho das peças do tabuleiro grande (o Xequinho usa os personagens no lugar das peças clássicas).
import React, { createContext } from 'react';

/** O que está acontecendo com a peça: escolhida, na mira de quem está jogando, rei em xeque, rei que levou mate, time que ganhou e que perdeu,
 *  acabou de capturar, levou um susto com a captura do lado, foi capturada (tonta). */
export type PieceState = 'escolhida' | 'mira' | 'xeque' | 'mate' | 'ganhou' | 'perdeu' | 'capturou' | 'susto' | 'tonta';
/** `code` é cor + peça em maiúscula, como 'wK' ou 'bN'. Sem provedor, o tabuleiro usa as peças clássicas. */
export type PieceSkin = (code: string, size: number, state?: PieceState) => React.ReactNode;
export const PieceSkinCtx = createContext<PieceSkin | null>(null);

/** Cores das estrelinhas da captura (com `fx` no tabuleiro). */
/** Animações próprias de captura e de movimento (o Xequinho usa as de cada conjunto de peças). */
export type PieceFx = {
  /** Milissegundos até a pancada: tipo de quem captura, distância em casas e se foi solta com o dedo. */
  hit?: (type: string, far: number, drop: boolean) => number;
  /** A peça capturada: `x`, `y` = casa na tela (0 a 7), `dir` = lado de onde veio o ataque, `draw` desenha a peça num estado. */
  capture?: (c: { code: string; size: number; hit: number; x: number; y: number; dir: number; draw: (state: PieceState) => React.ReactNode }) => React.ReactNode;
  /** Quem captura, com o golpe da peça. */ attack?: (a: { code: string; size: number; dx: number; dy: number; hit: number; drop: boolean; piece: React.ReactNode }) => React.ReactNode;
  /** Peão promovido. */ promote?: (code: string, size: number, delay: number, x: number) => React.ReactNode;
  /** Xeque e xeque-mate (`x`, `y` = para onde empurrar a palavra, em casas). */ check?: (size: number, mate: boolean, x: number, y: number, delay: number, loser: 'w' | 'b') => React.ReactNode;
  /** Desenho das casas e partículas, por baixo das peças. */ aura?: (size: number) => React.ReactNode;
  /** O tabuleiro treme na captura. */ shake?: boolean;
  /** Mira com folga: tocar ou soltar pertinho da casa certa vale (`nearSquare`). */ forgive?: boolean;
  /** Bolinhas amarelas com contorno nas casas possíveis (no adulto elas são cinza). */ kidDots?: boolean;
  /** Etiqueta com o nome da peça escolhida (`x`, `y` = casa na tela). */ name?: (code: string, size: number, x: number, y: number) => React.ReactNode;
  move?: (code: string, size: number, dx: number, dy: number, piece: React.ReactNode) => React.ReactNode;
  /** O dedo encostou no tabuleiro (o Xequinho cala a voz). */ touch?: () => void;
  /** Cores das setas por tipo (modo daltônico). */ tones?: { perigo: string; dica: string };
};
export const PieceFxCtx = createContext<PieceFx | null>(null);
export const BurstCtx = createContext<string[] | undefined>(undefined);
