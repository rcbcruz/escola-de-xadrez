// Uma pergunta "ache a jogada". A posição e as respostas certas podem vir como função: só são calculadas quando a criança
// chega nela. (Antes, todas eram calculadas ao abrir o app, e a tela de abertura demorava mais.)
import type { MoveL } from './data';

type Item = MoveL['items'][number];
export function moveItem(fen: string | (() => string), accept: string[] | ((fen: string) => string[]), ask: string, why: string, wrong: string): Item {
  let f: string | undefined, a: string[] | undefined;
  return {
    get fen() { return (f ??= typeof fen === 'function' ? fen() : fen); },
    get accept() { return (a ??= typeof accept === 'function' ? accept(this.fen) : accept); },
    ask, why, wrong,
  };
}
