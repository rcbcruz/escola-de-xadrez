// Os textos dos filmes: a história, a Festa da Coroação e o final. Ficam aqui, sem tela, para entrarem no roteiro de gravação e no `test:kids`.
export type TaleStep = { who: 'narrador' | 'pepe' | 'faisca' | 'vento' | 'lorde'; text: string; /** O que está escrito no botão. */ cta: string };

/** A história de abertura. */
export const storyTale = (name: string): TaleStep[] => [
  { who: 'narrador', text: 'Era uma vez uma caixa esquecida no sótão. Dizem que ela guarda um reino mágico...', cta: 'Toque na caixa!' },
  { who: 'narrador', text: 'Dentro dela morava um reino inteiro! Mas as peças estavam dormindo.', cta: 'Acordar as peças' },
  { who: 'pepe', text: `Oi, ${name}! Eu sou o Pepe. Este tabuleiro é o nosso reino mágico!`, cta: 'Próximo' },
  { who: 'narrador', text: 'De repente chegou o Vento Bagunça... Fuuuu! Ele embaralhou tudo, e ninguém lembra mais como andar!', cta: 'E agora?' },
  { who: 'faisca', text: 'Calma! Eu sou a Faísca. Vou te dar dicas pelo caminho. É só me chamar!', cta: 'Próximo' },
  { who: 'pepe', text: 'Você me ajuda a atravessar o reino até a Festa da Coroação? Lá eu viro rainha!', cta: 'Vamos!' },
];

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

/** O final da história, depois da primeira vitória sobre o Lorde Bagunça. */
export const finaleTale = (name: string): TaleStep[] => [
  { who: 'vento', text: 'O Vento Bagunça foi ficando fraquinho... até parar. Que silêncio gostoso!', cta: 'E o Lorde?' },
  { who: 'lorde', text: 'Eu só fazia bagunça porque não tinha com quem brincar. Posso brincar com vocês?', cta: 'Pode, sim!' },
  { who: 'faisca', text: 'E assim os cinco robôs viraram amigos da turma. Agora ninguém brinca sozinho!', cta: 'Viva!' },
  { who: 'pepe', text: `Foi você quem trouxe a paz, ${name}. O reino inteiro diz: muito obrigado!`, cta: 'Próximo' },
  { who: 'narrador', text: 'Fim... e o torneio continua!', cta: 'Voltar ao mapa' },
];

/** As falas dos filmes que dá para gravar: as que não mudam com o nome da criança. */
export function taleLines(): { where: string; text: string }[] {
  const films: [string, (name: string) => TaleStep[]][] = [['História', storyTale], ['Festa da Coroação', n => partyTale(n, 'Vamos!')], ['Final da história', finaleTale]];
  return films.flatMap(([film, of]) => { const other = of('B'); return of('A').map((s, i) => ({ where: `${film}: fala ${i + 1}`, text: s.text })).filter((l, i) => l.text === other[i].text); });
}
