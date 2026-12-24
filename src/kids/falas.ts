// A regra da fila de falas, sem nada de navegador (o `test:kids` confere). Toca uma fala e guarda no máximo uma esperando:
// quem chega por último fica com o lugar, para a criança não ouvir recado velho. Quem toca de verdade é o `ui.tsx`.

/** `at` = quando foi pedida (ms): a troca de tela usa para saber o que já é da tela nova. */
export type Fala = { t: string; at: number };
export type Fila = { now: Fala | null; next: Fala | null };
/** O que fazer depois: `parar` = calar o que está tocando; `tocar` = começar esta fala (null = nada novo). */
export type Passo = { fila: Fila; parar: boolean; tocar: string | null };
export const SEM_FALA: Fila = { now: null, next: null };
/** Pedidos feitos até este tempo antes da troca de tela vieram do mesmo toque que trocou a tela. */
export const MESMO_TOQUE = 80;

/** Pede uma fala. `agora` (toque no alto-falante, aviso com pergunta) corta a fila; sem isso, espera a vez. */
export function pedir(f: Fila, t: string, agora: boolean, at: number): Passo {
  const nova = { t, at };
  if (agora || !f.now) return { fila: { now: nova, next: null }, parar: !!f.now, tocar: t };
  // A mesma fala não entra duas vezes.
  const fila = f.now.t === t ? { now: { t, at }, next: f.next } : { now: f.now, next: nova };
  return { fila, parar: false, tocar: null };
}
/** A fala acabou: vem a que estava esperando. */
export const acabou = (f: Fila): Passo => ({ fila: { now: f.next, next: null }, parar: false, tocar: f.next?.t ?? null });
/** Toque numa peça, jogada nova ou "Pular": silêncio. */
export const esvaziar = (): Passo => ({ fila: SEM_FALA, parar: true, tocar: null });
/** Troca de tela: a fala da tela que saiu some; a pedida no mesmo toque (o enunciado da fase) continua. */
export function trocarTela(f: Fila, at: number): Passo {
  const fica = (x: Fala | null) => (x && at - x.at <= MESMO_TOQUE ? x : null);
  const now = fica(f.now), next = fica(f.next);
  if (now) return { fila: { now, next }, parar: false, tocar: null };
  return { fila: { now: next, next: null }, parar: true, tocar: next?.t ?? null };
}
