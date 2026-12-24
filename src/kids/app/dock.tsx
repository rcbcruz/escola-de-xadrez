// Encaixe: um pedaço do minijogo (os botões, os contadores) aparece em outro lugar da tela, sem o jogo sair de onde está.
// Quem recebe põe `<SlotOut>` dentro de um `<DockRoom>`; quem envia põe `<Dock>`. Sem lugar para ele, fica onde está.
import React, { createContext, useContext, useLayoutEffect, useMemo, useState } from 'react';

export type Slot = 'bottom' | 'top';
type Room = { put: (slot: Slot, node: React.ReactNode) => void; watch: (slot: Slot, fn: (n: React.ReactNode) => void) => () => void };
const Ctx = createContext<Partial<Record<Slot, Room>>>({});

export function DockRoom({ slot, children }: { slot: Slot; children: React.ReactNode }) {
  const outer = useContext(Ctx);
  // Guardado fora do estado: só o `SlotOut` redesenha quando o conteúdo muda (o jogo não, senão não parava mais).
  const room = useMemo<Room>(() => {
    let node: React.ReactNode = null; let out: ((n: React.ReactNode) => void) | null = null;
    return { put: (_, n) => { node = n; out?.(n); }, watch: (_, fn) => { out = fn; fn(node); return () => { out = null; }; } };
  }, []);
  const value = useMemo(() => ({ ...outer, [slot]: room }), [outer, room]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

/** O lugar; `wrap` desenha a moldura só quando há algo dentro. */
export function SlotOut({ slot, wrap }: { slot: Slot; wrap?: (n: React.ReactNode) => React.ReactNode }) {
  const room = useContext(Ctx)[slot]; const [node, setNode] = useState<React.ReactNode>(null);
  useLayoutEffect(() => room?.watch(slot, n => setNode(() => n)), [room]);
  return <>{node && wrap ? wrap(node) : node}</>;
}

export function Dock({ to = 'bottom', children }: { to?: Slot; children: React.ReactNode }) {
  const room = useContext(Ctx)[to];
  useLayoutEffect(() => { room?.put(to, children); });
  useLayoutEffect(() => () => room?.put(to, null), [room]);
  return room ? null : <>{children}</>;
}
