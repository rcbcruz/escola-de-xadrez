/** Finais essenciais. Todas as posições foram conferidas com o Stockfish 19 (vitória ou empate, conforme o objetivo). */
export type Endgame = {
  id: string; nome: string; you: 'w' | 'b'; fen: string;
  goal: 'mate' | 'promote' | 'draw'; maxMoves: number;
  objetivo: string; tecnica: string[];
};

export const ENDGAMES: Endgame[] = [
  { id: 'kq', nome: 'Mate com a dama', you: 'w', fen: '8/8/8/4k3/8/8/8/3QK3 w - - 0 1', goal: 'mate', maxMoves: 25,
    objetivo: 'Dar xeque-mate em até 25 lances, sem afogar o rei.',
    tecnica: ['Coloque a dama a um salto de cavalo do rei inimigo e vá encolhendo a caixa dele.', 'Quando ele estiver na borda, pare a dama e traga o seu rei para perto.', 'Antes de cada lance da dama, confira se o rei dele ainda tem casa: sem casa e sem xeque é afogamento (empate).'] },
  { id: 'kr', nome: 'Mate com a torre', you: 'w', fen: '8/8/8/3k4/8/8/8/R3K3 w - - 0 1', goal: 'mate', maxMoves: 35,
    objetivo: 'Dar xeque-mate em até 35 lances.',
    tecnica: ['A torre corta o rei inimigo numa fileira ou coluna: isso é a caixa.', 'Seu rei sobe para fazer oposição (reis frente a frente com uma casa entre eles).', 'Com oposição, o xeque da torre empurra o rei uma fileira para trás. Repita até a borda.'] },
  { id: 'six', nome: 'Rei na 6ª fileira', you: 'w', fen: '4k3/8/4K3/4P3/8/8/8/8 b - - 0 1', goal: 'promote', maxMoves: 15,
    objetivo: 'Promover o peão. Com o rei na 6ª à frente do peão, a vitória é certa.',
    tecnica: ['O rei vai na frente, o peão vem atrás.', 'Se o rei dele ficar na frente do peão, faça oposição e contorne pelo lado.', 'Só avance o peão quando ele não puder ser capturado.'] },
  { id: 'opb', nome: 'Oposição', you: 'w', fen: '8/8/8/4k3/8/4K3/4P3/8 b - - 0 1', goal: 'promote', maxMoves: 25,
    objetivo: 'Promover o peão. As pretas jogam primeiro.',
    tecnica: ['Oposição: reis na mesma coluna com uma casa entre eles; quem NÃO tem a vez de jogar está com a oposição.', 'Não avance o peão cedo: primeiro ganhe espaço com o rei.', 'O lance de peão de 2 casas ou de 1 casa serve de tempo extra para recuperar a oposição.'] },
  { id: 'quad', nome: 'Regra do quadrado', you: 'b', fen: '8/8/8/8/5k2/8/P7/7K b - - 0 1', goal: 'draw', maxMoves: 12,
    objetivo: 'Com as pretas, alcançar o peão e empatar.',
    tecnica: ['Imagine um quadrado do peão até a casa de promoção.', 'Se o seu rei entra no quadrado na sua vez, ele alcança o peão.', 'O peão na 2ª fileira pode andar duas casas: conte o quadrado a partir da 3ª.'] },
  { id: 'lucena', nome: 'Posição de Lucena', you: 'w', fen: '1K1k4/1P6/8/8/8/8/r7/2R5 w - - 0 1', goal: 'promote', maxMoves: 30,
    objetivo: 'Promover o peão e manter a vitória.',
    tecnica: ['Corte o rei inimigo com a torre na coluna ao lado (xeque e afaste-o).', 'Leve a sua torre para a 4ª fileira.', 'Saia com o rei e, quando vierem os xeques, interponha a torre: isso é construir a ponte.'] },
  { id: 'philidor', nome: 'Defesa de Philidor', you: 'b', fen: '4k3/8/r7/3PK3/8/8/8/7R b - - 0 1', goal: 'draw', maxMoves: 25,
    objetivo: 'Com as pretas, segurar o empate por 25 lances.',
    tecnica: ['Mantenha a torre na sua 3ª fileira (aqui, a 6ª) para o rei branco não avançar.', 'Quando o peão avançar para a 6ª, vá com a torre para a última fileira.', 'A partir daí, dê xeques por trás: o rei branco não tem onde se esconder.'] },
];
