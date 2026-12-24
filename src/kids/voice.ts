// Voz gravada do Xequinho. Cada fala tem um código (`voiceId`, tirado do próprio texto).
// Ordem para tocar uma fala: gravação feita neste aparelho (Estúdio de voz, IndexedDB) → gravação publicada no site
// (`public/voz/<código>.<ext>`, lista em `public/voz/index.json`) → voz automática do navegador.
import { Platform } from 'react-native';
import { PIECE_INFO, WORLDS } from './data';

/** Código da fala: muda se o texto mudar (aí a fala volta para a voz automática até ser regravada). */
export function voiceId(text: string) {
  const s = text.trim().replace(/\s+/g, ' ');
  let h = 0x811c9dc5;
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; }
  return h.toString(36).padStart(7, '0');
}

/** Roteiro de gravação: as falas fixas do jogo, na ordem em que aparecem. */
export type Line = { id: string; where: string; text: string };
export function script(): Line[] {
  const out: Line[] = []; const seen = new Set<string>();
  const add = (where: string, text: string) => { const id = voiceId(text); if (!seen.has(id)) { seen.add(id); out.push({ id, where, text }); } };
  for (const w of WORLDS) {
    w.intro.forEach((t, i) => add(`${w.name}: abertura ${i + 1}`, t));
    for (const l of w.levels) { add(`${w.name}: ${l.name}`, l.say); add(`${w.name}: ${l.name} (dica)`, l.tip); }
  }
  for (const k of Object.keys(PIECE_INFO) as (keyof typeof PIECE_INFO)[]) add(`Cartão: ${PIECE_INFO[k].name}`, PIECE_INFO[k].does);
  return out;
}

const web = () => Platform.OS === 'web' && typeof window !== 'undefined';

// ---- Gravações deste aparelho (IndexedDB) ----
const DB = 'xequinho-voz', STORE = 'falas';
function db(): Promise<IDBDatabase> {
  return new Promise((ok, err) => {
    const r = indexedDB.open(DB, 1);
    r.onupgradeneeded = () => r.result.createObjectStore(STORE);
    r.onsuccess = () => ok(r.result); r.onerror = () => err(r.error);
  });
}
async function tx<T>(mode: IDBTransactionMode, f: (s: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  const d = await db();
  return new Promise((ok, err) => { const r = f(d.transaction(STORE, mode).objectStore(STORE)); r.onsuccess = () => ok(r.result); r.onerror = () => err(r.error); });
}
// Endereços das gravações já carregados na memória: assim a fala toca na hora do toque (o iPhone exige isso).
const localUrls = new Map<string, string>();
export async function saveLocal(id: string, blob: Blob) {
  await tx('readwrite', s => s.put(blob, id));
  const old = localUrls.get(id); if (old) URL.revokeObjectURL(old);
  localUrls.set(id, URL.createObjectURL(blob));
}
export async function deleteLocal(id: string) {
  await tx('readwrite', s => s.delete(id));
  const old = localUrls.get(id); if (old) URL.revokeObjectURL(old); localUrls.delete(id);
}
/** "Apagar todos os dados": tira todas as gravações deste aparelho (sem elas guardadas, não há o que apagar). */
export async function clearLocal() {
  try { await tx('readwrite', s => s.clear()); } catch {}
  for (const url of localUrls.values()) URL.revokeObjectURL(url);
  localUrls.clear();
}
export const getLocal = (id: string) => tx<Blob | undefined>('readonly', s => s.get(id));
export const hasLocal = (id: string) => localUrls.has(id);
export const localCount = () => localUrls.size;

// ---- Gravações publicadas no site ----
let published: Record<string, string> = {};
function siteBase(): string {
  const s = Array.from(document.scripts).map(x => x.src).find(u => u.includes('/_expo/'));
  return s ? s.slice(0, s.indexOf('_expo/')) : location.origin + '/';
}
export const hasPublished = (id: string) => !!published[id];

/** Carrega as listas uma vez, ao abrir o app. */
let loading: Promise<void> | null = null;
export function preloadVoices(): Promise<void> {
  if (!web()) return Promise.resolve();
  if (!loading) loading = (async () => {
    try { const r = await fetch(siteBase() + 'voz/index.json'); if (r.ok) published = await r.json(); } catch {}
    try {
      if ('indexedDB' in window) {
        const keys = (await tx<IDBValidKey[]>('readonly', s => s.getAllKeys())).map(String);
        for (const k of keys) { const b = await getLocal(k); if (b) localUrls.set(k, URL.createObjectURL(b)); }
      }
    } catch {}
  })();
  return loading;
}
if (web()) setTimeout(() => { preloadVoices(); }, 0);

// ---- Tocar ----
let playing: HTMLAudioElement | null = null;
export function stopRecorded() { if (playing) { try { playing.pause(); } catch {} playing = null; } }
export const recordedPlaying = () => !!playing && !playing.paused && !playing.ended;
/** Toca a gravação da fala, se houver (na hora, sem esperar). false = usar a voz automática. */
export function playRecorded(text: string, fim?: () => void): boolean {
  if (!web()) return false;
  const id = voiceId(text);
  const url = localUrls.get(id) ?? (published[id] ? siteBase() + 'voz/' + published[id] : null);
  if (!url) return false;
  stopRecorded();
  const a = new Audio(url); playing = a;
  if (fim) { a.onended = fim; a.onerror = fim; }
  a.play().catch(() => { fim?.(); });
  return true;
}
