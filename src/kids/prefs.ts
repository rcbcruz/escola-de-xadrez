// Ajustes da criança (engrenagem do Xequinho): modo daltônico, peças clássicas e voz.
// "Sem animações" usa o `setCalm` de motion.ts. O KidsApp liga estes valores pelo perfil (`kid.colorblind`, `kid.classic`, `kid.voice`).
import { useEffect, useState } from 'react';

export type Prefs = { classic: boolean; colorblind: boolean; voice: boolean };
let cur: Prefs = { classic: false, colorblind: false, voice: false };
const subs = new Set<(p: Prefs) => void>();

export const getPrefs = () => cur;
export function setPrefs(p: Partial<Prefs>) {
  const n = { ...cur, ...p };
  if (n.classic === cur.classic && n.colorblind === cur.colorblind && n.voice === cur.voice) return;
  cur = n; subs.forEach(f => f(cur));
}
export function usePrefs() {
  const [v, setV] = useState(cur);
  useEffect(() => { subs.add(setV); setV(cur); return () => { subs.delete(setV); }; }, []);
  return v;
}

/** Cores de certo e errado. No modo daltônico: azul e laranja (bem diferentes para qualquer tipo de daltonismo). */
export const toneColors = (p: Prefs) => (p.colorblind
  ? { ok: '#2f7fd9', bad: '#e08a00', danger: 'rgba(224,138,0,0.55)', okSoft: '#e6f0fb', badSoft: '#fff3e0' }
  : { ok: '#3fae5e', bad: '#ff6b6b', danger: 'rgba(255,107,107,0.5)', okSoft: '#e9f9ee', badSoft: '#fff0ee' });
