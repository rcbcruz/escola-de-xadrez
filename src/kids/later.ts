// Espera que não sobra: "daqui a pouco, mude de tela" é cancelado se a criança sair ou recomeçar antes.
// Com `setTimeout` solto, a tela de fim da partida velha arrancava a criança da partida nova.
import { useEffect, useRef } from 'react';

export function useLater() {
  const ids = useRef(new Set<ReturnType<typeof setTimeout>>()).current;
  const cancel = () => { ids.forEach(clearTimeout); ids.clear(); };
  useEffect(() => cancel, []);
  return { later: (fn: () => void, ms: number) => { const id = setTimeout(() => { ids.delete(id); fn(); }, ms); ids.add(id); }, cancel };
}
