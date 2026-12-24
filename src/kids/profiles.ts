// Perfis infantis: só o primeiro nome e um personagem como avatar (nada de e-mail ou dado pessoal).
import type { FreeSave } from './free';
import type { PieceStyle } from './prefs';
import { useStore } from '../store';
import { ALL_LEVELS, BELTS, WORLDS, TRAIL, LEAGUE_AFTER, LEGACY_CORE } from './data';
import { Kind } from './engine';
import { countEvent } from '../analytics';
import { addCopy, fixKids } from './safe';
import { fixTrash, fromTrash, toTrash, TRASH_KEY, Trashed } from './keep';

export type Kid = {
  id: string; name: string; avatar: Kind; age: 'pequeno' | 'medio' | 'grande'; voice: boolean; sound?: boolean; calm?: boolean; /** Música de fundo dos eventos (ligada, se não disserem o contrário). */ music?: boolean;
  /** Conjunto de peças e tabuleiro escolhido na Coleção, conjuntos comprados na Loja e moedas (ver skins.ts). */ skin?: string; owned?: string[]; coins?: number;
  /** Tabuleiro da Loja em uso (`boards.ts`; outro valor = o tabuleiro do conjunto de peças) e o que a criança marcou com "Quero este" (ver shop.ts). */ board?: string; wish?: string;
  /** Missões do dia: o que já fez hoje e se o baú foi aberto. */ daily?: Daily;
  /** Treinos antes dos chefões: melhores estrelas de cada um. */ prep?: Record<string, number>;
  /** Mentor escolhido e estrelas de cada passo do Caminho do Mestre (por id do passo). */ mentor?: string; path?: Record<string, number>;
  /** Já trocou de mestre ou escolheu o primeiro depois da partida completa (aí o nível conta só pelos passos do caminho, começando em Iniciante) e mestres cujo prêmio a criança já ganhou (fica com ela mesmo trocando). */ switched?: boolean; masters?: string[];
  /** Liga dos Robôs: vitórias, partidas e melhores estrelas contra cada robô. */ arena?: Partial<Record<string, { wins: number; games: number; stars: number }>>;
  /** Ajustes da engrenagem: cores para daltonismo e desenho das peças no tabuleiro (`pieceStyle`; `classic` é o ajuste antigo). */ colorblind?: boolean; classic?: boolean; pieces?: PieceStyle;
  /** Como foi cada fase (só no aparelho, para os pais verem onde a criança trava): vezes que entrou, terminou, saiu sem terminar e tempo total. */ stats?: Record<string, LevelStat>;
  /** Conquistas que a criança já viu (e pegou as moedas). */ badges?: string[];
  /** Torneio sem fim: nível atual, partidas, vitórias e o maior nível alcançado. */ train?: { level: number; games: number; wins: number; best: number };
  /** Modo livre: última escolha e o maior rating vencido de cada adversário (ver free.ts). */ free?: FreeSave;
  /** Partidas revistas até o fim (ver replay.ts). */ reviews?: number;
  /** Partidas jogadas com alguém de casa (no mesmo aparelho). */ home?: { games: number };
  /** Desafio do dia: estrelas de cada dia feito (data → estrelas). Faltar um dia não tira nada. */ challenge?: Record<string, number>;
  /** O que já sabia ao criar o perfil (ver `skipBasics`). */ start?: Start;
  /** Minutos por dia combinados com os pais (sem valor = sem limite) e minutos a mais liberados em cada dia. */ limit?: number; extra?: Record<string, number>;
  stars: Record<string, number>; seen: string[]; minutes: Record<string, number>; belts: { name: string; at: number }[]; created: number;
};
export type LevelStat = { plays: number; wins: number; quits: number; ms: number };
export type Daily = { day: string; levels: number; stars: number; tickle: boolean; claimed: boolean; /** Moedinhas de fase repetida que já saíram hoje (ver `phaseCoins`). */ again?: number };
export const today = () => new Date().toLocaleDateString('sv-SE');
export const dailyOf = (k: Kid): Daily => (k.daily?.day === today() ? k.daily : { day: today(), levels: 0, stars: 0, tickle: false, claimed: false });
/** Soma nas missões do dia uma fase, desafio ou partida terminada (partida perdida também conta: vale jogar até o fim). */
export const countToday = (k: Kid, stars = 0): Kid => { const d = dailyOf(k); return { ...k, daily: { ...d, levels: (d.levels ?? 0) + 1, stars: (d.stars ?? 0) + stars } }; };
/** As três missões do dia. */
export const MISSIONS = (d: Daily) => [
  { id: 'levels', text: 'Termine 2 fases ou partidas', done: d.levels >= 2, n: Math.min(d.levels, 2), of: 2 },
  { id: 'stars', text: 'Ganhe 4 estrelas', done: d.stars >= 4, n: Math.min(d.stars, 4), of: 4 },
  { id: 'tickle', text: 'Faça cócegas num amigo', done: d.tickle, n: d.tickle ? 1 : 0, of: 1 },
];
/** Faixas pelos mundos terminados (as fases bônus não contam). Mantém a data de quando ganhou. */
export const syncBelts = (k: Kid): Kid['belts'] => WORLDS.filter(w => w.belt && worldDone(k, w.id)).map(w => ({ name: w.belt!.name, at: k.belts.find(b => b.name === w.belt!.name)?.at ?? Date.now() }));

