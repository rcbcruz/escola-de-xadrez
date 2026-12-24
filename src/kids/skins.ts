// Conjuntos de peças e tabuleiro do Xequinho. Cada adversário da Liga joga com o conjunto dele;
// quando a criança vence, ganha esse conjunto e pode usar nas peças dela (tela "Minhas peças").
// Para um personagem novo: um conjunto novo aqui e `skin` no adversário (arena.ts).
import { createContext, useContext } from 'react';
import { boardById, BoardId } from './boards';
import type { MentorId } from './mentors';
import { activeSeason, SeasonId } from './season';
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
export type Deco = 'none' | 'antena' | 'helice' | 'tapaolho' | 'chifres' | 'mascara' | 'capacete';
/** Animação do conjunto: luz piscando, hélice girando, balanço de navio, fumaça, vento. */
/** Desenho na roupa: rebites de robô, listras de pirata, escamas, redemoinho. */
export type Pattern = 'none' | 'rebites' | 'listras' | 'escamas' | 'redemoinho';
export type SkinAnim = 'none' | 'pisca' | 'gira' | 'balanca' | 'fumaca' | 'vento' | 'neve' | 'brilha' | 'folhas' | 'brasa' | 'raio' | 'confete';
export type SkinId = 'turma' | 'bip' | 'bop' | 'ferrugem' | 'dragao' | 'bagunca' | 'monstros' | 'gelo' | 'espaco' | MentorId | SeasonId;
export type Skin = {
  id: SkinId; name: string;
  /** Quem dá este conjunto ao perder (id do adversário). */ from?: string;
  /** Preço na Loja, em moedas. Sem `from` nem `price`: a criança já começa com ele. */ price?: number;
  /** Conjunto de evento da época: aparece na Coleção durante o evento ou depois de ganho. */ season?: SeasonId;
  /** Conjunto de um mestre: só quem escolheu esse mestre e venceu o desafio final do Caminho do Mestre ganha. */ master?: MentorId;
  /** Olhos que brilham e presinhas (conjuntos medonhos). */ eyes?: 'brilho'; fangs?: boolean;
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
  { id: 'bip', from: 'bip', name: 'Latinhas do Bip', about: 'Robôs quadrados de lata, com parafusos e painel. O rei tem coroa de engrenagem e a luz da antena pisca: bip, bip!',
    board: { light: '#eaf3e4', dark: '#9fcb8c', frame: '#5cb86a' },
    w: { body: '#eef4f7', shade: '#c9d6df', acc: '#5cb86a', face: INK, cheek: '#9fe3a9', dress: '#5cb86a', cape: '#5cb86a', stache: '#8fa8b8', scarf: '#5cb86a' },
    b: { body: '#5f7081', shade: '#4a5966', acc: '#a6e36b', face: '#1b2430', cheek: '#a6e36b', dress: '#a6e36b', cape: '#3f8f4c', stache: '#2c353f', scarf: '#a6e36b' },
    deco: 'antena', anim: 'pisca', pattern: 'none', fx: '#a6ff6b', burst: ['#a6ff6b', '#ffffff', '#8fa8b8', '#5cb86a', '#e4edf2', '#ffc93c'] },
  { id: 'bop', from: 'bop', name: 'Hélices do Bop', about: 'Drones redondinhos com hélice, um foguete no lugar do bispo e uma rainha disco voador. Vrummm!',
    board: { light: '#e3f1ff', dark: '#5ea9e8', frame: '#4fa8f0' },
    w: { body: '#f0f7ff', shade: '#cfe2f5', acc: '#4fa8f0', face: INK, cheek: '#a9d4ff', dress: '#7cc8ff', cape: '#4fa8f0', stache: '#5e7d9c', scarf: '#4fa8f0' },
    b: { body: '#2f5d8a', shade: '#244a70', acc: '#ffc93c', face: '#0f2238', cheek: '#7cc8ff', dress: '#7cc8ff', cape: '#ff9a3d', stache: '#14304d', scarf: '#ffc93c' },
    deco: 'helice', anim: 'gira', pattern: 'none', fx: '#ff9a3d', burst: ['#7cc8ff', '#ffffff', '#4fa8f0', '#ffc93c', '#ff9a3d', '#cfe2f5'] },
  { id: 'ferrugem', from: 'ferrugem', name: 'Tripulação do Capitão', about: 'Marujos de bandana, papagaio, cavalo-marinho, barril, a capitã e o capitão. Tapa-olho em todos e balançam como um navio!',
    board: { light: '#ecca94', dark: '#5aa7d6', frame: '#5b3a22' },
    w: { body: '#fbe8cc', shade: '#e8cba3', acc: '#d9783b', face: INK, cheek: '#ffb08a', dress: '#d9483b', cape: '#d9483b', stache: '#5b3a22', scarf: '#d9783b' },
    b: { body: '#7a4a2e', shade: '#633b24', acc: '#ffc93c', face: '#2a160c', cheek: '#d9783b', dress: '#2f4f7a', cape: '#2f4f7a', stache: '#1e0f07', scarf: '#ffc93c' },
    deco: 'tapaolho', anim: 'balanca', pattern: 'listras', fx: '#ffc93c', burst: ['#ffc93c', '#ffe38a', '#d9783b', '#ffffff', '#3f8fc4', '#ffc93c'] },
  { id: 'dragao', from: 'dragao', name: 'Escamas do Dragão', about: 'Filhote saindo do ovo, vulcão, serpente, dragão e a família real de asas. Soltam fumacinha. ROAR!',
    board: { light: '#f6e7c8', dark: '#e59a5c', frame: '#1f6e60' },
    w: { body: '#d8f5e8', shade: '#b4e3cd', acc: '#ff9a3d', face: INK, cheek: '#ffb3a6', dress: '#ff9a3d', cape: '#ff6b3d', stache: '#2fa58f', scarf: '#ff9a3d' },
    b: { body: '#1f6e60', shade: '#17584c', acc: '#ff9a3d', face: '#0b2621', cheek: '#ff9a3d', dress: '#ffc93c', cape: '#d9473f', stache: '#0b2621', scarf: '#ff9a3d' },
    deco: 'none', anim: 'fumaca', pattern: 'none', fx: '#d3dde3', burst: ['#ff9a3d', '#ffc93c', '#ff6b3d', '#ffffff', '#2fa58f', '#ffe38a'] },
  { id: 'bagunca', from: 'bagunca', name: 'Guarda do Lorde Bagunça', about: 'Encapuzados do vento, torre de nuvem, feiticeiro e o rei de chifres. Um redemoinho gira em volta. O prêmio do chefão final!',
    board: { light: '#ece4ff', dark: '#7b5fc6', frame: '#3b3357' },
    w: { body: '#f4eeff', shade: '#dcd0f5', acc: '#ffc93c', face: INK, cheek: '#ffb3d9', dress: '#b07cff', cape: '#7d2e4f', stache: '#6b4fb8', scarf: '#ffc93c' },
    b: { body: '#5a4d86', shade: '#463b6b', acc: '#ff5a5a', face: '#120e1f', cheek: '#b07cff', dress: '#ff5a5a', cape: '#7d2e4f', stache: '#120e1f', scarf: '#ff5a5a' },
    deco: 'mascara', anim: 'vento', pattern: 'none', fx: '#b9a6ff', burst: ['#b07cff', '#ffffff', '#7cf2ff', '#ff5a5a', '#ffc93c', '#e6dcff'] },
];
/** Conjunto com que um adversário joga (e que dá ao perder). */
// Eventos da época (season.ts): quem vence o chefão do evento ganha o conjunto para sempre.
const SP = (body: string, shade: string, acc: string, face: string, cheek: string, dress: string, cape: string, scarf: string): Paint => ({ body, shade, acc, face, cheek, dress, cape, stache: face, scarf });
SKINS.push(
  { id: 'natal', from: 'natal', season: 'natal', name: 'Natal no Polo', about: 'Duende, rena de nariz vermelho, pinheiro, chaminé com neve, Mamãe Noel e Papai Noel. Quem é capturado vira presente!',
    board: { light: '#fff7f2', dark: '#3f9d5f', frame: '#b8322a' }, w: SP('#ffffff', '#e6eef2', '#d9483b', INK, '#ffb3a6', '#d9483b', '#d9483b', '#3f9d5f'), b: SP('#b8322a', '#93261f', '#ffffff', '#3b0d0a', '#ff9a8a', '#3f9d5f', '#ffffff', '#ffffff'),
    deco: 'none', anim: 'neve', pattern: 'listras', fx: '#ffffff', burst: ['#ffffff', '#d9483b', '#3f9d5f', '#ffc93c', '#ffffff', '#b8322a'] },
  { id: 'ferias', from: 'ferias', season: 'ferias', name: 'Turma da Praia', about: 'Banhista de boia, cavalo surfista, sorvete, castelo de areia, sereia e o rei abacaxi. A onda leva quem é capturado!',
    board: { light: '#fbe9c0', dark: '#4fc6c0', frame: '#e07a2b' }, w: SP('#fff6e0', '#f2dcae', '#ff9a3d', INK, '#ffb08a', '#4fc6c0', '#ff9a3d', '#ffc93c'), b: SP('#2f8fa8', '#24728a', '#ffc93c', '#0c2e38', '#7fe0e0', '#ffc93c', '#ff6b6b', '#ffc93c'),
    deco: 'none', anim: 'balanca', pattern: 'listras', fx: '#7fe0e0', burst: ['#4fc6c0', '#ffc93c', '#ffffff', '#ff9a3d', '#7cc8ff', '#fbe9c0'] },
  { id: 'pascoa', from: 'pascoa', season: 'pascoa', name: 'Ovos de Páscoa', about: 'Pintinho no ovo, coelho, ovo pintado, cesta de ovos, rainha das flores e o rei de chocolate. Quem é capturado vira ovo!',
    board: { light: '#fff4fb', dark: '#c9b3f2', frame: '#8e6fd1' }, w: SP('#fff8ec', '#f1e3c8', '#ff8fb1', INK, '#ffc6d9', '#9fe0c8', '#ff8fb1', '#9fe0c8'), b: SP('#8a5a3c', '#6e4630', '#ffd6f0', '#2b170c', '#e8a98a', '#ffd6f0', '#c9b3f2', '#ffd6f0'),
    deco: 'none', anim: 'brilha', pattern: 'redemoinho', fx: '#ffd6f0', burst: ['#ffd6f0', '#c9b3f2', '#9fe0c8', '#fff8ec', '#ffc93c', '#ff8fb1'] },
  { id: 'junina', from: 'junina', season: 'junina', name: 'Arraiá do Xequinho', about: 'Caipira, cavalo de bandeirinhas, milho, barraca, noiva e o rei sanfoneiro. Quem é capturado vira fogos coloridos!',
    board: { light: '#fff1c9', dark: '#c98a52', frame: '#7a4a24' }, w: SP('#fff4dc', '#e6d4ae', '#ff6b6b', INK, '#ffb3a6', '#7cc8ff', '#ff6b6b', '#ffc93c'), b: SP('#7a4a24', '#5f3a1c', '#ffc93c', '#2a170a', '#e8a070', '#ff6b6b', '#3f9d5f', '#7cc8ff'),
    deco: 'none', anim: 'brasa', pattern: 'listras', fx: '#ffc93c', burst: ['#ff6b6b', '#ffc93c', '#7cc8ff', '#3f9d5f', '#ffffff', '#c98a52'] },
  { id: 'criancas', from: 'criancas', season: 'criancas', name: 'Arco-íris', about: 'A caixa de brinquedos: blocos, giz de cera, cavalinho de balanço, bailarina e o rei ursinho. Quem é capturado sai voando de balão!',
    board: { light: '#fffbe6', dark: '#7cc8ff', frame: '#ff6b8a' }, w: SP('#fffdf5', '#efe6cf', '#ff6b8a', INK, '#ffc6d9', '#ffc93c', '#7cc8ff', '#3fbf7f'), b: SP('#6b4fb8', '#563f96', '#ffc93c', '#1d1340', '#ff9ac0', '#3fbf7f', '#ff9a3d', '#7cc8ff'),
    deco: 'none', anim: 'confete', pattern: 'redemoinho', fx: '#ffc93c', burst: ['#ff6b6b', '#ff9a3d', '#ffc93c', '#3fbf7f', '#7cc8ff', '#b07cff'] },
  { id: 'saci', from: 'saci', season: 'saci', name: 'Folclore do Saci', about: 'Saci, Mula de fogo, Boitatá, árvore da mata, Iara e o Curupira. O redemoinho leva quem é capturado e só sobra o gorro!',
    board: { light: '#eef8e6', dark: '#2fa58f', frame: '#1d5f4f' }, w: SP('#f4f0e6', '#ddd6c4', '#d9483b', INK, '#f2b8a0', '#3f9d5f', '#d9483b', '#d9483b'), b: SP('#7d5239', '#63402c', '#d9483b', '#1d120b', '#c98a6a', '#d9483b', '#2fa58f', '#d9483b'),
    deco: 'none', anim: 'folhas', pattern: 'redemoinho', fx: '#b6f0d8', burst: ['#d9483b', '#2fa58f', '#ffffff', '#b6f0d8', '#ffc93c', '#5a3b2a'] },
);
export const skinOfBot = (id: string) => SKINS.find(s => s.from === id || s.master === id) ?? null;
// À venda na Loja (moedas das partidas). Corpos transformados em bodies.ts.
SKINS.push(
  { id: 'gelo', price: 90, name: 'Reino do Gelo', about: 'Boneco de neve, castelo de gelo, bispo de cristal, unicórnio e a realeza do gelo. Cai neve em volta!',
    board: { light: '#f0fbff', dark: '#8fd0ee', frame: '#2f5f8f' },
    w: { body: '#f2fbff', shade: '#cdeefc', acc: '#7cd3ff', face: INK, cheek: '#ffc6d9', dress: '#9fe0ff', cape: '#5fb8f0', stache: '#7aa9c9', scarf: '#7cd3ff' },
    b: { body: '#2f5f8f', shade: '#244a70', acc: '#bff0ff', face: '#0d2238', cheek: '#7cd3ff', dress: '#bff0ff', cape: '#1d3f66', stache: '#0d2238', scarf: '#bff0ff' },
    deco: 'none', anim: 'neve', pattern: 'none', fx: '#ffffff', burst: ['#ffffff', '#bff0ff', '#7cd3ff', '#cdeefc', '#ffffff', '#8fd0ee'] },
  { id: 'espaco', price: 120, name: 'Patrulha Espacial', about: 'As brancas são astronautas; as pretas, alienígenas. Tem foguete, estação espacial e estrelas piscando!',
    board: { light: '#e6e2ff', dark: '#4b3f9a', frame: '#1d1833' },
    w: { body: '#f4f1ff', shade: '#d9d3f2', acc: '#ff9a3d', face: INK, cheek: '#ffc6a6', dress: '#7cc8ff', cape: '#4f6bd8', stache: '#55627e', scarf: '#ff9a3d' },
    b: { body: '#7ad36b', shade: '#5fb052', acc: '#ff5ad1', face: '#1d3317', cheek: '#c6ff9a', dress: '#ff5ad1', cape: '#3b2a7a', stache: '#1d3317', scarf: '#ff5ad1' },
    deco: 'capacete', anim: 'brilha', pattern: 'none', fx: '#ffe38a', burst: ['#ffe38a', '#ff9a3d', '#7cc8ff', '#ff5ad1', '#7ad36b', '#ffffff'] },
  { id: 'monstros', price: 150, name: 'Monstros da Noite', about: 'Fantasminha, múmia, bruxa, rei vampiro, torre assombrada e um cavalo-pesadelo de crina de fogo. Uuuh!',
    board: { light: '#e9e3f3', dark: '#a28ed2', frame: '#2b2540' },
    w: { body: '#eef0e6', shade: '#cfd3c4', acc: '#6fd36b', face: INK, cheek: '#c8e6b0', dress: '#8a5cc7', cape: '#5a2a6e', stache: '#3a3a3a', scarf: '#6fd36b' },
    b: { body: '#5b4f7d', shade: '#463c62', acc: '#9dff6b', face: '#0f0b1a', cheek: '#6b5a9a', dress: '#6fd36b', cape: '#b6283f', stache: '#0f0b1a', scarf: '#9dff6b' },
    deco: 'none', anim: 'fumaca', pattern: 'none', eyes: 'brilho', fangs: true, fx: '#b6f59a', burst: ['#9dff6b', '#b07cff', '#ffffff', '#6fd36b', '#ff5a5a', '#d9d2e9'] },
);

