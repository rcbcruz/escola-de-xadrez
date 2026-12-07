// "Minhas peças": os conjuntos de peças e tabuleiro que a criança ganhou vencendo os adversários da Liga.
// Ela escolhe um e as peças dela (e o tabuleiro dos minijogos) passam a usar esse conjunto.
import React, { useEffect, useRef } from 'react';
import { Animated, Easing, Platform, Pressable, Text, View } from 'react-native';
import { botById, de, o } from './arena';
import type { Kind } from './engine';
import type { Kid } from './profiles';
import { RobotArt } from './Robot';
import { MentorArt } from './Mentor';
import { daDo, mentorById } from './mentors';
import { goldToday, hasSkin, kidSkin, Skin, SkinId, skinsShown } from './skins';
import { useCalm } from './motion';
import { sfx } from './sfx';
import { K, KBtn, KCard, KF, KidPiece, Lock } from './ui';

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

export function PiecesScreen({ kid, onPick, onLeague }: { kid: Kid; onPick: (id: SkinId) => void; onLeague: () => void }) {
  const cur = kidSkin(kid); const gold = goldToday(kid);
  const shown = skinsShown(kid); const got = shown.filter(s => hasSkin(kid, s.id)).length;
  return (
    <View style={{ gap: 14 }}>
      <KCard style={{ alignItems: 'center', gap: 10, backgroundColor: '#fffbea' }}>
        <Text style={{ fontFamily: KF.title, fontSize: 24, color: K.ink, textAlign: 'center' }}>{cur.name}</Text>
        <SkinRow skin={cur} size={52} gold={gold} />
        <Text style={{ fontFamily: KF.semi, fontSize: 15, lineHeight: 21, color: K.ink, textAlign: 'center' }}>Estas são as suas peças agora. Elas jogam nos minijogos e na Liga.{gold ? ' Hoje elas brilham: presente do baú!' : ''}</Text>
      </KCard>
      <KCard style={{ flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 10 }}>
        <Text style={{ flex: 1, fontFamily: KF.semi, fontSize: 15, lineHeight: 21, color: K.ink }}>Cada adversário da Liga dos Robôs tem um tabuleiro e peças. Ganhe dele e as peças ficam com você! E o seu mestre guarda um prêmio especial. Você tem {got} de {shown.length}.</Text>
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
                <Text style={{ fontFamily: KF.med, fontSize: 14, lineHeight: 19, color: open ? K.ink : K.mute }}>{open ? s.about : mm ? `Prêmio do Mestre: vença o desafio final do estilo ${daDo(mm)} para levar estas peças.` : `Ganhe ${de(bot!)} na Liga dos Robôs para levar estas peças.`}</Text>
              </View>
              {on ? <View style={{ backgroundColor: K.yellow, borderRadius: 12, borderWidth: 2.5, borderColor: K.ink, paddingHorizontal: 8, paddingVertical: 2 }}><Text style={{ fontFamily: KF.title, fontSize: 13, color: K.ink }}>Em uso</Text></View>
                : open ? null : <Lock size={20} color="#9fb0c4" />}
            </View>
            {open ? <SkinRow skin={s} size={44} still={!on} /> : <LockedRow size={44} />}
            {open && !on ? <KBtn small title="Usar estas peças" onPress={() => { sfx('magic'); onPick(s.id); }} /> : null}
            {!open && bot ? <KBtn small kind="white" title={`Desafiar ${o(bot)}`} onPress={onLeague} /> : null}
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
  const calm = useCalm();
  const drops = useRef(TEAM.map(() => new Animated.Value(calm ? 1 : 0))).current;
  const pop = useRef(new Animated.Value(calm ? 1 : 0)).current;
  useEffect(() => {
    if (calm) return;
    Animated.sequence([
      Animated.delay(2300),
      Animated.spring(pop, { toValue: 1, speed: 10, bounciness: 10, useNativeDriver: ND }),
      Animated.stagger(140, drops.map(d => Animated.timing(d, { toValue: 1, duration: 420, easing: Easing.out(Easing.back(2.2)), useNativeDriver: ND }))),
    ]).start();
    const t = setTimeout(() => sfx('magic'), 2400);
    return () => clearTimeout(t);
  }, []);
  const s = 46; const on = kidSkin(kid).id === skin.id; const bot = skin.from ? botById(skin.from) : null;
  return (
    <Animated.View style={{ opacity: pop, transform: [{ scale: pop.interpolate({ inputRange: [0, 1], outputRange: [0.5, 1] }) }] }}>
      <KCard style={{ alignItems: 'center', gap: 10, backgroundColor: '#fff7d6' }}>
        <Text style={{ fontFamily: KF.title, fontSize: 21, color: K.ink, textAlign: 'center' }}>{skin.master ? `Você virou Mestre! Prêmio: ${skin.name}` : `Você ganhou as peças ${bot ? de(bot) : ''}!`}</Text>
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
      <Text style={{ fontFamily: KF.semi, fontSize: 12, color: dark ? '#e6dcff' : K.ink }}>{won ? 'Peças ganhas!' : 'Prêmio: as peças dele'}</Text>
    </View>
  );
}

