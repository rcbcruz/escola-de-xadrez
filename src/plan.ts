import { Route, TabKey, TrainSub } from './nav';
import { DayLog } from './progress';

/** Plano de férias de 4 semanas (o mesmo do guia do treinador). */
export type Mission = { id: string; text: string; target: number; count: (d: DayLog) => number; go: { tab?: TabKey; sub?: TrainSub; route?: Route } };
export type Week = { n: number; name: string; focus: string; themes: string[]; missions: Mission[]; gate: string };

const tactics = (n: number, label: string): Mission => ({ id: 'taticas', text: `${n} táticas: ${label}`, target: n, count: d => d.tactics || 0, go: { tab: 'train', sub: 'taticas' } });
const errors = (n: number): Mission => ({ id: 'erros', text: `${n} exercícios dos seus erros`, target: n, count: d => d.puzzles || 0, go: { tab: 'train', sub: 'erros' } });
const bot = (label: string): Mission => ({ id: 'bot', text: label, target: 1, count: d => d.botGames || 0, go: { tab: 'play' } });
const review = (n: number): Mission => ({ id: 'revisar', text: n === 1 ? 'Revisar 1 partida sua' : `Revisar ${n} partidas suas`, target: n, count: d => d.reviews || 0, go: { tab: 'games' } });

export const WEEKS: Week[] = [
  { n: 1, name: 'Tirar a ferrugem', focus: 'Visão tática: peça pendurada, garfo, cravada e mates curtos. O rating vem depois.',
    themes: ['hangingPiece', 'fork', 'pin', 'mateIn1', 'mateIn2'],
    missions: [tactics(25, 'peça pendurada, garfo, cravada e mate'), errors(5), bot('1 partida contra o bot Forte, com o treinador'), review(1)],
    gate: '0 capivaradas em 3 partidas seguidas contra o bot, com o treinador ligado' },
  { n: 2, name: 'Repertório', focus: 'Italiana, Caro-Kann e Eslava até ficarem automáticas, e o plano depois da teoria.',
    themes: ['opening', 'fork', 'pin', 'discoveredAttack'],
    missions: [tactics(15, 'temas de abertura'), { id: 'licao', text: 'Praticar 1 lição até o fim', target: 1, count: d => d.lessons || 0, go: { tab: 'openings' } },
      { id: 'teste', text: '1 teste de aberturas', target: 1, count: d => d.tests || 0, go: { route: { name: 'test' } } }, review(2)],
    gate: 'Nota 8/10 ou mais nos testes da Italiana, da Caro-Kann e da Eslava' },
  { n: 3, name: 'Finais e conversão', focus: 'Os 7 finais essenciais e transformar vantagem em vitória.',
    themes: ['mateIn2', 'mateIn3', 'backRankMate', 'advancedPawn', 'endgame'],
    missions: [tactics(15, 'mates e peões avançados'), { id: 'final', text: '1 final essencial contra o motor', target: 1, count: d => d.endgames || 0, go: { tab: 'train', sub: 'finais' } },
      bot('1 partida contra o bot, convertendo a vantagem até o fim'), review(1)],
    gate: 'Vencer (ou segurar) os 7 finais essenciais sem ajuda' },
  { n: 4, name: 'Competição', focus: 'Jogar sério: partidas de 10 minutos, revisão completa e táticas difíceis.',
    themes: ['mix'],
    missions: [tactics(20, 'tudo misturado'), errors(5), review(3), bot('1 partida contra o bot Expert')],
    gate: '+100 de rating desde o início do plano e no máximo 0,5 capivarada por partida' },
];

export type PlanState = { start: string; week: number; weekStart: string; ratingStart?: number | null };

export const THEMES: { key: string; label: string }[] = [
  { key: 'mix', label: 'Tudo misturado' },
  { key: 'hangingPiece', label: 'Peça pendurada' },
  { key: 'fork', label: 'Garfo' },
  { key: 'pin', label: 'Cravada' },
  { key: 'skewer', label: 'Espeto' },
  { key: 'discoveredAttack', label: 'Ataque descoberto' },
  { key: 'mateIn1', label: 'Mate em 1' },
  { key: 'mateIn2', label: 'Mate em 2' },
  { key: 'mateIn3', label: 'Mate em 3' },
  { key: 'backRankMate', label: 'Mate no corredor' },
  { key: 'sacrifice', label: 'Sacrifício' },
  { key: 'deflection', label: 'Desvio' },
  { key: 'attraction', label: 'Atração' },
  { key: 'trappedPiece', label: 'Peça presa' },
  { key: 'opening', label: 'Abertura' },
  { key: 'endgame', label: 'Final' },
  { key: 'advancedPawn', label: 'Peão avançado' },
  { key: 'defensiveMove', label: 'Lance de defesa' },
  { key: 'quietMove', label: 'Lance silencioso' },
];
export const themeLabel = (k: string) => THEMES.find(t => t.key === k)?.label;