// Conjuntos dos mestres: prêmio do Caminho do Mestre (só o do mestre escolhido aparece). Corpos em bodies.ts.
SKINS.push(
  { id: 'judit', master: 'judit', name: 'Reino do Dragão de Fogo', about: 'O prêmio da Judit: dragão, vulcão, fênix, chaminha e a família real de asas. Quando você captura, vem um dragão soprar fogo!',
    board: { light: '#ffd9a8', dark: '#c8462b', frame: '#5a1a10' },
    w: { body: '#fff0d6', shade: '#f2cfa0', acc: '#ff7a3d', face: INK, cheek: '#ffab8a', dress: '#ff7a3d', cape: '#d9382b', stache: '#a8452a', scarf: '#ff7a3d' },
    b: { body: '#8c2f1f', shade: '#6d2216', acc: '#ffc93c', face: '#200805', cheek: '#ff7a3d', dress: '#ff7a3d', cape: '#ffc93c', stache: '#200805', scarf: '#ffc93c' },
    deco: 'chifres', anim: 'brasa', pattern: 'escamas', fx: '#ffb347', burst: ['#ff7a3d', '#ffc93c', '#d9382b', '#ffe38a', '#ffffff', '#ff9a3d'] },
  { id: 'kasparov', master: 'kasparov', name: 'Tempestade de Raios', about: 'O prêmio do Kasparov: corcel de raio, torre com para-raios, mago do trovão e a rainha da nuvem. Quando você captura, vem uma tempestade de raios!',
    board: { light: '#dfe6ff', dark: '#3c4a9e', frame: '#151a3d' },
    w: { body: '#f3f5ff', shade: '#d3daf5', acc: '#ffd23c', face: INK, cheek: '#ffb3c6', dress: '#e0445a', cape: '#e0445a', stache: '#3c4a9e', scarf: '#ffd23c' },
    b: { body: '#4a55a8', shade: '#3a4489', acc: '#ffd23c', face: '#0c0e24', cheek: '#e0445a', dress: '#ffd23c', cape: '#e0445a', stache: '#0c0e24', scarf: '#ffd23c' },
    deco: 'none', anim: 'raio', pattern: 'none', fx: '#ffe14d', burst: ['#ffe14d', '#ffffff', '#7c8cff', '#ffd23c', '#e0445a', '#dfe6ff'] },
  { id: 'mequinho', master: 'mequinho', name: 'Floresta do Brasil', about: 'O prêmio do Mequinho: onça-pintada, tucano, rainha arara, rei capivara e peões de chuteira. Quando você captura, as folhas viram um casulo de borboletas!',
    board: { light: '#fff1a8', dark: '#2fa36b', frame: '#1f4fa3' },
    w: { body: '#fff8dc', shade: '#efe3b0', acc: '#ffd23c', face: INK, cheek: '#ffb3a6', dress: '#2fa36b', cape: '#2fa36b', stache: '#7a5226', scarf: '#2fa36b' },
    b: { body: '#1f4fa3', shade: '#183f82', acc: '#ffd23c', face: '#0a1a38', cheek: '#7cc8ff', dress: '#ffd23c', cape: '#2fa36b', stache: '#0a1a38', scarf: '#ffd23c' },
    deco: 'none', anim: 'folhas', pattern: 'listras', fx: '#ffd23c', burst: ['#2fa36b', '#ffd23c', '#1f4fa3', '#ffffff', '#2fa36b', '#ffd23c'] },
  { id: 'magnus', master: 'magnus', name: 'Vikings do Fiorde', about: 'O prêmio do Magnus: alce, vikings de escudo, druida, torre com neve e o rei barbudo. Quando você captura, a peça congela e leva uma martelada!',
    board: { light: '#eef4f0', dark: '#4f7f8f', frame: '#c8323c' },
    w: { body: '#ffffff', shade: '#dfe8ee', acc: '#3aa8e0', face: INK, cheek: '#ffc2cf', dress: '#3aa8e0', cape: '#c8323c', stache: '#a8743e', scarf: '#c8323c' },
    b: { body: '#3f6b80', shade: '#315567', acc: '#dff3ff', face: '#0b1d26', cheek: '#9fd8ff', dress: '#c8323c', cape: '#c8323c', stache: '#0b1d26', scarf: '#dff3ff' },
    deco: 'none', anim: 'neve', pattern: 'none', fx: '#ffffff', burst: ['#dff3ff', '#3aa8e0', '#ffffff', '#c8323c', '#dff3ff', '#ffffff'] },
  { id: 'fischer', master: 'fischer', name: 'Noite das Estrelas', about: 'O prêmio do Fischer: águia, cometa, arranha-céu, estrelinhas e a rainha Liberdade. Quando você captura, a estrela acerta na mosca!',
    board: { light: '#e9e4ff', dark: '#4b3f8f', frame: '#c8323c' },
    w: { body: '#f7f4ff', shade: '#ddd5f7', acc: '#ffd23c', face: INK, cheek: '#ffb3d9', dress: '#5fd3a8', cape: '#c8323c', stache: '#1e1a18', scarf: '#c8323c' },
    b: { body: '#5a4bb0', shade: '#473a91', acc: '#ffd23c', face: '#0e0a24', cheek: '#a98bff', dress: '#a98bff', cape: '#c8323c', stache: '#0e0a24', scarf: '#ffd23c' },
    deco: 'none', anim: 'brilha', pattern: 'none', fx: '#ffe38a', burst: ['#ffd23c', '#ffffff', '#a98bff', '#ff6b6b', '#ffd23c', '#ffffff'] },
);

