// Regras da Loja: o que está à venda (peças e tabuleiros), comprar, o desejo da criança e quanto uma fase paga.
// Só moeda ganha jogando, preço fixo, nada de sorteio, prazo ou cobrança. Sem tela, para o `test:kids` conferir.
import { BoardId, BOARDS } from './boards';
import { Kid, today } from './profiles';
import { COINS, coinsOf, SkinId, SKINS } from './skins';

export type ShopItem = { id: SkinId | BoardId; kind: 'pecas' | 'tabuleiro'; name: string; about: string; price: number };
export const SHOP: ShopItem[] = [
  ...SKINS.filter(s => s.price).map(s => ({ id: s.id, kind: 'pecas' as const, name: s.name, about: s.about, price: s.price! })),
  ...BOARDS.map(b => ({ id: b.id, kind: 'tabuleiro' as const, name: b.name, about: b.about, price: b.price })),
];
export const shopItem = (id?: string | null) => SHOP.find(i => i.id === id) ?? null;
export const owns = (k: Kid, id: string) => (k.owned ?? []).includes(id);

/** Compra com as moedas da criança. Sem moeda que chegue, ou se já é dela, nada muda (dois toques não cobram duas vezes). */
export function buyItem(k: Kid, id: string): Kid {
  const it = shopItem(id); const have = coinsOf(k);
  if (!it || owns(k, id) || have < it.price) return k;
  const out: Kid = { ...k, coins: have - it.price, owned: [...(k.owned ?? []), id] };
  if (out.wish === id) delete out.wish;
  return out;
}

/** O que a criança marcou com "Quero este" (some sozinho quando ela já tem). */
export const wishOf = (k: Kid): ShopItem | null => { const it = shopItem(k.wish); return it && !owns(k, it.id) ? it : null; };
/** Marca o desejo (um de cada vez); tocar de novo no mesmo desmarca. */
export function toggleWish(k: Kid, id: string): Kid {
  const out: Kid = { ...k, wish: id }; if (k.wish === id || !shopItem(id) || owns(k, id)) delete out.wish;
  return out;
}

/** Moedas por terminar uma fase: cada estrela nova e, em fase já feita, um pouquinho por jogar de novo (até `againMax` por dia).
 *  `again` = quantas vezes essa moedinha já saiu hoje, contando esta. */
export function phaseCoins(k: Kid, level: string, stars: number): { coins: number; again: number } {
  const before = k.stars[level] ?? 0; const was = k.daily?.day === today() ? Number(k.daily.again) || 0 : 0;
  const extra = before > 0 && was < COINS.againMax ? COINS.again : 0;
  return { coins: Math.max(0, stars - before) * COINS.star + extra, again: was + (extra ? 1 : 0) };
}
