// Guardar sem perder: restaurar o backup junta as crianças; apagar vai para a lixeira; "Apagar de vez" some de todo lugar.
// Só regras puras sobre o que está gravado (chave → texto), para o `test:kids` conferir.
import type { Kid } from './profiles';
import { addCopy, fixKid, fixKids } from './safe';

export type Data = Record<string, string>;
export type Trashed = { kid: Kid; at: number };
export const TRASH_KEY = 'lixeira';

const parse = (s: string | undefined): unknown => { try { return s === undefined ? undefined : JSON.parse(s); } catch { return undefined; } };
/** Lista de perfis gravada, ou `null` quando não há o que ler. */
const readKids = (s: string | undefined) => { const x = parse(s); return Array.isArray(x) ? fixKids(x) : null; };

/** Lixeira conferida (o que veio estragado fica de fora). */
export function fixTrash(x: unknown): Trashed[] {
  if (!Array.isArray(x)) return [];
  return x.flatMap(t => { const kid = fixKid(t?.kid); return kid && Number.isFinite(t?.at) ? [{ kid, at: t.at as number }] : []; });
}

/** Cópias internas deste aparelho: não vão no arquivo de backup. */
export const internal = (k: string) => k === TRASH_KEY || k.endsWith('.bak') || k.startsWith('estragado:');
/** O que é deste aparelho e nenhum arquivo apaga. */
const stays = (k: string) => k === TRASH_KEY || k === 'estragado:kids' || k === 'naoContar' || k.startsWith('partida:');

/** O que fica gravado depois de restaurar um backup: o adulto recebe o do arquivo; as crianças se juntam, ninguém some. */
export function restoreData(here: Data, file: Data): Data {
  const out: Data = {};
  for (const [k, v] of Object.entries(file)) if (k !== 'kids' && !internal(k)) out[k] = v;
  for (const [k, v] of Object.entries(here)) if (stays(k)) out[k] = v;
  let list = readKids(here.kids) ?? readKids(here['kids.bak']) ?? [];
  let trash = fixTrash(parse(here[TRASH_KEY]));
  for (const copy of readKids(file.kids) ?? readKids(file['kids.bak']) ?? []) {
    // Perfil que estava na lixeira e veio no arquivo volta com tudo o que tinha.
    const old = trash.find(t => t.kid.id === copy.id);
    if (old) { list = addCopy(list, old.kid); trash = trash.filter(t => t !== old); }
    list = addCopy(list, copy);
  }
  if (here[TRASH_KEY] !== undefined) out[TRASH_KEY] = JSON.stringify(trash);
  if (list.length) out.kids = out['kids.bak'] = JSON.stringify(list);
  else for (const k of ['kids', 'kids.bak']) if (here[k] !== undefined) out[k] = here[k];
  return out;
}

// Lixeira: o perfil apagado fica `TRASH_DAYS` dias; vencido o prazo, sai de vez na próxima vez que o app abre.
export const TRASH_DAYS = 7;
const DAY = 86400000;
export const daysLeft = (t: Trashed, now: number) => Math.min(TRASH_DAYS, Math.max(0, Math.ceil(TRASH_DAYS - (now - t.at) / DAY)));

/** "Apagar": sai da lista e vai para a lixeira. */
export function toTrash(kids: Kid[], trash: Trashed[], id: string, now: number) {
  const kid = kids.find(k => k.id === id);
  return kid ? { kids: kids.filter(k => k !== kid), trash: [...trash.filter(t => t.kid.id !== id), { kid, at: now }] } : { kids, trash };
}
/** "Trazer de volta" (ou a cópia por link de quem está na lixeira): volta juntando, sem perder estrela. */
export function fromTrash(kids: Kid[], trash: Trashed[], id: string) {
  const old = trash.find(t => t.kid.id === id);
  return old ? { kids: addCopy(kids, old.kid), trash: trash.filter(t => t !== old) } : { kids, trash };
}

/** "Apagar de vez": o que fica gravado sem nada daquele perfil. Os irmãos continuam, na lista e na reserva. */
export function purgeKid(data: Data, id: string): Data {
  const out = { ...data };
  const without = (x: unknown[]) => x.filter(k => (k as Kid | null)?.id !== id);
  for (const key of ['kids.bak', 'estragado:kids', 'kids']) {
    if (out[key] === undefined) continue;
    const x = parse(out[key]);
    // Texto estragado não dá para limpar por partes (pode ter o nome): sai inteiro, e a lista vem da reserva.
    if (!Array.isArray(x)) { if (key === 'kids') out.kids = out['kids.bak'] ?? '[]'; else delete out[key]; continue; }
    const rest = without(x);
    if (rest.length || key === 'kids') out[key] = JSON.stringify(rest); else delete out[key];
  }
  if (out[TRASH_KEY] !== undefined) out[TRASH_KEY] = JSON.stringify(fixTrash(parse(out[TRASH_KEY])).filter(t => t.kid.id !== id));
  delete out['partida:' + id];
  return out;
}
/** Ao abrir: tira de vez quem passou do prazo na lixeira. */
export const sweepTrash = (data: Data, now: number): Data =>
  fixTrash(parse(data[TRASH_KEY])).filter(t => now - t.at >= TRASH_DAYS * DAY).reduce((d, t) => purgeKid(d, t.kid.id), data);