export const skinById = (id?: string | null) => SKINS.find(s => s.id === id) ?? SKINS[0];
/** Conjunto do mestre (estilo). */
export const masterSkin = (id?: string | null) => SKINS.find(s => !!s.master && s.master === id) ?? null;
/** Venceu o desafio final do mestre (o último passo do caminho, `<mestre>5`); continua valendo depois de trocar de mestre (`masters`). */
export const masterWon = (k: Kid, m: string) => (k.masters ?? []).includes(m) || (k.path?.[m + '5'] ?? 0) > 0;
/** Conjuntos que aparecem para a criança: os da Liga, os da Loja e só o do mestre dela. */
export const skinsShown = (k: Kid) => SKINS.filter(s => (!s.master || s.master === k.mentor || masterWon(k, s.master)) && (!s.season || activeSeason()?.id === s.season || (k.arena?.[s.season]?.wins ?? 0) > 0));

/** Conjuntos que a criança tem: o inicial, o de cada adversário que ela já venceu e os comprados na Loja. */
export const skinsOf = (k: Kid) => SKINS.filter(s => s.master ? masterWon(k, s.master) : s.from ? (k.arena?.[s.from]?.wins ?? 0) > 0 : s.price ? (k.owned ?? []).includes(s.id) : true);
export const hasSkin = (k: Kid, id: string) => skinsOf(k).some(s => s.id === id);
/** Conjunto em uso (se o escolhido não estiver liberado, volta para o inicial). */
export const kidSkin = (k: Kid): Skin => (k.skin && hasSkin(k, k.skin) ? skinById(k.skin) : SKINS[0]);
/** Brilho dourado do baú do dia: vale até a meia-noite. */
export const goldToday = (k: Kid) => k.daily?.day === today() && !!k.daily?.claimed;

