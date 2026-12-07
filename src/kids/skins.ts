// Conjuntos de peças e tabuleiro do Xequinho. Cada adversário da Liga joga com o conjunto dele;
// quando a criança vence, ganha esse conjunto e pode usar nas peças dela (tela "Minhas peças").
// Para um personagem novo: um conjunto novo aqui e `skin` no adversário (arena.ts).
import { createContext, useContext } from 'react';
import type { MentorId } from './mentors';
import type { Kid } from './profiles';
import { today } from './profiles';

/** Cores de um time de peças (o desenho é o mesmo dos personagens; muda a pintura). */
export type Paint = {
  body: string; shade: string;
  /** Coroa, gola, crina e enfeites. */ acc: string;
  face: string; cheek: string;
  /** Vestido da rainha e capa do rei. */ dress: string; cape: string;
  /** Bigode do rei. */ stache: string;
  /** Cachecol do peão. */ scarf: string;
};
/** Enfeite desenhado no personagem. */
export type Deco = 'none' | 'antena' | 'helice' | 'tapaolho' | 'chifres' | 'mascara';
/** Animação do conjunto: luz piscando, hélice girando, balanço de navio, fumaça, vento. */
/** Desenho na roupa: rebites de robô, listras de pirata, escamas, redemoinho. */
export type Pattern = 'none' | 'rebites' | 'listras' | 'escamas' | 'redemoinho';
export type SkinAnim = 'none' | 'pisca' | 'gira' | 'balanca' | 'fumaca' | 'vento' | 'faisca';
/** Formato do cavalo nos conjuntos dos mestres (os outros usam o Caco de sempre). */
export type KnightShape = 'dragao' | 'corcel' | 'onca' | 'alce' | 'aguia';
/** Efeito da captura: o padrão são as estrelinhas; os mestres têm o seu. */
/** Segunda peça temática dos mestres: torre-vulcão, rei com coroa de raio, peão de chuteira, rainha viking, bispo-foguete. */
export type SpecialShape = 'vulcao' | 'coroaraio' | 'chuteira' | 'viking' | 'foguete';
/** Qual peça cada desenho especial troca. */
export const SPECIAL_KIND: Record<SpecialShape, 'p' | 'r' | 'b' | 'q' | 'k'> = { vulcao: 'r', coroaraio: 'k', chuteira: 'p', viking: 'q', foguete: 'b' };
export type CaptureFx = 'estrelas' | 'fogo' | 'raio' | 'folhas' | 'gelo' | 'alvo';
export type SkinId = 'turma' | 'bip' | 'bop' | 'ferrugem' | 'dragao' | 'bagunca' | MentorId;
export type Skin = {
  id: SkinId; name: string;
  /** Quem dá este conjunto ao perder (id do adversário); sem `from` nem `master`, a criança já começa com ele. */ from?: string;
  /** Conjunto de um mestre (estilo): só quem escolheu esse mestre e venceu o desafio final ganha. */ master?: MentorId;
  knight?: KnightShape; capture?: CaptureFx;
  /** Outra peça com desenho próprio (além do cavalo). */ special?: SpecialShape;
  /** O que a criança vê no cartão. */ about: string;
  board: { light: string; dark: string; frame: string };
  w: Paint; b: Paint;
  deco: Deco; anim: SkinAnim; pattern: Pattern;
  /** Cor do enfeite e das partículas (luz da antena, fumaça, vento). */ fx: string;
  /** Estrelinhas da captura no tabuleiro grande. */ burst: string[];
};

const INK = '#26324d';
// Pintura original (Pepe, Teca, Bia, Caco, Rita, Beto e os Uvinhas).
export const TURMA_W: Paint = { body: '#fff4dc', shade: '#e6d4ae', acc: '#ffc93c', face: INK, cheek: '#ffb3a6', dress: '#ff8fb1', cape: '#ff6b6b', stache: '#9a6a44', scarf: '#ff6b6b' };
export const TURMA_B: Paint = { body: '#6b4fa0', shade: '#56408a', acc: '#ffc93c', face: '#1d1533', cheek: '#e48ab8', dress: '#c58fe6', cape: '#b6457a', stache: '#2b1d44', scarf: '#ff6b6b' };

