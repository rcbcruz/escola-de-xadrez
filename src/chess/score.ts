// Contas de avaliação, sem o banco de aberturas: o Xequinho também usa.
export const MATE = 10000;
export const mateCp = (m: number) => Math.sign(m || -1) * (MATE - Math.abs(m) * 10);
/** Chance de vitória (0 a 100) a partir de centipeões (fórmula do lichess). */
export const winPct = (cp: number) => 50 + 50 * (2 / (1 + Math.exp(-0.00368208 * cp)) - 1);
/** Pontos esperados (0 a 1) a partir da avaliação em centipeões do ponto de vista de quem jogou. */
export const ep = (cp: number) => winPct(cp) / 100;
/** Precisão de uma jogada (0 a 100) pela queda da chance de vitória (fórmula do lichess). */
export const moveAccuracy = (lost: number) => Math.min(100, Math.max(0, 103.1668 * Math.exp(-0.04354 * lost) - 3.1669));