/** Conjunto de cada cor nas peças do Xequinho. Sem provedor: a Turma de sempre. */
export type SkinSet = { w: SkinId; b: SkinId; gold?: boolean;
  /** Tabuleiro (padrão: o do conjunto das brancas). */ board?: SkinId | BoardId };
export const SkinCtx = createContext<SkinSet>({ w: 'turma', b: 'turma' });
export const useSkinSet = () => useContext(SkinCtx);
/** O que um tabuleiro precisa ter: o de um conjunto de peças ou um da Loja (`boards.ts`). */
export type BoardLook = { id: SkinId | BoardId; board: Skin['board']; burst: string[] };
export const boardLook = (id: SkinId | BoardId): BoardLook => boardById(id) ?? skinById(id);
/** Tabuleiro da criança: o da Loja que ela escolheu ou, sem ele, o do conjunto (`skin`, no Modo livre, é o emprestado). */
export const kidBoard = (k: Kid, skin: SkinId = kidSkin(k).id): SkinId | BoardId => { const b = (k.owned ?? []).includes(k.board ?? '') ? boardById(k.board) : null; return b ? b.id : skin; };
/** Cores do tabuleiro em uso. */
export const useBoardSkin = () => { const s = useSkinSet(); return boardLook(s.board ?? s.w); };

