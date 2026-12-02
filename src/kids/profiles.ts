// Perfis infantis: só o primeiro nome e um personagem como avatar (nada de e-mail ou dado pessoal).
import { useStore } from '../store';
import { ALL_LEVELS, BELTS, WORLDS } from './data';
import { Kind } from './engine';

export type Kid = {
  id: string; name: string; avatar: Kind; age: 'pequeno' | 'medio' | 'grande'; voice: boolean; sound?: boolean; calm?: boolean;
  /** Meu Castelo: item escolhido em cada cantinho e itens ganhos de presente. */ castle?: Record<string, string>; gifts?: string[]; giftDay?: string;
  stars: Record<string, number>; seen: string[]; minutes: Record<string, number>; belts: { name: string; at: number }[]; created: number;
};
export const today = () => new Date().toLocaleDateString('sv-SE');

export function useKids() {
  const { getJSON, setJSON } = useStore();
  const kids = getJSON<Kid[]>('kids', []);
  const save = (list: Kid[]) => setJSON('kids', list);
  return {
    kids,
    get: (id: string) => kids.find(k => k.id === id) ?? null,
    add: (k: Omit<Kid, 'id' | 'stars' | 'seen' | 'minutes' | 'belts' | 'created'>) => {
      const kid: Kid = { ...k, id: 'k' + Date.now().toString(36), stars: {}, seen: [], minutes: {}, belts: [], created: Date.now() };
      save([...kids, kid]); return kid;
    },
    update: (id: string, fn: (k: Kid) => Kid) => save(getJSON<Kid[]>('kids', []).map(k => (k.id === id ? fn(k) : k))),
    remove: (id: string) => save(kids.filter(k => k.id !== id)),
  };
}

export const totalStars = (k: Kid) => Object.values(k.stars).reduce((a, b) => a + b, 0);
export const worldDone = (k: Kid, wid: string) => WORLDS.find(w => w.id === wid)!.levels.every(l => l.bonus || (k.stars[l.id] ?? 0) > 0);
export const worldStars = (k: Kid, wid: string) => WORLDS.find(w => w.id === wid)!.levels.reduce((a, l) => a + (k.stars[l.id] ?? 0), 0);
export const unlocked = (k: Kid, i: number) => i === 0 || worldDone(k, WORLDS[i - 1].id);
export const currentBelt = (k: Kid) => [...BELTS].reverse().find(b => k.belts.some(x => x.name === b.name)) ?? null;
export const nextLevel = (k: Kid) => ALL_LEVELS.find(l => !(k.stars[l.id] > 0)) ?? null;
export const weekMinutes = (k: Kid) => {
  let m = 0; const d = new Date();
  for (let i = 0; i < 7; i++) { const x = new Date(d); x.setDate(d.getDate() - i); m += k.minutes[x.toLocaleDateString('sv-SE')] ?? 0; }
  return m;
};
