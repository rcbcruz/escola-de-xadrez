// Modo teste (só para o Rodrigo testar o Xequinho): um perfil com tudo liberado.
// Fica escondido: liga com o link `?teste` ou com 5 toques no logo da primeira tela (ou no texto do topo da Área dos pais).
// Ligado, continua no aparelho até tocar em "Esconder o modo teste".
import { ALL_LEVELS } from './data';
import { BOTS, PREP, SEASON_BOTS } from './arena';
import { MENTORS } from './mentors';
import { SKINS } from './skins';
import { Kid, syncBelts } from './profiles';

export const TEST_COINS = 9999;

/** Todas as fases com 3 estrelas, Liga e treinos vencidos, todos os mestres e conjuntos de peças, moedas sobrando. */
export function unlockAll(k: Kid): Kid {
  const stars: Record<string, number> = { ...k.stars };
  ALL_LEVELS.forEach(l => { stars[l.id] = 3; });
  const arena: Kid['arena'] = { ...(k.arena ?? {}) };
  [...BOTS.map(b => b.id), ...SEASON_BOTS].forEach(id => { const r = arena[id]; arena[id] = { wins: Math.max(1, r?.wins ?? 0), games: Math.max(1, r?.games ?? 0), stars: 3 }; });
  BOTS.forEach(b => { const r = arena[b.id]; arena[b.id] = { wins: Math.max(1, r?.wins ?? 0), games: Math.max(1, r?.games ?? 0), stars: 3 }; });
  const prep: Record<string, number> = { ...(k.prep ?? {}) };
  Object.keys(PREP).forEach(id => { prep[id] = 3; });
  const path: Record<string, number> = { ...(k.path ?? {}) };
  MENTORS.forEach(m => m.path.forEach(s => { path[s.id] = 3; }));
  const owned = Array.from(new Set([...(k.owned ?? []), ...SKINS.filter(s => s.price).map(s => s.id)]));
  const seen = k.seen.includes('historia') ? k.seen : [...k.seen, 'historia'];
  const out: Kid = { ...k, stars, arena, prep, path, owned, seen, mentor: k.mentor ?? MENTORS[0].id, reviews: Math.max(k.reviews ?? 0, 5), masters: MENTORS.map(m => m.id), coins: Math.max(k.coins ?? 0, TEST_COINS) };
  return { ...out, belts: syncBelts(out) };
}

const TEST_KEY = 'modoTeste';
/** Toques para ligar o modo teste. */
export const TEST_TAPS = 5;
/** Nome do perfil de teste. */
export const TEST_NAME = 'Teste';
export function setTest(on: boolean) { try { if (on) window.localStorage.setItem(TEST_KEY, '1'); else window.localStorage.removeItem(TEST_KEY); } catch {} }
/** Modo teste ligado neste aparelho? O link `?teste` liga e ele continua ligado depois. */
export function testOn(): boolean {
  if (typeof window === 'undefined') return false;
  if (/[?&]teste\b/.test(window.location?.search ?? '')) { setTest(true); return true; }
  try { return window.localStorage.getItem(TEST_KEY) === '1'; } catch { return false; }
}