/** Moedas: ganhas nas partidas da Liga, nas fases e no baú; gastas na Loja. */
export const COINS = {
  /** Por estrela nova numa fase. */ star: 1, /** Por jogar de novo uma fase já feita, no máximo `againMax` por dia. */ again: 1, againMax: 5,
  /** Vitória na Liga: base + por estrela; chefão vale o dobro. */ win: 10, winStar: 5,
  /** Partida da Liga perdida ou empatada: um consolo por tentar. */ tried: 2,
  chest: 15,
  /** Caminho do Mestre: por estrela nova num passo e a primeira vitória no desafio final. */ step: 2, duel: 30,
};
/** Moedas de um passo do Caminho do Mestre: só estrela nova paga, e o desafio final (`<mestre>5`) paga uma vez. */
export const pathCoins = (k: Kid, id: string, stars: number) => id.endsWith('5') ? (stars && !masterWon(k, id.slice(0, -1)) ? COINS.duel : 0) : Math.max(0, stars - (k.path?.[id] ?? 0)) * COINS.step;
export const leagueCoins = (r: 'win' | 'loss' | 'draw', stars: number, boss: number) => r === 'win' ? (COINS.win + COINS.winStar * stars) * (boss ? 2 : 1) : COINS.tried;
/** Moedas da criança. Perfis de antes da Loja começam com o que já ganharam (estrelas e vitórias). */
export const coinsOf = (k: Kid) => k.coins ?? (Object.values(k.stars).reduce((a, b) => a + b, 0) + Object.values(k.arena ?? {}).reduce((a, r) => a + (r?.wins ?? 0) * 15, 0));
