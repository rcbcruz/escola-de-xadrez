// Falas de cada personagem na vitória, no erro e depois de perder. Cada um tem o seu jeito.
import type { Kind } from './engine';

export const NAME: Record<Kind, string> = { p: 'Pepe', r: 'Teca', b: 'Bia', n: 'Caco', q: 'Rita', k: 'Beto' };

/** O que o herói do mundo diz na tela de vitória, por número de estrelas. */
export const WIN: Record<Kind, Record<1 | 2 | 3, string>> = {
  p: { 3: 'Uhul! Passinho por passinho, você chegou lá. Três estrelas!', 2: 'Muito bem! Mais um passinho e vem a terceira estrela.', 1: 'Você conseguiu! Cada jogo deixa você mais forte.' },
  r: { 3: 'Reto e direto ao ponto! Perfeito!', 2: 'Quase perfeito! Que tal mais uma volta?', 1: 'Conseguiu! Treinando, fica fácil como andar reto.' },
  b: { 3: 'Você deslizou como eu na diagonal. Que lindo!', 2: 'Bonito! A terceira estrela está logo ali na diagonal.', 1: 'Conseguiu! Na próxima você desliza ainda melhor.' },
  n: { 3: 'Hiii-rá! Pulou direto para as três estrelas!', 2: 'Boa! Mais um pulinho e são três!', 1: 'Conseguiu! Vamos pular mais uma vez?' },
  q: { 3: 'Magnífico! Até a rainha ficou impressionada!', 2: 'Muito bem! Eu sei que você consegue as três.', 1: 'Conseguiu! Uma rainha também treina muito.' },
  k: { 3: 'Viva! O reino inteiro está comemorando!', 2: 'Bravo! O rei quer ver a terceira estrela!', 1: 'Conseguiu! Devagarinho se chega longe.' },
};

/** Exclamação de cada um quando a jogada não dá certo. */
export const OOPS: Record<Kind, string> = { p: 'Ops!', r: 'Eita!', b: 'Hmm...', n: 'Opa!', q: 'Oh, não!', k: 'Minha nossa!' };

/** Ânimo depois de perder uma partida. */
export const CHEER: Record<Kind, string> = {
  p: 'Ninguém nasce sabendo. Até eu já perdi muitas corridas!',
  r: 'Uma torre não desiste! Vamos de novo?',
  b: 'Respira fundo e olha o tabuleiro com calma.',
  n: 'Caiu? Levanta e pula de novo!',
  q: 'Errar faz parte de aprender. Eu confio em você!',
  k: 'Até o rei já perdeu. O importante é brincar!',
};
