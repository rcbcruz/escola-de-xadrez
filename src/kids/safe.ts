// Cuidar do progresso da criança: conferir o que veio do aparelho, guardar uma cópia e juntar duas cópias sem perder nada.
// Só regras puras (sem tela e sem aparelho), para o `test:kids` conferir.
import { deflateSync, inflateSync, strFromU8, strToU8 } from 'fflate';
import type { Kid } from './profiles';

type Obj = Record<string, unknown>;
const isObj = (x: unknown): x is Obj => !!x && typeof x === 'object' && !Array.isArray(x);
const isNum = (x: unknown): x is number => typeof x === 'number' && Number.isFinite(x);
/** Só os valores que passam em `ok` (um número quebrado não derruba o perfil inteiro). */
const pick = <T,>(x: unknown, ok: (v: unknown) => v is T): Record<string, T> => (isObj(x) ? Object.fromEntries(Object.entries(x).filter((e): e is [string, T] => ok(e[1]))) : {});
const words = (x: unknown) => (Array.isArray(x) ? Array.from(new Set(x.filter((v): v is string => typeof v === 'string'))) : []);
const stars = (x: unknown) => pick(x, (v): v is number => isNum(v) && v >= 0 && v <= 3);

/** O tipo de cada campo opcional; campo com o tipo errado é ignorado (a tela usa o padrão). */
const OPTIONAL: Record<string, (v: unknown) => boolean> = {
  sound: v => typeof v === 'boolean', music: v => typeof v === 'boolean', calm: v => typeof v === 'boolean', colorblind: v => typeof v === 'boolean', classic: v => typeof v === 'boolean', switched: v => typeof v === 'boolean',
  board: v => typeof v === 'string', wish: v => typeof v === 'string',
  skin: v => typeof v === 'string', mentor: v => typeof v === 'string', pieces: v => v === 'claras' || v === 'personagens' || v === 'classicas', start: v => v === 'zero' || v === 'pecas' || v === 'joga',
  coins: isNum, limit: isNum, reviews: isNum, extra: isObj, free: isObj, daily: isObj, train: isObj, home: isObj, stats: isObj, arena: isObj,
};

/** Perfil com tudo o que o jogo espera, ou `null` quando não dá para aproveitar. Um perfil em ordem volta igual (mesmo objeto). */
export function fixKid(x: unknown): Kid | null {
  if (!isObj(x) || typeof x.id !== 'string' || !x.id) return null;
  const k: Obj = { ...x };
  k.name = typeof x.name === 'string' && x.name.trim() ? x.name.slice(0, 20) : 'Jogador';
  k.avatar = ['p', 'n', 'b', 'r', 'q', 'k'].includes(x.avatar as string) ? x.avatar : 'p';
  k.age = ['pequeno', 'medio', 'grande'].includes(x.age as string) ? x.age : 'medio';
  k.voice = !!x.voice; k.created = isNum(x.created) ? x.created : 0;
  k.stars = stars(x.stars); k.seen = words(x.seen); k.minutes = pick(x.minutes, isNum);
  k.belts = Array.isArray(x.belts) ? x.belts.filter(b => isObj(b) && typeof b.name === 'string') : [];
  for (const f of ['path', 'prep', 'challenge']) if (x[f] !== undefined) k[f] = stars(x[f]);
  for (const f of ['owned', 'masters', 'badges']) if (x[f] !== undefined) k[f] = words(x[f]);
  if (x.extra !== undefined) k.extra = pick(x.extra, isNum);
  for (const f in OPTIONAL) if (x[f] !== undefined && !OPTIONAL[f](x[f])) delete k[f];
  if (isObj(k.arena)) k.arena = Object.fromEntries(Object.entries(k.arena).filter(([, r]) => isObj(r) && isNum(r.wins) && isNum(r.games) && isNum(r.stars)));
  if (isObj(k.stats)) k.stats = Object.fromEntries(Object.entries(k.stats).filter(([, r]) => isObj(r) && isNum(r.plays) && isNum(r.wins) && isNum(r.quits) && isNum(r.ms)));
  if (isObj(k.free) && k.free.beat !== undefined) k.free = { ...k.free, beat: pick(k.free.beat, isNum) };
  if (isObj(k.train) && !(isNum(k.train.level) && isNum(k.train.games) && isNum(k.train.wins) && isNum(k.train.best))) delete k.train;
  return JSON.stringify(k) === JSON.stringify(x) ? (x as unknown as Kid) : (k as unknown as Kid);
}
/** Lista de perfis conferida. Ids repetidos: fica o primeiro. */
export function fixKids(x: unknown): Kid[] {
  if (!Array.isArray(x)) return [];
  const seen = new Set<string>(); const out: Kid[] = [];
  for (const y of x) { const k = fixKid(y); if (k && !seen.has(k.id)) { seen.add(k.id); out.push(k); } }
  return out.length === x.length && out.every((k, i) => k === x[i]) ? (x as Kid[]) : out;
}

