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
