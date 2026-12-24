// O roteiro do Estúdio de voz: toda fala fixa do jogo e o código dela. Sem nada de navegador, para o `test:kids` conferir.
import { PIECE_INFO, WORLDS } from './data';
import { taleLines } from './tale';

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
    if (w.outro) add(`${w.name}: mundo completo`, w.outro);
  }
  for (const k of Object.keys(PIECE_INFO) as (keyof typeof PIECE_INFO)[]) add(`Cartão: ${PIECE_INFO[k].name}`, PIECE_INFO[k].does);
  for (const l of taleLines()) add(l.where, l.text);
  return out;
}
