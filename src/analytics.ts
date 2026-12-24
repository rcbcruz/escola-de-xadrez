// Contador anônimo (GoatCounter): só números, para saber se alguém abriu e jogou.
// Nada de nome, idade, perfil, cookie ou identificador: cada contagem é só o caminho (ex.: "xequinho/fase/p1").
// Painel: https://xequinho.goatcounter.com (conta do Rodrigo).
// Não conta: fora do site publicado, com "Não rastrear" ligado e num aparelho marcado com `?naocontar`
// (o `?teste` também marca; `?contar` volta a contar), ou desligado pelos pais em "Privacidade e segurança".

export const GOATCOUNTER = 'xequinho';
const HOST = 'rcbcruz.github.io';
const OFF_KEY = 'naoContar';

function off(): boolean {
  if (typeof window === 'undefined' || typeof document === 'undefined' || !window.location) return true;
  try {
    const q = window.location.search ?? '';
    if (/[?&]contar\b/.test(q)) window.localStorage.removeItem(OFF_KEY);
    else if (/[?&](naocontar|teste)\b/.test(q)) window.localStorage.setItem(OFF_KEY, '1');
    if (window.location.hostname !== HOST) return true;
    if ((navigator as any).doNotTrack === '1' || (window as any).doNotTrack === '1') return true;
    return window.localStorage.getItem(OFF_KEY) === '1';
  } catch { return true; }
}

/** Escolha dos pais neste aparelho: participar ou não da contagem anônima. */
export const counting = () => { try { return window.localStorage.getItem(OFF_KEY) !== '1'; } catch { return false; } };
export function setCounting(on: boolean) {
  try { if (on) window.localStorage.removeItem(OFF_KEY); else window.localStorage.setItem(OFF_KEY, '1'); } catch { /* sem armazenamento: não conta */ }
  disabled = null;
}

let disabled: boolean | null = null;
const sent = new Set<string>();

function send(path: string, event: boolean, title?: string) {
  if (disabled === null) disabled = off();
  if (disabled) return;
  try {
    const p = new URLSearchParams({ p: path, rnd: Math.random().toString(36).slice(2) });
    if (event) p.set('e', 'true');
    if (title) p.set('t', title);
    if (!event) {
      p.set('s', `${window.screen.width},${window.screen.height},${window.devicePixelRatio || 1}`);
      if (document.referrer && !document.referrer.includes(HOST)) p.set('r', document.referrer);
    }
    const url = `https://${GOATCOUNTER}.goatcounter.com/count?${p}`;
    new Image().src = url;
  } catch { /* sem internet ou bloqueado: tudo bem */ }
}

/** Abriu o app (uma vez por carregamento): conta o link usado (rcpolgar ou Xequinho). */
export function countOpen(kidsOnly: boolean) {
  if (sent.has('open')) return;
  sent.add('open');
  send(kidsOnly ? '/xequinho/' : '/', false, kidsOnly ? 'Xequinho' : 'rcpolgar');
}

/** Um acontecimento anônimo (ex.: "xequinho/jogou"). Com `once`, conta só uma vez por carregamento. */
export function countEvent(name: string, once = false) {
  if (once) { if (sent.has(name)) return; sent.add(name); }
  send(name, true);
}
