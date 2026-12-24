// Os textos dos filmes: a Festa da Coroação. Ficam aqui, sem tela, para entrarem no roteiro de gravação e no `test:kids`.
export type TaleStep = { who: 'narrador' | 'pepe' | 'faisca' | 'vento' | 'lorde'; text: string; /** O que está escrito no botão. */ cta: string };

/** `next` = o botão que leva adiante depois do desafio do Lorde Bagunça; sem ele (o Lorde já perdeu), a Festa acaba na festa. */
export const partyTale = (name: string, next?: string): TaleStep[] => [
  { who: 'narrador', text: 'O reino inteiro veio para a Festa da Coroação! Até os Uvinhas vieram comemorar.', cta: 'Próximo' },
  { who: 'narrador', text: 'O Pepe atravessou o tabuleiro inteiro. Quando um peão chega do outro lado, acontece uma mágica...', cta: 'Colocar a coroa!' },
  { who: 'narrador', text: 'O Pepe virou RAINHA! No xadrez, isso se chama promoção.', cta: 'Próximo' },
  { who: 'faisca', text: `E tudo isso graças a você, ${name}! Agora você faz parte do Reino do Xadrez para sempre.`, cta: next ? 'Viva!' : 'Voltar ao mapa' },
  ...(next ? [
    { who: 'vento', text: 'Fuuuu! O Vento Bagunça voltou! E ele trouxe o dono dele...', cta: 'Quem é?' },
    { who: 'lorde', text: 'Rá, rá! Eu sou o Lorde Bagunça! Duvido você vencer os meus robôs e chegar até mim!', cta: next },
  ] as TaleStep[] : []),
];

/** As falas dos filmes que dá para gravar: as que não mudam com o nome da criança. */
export function taleLines(): { where: string; text: string }[] {
  const films: [string, (name: string) => TaleStep[]][] = [['Festa da Coroação', n => partyTale(n, 'Vamos!')]];
  return films.flatMap(([film, of]) => { const other = of('B'); return of('A').map((s, i) => ({ where: `${film}: fala ${i + 1}`, text: s.text })).filter((l, i) => l.text === other[i].text); });
}