const NONE: Kid[] = [];
/** Perfis conferidos (`fixKids`), uma vez por gravação. */
let raw: unknown = NONE, good: Kid[] = NONE;
const checked = (x: unknown) => { if (x !== raw) { raw = x; good = fixKids(x); } return good; };

export function useKids() {
  const { getJSON, setJSON, forgetKid } = useStore();
  const kids = checked(getJSON<unknown>('kids', NONE));
  const save = (list: Kid[]) => setJSON('kids', list);
  const now = () => checked(getJSON<unknown>('kids', NONE));
  const trash = fixTrash(getJSON<unknown>(TRASH_KEY, NONE));
  const move = (next: { kids: Kid[]; trash: Trashed[] }) => { setJSON(TRASH_KEY, next.trash); save(next.kids); };
  return {
    kids,
    get: (id: string) => kids.find(k => k.id === id) ?? null,
    add: (k: Omit<Kid, 'id' | 'stars' | 'seen' | 'minutes' | 'belts' | 'created'>, start: Start = 'zero') => {
      const kid: Kid = skipBasics({ ...k, id: 'k' + Date.now().toString(36), stars: {}, seen: [], minutes: {}, belts: [], created: Date.now() }, start);
      save([...kids, kid]); countEvent('xequinho/perfil-novo'); return kid;
    },
    update: (id: string, fn: (k: Kid) => Kid) => save(checked(getJSON<unknown>('kids', NONE)).map(k => (k.id === id ? fn(k) : k))),
    /** Perfil que veio de uma cópia: entra na lista ou junta com o que já está aqui. */
    restore: (copy: Kid) => { const b = fromTrash(now(), trash, copy.id); move({ ...b, kids: addCopy(b.kids, copy) }); },
    /** "Apagar": o perfil fica na lixeira por uns dias (ver keep.ts). */
    remove: (id: string) => move(toTrash(now(), trash, id, Date.now())),
    trash,
    untrash: (id: string) => move(fromTrash(now(), trash, id)),
    /** "Apagar de vez": sai da lista, da lixeira, das cópias internas e da partida guardada. */
    purge: (id: string) => { move({ kids: now().filter(k => k.id !== id), trash: trash.filter(t => t.kid.id !== id) }); forgetKid(id); },
  };
}

export const totalStars = (k: Kid) => Object.values(k.stars).reduce((a, b) => a + b, 0);
/** Mundo feito: todas as fases (menos as bônus). Quem já tinha feito as fases da trilha anterior (`LEGACY_CORE`) continua com o mundo feito. */
export const worldDone = (k: Kid, wid: string) =>
  WORLDS.find(w => w.id === wid)!.levels.every(l => l.bonus || (k.stars[l.id] ?? 0) > 0) ||
  ((LEGACY_CORE[wid] ?? []).length > 0 && LEGACY_CORE[wid].every(id => (k.stars[id] ?? 0) > 0));
