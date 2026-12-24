// Coleção e Loja: uma vitrine de duas colunas (peças e tabuleiros, tudo parado) e, ao tocar, um item só, de perto,
// com o que ele faz e um botão principal sempre à vista. As regras de compra e do desejo ficam em `shop.ts`.
import React, { useMemo, useRef, useState } from 'react';
import { Pressable, Text, useWindowDimensions, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { BADGE_COINS } from '../badges';
import { BotId, botById, de, o } from '../arena';
import { boardById, BoardId } from '../boards';
import { MiniBoard } from '../BoardFx';
import { DAILY_BONUS } from '../DailyScreens';
import { afterMove, Board, heroMoves } from '../engine';
import { daDo, mentorById } from '../mentors';
import { CoinPill, FxDemo, Giver, Prize, SkinRow, Spotlight } from '../Pieces';
import { firstGameDone, Kid } from '../profiles';
import { usePrefs } from '../prefs';
import { sfx } from '../sfx';
import { buyItem, owns, SHOP, shopItem, toggleWish, wishOf } from '../shop';
import { boardLook, COINS, coinsOf, goldToday, hasSkin, kidBoard, kidSkin, leagueCoins, Skin, skinById, SkinCtx, SkinId, SKINS, skinsShown } from '../skins';
import { Cell, Coin, K, KBtn, KCard, KF, KidBoard, KidPiece, Lock, PieceOn, Star } from '../ui';
import { WishBar } from '../Wish';
import { Pop } from './bits';
import { Page, useKidApp } from './ctx';
import { REPLAY_COINS } from './ReplayScreen';
import type { KView, ShopTab } from './views';

type Shelf = Extract<KView, { k: 'colecao' | 'loja' }>;
type Status = 'uso' | 'tem' | 'preco' | 'premio';
const txt = (size: number, font: keyof typeof KF = 'semi', color = K.ink) => ({ fontFamily: KF[font], fontSize: size, lineHeight: Math.round(size * 1.32), color });
/** "O das peças": sem tabuleiro da Loja, vale o do conjunto em uso. */
const OWN = 'pecas';

/** O que aparece em cada prateleira, na ordem da vitrine (é também a ordem das setas da tela de perto). */
function shelfIds(kid: Kid, k: Shelf['k'], tab: ShopTab): string[] {
  const first = (ids: string[], f: (id: string) => boolean) => [...ids.filter(f), ...ids.filter(x => !f(x))];
  const boards = SHOP.filter(i => i.kind === 'tabuleiro').map(i => i.id);
  if (k === 'loja') return first(tab === 'pecas' ? SHOP.filter(i => i.kind === 'pecas').map(i => i.id) : boards, id => !owns(kid, id));
  return tab === 'pecas' ? first(skinsShown(kid).map(s => s.id), id => hasSkin(kid, id)) : [OWN, ...first(boards, id => owns(kid, id))];
}
const statusOf = (kid: Kid, id: string): Status => {
  if (id === OWN) return kidBoard(kid) === kidSkin(kid).id ? 'uso' : 'tem';
  if (boardById(id)) return kidBoard(kid) === id ? 'uso' : owns(kid, id) ? 'tem' : 'preco';
  return kidSkin(kid).id === id ? 'uso' : hasSkin(kid, id) ? 'tem' : skinById(id).price ? 'preco' : 'premio';
};
const nameOf = (id: string) => (id === OWN ? 'O das suas peças' : boardById(id)?.name ?? skinById(id).name);

/** Abas Peças e Tabuleiros. */
function Tabs({ tab, set }: { tab: ShopTab; set: (t: ShopTab) => void }) {
  return (
    <View accessibilityRole="tablist" style={{ flexDirection: 'row', gap: 8 }}>
      {(['pecas', 'tabuleiros'] as const).map(t => {
        const on = t === tab;
        return (
          <Pressable key={t} accessibilityRole="tab" accessibilityState={{ selected: on }} accessibilityLabel={t === 'pecas' ? 'Aba Peças' : 'Aba Tabuleiros'} onPress={() => { sfx('pop'); set(t); }}
            style={{ flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, height: 50, borderRadius: 18, borderWidth: on ? 4 : 3, borderColor: K.ink, backgroundColor: on ? K.yellow : K.card }}>
            {t === 'pecas' ? <KidPiece kind="n" size={34} still /> : <MiniBoard id="mar" cols={3} rows={3} s={9} frame={2.5} />}
            <Text style={txt(17, 'title')}>{t === 'pecas' ? 'Peças' : 'Tabuleiros'}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

/** Um cartão da vitrine: desenho grande, nome e situação. Nada se mexe aqui (vinte personagens vivos pesam no celular). */
function Tile({ kid, id, w, onPress }: { kid: Kid; id: string; w: number; onPress: () => void }) {
  const st = statusOf(kid, id); const shut = st === 'premio'; const board = id === OWN ? null : boardById(id); const skin = board || id === OWN ? null : skinById(id);
  const price = shopItem(id)?.price; const bot = skin?.from ? botById(skin.from) : null; const wish = wishOf(kid)?.id === id;
  const how = st === 'uso' ? 'Em uso' : st === 'tem' ? 'É seu' : st === 'preco' ? `${price} moedas` : bot ? `Prêmio: ganhe ${de(bot)}` : 'Prêmio do Mestre';
  const inner = w - 22; const s = Math.floor((inner - 10) / 4); const h = s * 3 + 10;
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={`${nameOf(id)}. ${how}`} onPress={onPress}
      style={({ pressed }) => ({ width: w, borderRadius: 22, backgroundColor: st === 'uso' ? '#b98500' : K.ink, paddingBottom: pressed ? 1 : 5, marginTop: pressed ? 4 : 0 })}>
      <View style={{ flex: 1, backgroundColor: st === 'uso' ? '#fff7d6' : shut ? '#eef3f8' : K.card, borderRadius: 20, borderWidth: 3, borderColor: st === 'uso' ? '#b98500' : K.ink, padding: 8, gap: 6, alignItems: 'center' }}>
        {skin ? (
          <View style={{ alignSelf: 'stretch', height: h, borderRadius: 14, borderWidth: 3, borderColor: shut ? '#9fb0c4' : skin.board.frame, overflow: 'hidden', flexDirection: 'row' }}>
            <View style={{ flex: 1.55, backgroundColor: shut ? '#d3dfea' : skin.board.dark, alignItems: 'center', justifyContent: 'center' }}><KidPiece kind="n" size={Math.min(h * 0.9, inner * 0.6)} skin={skin.id} still /></View>
            <View style={{ flex: 1, backgroundColor: shut ? '#e9eff5' : skin.board.light, alignItems: 'center', justifyContent: 'flex-end', paddingBottom: 4 }}><KidPiece kind="k" color="b" size={Math.min(h * 0.6, inner * 0.36)} skin={skin.id} still /></View>
          </View>
        ) : (
          <MiniBoard id={(board?.id ?? kidSkin(kid).id)} cols={4} rows={3} s={s}>
            <View style={{ position: 'absolute', left: s, top: s * 2 }}><PieceOn kind="n" size={s} skin={kidSkin(kid).id} still /></View>
            <View style={{ position: 'absolute', left: s * 2, top: 0 }}><PieceOn kind="r" color="b" size={s} skin="turma" still /></View>
          </MiniBoard>
        )}
        <View style={{ flex: 1, minHeight: 24, justifyContent: 'center' }}><Text numberOfLines={2} style={[txt(15.5, 'title'), { lineHeight: 20, textAlign: 'center' }]}>{nameOf(id)}</Text></View>
        {st === 'preco' ? <CoinPill n={price!} /> : (
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5, minHeight: 30, paddingHorizontal: 9, borderRadius: 14, borderWidth: 2.5, borderColor: st === 'premio' ? '#9fb0c4' : st === 'uso' ? K.ink : '#2c8c49', backgroundColor: st === 'uso' ? K.yellow : st === 'tem' ? '#e9f9ee' : '#ffffff' }}>
            {st === 'premio' ? <Lock size={13} color="#55627e" /> : null}
            <Text numberOfLines={1} style={txt(14, st === 'premio' ? 'semi' : 'title', st === 'tem' ? '#1d7a49' : K.ink)}>{st === 'premio' ? 'Prêmio' : st === 'tem' ? '✓ É seu' : how}</Text>
          </View>
        )}
        {shut && skin ? <View style={{ position: 'absolute', right: -3, top: -6, width: 42, height: 42, borderRadius: 21, borderWidth: 3, borderColor: K.ink, backgroundColor: '#ffffff', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}><Giver skin={skin} beat={false} size={34} /></View> : null}
        {wish ? <View style={{ position: 'absolute', right: -2, top: -8 }}><Star size={34} /></View> : null}
      </View>
    </Pressable>
  );
}

function Grid({ v, tab }: { v: Shelf; tab: ShopTab }) {
  const { kid, save, go, say, W, pad } = useKidApp(); const cols = W >= 700 ? 4 : 2; const gap = 12; const w = Math.floor((W - pad * 2 - gap * (cols - 1)) / cols);
  const open = (id: string) => {
    sfx('pop'); const st = statusOf(kid, id); const p = shopItem(id)?.price;
    if (id === OWN) { if (st !== 'uso') { sfx('magic'); save(k => ({ ...k, board: OWN })); } return; }
    say(`${nameOf(id)}. ${st === 'preco' ? `${p} moedas.` : st === 'premio' ? 'É um prêmio.' : 'É seu!'}`);
    go({ k: 'item', id, back: { k: v.k, tab } });
  };
  return <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap, rowGap: 14 }}>{shelfIds(kid, v.k, tab).map(id => <Tile key={id} kid={kid} id={id} w={w} onPress={() => open(id)} />)}</View>;
}

/** Coleção: o que a criança tem (para usar) e o que falta (de quem ganhar ou quanto custa). */
export function PiecesScreen({ v }: { v: Extract<KView, { k: 'colecao' }> }) {
  const { kid, go, W, pad } = useKidApp(); const tab = v.tab ?? 'pecas'; const cur = kidSkin(kid);
  const ids = shelfIds(kid, 'colecao', tab).filter(id => id !== OWN); const got = ids.filter(id => (tab === 'pecas' ? hasSkin(kid, id) : owns(kid, id))).length;
  return (
    <Page>
      <View style={{ gap: 12 }}>
        <Tabs tab={tab} set={t => go({ k: 'colecao', tab: t })} />
        <KCard style={{ alignItems: 'center', gap: 6, paddingVertical: 9, backgroundColor: '#fffbea' }}>
          <SkinRow skin={cur} look={boardLook(kidBoard(kid))} size={Math.min(50, Math.floor((W - pad * 2 - 44) / 6))} still board gold={goldToday(kid)} />
          <Text style={[txt(15), { textAlign: 'center' }]}>{`Você tem ${got} de ${ids.length} ${tab === 'pecas' ? 'conjuntos' : 'tabuleiros da Loja'}.`}{goldToday(kid) ? ' Hoje suas peças brilham: presente do baú!' : ''}</Text>
        </KCard>
        <Grid v={v} tab={tab} />
      </View>
    </Page>
  );
}

/** De onde vêm as moedas. Jeito novo de ganhar entra aqui também. */
const WAYS: [string, string][] = [
  ['Vencer um robô da Liga', `${leagueCoins('win', 1, 0)} a ${leagueCoins('win', 3, 0)}`], ['Vencer um chefão', `${leagueCoins('win', 1, 1)} a ${leagueCoins('win', 3, 1)}`],
  ['Baú das missões de hoje', String(COINS.chest)], ['Conquista nova', String(BADGE_COINS)], ['Desafio do dia', `${DAILY_BONUS + 1} a ${DAILY_BONUS + 3}`],
  ['Rever uma partida', String(REPLAY_COINS)], ['Partida da Liga sem vitória', String(COINS.tried)], ['Cada estrela nova nas fases', String(COINS.star)], [`Jogar uma fase de novo (até ${COINS.againMax} por dia)`, String(COINS.again)],
];

/** Loja: peças e tabuleiros por moedas (de mentirinha: nada de dinheiro de verdade). */
export function StoreScreen({ v }: { v: Extract<KView, { k: 'loja' }> }) {
  const { kid, go } = useKidApp(); const tab = v.tab ?? 'pecas'; const [ways, setWays] = useState(false); const wish = wishOf(kid);
  return (
    <Page>
      <View style={{ gap: 12 }}>
        <Tabs tab={tab} set={t => go({ k: 'loja', tab: t })} />
        {wish ? <WishBar kid={kid} onPress={() => go({ k: 'item', id: wish.id, back: { k: 'loja', tab: wish.kind === 'pecas' ? 'pecas' : 'tabuleiros' } })} /> : null}
        <Grid v={v} tab={tab} />
        <KCard style={{ gap: 6, paddingVertical: 10, backgroundColor: '#fffbea' }}>
          <Pressable accessibilityRole="button" accessibilityState={{ expanded: ways }} onPress={() => { sfx('pop'); setWays(x => !x); }} style={{ flexDirection: 'row', alignItems: 'center', gap: 8, minHeight: 44 }}>
            <Coin size={30} /><Text style={[txt(17, 'title'), { flex: 1 }]}>Como ganhar moedas</Text>
            <Svg width={18} height={18} viewBox="0 0 18 18"><Path d={ways ? 'M3 12 L9 6 L15 12' : 'M3 6 L9 12 L15 6'} stroke={K.ink} strokeWidth={3} fill="none" strokeLinecap="round" strokeLinejoin="round" /></Svg>
          </Pressable>
          {ways ? <>{WAYS.map(([t, n]) => <View key={t} style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}><Text style={[txt(15), { flex: 1 }]}>{t}</Text><Text style={txt(15, 'title')}>{n}</Text><Coin size={18} /></View>)}
            <Text style={txt(14, 'semi', K.mute)}>As moedas são de brincadeira e só se ganham jogando.</Text></> : null}
        </KCard>
      </View>
    </Page>
  );
}

/** Provar o tabuleiro: o cavalo da criança passeia e captura, com as bolinhas e tudo. Quando acaba, começa de novo. */
const TRY: Board = { size: 5, hero: { kind: 'n', at: 'b1' }, stars: [], enemies: [{ kind: 'p', at: 'c3' }, { kind: 'r', at: 'd5' }, { kind: 'b', at: 'e2' }], rocks: [], guards: [] } as Board;
function TryBoard({ id, px }: { id: BoardId; px: number }) {
  const { kid } = useKidApp(); const [b, setB] = useState(TRY); const busy = useRef(false); const dots = useMemo(() => heroMoves(b), [b]);
  const cells: Record<string, Cell> = {}; b.enemies.forEach(e => { cells[e.at] = { kind: e.kind, color: 'b' }; });
  const tap = (a: string) => {
    if (busy.current || !dots.includes(a)) return;
    const took = b.enemies.some(e => e.at === a); const nb = afterMove(b, a); sfx(took ? 'capture' : 'move'); setB(nb);
    if (!nb.enemies.length) { busy.current = true; setTimeout(() => { busy.current = false; setB({ ...TRY, hero: nb.hero, enemies: TRY.enemies.filter(e => e.at !== nb.hero.at) }); }, 2300); }
  };
  return <SkinCtx.Provider value={{ w: kidSkin(kid).id, b: 'turma', board: id, gold: goldToday(kid) }}><KidBoard n={TRY.size} px={px} cells={cells} hero={b.hero} dots={dots} onTap={tap} /></SkinCtx.Provider>;
}

/** Um conjunto ou tabuleiro de perto. Só ele se mexe; o botão principal fica fixo embaixo. */
export function ItemScreen({ v }: { v: Extract<KView, { k: 'item' }> }) {
  const { kid, go, say, W, pad } = useKidApp(); const pieces = usePrefs().pieces; const { height } = useWindowDimensions();
  const [fresh, setFresh] = useState(false); const id = v.id; const board = boardById(id); const skin = board ? null : skinById(id); const name = nameOf(id); const st = statusOf(kid, id);
  // A ordem da vitrine de quando a criança abriu (comprar não embaralha as setas).
  const ids = useRef(shelfIds(kid, v.back.k, v.back.tab ?? 'pecas').filter(x => x !== OWN)).current; const at = ids.indexOf(id);
  const step = (d: 1 | -1) => { const to = ids[(at + d + ids.length) % ids.length]; sfx('pop'); say(nameOf(to)); go({ ...v, id: to }); };
  const arrow = (d: 1 | -1) => (
    <Pressable accessibilityRole="button" accessibilityLabel={d > 0 ? 'Ver o próximo' : 'Ver o anterior'} onPress={() => step(d)} style={{ width: 48, height: 48, borderRadius: 24, borderWidth: 3, borderColor: K.ink, backgroundColor: '#ffffff', alignItems: 'center', justifyContent: 'center' }}>
      <Svg width={14} height={22} viewBox="0 0 12 20"><Path d={d > 0 ? 'M2 2l8 8-8 8' : 'M10 2L2 10l8 8'} stroke={K.ink} strokeWidth={3} fill="none" strokeLinecap="round" strokeLinejoin="round" /></Svg>
    </Pressable>
  );
  const card = W - pad * 2 - 34; const about = board?.about ?? skin!.about; const mm = skin?.master ? mentorById(skin.master) : null; const bot = skin?.from ? botById(skin.from) : null;
  return (
    <Page footer={<Action v={v} st={st} skin={skin} onBought={() => setFresh(true)} />}>
      <View style={{ gap: 12 }}>
        {fresh ? (skin ? <Prize skin={skin} title="São suas!" on={st === 'uso'} />
          : <Pop><KCard style={{ alignItems: 'center', backgroundColor: '#fff7d6' }}><Text style={txt(21, 'title')}>É seu! Que tabuleiro bonito!</Text></KCard></Pop>) : null}
        <KCard style={{ gap: 10, paddingVertical: 12, alignItems: 'center' }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, alignSelf: 'stretch' }}>
            {ids.length > 1 ? arrow(-1) : null}
            <Text numberOfLines={2} style={[txt(21, 'title'), { flex: 1, textAlign: 'center', lineHeight: 25 }]}>{name}</Text>
            {ids.length > 1 ? arrow(1) : null}
          </View>
          {board ? <TryBoard id={board.id} px={Math.max(220, Math.min(card - 10, 330, height - 330))} /> : <Spotlight skin={skin!} />}
          {board ? <Text style={[txt(15), { textAlign: 'center' }]}>Prove agora: toque numa bolinha!</Text> : null}
          <Text style={[txt(15, 'med'), { textAlign: 'center' }]}>{about}</Text>
          {st === 'premio' ? <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: '#fffbea', borderRadius: 16, borderWidth: 2.5, borderColor: K.ink, padding: 8, alignSelf: 'stretch' }}><Giver skin={skin!} beat={false} size={44} /><Text style={[txt(15), { flex: 1 }]}>{mm ? `Prêmio do Mestre: vença o desafio final no estilo ${daDo(mm)}.` : bot ? `Prêmio: ganhe ${de(bot)} para ter estas peças.` : ''}</Text></View> : null}
        </KCard>
        {skin ? (
          <KCard style={{ alignItems: 'center', gap: 8, paddingVertical: 12 }}>
            <Text style={txt(17, 'title')}>Como elas capturam</Text>
            <FxDemo skin={skin} size={Math.min(60, Math.floor((card - 8) / 4))} />
            <Text style={txt(17, 'title')}>{pieces === 'personagens' ? 'Todas as peças' : 'No tabuleiro elas ficam assim'}</Text>
            {(['w', 'b'] as const).map(c => <SkinRow key={c} skin={skin} color={c} size={Math.min(50, Math.floor((card - 6) / 6))} still board />)}
          </KCard>
        ) : (
          <KCard style={{ gap: 4, paddingVertical: 12 }}>
            <Text style={txt(16, 'title')}>Onde ele aparece</Text>
            <Text style={txt(15, 'med')}>Nas fases, no Desafio do dia, no Torneio, no Modo livre e no Jogar em casa, com qualquer conjunto de peças. Na Liga e nos desafios dos mestres, quem escolhe o tabuleiro é o adversário.</Text>
          </KCard>
        )}
      </View>
    </Page>
  );
}