export const SKINS: Skin[] = [
  { id: 'turma', name: 'Turma do Xequinho', about: 'Pepe, Teca, Bia, Caco, Rita e Beto. Os amigos de sempre!',
    board: { light: '#fff4dc', dark: '#5cb86a', frame: '#26324d' }, w: TURMA_W, b: TURMA_B, deco: 'none', anim: 'none', pattern: 'none', fx: '#ffc93c',
    burst: ['#ffc93c', '#ff6b6b', '#3fae5e', '#ffffff', '#7cc8ff', '#6b4fa0'] },
  { id: 'bip', from: 'bip', name: 'Latinhas do Bip', about: 'Robozinhos de lata com antena. A luz pisca: bip, bip!',
    board: { light: '#eaf3e4', dark: '#9fcb8c', frame: '#5cb86a' },
    w: { body: '#eef4f7', shade: '#c9d6df', acc: '#5cb86a', face: INK, cheek: '#9fe3a9', dress: '#5cb86a', cape: '#5cb86a', stache: '#8fa8b8', scarf: '#5cb86a' },
    b: { body: '#4b5864', shade: '#3b4650', acc: '#a6e36b', face: '#1b2430', cheek: '#a6e36b', dress: '#a6e36b', cape: '#3f8f4c', stache: '#2c353f', scarf: '#a6e36b' },
    deco: 'antena', anim: 'pisca', pattern: 'rebites', fx: '#a6ff6b', burst: ['#a6ff6b', '#ffffff', '#8fa8b8', '#5cb86a', '#e4edf2', '#ffc93c'] },
  { id: 'bop', from: 'bop', name: 'Hélices do Bop', about: 'Robôs voadores com hélice na cabeça. Vrummm!',
    board: { light: '#e3f1ff', dark: '#5ea9e8', frame: '#4fa8f0' },
    w: { body: '#f0f7ff', shade: '#cfe2f5', acc: '#4fa8f0', face: INK, cheek: '#a9d4ff', dress: '#7cc8ff', cape: '#4fa8f0', stache: '#5e7d9c', scarf: '#4fa8f0' },
    b: { body: '#2f5d8a', shade: '#244a70', acc: '#ffc93c', face: '#0f2238', cheek: '#7cc8ff', dress: '#7cc8ff', cape: '#ff9a3d', stache: '#14304d', scarf: '#ffc93c' },
    deco: 'helice', anim: 'gira', pattern: 'rebites', fx: '#ff9a3d', burst: ['#7cc8ff', '#ffffff', '#4fa8f0', '#ffc93c', '#ff9a3d', '#cfe2f5'] },
  { id: 'ferrugem', from: 'ferrugem', name: 'Tripulação do Capitão', about: 'Piratas com tapa-olho, num tabuleiro de areia e mar. Balançam como um navio!',
    board: { light: '#ecca94', dark: '#5aa7d6', frame: '#5b3a22' },
    w: { body: '#fbe8cc', shade: '#e8cba3', acc: '#d9783b', face: INK, cheek: '#ffb08a', dress: '#d9483b', cape: '#d9483b', stache: '#5b3a22', scarf: '#d9783b' },
    b: { body: '#7a4a2e', shade: '#633b24', acc: '#ffc93c', face: '#2a160c', cheek: '#d9783b', dress: '#2f4f7a', cape: '#2f4f7a', stache: '#1e0f07', scarf: '#ffc93c' },
    deco: 'tapaolho', anim: 'balanca', pattern: 'listras', fx: '#ffc93c', burst: ['#ffc93c', '#ffe38a', '#d9783b', '#ffffff', '#3f8fc4', '#ffc93c'] },
  { id: 'dragao', from: 'dragao', name: 'Escamas do Dragão', about: 'Dragõezinhos de chifre que soltam fumacinha. ROAR!',
    board: { light: '#f6e7c8', dark: '#e59a5c', frame: '#1f6e60' },
    w: { body: '#d8f5e8', shade: '#b4e3cd', acc: '#ff9a3d', face: INK, cheek: '#ffb3a6', dress: '#ff9a3d', cape: '#ff6b3d', stache: '#2fa58f', scarf: '#ff9a3d' },
    b: { body: '#1f6e60', shade: '#17584c', acc: '#ff9a3d', face: '#0b2621', cheek: '#ff9a3d', dress: '#ffc93c', cape: '#d9473f', stache: '#0b2621', scarf: '#ff9a3d' },
    deco: 'chifres', anim: 'fumaca', pattern: 'escamas', fx: '#d3dde3', burst: ['#ff9a3d', '#ffc93c', '#ff6b3d', '#ffffff', '#2fa58f', '#ffe38a'] },
  { id: 'bagunca', from: 'bagunca', name: 'Guarda do Lorde Bagunça', about: 'Mascarados do vento, com um redemoinho em volta. O prêmio do chefão final!',
    board: { light: '#ece4ff', dark: '#7b5fc6', frame: '#3b3357' },
    w: { body: '#f4eeff', shade: '#dcd0f5', acc: '#ffc93c', face: INK, cheek: '#ffb3d9', dress: '#b07cff', cape: '#7d2e4f', stache: '#6b4fb8', scarf: '#ffc93c' },
    b: { body: '#3b3357', shade: '#2e2745', acc: '#ff5a5a', face: '#120e1f', cheek: '#b07cff', dress: '#ff5a5a', cape: '#7d2e4f', stache: '#120e1f', scarf: '#ff5a5a' },
    deco: 'mascara', anim: 'vento', pattern: 'redemoinho', fx: '#b9a6ff', burst: ['#b07cff', '#ffffff', '#7cf2ff', '#ff5a5a', '#ffc93c', '#e6dcff'] },
  // Conjuntos dos mestres: prêmio de quem vence o desafio final do Caminho do Mestre (um só, o do mestre escolhido).
  { id: 'judit', master: 'judit', name: 'Reino do Dragão de Fogo', about: 'O prêmio da Judit: o cavalo vira dragão, as peças têm chifres e a captura solta fogo!',
    board: { light: '#ffd9a8', dark: '#c8462b', frame: '#5a1a10' },
    w: { body: '#fff0d6', shade: '#f2cfa0', acc: '#ff7a3d', face: INK, cheek: '#ffab8a', dress: '#ff7a3d', cape: '#d9382b', stache: '#a8452a', scarf: '#ff7a3d' },
    b: { body: '#5a1a10', shade: '#45120b', acc: '#ffc93c', face: '#200805', cheek: '#ff7a3d', dress: '#ff7a3d', cape: '#ffc93c', stache: '#200805', scarf: '#ffc93c' },
    deco: 'chifres', anim: 'fumaca', pattern: 'escamas', fx: '#ffb347', burst: ['#ff7a3d', '#ffc93c', '#d9382b', '#ffe38a'], knight: 'dragao', capture: 'fogo', special: 'vulcao' },
  { id: 'kasparov', master: 'kasparov', name: 'Tempestade de Raios', about: 'O prêmio do Kasparov: o cavalo tem crina de raio, as peças soltam faíscas e a captura chama um raio!',
    board: { light: '#dfe6ff', dark: '#3c4a9e', frame: '#151a3d' },
    w: { body: '#f3f5ff', shade: '#d3daf5', acc: '#ffd23c', face: INK, cheek: '#ffb3c6', dress: '#e0445a', cape: '#e0445a', stache: '#3c4a9e', scarf: '#ffd23c' },
    b: { body: '#2a2f5e', shade: '#20244a', acc: '#ffd23c', face: '#0c0e24', cheek: '#e0445a', dress: '#ffd23c', cape: '#e0445a', stache: '#0c0e24', scarf: '#ffd23c' },
    deco: 'none', anim: 'faisca', pattern: 'none', fx: '#ffe14d', burst: ['#ffe14d', '#ffffff', '#7c8cff', '#ffd23c'], knight: 'corcel', capture: 'raio', special: 'coroaraio' },
  { id: 'mequinho', master: 'mequinho', name: 'Floresta do Brasil', about: 'O prêmio do Mequinho: verde e amarelo, o cavalo vira onça-pintada e a captura solta folhas!',
    board: { light: '#fff1a8', dark: '#2fa36b', frame: '#1f4fa3' },
    w: { body: '#fff8dc', shade: '#efe3b0', acc: '#ffd23c', face: INK, cheek: '#ffb3a6', dress: '#2fa36b', cape: '#2fa36b', stache: '#7a5226', scarf: '#2fa36b' },
    b: { body: '#1f4fa3', shade: '#183f82', acc: '#ffd23c', face: '#0a1a38', cheek: '#7cc8ff', dress: '#ffd23c', cape: '#2fa36b', stache: '#0a1a38', scarf: '#ffd23c' },
    deco: 'none', anim: 'none', pattern: 'listras', fx: '#ffd23c', burst: ['#2fa36b', '#ffd23c', '#1f4fa3', '#ffffff'], knight: 'onca', capture: 'folhas', special: 'chuteira' },
  { id: 'magnus', master: 'magnus', name: 'Fiorde de Gelo', about: 'O prêmio do Magnus: tabuleiro de gelo da Noruega, o cavalo vira alce e a captura congela!',
    board: { light: '#eef8ff', dark: '#8fc6e8', frame: '#1f5f8a' },
    w: { body: '#ffffff', shade: '#dcecf7', acc: '#7cc8ff', face: INK, cheek: '#ffc2cf', dress: '#3aa8e0', cape: '#c8323c', stache: '#a8743e', scarf: '#c8323c' },
    b: { body: '#1f5f8a', shade: '#184b6e', acc: '#dff3ff', face: '#08263b', cheek: '#9fd8ff', dress: '#dff3ff', cape: '#c8323c', stache: '#08263b', scarf: '#dff3ff' },
    deco: 'none', anim: 'faisca', pattern: 'none', fx: '#dff3ff', burst: ['#dff3ff', '#7cc8ff', '#ffffff', '#3aa8e0'], knight: 'alce', capture: 'gelo', special: 'viking' },
  { id: 'fischer', master: 'fischer', name: 'Noite das Estrelas', about: 'O prêmio do Fischer: tabuleiro de noite estrelada, o cavalo vira águia e a captura acerta o alvo!',
    board: { light: '#e9e4ff', dark: '#4b3f8f', frame: '#1c1640' },
    w: { body: '#f7f4ff', shade: '#ddd5f7', acc: '#ffd23c', face: INK, cheek: '#ffb3d9', dress: '#a98bff', cape: '#c8323c', stache: '#1e1a18', scarf: '#c8323c' },
    b: { body: '#2d2560', shade: '#231d4c', acc: '#ffd23c', face: '#0e0a24', cheek: '#a98bff', dress: '#a98bff', cape: '#c8323c', stache: '#0e0a24', scarf: '#ffd23c' },
    deco: 'none', anim: 'faisca', pattern: 'none', fx: '#ffe38a', burst: ['#ffd23c', '#ffffff', '#a98bff', '#ff6b6b'], knight: 'aguia', capture: 'alvo', special: 'foguete' },
];
/** Conjunto com que um adversário joga (e que dá ao perder). */
export const skinOfBot = (id: string) => SKINS.find(s => s.from === id || s.master === id) ?? null;
/** Conjunto do mestre (estilo). */
export const masterSkin = (id?: string | null) => SKINS.find(s => !!s.master && s.master === id) ?? null;
export const skinById = (id?: string | null) => SKINS.find(s => s.id === id) ?? SKINS[0];

