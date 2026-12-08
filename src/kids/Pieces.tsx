// Coleção e Loja: os conjuntos de peças e tabuleiro. Os da Liga são prêmio de quem vence o adversário;
// os da Loja custam moedas ganhas nas partidas. A criança escolhe um e as peças dela passam a usar esse conjunto.
import React, { useEffect, useRef, useState } from 'react';
import { Animated, Easing, Platform, Pressable, Text, View } from 'react-native';
import { botById, de, o } from './arena';
import type { Kind } from './engine';
import type { Kid } from './profiles';
import { RobotArt } from './Robot';
import { CaptureFx, MoveFx } from './SkinMoves';
import { coinsOf, COINS, goldToday, hasSkin, kidSkin, Skin, SKINS, SkinId, skinsShown } from './skins';
import { MentorArt } from './Mentor';
import { PrizeChest } from './Chest';
import { daDo, mentorById } from './mentors';
import { useCalm } from './motion';
import { sfx } from './sfx';
import { Coin, K, KBtn, KCard, KF, KidPiece, Lock } from './ui';

const ND = Platform.OS !== 'web';
const TEAM: Kind[] = ['p', 'n', 'b', 'r', 'q', 'k'];

/** Fileira do tabuleiro do conjunto com as seis peças em cima. */
export function SkinRow({ skin, size, color = 'w', still, gold }: { skin: Skin; size: number; color?: 'w' | 'b'; still?: boolean; gold?: boolean }) {
  return (
    <View style={{ flexDirection: 'row', alignSelf: 'center', borderRadius: 10, borderWidth: 3, borderColor: skin.board.frame, overflow: 'visible' }}>
      {TEAM.map((k, i) => (
        <View key={k} style={{ width: size, height: size, backgroundColor: i % 2 ? skin.board.dark : skin.board.light, alignItems: 'center', justifyContent: 'center', borderTopLeftRadius: i === 0 ? 7 : 0, borderBottomLeftRadius: i === 0 ? 7 : 0, borderTopRightRadius: i === 5 ? 7 : 0, borderBottomRightRadius: i === 5 ? 7 : 0 }}>
          <KidPiece kind={k} color={color} size={size * 0.9} skin={skin.id} still={still} gold={gold} />
        </View>
      ))}
    </View>
  );
}

/** Quem dá o conjunto (o robô, com a cara de amigo quando já foi vencido). */
const Giver = ({ skin, beat, size }: { skin: Skin; beat: boolean; size: number }) => {
  if (skin.master) return <MentorArt id={skin.master} size={size} stage={beat ? 3 : 0} />;
  if (!skin.from) return null;
  const b = botById(skin.from);
  return <RobotArt color={b.color} size={size} look={b.look} shadow={!beat} mood={beat ? (b.boss ? 'amigo' : 'feliz') : b.boss ? 'bravo' : 'feliz'} />;
};

