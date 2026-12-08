// Eventos da época: em cada data especial aparece um chefão temático por algumas semanas.
// Vencer o chefão dá as peças do evento (`SKINS` com `season`, em skins.ts), que ficam com a criança para sempre.
// As datas se repetem todo ano (a Páscoa é calculada).
export type SeasonId = 'natal' | 'ferias' | 'pascoa' | 'junina' | 'criancas' | 'saci';
export type Season = {
  id: SeasonId; name: string; boss: string; short: string; color: string; art?: 'a' | 'o';
  /** Faixa de cor e texto do cartão do mapa. */ bg: string; about: string;
  taunts: { start: string; capture: string; lost: string; check: string; win: string; defeated: string };
  /** Datas no ano `y`: [início, fim] (fim incluído). */ when: (y: number) => [Date, Date];
};

/** Domingo de Páscoa (algoritmo de Meeus/Jones/Butcher). */
export function easter(y: number) {
  const a = y % 19, b = Math.floor(y / 100), c = y % 100, d = Math.floor(b / 4), e = b % 4, f = Math.floor((b + 8) / 25), g = Math.floor((b - f + 1) / 3);
  const h = (19 * a + b - d - g + 15) % 30, i = Math.floor(c / 4), k = c % 4, l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451);
  const month = Math.floor((h + l - 7 * m + 114) / 31), day = ((h + l - 7 * m + 114) % 31) + 1;
  return new Date(y, month - 1, day);
}
const D = (y: number, m: number, d: number) => new Date(y, m - 1, d);
const addDays = (x: Date, n: number) => { const r = new Date(x); r.setDate(r.getDate() + n); return r; };

export const SEASONS: Season[] = [
  { id: 'natal', name: 'Natal no Xequinho', boss: 'Papai Noel de Lata', short: 'Noel', color: '#d9483b', bg: '#ffe9e6',
    about: 'Vença o Papai Noel de Lata e ganhe as peças de Natal!', when: y => [D(y, 12, 1), D(y + 1, 1, 6)],
    taunts: { start: 'Ho, ho, ho! Quem quer um presente? Primeiro, uma partida!', capture: 'Ho, ho! Essa peça vai para o meu saco!', lost: 'Ho... meu presente!', check: 'Xeque no Papai Noel?!', win: 'Ho, ho, ho! Treine mais e volte!', defeated: 'Ho, ho, ho! Você ganhou! Leve as peças de Natal de presente!' } },
  { id: 'ferias', name: 'Férias na praia', boss: 'Caranguejo de Lata', short: 'Caranguejo', color: '#ff9a3d', bg: '#fff3dc',
    about: 'Vença o Caranguejo de Lata e ganhe as peças da praia!', when: y => [D(y, 1, 7), D(y, 2, 28)],
    taunts: { start: 'Clac, clac! Na minha praia eu ando de lado e jogo de frente!', capture: 'Clac! Peguei com a pinça!', lost: 'Ai, minha pinça!', check: 'Xeque? Vou me esconder na areia!', win: 'Clac, clac! A praia é minha!', defeated: 'Clac... você venceu! Leve as peças da praia!' } },
  { id: 'pascoa', name: 'Páscoa no Xequinho', boss: 'Coelho de Lata', short: 'Coelho', color: '#b07cff', bg: '#f3eaff',
    about: 'Vença o Coelho de Lata e ganhe as peças de Páscoa!', when: y => { const e = easter(y); return [addDays(e, -14), addDays(e, 7)]; },
    taunts: { start: 'Pula, pula! Escondi ovos pelo tabuleiro. Consegue me vencer?', capture: 'Pulei e peguei!', lost: 'Ei, essa era minha cenoura!', check: 'Xeque no coelho?!', win: 'Pula, pula! Ganhei!', defeated: 'Você venceu! Leve as peças de Páscoa!' } },
  { id: 'junina', name: 'Arraiá do Xequinho', boss: 'Robô Quadrilheiro', short: 'Quadrilheiro', color: '#e0a400', bg: '#fff6d6',
    about: 'Vença o Robô Quadrilheiro e ganhe as peças do arraiá!', when: y => [D(y, 6, 1), D(y, 7, 31)],
    taunts: { start: 'Olha a cobra! É mentira! Vamos jogar, sô!', capture: 'Êta, peguei sua peça!', lost: 'Ai, ai, ai, minha peça!', check: 'Xeque no arraiá?!', win: 'Anarriê! Ganhei!', defeated: 'Você venceu, sô! Leve as peças do arraiá!' } },
  { id: 'criancas', name: 'Semana das Crianças', boss: 'Palhaço de Lata', short: 'Palhaço', color: '#ff6b8a', bg: '#ffe8ef',
    about: 'Vença o Palhaço de Lata e ganhe as peças de arco-íris!', when: y => [D(y, 10, 1), D(y, 10, 20)],
    taunts: { start: 'Ha, ha! Hoje é festa! Vamos jogar?', capture: 'Ha! Peguei uma!', lost: 'Ops! Meu nariz vermelho!', check: 'Xeque? Que piada!', win: 'Ha, ha! Ganhei a festa!', defeated: 'Você venceu! Leve as peças de arco-íris!' } },
  { id: 'saci', name: 'Mês do Folclore do Saci', boss: 'Saci de Lata', short: 'Saci', color: '#2fa58f', bg: '#e3f6f1',
    about: 'Vença o Saci de Lata e ganhe as peças do folclore!', when: y => [D(y, 10, 21), D(y, 11, 10)],
    taunts: { start: 'Fiu, fiu! Eu chego num redemoinho! Duvido você me pegar!', capture: 'Fiu! Sumi com a sua peça!', lost: 'Ei! Minha peça!', check: 'Xeque? Vou pular num pé só!', win: 'Fiu, fiu! O redemoinho venceu!', defeated: 'Você me pegou! Leve as peças do folclore!' } },
];
export const SEASON_IDS = SEASONS.map(s => s.id) as string[];
export const isSeason = (id: string): id is SeasonId => SEASON_IDS.includes(id);
export const seasonById = (id: string) => SEASONS.find(s => s.id === id) ?? null;

/** Evento ativo na data (ou null). Também devolve quando ele termina. */
export function activeSeason(now = new Date()): (Season & { until: Date }) | null {
  const t = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  for (const s of SEASONS) for (const y of [t.getFullYear() - 1, t.getFullYear()]) {
    const [a, b] = s.when(y);
    if (t >= a && t <= b) return { ...s, until: b };
  }
  return null;
}
/** "6 de janeiro" */
export const dayMonth = (d: Date) => `${d.getDate()} de ${['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'][d.getMonth()]}`;
