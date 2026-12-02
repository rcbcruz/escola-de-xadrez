// Pequeno aviso de eventos do Kids (por exemplo, cócegas num personagem), para as missões do dia.
type Fn = (e: 'tickle' | 'hint') => void;
const subs = new Set<Fn>();
export const emitKid = (e: 'tickle' | 'hint') => subs.forEach(f => f(e));
export const onKid = (f: Fn) => { subs.add(f); return () => { subs.delete(f); }; };
