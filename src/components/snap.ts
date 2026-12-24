/** Mira com folga: a casa certa mais perto do dedo, quando o toque (ou a peça solta) cai um pouco fora dela.
 *  `x`, `y` = ponto em casas (0 a n); cada alvo é a sua casa (canto de cima à esquerda). `max` = distância até o centro da casa.
 *  Dois alvos quase à mesma distância: nenhum, porque não dá para saber qual a criança queria. */
export function nearSquare<A extends { x: number; y: number }>(x: number, y: number, targets: A[], max: number): A | null {
  const near = targets.map(t => ({ t, d: Math.hypot(t.x + 0.5 - x, t.y + 0.5 - y) })).filter(q => q.d <= max).sort((a, b) => a.d - b.d);
  return !near.length || (near[1] && near[1].d - near[0].d < 0.12) ? null : near[0].t;
}
/** Folga do toque (até uns 20% para dentro da casa vizinha) e de soltar a peça (quase uma casa). */
export const TAP_SLACK = 0.72, DROP_SLACK = 0.95;
