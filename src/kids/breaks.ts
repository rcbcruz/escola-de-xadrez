// A conta da pausa: minutos seguidos de cada criança. Sair e voltar não zera; só um descanso de verdade.
export const PAUSE_AFTER = 20; // minutos seguidos
export const REST_MIN = 5;

export type Run = { min: number; last: number };
/** A criança está no app agora: depois de `REST_MIN` minutos longe a conta recomeça. */
export const here = (r: Run | undefined, now: number): Run => ({ min: r && now - r.last < REST_MIN * 60000 ? r.min : 0, last: now });
export const due = (r: Run) => r.min >= PAUSE_AFTER;

// Vale enquanto o app está aberto, mesmo saindo do perfil ("Tchau por hoje!") e entrando de novo.
const runs = new Map<string, Run>();
export function seen(id: string): Run { const r = here(runs.get(id), Date.now()); runs.set(id, r); return r; }
export function minute(id: string) { seen(id).min++; }
/** Um adulto deixou continuar: a conta recomeça. */
export function allowMore(id: string) { runs.set(id, { min: 0, last: Date.now() }); }
