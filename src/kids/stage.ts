// Conta do palco das capturas (sem desenho, para os testes poderem conferir).
/** Para onde a peça é arremessada, em casas: de preferência para cima e para a frente do ataque, sem sair do tabuleiro.
 *  `x`, `y` = casa na tela (0 a n-1, a partir do canto de cima); `dir` = lado do ataque (-1, 0 ou 1). */
export const stageOf = (x: number, y: number, n: number, dir = 0): [number, number] => {
  let ox = dir ? dir * 0.95 : x >= n / 2 ? -0.95 : 0.95;
  if (x + ox < 0.35 || x + ox > n - 1.35) ox = -ox;
  return [ox, y >= 1.2 ? -0.92 : y + 1 <= n - 1.2 ? 1.05 : 0];
};