export const worldStars = (k: Kid, wid: string) => WORLDS.find(w => w.id === wid)!.levels.reduce((a, l) => a + (k.stars[l.id] ?? 0), 0);
/** Mundo `i` da trilha aberto; os extras abrem depois da partida completa. */
export const unlocked = (k: Kid, i: number) => i === 0 || worldDone(k, TRAIL[i - 1].id);
export const firstGameDone = (k: Kid) => worldDone(k, LEAGUE_AFTER);
/** Trilha terminada (os extras não contam): abre a Festa da Coroação. */
export const trailDone = (k: Kid) => TRAIL.every(w => worldDone(k, w.id));
export const currentBelt = (k: Kid) => [...BELTS].reverse().find(b => k.belts.some(x => x.name === b.name)) ?? null;
/** Próxima fase: a primeira sem estrela no primeiro mundo ainda não feito (depois, qualquer uma que falte). */
export const nextLevel = (k: Kid) => {
  const w = TRAIL.find(x => !worldDone(k, x.id)) ?? WORLDS.find(x => !worldDone(k, x.id));
  const pool = w ? ALL_LEVELS.filter(l => l.world === w.id) : ALL_LEVELS;
  return pool.find(l => !l.bonus && !(k.stars[l.id] > 0)) ?? ALL_LEVELS.find(l => !(k.stars[l.id] > 0)) ?? null;
};
/** O que a criança já sabe, escolhido ao criar o perfil: 'zero' começa a trilha do início; 'pecas' (já sabe como as peças andam)
 *  pula as fases de andar e capturar e começa pelas mini-partidas; 'joga' (já joga partidas) pula a trilha toda e vai direto
 *  para a escolha do mestre e a Liga dos Robôs. As fases puladas ficam com 1 estrela (dá para jogar de novo) e as moedas começam em 0. */
export type Start = 'zero' | 'pecas' | 'joga';
export const PLAY_TYPES = ['race', 'battle', 'mate', 'game'];
/** Fases que o começo escolhido pula. */
const skippedBy = (start: Start) => (start === 'zero' ? [] : TRAIL.flatMap(w => w.levels.filter(l => !l.bonus && (start === 'joga' || !PLAY_TYPES.includes(l.type))).map(l => l.id)));
export function skipBasics(k: Kid, start: Start): Kid {
  if (start === 'zero') return k;
  const stars = { ...k.stars };
  for (const id of skippedBy(start)) stars[id] = Math.max(stars[id] ?? 0, 1);
  return { ...k, stars, coins: k.coins ?? 0, start };
}
/** O perfil só com as estrelas ganhas jogando: a que veio de presente ao pular o começo (1 estrela, fase nunca terminada) abre
 *  o caminho, mas não vale medalha. */
export const earned = (k: Kid): Kid => {
  if (!k.start || k.start === 'zero') return k;
  const gift = new Set(skippedBy(k.start));
  return { ...k, stars: Object.fromEntries(Object.entries(k.stars).filter(([id, s]) => s > 1 || !gift.has(id) || (k.stats?.[id]?.wins ?? 0) > 0)) };
};
/** Minutos que ainda faltam hoje no tempo combinado com os pais, ou `null` quando não há limite. */
export const minutesLeft = (k: Kid): number | null => (k.limit ? Math.max(0, k.limit + (k.extra?.[today()] ?? 0) - (k.minutes[today()] ?? 0)) : null);
export const weekMinutes = (k: Kid) => {
  let m = 0; const d = new Date();
  for (let i = 0; i < 7; i++) { const x = new Date(d); x.setDate(d.getDate() - i); m += k.minutes[x.toLocaleDateString('sv-SE')] ?? 0; }
  return m;
};