/** O botão principal do item: usar, comprar (com pergunta), marcar o desejo ou ir ganhar o prêmio. */
function Action({ v, st, skin, onBought }: { v: Extract<KView, { k: 'item' }>; st: Status; skin: Skin | null; onBought: () => void }) {
  const { kid, save, go, say } = useKidApp(); const [ask, setAsk] = useState(false);
  const item = shopItem(v.id); const these = skin ? 'estas peças' : 'este tabuleiro'; const coins = coinsOf(kid); const price = item?.price ?? 0;
  if (st === 'uso') return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
      <Text style={[txt(17, 'title', '#1d7a49'), { flex: 1 }]}>✓ Em uso</Text>
      <KBtn small kind="white" title="Ver outros" onPress={() => go(v.back)} style={{ flex: 1.2 }} />
    </View>
  );
  if (st === 'tem') return <KBtn title={`Usar ${these}`} onPress={() => { sfx('magic'); save(k => (skin ? { ...k, skin: skin.id } : { ...k, board: v.id })); }} />;
  if (st === 'premio') {
    const s = skin!; const played = firstGameDone(kid);
    if (s.master) return <KBtn title="Ver o Caminho do Mestre" onPress={() => go({ k: played ? 'path' : 'mentor' })} />;
    // O chefão do evento joga na hora; os robôs têm treino e ordem próprios, na Liga.
    return <KBtn title={played ? `Desafiar ${o(botById(s.from!))}` : 'Primeiro, termine a trilha'} onPress={() => go(!played ? { k: 'map' } : s.season ? { k: 'leagueGame', bot: s.season as BotId, run: Date.now() } : { k: 'league' })} />;
  }
  if (ask) return (
    <View style={{ gap: 8 }}>
      <View>
        <Text style={[txt(17, 'title'), { textAlign: 'center' }]}>Trocar {price} moedas por {these}?</Text>
        <Text style={[txt(15), { textAlign: 'center' }]}>Vão sobrar {coins - price}.</Text>
      </View>
      <View style={{ flexDirection: 'row', gap: 8 }}>
        <KBtn small kind="white" title="Agora não" onPress={() => setAsk(false)} style={{ flex: 1 }} />
        <KBtn small title="Sim, comprar!" onPress={() => { setAsk(false); save(k => buyItem(k, v.id)); sfx('magic'); onBought(); }} style={{ flex: 1.2 }} />
      </View>
    </View>
  );
  if (coins >= price) return <KBtn title={`Comprar por ${price} moedas`} onPress={() => { setAsk(true); say(`Trocar ${price} moedas por ${these}? Vão sobrar ${coins - price}.`); }} />;
  const wish = wishOf(kid)?.id === v.id;
  return (
    <View style={{ gap: 8 }}>
      {wish ? <WishBar kid={kid} /> : <Text style={[txt(16, 'title'), { textAlign: 'center' }]}>Custa {price}. {price - coins === 1 ? 'Falta 1 moeda' : `Faltam ${price - coins} moedas`}.</Text>}
      <KBtn small kind={wish ? 'white' : 'yellow'} title={wish ? 'Não quero mais' : 'Quero este!'} onPress={() => { if (!wish) sfx('magic'); save(k => toggleWish(k, v.id)); }} />
    </View>
  );
}
