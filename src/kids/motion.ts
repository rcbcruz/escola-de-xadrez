// "Reduzir movimento": respeita a configuração do celular e a opção "Animações calmas" do painel dos pais.
// Com ela ligada, param as animações contínuas (respirar, nuvens, sol, brilhos, pulsos, confete).
import { useEffect, useState } from 'react';
import { AccessibilityInfo } from 'react-native';

let system = false, parent = false;
const subs = new Set<(v: boolean) => void>();
const notify = () => subs.forEach(f => f(system || parent));
try {
  AccessibilityInfo.isReduceMotionEnabled?.().then(v => { system = !!v; notify(); }).catch(() => {});
  AccessibilityInfo.addEventListener?.('reduceMotionChanged', (v: boolean) => { system = !!v; notify(); });
} catch {}

export const isCalm = () => system || parent;
export const setCalm = (v: boolean) => { if (parent !== v) { parent = v; notify(); } };

export function useCalm() {
  const [v, setV] = useState(isCalm());
  useEffect(() => { subs.add(setV); setV(isCalm()); return () => { subs.delete(setV); }; }, []);
  return v;
}