/** Coleção: todos os conjuntos, os que a criança tem (para usar) e os que faltam (de quem ganhar ou quanto custam). */
export function CollectionScreen({ kid, onPick, onLeague, onShop }: { kid: Kid; onPick: (id: SkinId) => void; onLeague: () => void; onShop: () => void }) {
  const cur = kidSkin(kid); const gold = goldToday(kid);
  const shown = skinsShown(kid); const got = shown.filter(s => hasSkin(kid, s.id)).length;
  return (
    <View style={{ gap: 14 }}>
      <KCard style={{ alignItems: 'center', gap: 10, backgroundColor: '#fffbea' }}>
        <Text style={{ fontFamily: KF.semi, fontSize: 14, color: K.mute }}>Suas peças agora</Text>
        <Text style={{ fontFamily: KF.title, fontSize: 24, color: K.ink, textAlign: 'center' }}>{cur.name}</Text>
        <SkinRow skin={cur} size={52} gold={gold} />
        <SkinRow skin={cur} size={40} color="b" still />
        <Text style={{ fontFamily: KF.semi, fontSize: 15, lineHeight: 21, color: K.ink, textAlign: 'center' }}>Elas jogam nos minijogos e na Liga.{gold ? ' Hoje brilham: presente do baú!' : ''}</Text>
      </KCard>
      <KCard style={{ gap: 8, paddingVertical: 10 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
          <Text style={{ flex: 1, fontFamily: KF.title, fontSize: 18, color: K.ink }}>Você tem {got} de {shown.length} conjuntos</Text>
          <CoinPill n={coinsOf(kid)} />
        </View>
        <View style={{ height: 14, borderRadius: 8, borderWidth: 2.5, borderColor: K.ink, backgroundColor: '#e8eef5', overflow: 'hidden' }}><View style={{ height: '100%', width: `${(got / shown.length) * 100}%`, backgroundColor: K.yellow }} /></View>
        <Text style={{ fontFamily: KF.med, fontSize: 14, lineHeight: 19, color: K.ink }}>Vença os adversários da Liga para ganhar as peças deles. Os outros conjuntos estão na Loja: junte moedas ganhando partidas!</Text>
      </KCard>
      {shown.map(s => {
        const open = hasSkin(kid, s.id); const on = cur.id === s.id;
        const bot = s.from ? botById(s.from) : null; const mm = s.master ? mentorById(s.master) : null;
        return (
          <View key={s.id} style={{ backgroundColor: open ? K.card : '#eef3f8', borderRadius: 22, borderWidth: on ? 4 : 3, borderColor: on ? K.yellow : open ? K.ink : '#9fb0c4', padding: 12, gap: 10 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
              {bot || mm ? <View style={{ width: 52, height: 52, borderRadius: 26, backgroundColor: open ? s.board.light : '#dbe5ef', alignItems: 'center', justifyContent: 'center' }}><Giver skin={s} beat={open} size={48} /></View> : null}
              <View style={{ flex: 1, gap: 2 }}>
                <Text style={{ fontFamily: KF.title, fontSize: 18, color: open ? K.ink : K.mute }}>{s.name}</Text>
                <Text style={{ fontFamily: KF.med, fontSize: 14, lineHeight: 19, color: open ? K.ink : K.mute }}>{open ? s.about : mm ? `Prêmio do Mestre: termine o Caminho do Mestre e vença o desafio final no estilo ${daDo(mm)}.` : bot ? `Prêmio: ganhe ${de(bot)} na Liga dos Robôs.` : `Na Loja por ${s.price} moedas.`}</Text>
              </View>
              {on ? <View style={{ backgroundColor: K.yellow, borderRadius: 12, borderWidth: 2.5, borderColor: K.ink, paddingHorizontal: 8, paddingVertical: 2 }}><Text style={{ fontFamily: KF.title, fontSize: 14, color: K.ink }}>Em uso</Text></View>
                : open ? null : mm ? <PrizeChest open={false} size={40} /> : <Lock size={20} color="#9fb0c4" />}
            </View>
            {open ? <SkinRow skin={s} size={44} still={!on} /> : mm ? <SkinRow skin={s} size={44} still /> : <LockedRow size={44} />}
            {open ? <FxDemo skin={s} size={56} /> : null}
            {open && !on ? <KBtn small title="Usar estas peças" onPress={() => { sfx('magic'); onPick(s.id); }} /> : null}
            {!open && bot ? <KBtn small kind="white" title={`Desafiar ${o(bot)}`} onPress={onLeague} /> : null}
            {!open && s.price ? <KBtn small kind="white" title="Ver na Loja" onPress={onShop} /> : null}
          </View>
        );
      })}
    </View>
  );
}

/** Mostra a animação de movimento e de captura do conjunto: o cavalo anda e captura um peão do mesmo conjunto. */
export function FxDemo({ skin, size = 64 }: { skin: Skin; size?: number }) {
  const [run, setRun] = useState(0); const [busy, setBusy] = useState(false);
  useEffect(() => { if (!busy) return; const t = setTimeout(() => setBusy(false), 2000); return () => clearTimeout(t); }, [busy, run]);
  const sq = (i: number, child?: React.ReactNode) => (
    <View key={i} style={{ width: size, height: size, backgroundColor: i % 2 ? skin.board.dark : skin.board.light, alignItems: 'center', justifyContent: 'center', zIndex: i === 2 ? 2 : 1 }}>{child}</View>
  );
  const knight = <KidPiece kind="n" color="w" size={size * 0.92} skin={skin.id} still />;
  const pawn = <KidPiece kind="p" color="b" size={size * 0.92} skin={skin.id} mood={busy ? 'tonto' : 'perigo'} still />;
  return (
    <View style={{ alignItems: 'center', gap: 8 }}>
      <View style={{ flexDirection: 'row', borderRadius: 12, borderWidth: 3, borderColor: skin.board.frame }}>
        {sq(0, busy ? null : knight)}{sq(1)}
        {sq(2, busy ? (
          <View key={run} style={{ width: size, height: size }}>
            <CaptureFx skin={skin} size={size}>{pawn}</CaptureFx>
            <View style={{ position: 'absolute', left: 0, top: 0 }}><MoveFx skin={skin} size={size} dx={-2 * size} dy={0} ms={260}>{knight}</MoveFx></View>
          </View>
        ) : pawn)}
      </View>
      <KBtn small kind="white" title={busy ? 'Olha só!' : 'Ver as animações'} onPress={() => { if (busy) return; setRun(r => r + 1); setBusy(true); }} />
    </View>
  );
}

/** As peças mais transformadas do conjunto, grandes, para ver de perto. */
function Spotlight({ skin }: { skin: Skin }) {
  const show: [Kind, 'w' | 'b'][] = [['n', 'w'], ['k', 'b'], ['q', 'w']];
  return (
    <View style={{ flexDirection: 'row', alignSelf: 'center', borderRadius: 14, borderWidth: 3, borderColor: skin.board.frame, overflow: 'hidden' }}>
      {show.map(([k, c], i) => (
        <View key={k} style={{ width: 92, height: 92, backgroundColor: i % 2 ? skin.board.dark : skin.board.light, alignItems: 'center', justifyContent: 'center' }}>
          <KidPiece kind={k} color={c} size={80} skin={skin.id} />
        </View>
      ))}
    </View>
  );
}

/** Moedas da criança num selinho. */
export const CoinPill = ({ n, big }: { n: number; big?: boolean }) => (
  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5, backgroundColor: K.card, borderRadius: 20, borderWidth: 3, borderColor: K.ink, paddingHorizontal: big ? 11 : 8, paddingVertical: big ? 6 : 3 }}>
    <Coin size={big ? 22 : 18} /><Text style={{ fontFamily: KF.title, fontSize: big ? 17 : 15, color: K.ink }}>{n}</Text>
  </View>
);

/** Loja: conjuntos à venda por moedas (de mentirinha: nada de dinheiro de verdade). */
export function ShopScreen({ kid, onBuy, onUse, onCollection }: { kid: Kid; onBuy: (s: Skin) => void; onUse: (id: SkinId) => void; onCollection: () => void }) {
  const coins = coinsOf(kid); const cur = kidSkin(kid);
  const [ask, setAsk] = useState<Skin | null>(null);
  const [bought, setBought] = useState<Skin | null>(null);
  const items = SKINS.filter(s => s.price);
  return (
    <View style={{ gap: 14 }}>
      <KCard style={{ flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: '#fffbea' }}>
        <Coin size={46} />
        <View style={{ flex: 1, gap: 2 }}>
          <Text style={{ fontFamily: KF.title, fontSize: 22, color: K.ink }}>{coins} moedas</Text>
          <Text style={{ fontFamily: KF.med, fontSize: 14, lineHeight: 19, color: K.ink }}>Ganhe moedas nas partidas: vitória na Liga vale mais (chefão vale o dobro), cada estrela das fases vale 1 e o baú do dia dá {COINS.chest}.</Text>
        </View>
      </KCard>
      {items.map(s => {
        const have = hasSkin(kid, s.id); const can = coins >= (s.price ?? 0);
        return (
          <View key={s.id} style={{ backgroundColor: K.card, borderRadius: 22, borderWidth: 3, borderColor: K.ink, padding: 12, gap: 10 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
              <Text style={{ flex: 1, fontFamily: KF.title, fontSize: 19, color: K.ink }}>{s.name}</Text>
              {have ? <View style={{ backgroundColor: '#e9f9ee', borderRadius: 12, borderWidth: 2.5, borderColor: K.ok, paddingHorizontal: 8, paddingVertical: 2 }}><Text style={{ fontFamily: KF.title, fontSize: 14, color: K.ok }}>Já é seu</Text></View> : <CoinPill n={s.price!} />}
            </View>
            <Text style={{ fontFamily: KF.med, fontSize: 14, lineHeight: 19, color: K.ink }}>{s.about}</Text>
            <Spotlight skin={s} />
            <SkinRow skin={s} size={40} still />
            <SkinRow skin={s} size={40} color="b" still />
            <FxDemo skin={s} />
            {bought?.id === s.id ? <Prize skin={s} title={`${s.name} é seu!`} on={cur.id === s.id} onUse={() => onUse(s.id)} onSee={onCollection} />
              : ask?.id === s.id ? (
              <View style={{ gap: 8, backgroundColor: '#fffbea', borderRadius: 16, borderWidth: 2.5, borderColor: K.ink, padding: 10 }}>
                <Text style={{ fontFamily: KF.title, fontSize: 17, color: K.ink, textAlign: 'center' }}>Trocar {s.price} moedas por estas peças? Vão sobrar {coins - (s.price ?? 0)}.</Text>
                <View style={{ flexDirection: 'row', gap: 8 }}>
                  <KBtn small kind="white" title="Agora não" onPress={() => setAsk(null)} style={{ flex: 1 }} />
                  <KBtn small title="Sim, comprar!" onPress={() => { setAsk(null); onBuy(s); setBought(s); sfx('magic'); }} style={{ flex: 1 }} />
                </View>
              </View>
            ) : have ? (cur.id === s.id ? null : <KBtn small kind="white" title="Usar estas peças" onPress={() => { sfx('magic'); onUse(s.id); }} />)
              : can ? <KBtn small title={`Comprar por ${s.price} moedas`} onPress={() => { sfx('pop'); setAsk(s); }} />
              : <View style={{ backgroundColor: '#eef3f8', borderRadius: 16, borderWidth: 2.5, borderColor: '#9fb0c4', padding: 10 }}><Text style={{ fontFamily: KF.semi, fontSize: 15, color: K.mute, textAlign: 'center' }}>Faltam {(s.price ?? 0) - coins} moedas. Jogue mais partidas!</Text></View>}
          </View>
        );
      })}
    </View>
  );
}

/** Conjunto ainda trancado: casas cinzas com ponto de interrogação (cartão sólido, nada transparente). */
const LockedRow = ({ size }: { size: number }) => (
  <View style={{ flexDirection: 'row', alignSelf: 'center', borderRadius: 10, borderWidth: 3, borderColor: '#9fb0c4', overflow: 'hidden' }}>
    {TEAM.map((k, i) => (
      <View key={k} style={{ width: size, height: size, backgroundColor: i % 2 ? '#c9d6e3' : '#e3ebf3', alignItems: 'center', justifyContent: 'center' }}>
        <Text style={{ fontFamily: KF.title, fontSize: size * 0.45, color: '#9fb0c4' }}>?</Text>
      </View>
    ))}
  </View>
);

/** Prêmio na vitória da Liga: as peças do adversário caem no tabuleiro, uma de cada vez. */
export function SkinPrize({ skin, kid, onUse, onSee }: { skin: Skin; kid: Kid; onUse: () => void; onSee: () => void }) {
  const bot = skin.from ? botById(skin.from) : null;
  return <Prize skin={skin} title={skin.master ? `Você virou Mestre! Prêmio: ${skin.name}` : `Você ganhou as peças ${bot ? de(bot) : ''}!`} on={kidSkin(kid).id === skin.id} onUse={onUse} onSee={onSee} delay={2300} />;
}

/** As peças novas caem no tabuleiro, uma de cada vez. */
function Prize({ skin, title, on, onUse, onSee, delay = 0 }: { skin: Skin; title: string; on: boolean; onUse: () => void; onSee: () => void; delay?: number }) {
  const calm = useCalm();
  const drops = useRef(TEAM.map(() => new Animated.Value(calm ? 1 : 0))).current;
  const pop = useRef(new Animated.Value(calm ? 1 : 0)).current;
  useEffect(() => {
    if (calm) return;
    Animated.sequence([
      Animated.delay(delay),
      Animated.spring(pop, { toValue: 1, speed: 10, bounciness: 10, useNativeDriver: ND }),
      Animated.stagger(140, drops.map(d => Animated.timing(d, { toValue: 1, duration: 420, easing: Easing.out(Easing.back(2.2)), useNativeDriver: ND }))),
    ]).start();
    const t = setTimeout(() => sfx('magic'), delay + 100);
    return () => clearTimeout(t);
  }, []);
  const s = 46;
  return (
    <Animated.View style={{ opacity: pop, transform: [{ scale: pop.interpolate({ inputRange: [0, 1], outputRange: [0.5, 1] }) }] }}>
      <KCard style={{ alignItems: 'center', gap: 10, backgroundColor: '#fff7d6' }}>
        <Text style={{ fontFamily: KF.title, fontSize: 21, color: K.ink, textAlign: 'center' }}>{title}</Text>
        <View style={{ flexDirection: 'row', borderRadius: 10, borderWidth: 3, borderColor: skin.board.frame }}>
          {TEAM.map((k, i) => (
            <View key={k} style={{ width: s, height: s, backgroundColor: i % 2 ? skin.board.dark : skin.board.light, alignItems: 'center', justifyContent: 'center' }}>
              <Animated.View style={{ opacity: drops[i], transform: [{ translateY: drops[i].interpolate({ inputRange: [0, 1], outputRange: [-s * 1.4, 0] }) }] }}>
                <KidPiece kind={k} color="w" size={s * 0.9} skin={skin.id} />
              </Animated.View>
            </View>
          ))}
        </View>
        <Text style={{ fontFamily: KF.semi, fontSize: 15, color: K.ink, textAlign: 'center' }}>{skin.name}: {skin.about}</Text>
        <FxDemo skin={skin} size={56} />
        {on ? <Text style={{ fontFamily: KF.title, fontSize: 15, color: K.ok }}>Já estão nas suas peças!</Text>
          : <KBtn small title="Usar estas peças agora" onPress={onUse} style={{ alignSelf: 'stretch' }} />}
        <KBtn small kind="white" title="Ver minhas peças" onPress={onSee} style={{ alignSelf: 'stretch' }} />
      </KCard>
    </Animated.View>
  );
}

/** Pequena prévia do prêmio na lista da Liga. */
export function PrizeTag({ skin, won, dark }: { skin: Skin; won: boolean; dark?: boolean }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, alignSelf: 'flex-start', backgroundColor: dark ? '#40366a' : '#fffbea', borderRadius: 12, borderWidth: 2, borderColor: dark ? '#6b5fa0' : K.ink, paddingLeft: 4, paddingRight: 8, paddingVertical: 1 }}>
      <View style={{ flexDirection: 'row' }}>{(['p', 'n', 'k'] as Kind[]).map(k => <KidPiece key={k} kind={k} size={28} skin={skin.id} still />)}</View>
      <Text style={{ fontFamily: KF.semi, fontSize: 14, color: dark ? '#e6dcff' : K.ink }}>{won ? 'Peças ganhas!' : 'Prêmio: as peças dele'}</Text>
    </View>
  );
}