/** Conjuntos que a criança tem: o inicial e o de cada adversário que ela já venceu. */
export const skinsOf = (k: Kid) => SKINS.filter(s => s.master ? masterWon(k, s.master) : !s.from || (k.arena?.[s.from]?.wins ?? 0) > 0);
/** Venceu o desafio final do mestre (o último passo do caminho, `<mestre>5`). Só vale para o mestre escolhido. */
export const masterWon = (k: Kid, m: string) => k.mentor === m && (k.path?.[m + '5'] ?? 0) > 0;
/** Conjuntos que aparecem para a criança: os da Liga e só o do mestre dela. */
export const skinsShown = (k: Kid) => SKINS.filter(s => !s.master || s.master === k.mentor);
export const hasSkin = (k: Kid, id: string) => skinsOf(k).some(s => s.id === id);
/** Conjunto em uso (se o escolhido não estiver liberado, volta para o inicial). */
export const kidSkin = (k: Kid): Skin => (k.skin && hasSkin(k, k.skin) ? skinById(k.skin) : SKINS[0]);
/** Brilho dourado do baú do dia: vale até a meia-noite. */
export const goldToday = (k: Kid) => k.daily?.day === today() && !!k.daily?.claimed;

/** Conjunto de cada cor nas peças do Xequinho. Sem provedor: a Turma de sempre. */
export type SkinSet = { w: SkinId; b: SkinId; gold?: boolean;
  /** Tabuleiro (padrão: o do conjunto das brancas). */ board?: SkinId };
export const SkinCtx = createContext<SkinSet>({ w: 'turma', b: 'turma' });
export const useSkinSet = () => useContext(SkinCtx);
/** Cores do tabuleiro em uso. */
export const useBoardSkin = () => { const s = useSkinSet(); return skinById(s.board ?? s.w); };
