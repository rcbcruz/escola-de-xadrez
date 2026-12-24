// Conquistas do álbum: marcos que a criança alcança jogando (calculados do perfil, nada a mais para guardar).
// `kid.badges` guarda só as que ela já viu (para mostrar "Nova conquista!" uma vez e dar as moedas).
import { BOTS, SEASON_BOTS } from './arena';
import { ALL_LEVELS, TACTICS, TRAIL } from './data';
import { MENTORS, mastered } from './mentors';
import type { Kid } from './profiles';
import { worldDone } from './profiles';
import { skinsOf } from './skins';

export type BadgeIcon = 'estrela' | 'trofeu' | 'coroa' | 'calendario' | 'casa' | 'raio' | 'presente' | 'pecas' | 'robo' | 'medalha';
export type Badge = { id: string; name: string; hint: string; icon: BadgeIcon; color: string; progress: (k: Kid) => [number, number] };

const starsGot = (k: Kid) => ALL_LEVELS.filter(l => (k.stars[l.id] ?? 0) > 0).length;
const three = (k: Kid) => ALL_LEVELS.filter(l => (k.stars[l.id] ?? 0) >= 3).length;
const leagueWins = (k: Kid) => BOTS.filter(b => (k.arena?.[b.id]?.wins ?? 0) > 0).length;
const days = (k: Kid) => Object.keys(k.challenge ?? {}).length;
const n = (x: number, of: number): [number, number] => [Math.min(x, of), of];

export const BADGES: Badge[] = [
  { id: 'primeira', name: 'Primeira estrela', hint: 'Termine uma fase.', icon: 'estrela', color: '#ffc93c', progress: k => n(starsGot(k), 1) },
  { id: 'trilha', name: 'Conheço todas as peças', hint: 'Termine a trilha até a partida completa.', icon: 'coroa', color: '#7ac74f', progress: k => n(TRAIL.filter(w => worldDone(k, w.id)).length, TRAIL.length) },
  { id: 'tres10', name: 'Caçador de estrelas', hint: 'Ganhe 3 estrelas em 10 fases.', icon: 'estrela', color: '#ff9a3d', progress: k => n(three(k), 10) },
  { id: 'fases30', name: 'Explorador', hint: 'Termine 30 fases.', icon: 'medalha', color: '#4fb3ff', progress: k => n(starsGot(k), 30) },
  { id: 'liga1', name: 'Primeira vitória na Liga', hint: 'Vença um robô da Liga.', icon: 'robo', color: '#5cb86a', progress: k => n(leagueWins(k), 1) },
  { id: 'chefoes', name: 'Vencedor dos chefões', hint: 'Vença o Lorde Bagunça.', icon: 'trofeu', color: '#6b4fb8', progress: k => n((k.arena?.bagunca?.wins ?? 0) > 0 ? 1 : 0, 1) },
  { id: 'torneio10', name: 'Nível 10', hint: 'Chegue ao nível 10 no Torneio sem fim.', icon: 'raio', color: '#e0a400', progress: k => n(k.train?.best ?? 0, 10) },
  { id: 'torneio20', name: 'Nível 20', hint: 'Chegue ao nível 20 no Torneio sem fim.', icon: 'raio', color: '#d9483b', progress: k => n(k.train?.best ?? 0, 20) },
  { id: 'desafio1', name: 'Primeiro desafio', hint: 'Faça um Desafio do dia.', icon: 'calendario', color: '#ff6b6b', progress: k => n(days(k), 1) },
  { id: 'desafio7', name: '7 desafios', hint: 'Faça 7 Desafios do dia (não precisa ser seguido).', icon: 'calendario', color: '#ff6b8a', progress: k => n(days(k), 7) },
  { id: 'desafio30', name: '30 desafios', hint: 'Faça 30 Desafios do dia.', icon: 'calendario', color: '#b6457a', progress: k => n(days(k), 30) },
  { id: 'detetive', name: 'Detetive', hint: 'Reveja 5 partidas suas.', icon: 'medalha', color: '#7cc8ff', progress: k => n(k.reviews ?? 0, 5) },
  { id: 'casa1', name: 'Jogo em família', hint: 'Jogue uma partida com alguém de casa.', icon: 'casa', color: '#8e9bff', progress: k => n(k.home?.games ?? 0, 1) },
  { id: 'casa10', name: 'Campeonato em casa', hint: 'Jogue 10 partidas com alguém de casa.', icon: 'casa', color: '#4f6bd8', progress: k => n(k.home?.games ?? 0, 10) },
  { id: 'taticas', name: 'Mestre dos truques', hint: 'Termine a Escola de Táticas.', icon: 'raio', color: '#ff9a3d', progress: k => n(TACTICS.filter(w => worldDone(k, w.id)).length, TACTICS.length) },
  { id: 'evento', name: 'Festeiro', hint: 'Vença o chefão de um evento da época.', icon: 'presente', color: '#d9483b', progress: k => n(SEASON_BOTS.filter(id => (k.arena?.[id]?.wins ?? 0) > 0).length, 1) },
  { id: 'colecao', name: 'Colecionador', hint: 'Tenha 5 conjuntos de peças.', icon: 'pecas', color: '#2fa58f', progress: k => n(skinsOf(k).length, 5) },
  { id: 'mestre', name: 'Virei Mestre', hint: 'Vença o desafio final de um campeão.', icon: 'coroa', color: '#ffc93c', progress: k => n(MENTORS.filter(m => mastered(m, k.path)).length, 1) },
];
export const BADGE_COINS = 10;
export const hasBadge = (k: Kid, b: Badge) => { const [a, of] = b.progress(k); return a >= of; };
export const badgesOf = (k: Kid) => BADGES.filter(b => hasBadge(k, b));
/** Conquistas novas: ganhas e ainda não vistas pela criança. */
export const newBadges = (k: Kid) => badgesOf(k).filter(b => !(k.badges ?? []).includes(b.id));