/** Junta o perfil deste aparelho com a cópia: em tudo o que se ganha (estrelas, vitórias, moedas, prêmios) vale o maior;
 *  nas escolhas (nome, peças, ajustes) vale o deste aparelho. */
export function mergeKid(here: Kid, copy: Kid): Kid {
  const join = (a: unknown, b: unknown): unknown => {
    if (a === undefined || a === null) return b;
    if (b === undefined || b === null) return a;
    if (isNum(a) && isNum(b)) return Math.max(a, b);
    if (Array.isArray(a) && Array.isArray(b)) { const key = (v: unknown) => (isObj(v) && typeof v.name === 'string' ? v.name : JSON.stringify(v)); const have = new Set(a.map(key)); return [...a, ...b.filter(v => !have.has(key(v)))]; }
    if (isObj(a) && isObj(b)) { const o: Obj = { ...a }; for (const f in b) o[f] = join(a[f], b[f]); return o; }
    return a;
  };
  const out = join(here, copy) as Kid;
  // Tempo-limite e missões do dia são deste aparelho; a data de criação é a mais antiga.
  const free = out.free && { ...out.free, ...(here.free ? { foe: here.free.foe, rating: here.free.rating, skin: here.free.skin, help: here.free.help } : {}) };
  return { ...out, ...(free ? { free } : {}), daily: here.daily ?? copy.daily, limit: here.limit, extra: here.extra, created: Math.min(here.created || copy.created, copy.created || here.created) };
}

const PREFIX = 'XQ1.';
const b64 = (u: Uint8Array) => { let s = ''; for (const c of u) s += String.fromCharCode(c); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); };
const unb64 = (s: string) => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
const ago = (days: number) => { const d = new Date(); d.setDate(d.getDate() - days); return d.toLocaleDateString('sv-SE'); };

/** Código de um perfil (texto que dá para copiar e colar noutro aparelho). O histórico de minutos vai só dos últimos 35 dias. */
export function packKid(k: Kid): string {
  const since = ago(35); const minutes = Object.fromEntries(Object.entries(k.minutes).filter(([d]) => d >= since));
  return PREFIX + b64(deflateSync(strToU8(JSON.stringify({ ...k, minutes, daily: undefined })), { level: 9 }));
}
/** Lê um código (aceita espaços e quebras de linha do WhatsApp, ou o texto em volta). `null` = não é um código do Xequinho. */
export function unpackKid(text: string): Kid | null {
  const m = text.replace(/\s+/g, '').match(/XQ1\.([A-Za-z0-9_-]+)/);
  if (!m || m[1].length > 40000) return null;
  try { return fixKid(JSON.parse(strFromU8(inflateSync(unb64(m[1]))))); } catch { return null; }
}
/** Junta um perfil que veio de uma cópia na lista deste aparelho. */
export const addCopy = (list: Kid[], copy: Kid): Kid[] => (list.some(k => k.id === copy.id) ? list.map(k => (k.id === copy.id ? mergeKid(k, copy) : k)) : [...list, copy]);
