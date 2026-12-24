// Cartões do mapa: missões do dia e baú, evento da época, táticas, desafios extras e os quadradinhos.
import React, { useEffect, useRef } from 'react';
import { Animated, Easing, Platform, Pressable, Text, View } from 'react-native';
import Svg, { Path, Rect } from 'react-native-svg';
import { CoinGain } from '../CoinFly';
import { EXTRAS, TACTICS, World } from '../data';
import { soft } from '../MentorScreens';
import { useCalm } from '../motion';
import { SkinRow } from '../Pieces';
import { dailyOf, firstGameDone, Kid, MISSIONS, worldDone, worldStars } from '../profiles';
import { RobotArt } from '../Robot';
import { activeSeason, dayMonth } from '../season';
import { sfx } from '../sfx';
import { COINS, kidSkin } from '../skins';
import { K, KBtn, KCard, KF, KidPiece, Lock, Star } from '../ui';
import { Pop } from './bits';

/** Presente do baú do dia: as peças da criança brilham douradas até a meia-noite. */
export function GoldPop({ kid, onClose }: { kid: Kid; onClose: () => void }) {
  return (
    <View style={{ position: 'absolute', left: 0, top: 0, right: 0, bottom: 0, backgroundColor: 'rgba(10,30,20,0.6)', alignItems: 'center', justifyContent: 'center', padding: 20, zIndex: 70 }}>
      <Pop><KCard style={{ alignItems: 'center', gap: 12, backgroundColor: '#fff7d6', maxWidth: 420 }}>
        <Text style={{ fontFamily: KF.title, fontSize: 24, color: K.ink, textAlign: 'center' }}>Peças douradas!</Text>
        <SkinRow skin={kidSkin(kid)} size={46} gold />
        <Text style={{ fontFamily: KF.semi, fontSize: 16, lineHeight: 22, color: K.ink, textAlign: 'center' }}>O baú deixou as suas peças brilhando: hoje, em todo jogo, elas soltam estrelinhas. E ainda vieram moedas!</Text>
        <View style={{ alignSelf: 'stretch' }}><CoinGain amount={COINS.chest} delay={700} /></View>
        <KBtn title="Oba!" onPress={onClose} style={{ alignSelf: 'stretch' }} />
      </KCard></Pop>
    </View>
  );
}

/** Baú das missões do dia. Balança quando está pronto para abrir. */
function Chest({ ready, open }: { ready: boolean; open: boolean }) {
  const a = useRef(new Animated.Value(0)).current; const calm = useCalm();
  useEffect(() => {
    if (!ready || calm) return;
    const loop = Animated.loop(Animated.sequence([Animated.timing(a, { toValue: 1, duration: 700, easing: Easing.inOut(Easing.quad), useNativeDriver: Platform.OS !== 'web' }), Animated.timing(a, { toValue: 0, duration: 700, easing: Easing.inOut(Easing.quad), useNativeDriver: Platform.OS !== 'web' }), Animated.delay(500)]));
    loop.start(); return () => loop.stop();
  }, [ready, calm]);
  const I = K.ink;
  return (
    <Animated.View style={{ transform: [{ rotate: a.interpolate({ inputRange: [0, 0.25, 0.5, 0.75, 1], outputRange: ['0deg', '-8deg', '0deg', '8deg', '0deg'] }) }, { scale: a.interpolate({ inputRange: [0, 0.5, 1], outputRange: [1, 1.08, 1] }) }] }}>
      <Svg width={58} height={50} viewBox="0 0 48 42">
        {open ? <Path d="M4 16 Q4 2 24 2 Q44 2 44 16" fill="#ffe38a" stroke={I} strokeWidth={2} opacity={0.9} /> : null}
        <Rect x={4} y={18} width={40} height={22} rx={4} fill="#c98a52" stroke={I} strokeWidth={3} />
        {open ? <Path d="M4 18 L8 6 Q24 0 40 6 L44 18 Z" fill="#b5733f" stroke={I} strokeWidth={3} strokeLinejoin="round" transform="translate(0 -6) rotate(-14 4 18)" /> : <Path d="M4 20 Q4 6 24 6 Q44 6 44 20 Z" fill="#b5733f" stroke={I} strokeWidth={3} strokeLinejoin="round" />}
        <Rect x={20} y={16} width={8} height={10} rx={2} fill={K.yellow} stroke={I} strokeWidth={2.5} />
      </Svg>
    </Animated.View>
  );
}

/** Missões do dia numa faixa fina: ícone, quanto falta e o baú. */
export function Missions({ kid, onChest }: { kid: Kid; onChest: () => void }) {
  const d = dailyOf(kid); const ms = MISSIONS(d); const all = ms.every(m => m.done);
  const icon = (id: string, done: boolean) => (
    <View style={{ width: 38, height: 38, borderRadius: 19, borderWidth: 3, borderColor: K.ink, backgroundColor: done ? '#5cb86a' : '#fff', alignItems: 'center', justifyContent: 'center' }}>
      {done ? <Svg width={18} height={16} viewBox="0 0 16 14"><Path d="M2 7l4 4 8-9" stroke="#fff" strokeWidth={3} fill="none" strokeLinecap="round" strokeLinejoin="round" /></Svg>
        : id === 'stars' ? <Star size={20} /> : id === 'tickle' ? <KidPiece kind={kid.avatar} size={28} still /> : <Svg width={16} height={18} viewBox="0 0 16 18"><Path d="M3 17V2 M3 3h10l-3 4 3 4H3" stroke={K.ink} strokeWidth={2.5} fill={K.yellow} strokeLinejoin="round" /></Svg>}
    </View>
  );
  return (
    <KCard style={{ alignSelf: 'stretch', flexDirection: 'row', alignItems: 'center', gap: 6, paddingVertical: 6, paddingHorizontal: 10 }}>
      <Text style={{ fontFamily: KF.title, fontSize: 16, color: K.ink }}>Hoje</Text>
      {ms.map(m => (
        <View key={m.id} accessibilityLabel={`${m.text}: ${m.done ? 'feito' : `${m.n} de ${m.of}`}`} style={{ flex: 1, alignItems: 'center', gap: 1 }}>
          {icon(m.id, m.done)}
          <Text style={{ fontFamily: KF.title, fontSize: 14, color: K.ink }}>{m.done ? 'feito!' : m.of > 1 ? `${m.n}/${m.of}` : 'cócegas'}</Text>
        </View>
      ))}
      <Pressable accessibilityLabel={d.claimed ? 'Baú já aberto hoje' : all ? 'Abrir o baú' : 'Baú das missões'} disabled={!all || d.claimed} onPress={onChest} style={{ alignItems: 'center', width: 64 }}>
        <View style={{ transform: [{ scale: 0.82 }], marginVertical: -4 }}><Chest ready={all && !d.claimed} open={d.claimed} /></View>
        <Text style={{ fontFamily: KF.title, fontSize: 14, color: K.ink, textAlign: 'center' }}>{d.claimed ? 'amanhã' : all ? 'abrir!' : 'baú'}</Text>
      </Pressable>
    </KCard>
  );
}

/** Evento da época (Natal, Páscoa...): chefão temático por algumas semanas; vencer dá as peças do evento. */
export function SeasonCard({ kid, onPlay }: { kid: Kid; onPlay: () => void }) {
  const s = activeSeason(); if (!s) return null;
  const won = (kid.arena?.[s.id]?.wins ?? 0) > 0;
  return (
    <Pressable accessibilityLabel={`Evento: ${s.name}`} onPress={() => { sfx('pop'); onPlay(); }}
      style={({ pressed }) => ({ alignSelf: 'stretch', borderRadius: 22, backgroundColor: K.ink, paddingBottom: pressed ? 1 : 5, marginTop: pressed ? 4 : 0 })}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: s.bg, borderRadius: 20, borderWidth: 3, borderColor: s.color, padding: 10 }}>
        <View style={{ width: 64, height: 64, borderRadius: 32, backgroundColor: s.color, borderWidth: 3, borderColor: K.ink, alignItems: 'center', justifyContent: 'center' }}><RobotArt color={s.color} look={s.id} size={56} mood={won ? 'amigo' : 'feliz'} /></View>
        <View style={{ flex: 1, gap: 2 }}>
          <View style={{ alignSelf: 'flex-start', backgroundColor: s.color, borderRadius: 10, borderWidth: 2, borderColor: K.ink, paddingHorizontal: 8 }}><Text style={{ fontFamily: KF.title, fontSize: 13, color: '#ffffff' }}>Evento até {dayMonth(s.until)}</Text></View>
          <Text style={{ fontFamily: KF.title, fontSize: 18, color: K.ink }}>{s.name}</Text>
          <Text style={{ fontFamily: KF.semi, fontSize: 14, lineHeight: 19, color: K.ink }}>{won ? 'Você já ganhou as peças do evento! Jogue de novo quando quiser.' : s.about}</Text>
        </View>
      </View>
    </Pressable>
  );
}

/** Escola de Táticas: lista de mundos (garfo, cravada, ataque duplo...), um abre o outro, depois da partida completa. */
export function TacticsCard({ kid, onOpen }: { kid: Kid; onOpen: (w: World) => void }) {
  return (
    <View style={{ alignSelf: 'stretch', gap: 8, backgroundColor: K.card, borderRadius: 20, borderWidth: 3, borderColor: K.ink, padding: 10 }}>
      <Text style={{ fontFamily: KF.title, fontSize: 18, color: K.ink }}>Escola de Táticas</Text>
      {TACTICS.map((w, i) => {
        const open = i === 0 || worldDone(kid, TACTICS[i - 1].id); const done = worldDone(kid, w.id); const st = worldStars(kid, w.id); const max = w.levels.length * 3;
        return (
          <Pressable key={w.id} accessibilityLabel={w.name} disabled={!open} onPress={() => { sfx('pop'); onOpen(w); }}
            style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: open ? soft(w.color, 0.75) : '#eef3f8', borderRadius: 16, borderWidth: 3, borderColor: open ? K.ink : '#9fb0c4', padding: 8, transform: [{ translateY: pressed ? 2 : 0 }] })}>
            <View style={{ width: 46, height: 46, borderRadius: 23, backgroundColor: open ? w.color : '#dbe5ef', borderWidth: 3, borderColor: open ? K.ink : '#9fb0c4', alignItems: 'center', justifyContent: 'center' }}>{open ? <KidPiece kind={w.hero} size={38} still /> : <Lock size={20} color="#9fb0c4" />}</View>
            <View style={{ flex: 1 }}>
              <Text style={{ fontFamily: KF.title, fontSize: 17, color: open ? K.ink : K.mute }}>{w.name}</Text>
              <Text style={{ fontFamily: KF.semi, fontSize: 14, color: open ? K.ink : K.mute }}>{open ? `${st}/${max} estrelas` : 'Termine o truque anterior'}</Text>
            </View>
            {done ? <Star size={24} /> : null}
          </Pressable>
        );
      })}
    </View>
  );
}

/** Mundos extras (mais xeque-mates e jogadas especiais): fora da trilha, abrem depois da partida completa. */
export function ExtrasCard({ kid, onOpen }: { kid: Kid; onOpen: (w: World) => void }) {
  const open = firstGameDone(kid);
  return (
    <View style={{ alignSelf: 'stretch', gap: 8, backgroundColor: open ? K.card : '#eef3f8', borderRadius: 20, borderWidth: 3, borderColor: open ? K.ink : '#9fb0c4', padding: 10 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
        <Text style={{ flex: 1, fontFamily: KF.title, fontSize: 18, color: open ? K.ink : K.mute }}>Mais desafios</Text>
        {open ? null : <Lock size={18} color="#9fb0c4" />}
      </View>
      {!open ? <Text style={{ fontFamily: KF.semi, fontSize: 14, color: K.mute }}>Abre depois da sua primeira partida completa.</Text> : null}
      <View style={{ flexDirection: 'row', gap: 8 }}>
        {EXTRAS.map(w => {
          const done = worldDone(kid, w.id); const st = worldStars(kid, w.id);
          return (
            <Pressable key={w.id} accessibilityLabel={w.name} disabled={!open} onPress={() => { sfx('pop'); onOpen(w); }}
              style={({ pressed }) => ({ flex: 1, flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: open ? w.color : '#dbe5ef', borderRadius: 16, borderWidth: 3, borderColor: open ? K.ink : '#9fb0c4', padding: 6, transform: [{ translateY: pressed ? 2 : 0 }] })}>
              <KidPiece kind={w.hero} size={36} still />
              <View style={{ flex: 1 }}>
                <Text numberOfLines={2} style={{ fontFamily: KF.title, fontSize: 14, lineHeight: 18, color: open ? K.ink : K.mute }}>{w.name}</Text>
                {open ? <View style={{ flexDirection: 'row', alignItems: 'center', gap: 3 }}><Star size={12} on={done || st > 0} /><Text style={{ fontFamily: KF.semi, fontSize: 14, color: K.ink }}>{st}</Text></View> : null}
              </View>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

/** Quanto falta do tempo combinado com os pais para hoje. */
export const TimeLeft = ({ min }: { min: number }) => (
  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: min <= 5 ? '#ffe9c7' : K.card, borderRadius: 16, borderWidth: 2.5, borderColor: K.ink, paddingHorizontal: 12, paddingVertical: 4 }}>
    <Svg width={18} height={18} viewBox="0 0 24 24"><Path d="M12 2 A10 10 0 1 0 12.01 2 Z" fill="#ffffff" stroke={K.ink} strokeWidth={3} /><Path d="M12 7 V12 L15.5 14" stroke={K.ink} strokeWidth={3} fill="none" strokeLinecap="round" strokeLinejoin="round" /></Svg>
    <Text style={{ fontFamily: KF.semi, fontSize: 15, color: K.ink }}>{min === 1 ? 'Falta 1 minuto' : `Faltam ${min} minutos`} hoje</Text>
  </View>
);

/** Botão quadradinho do mapa (desafio do dia, jogar em casa). */
export function MapTile({ label, art, bg, onPress }: { label: string; art: React.ReactNode; bg: string; onPress: () => void }) {
  return (
    <Pressable accessibilityLabel={label} onPress={() => { sfx('pop'); onPress(); }} style={({ pressed }) => ({ flex: 1, borderRadius: 20, backgroundColor: K.ink, paddingBottom: pressed ? 1 : 5, marginTop: pressed ? 4 : 0 })}>
      <View style={{ flex: 1, alignItems: 'center', gap: 4, backgroundColor: bg, borderRadius: 18, borderWidth: 3, borderColor: K.ink, paddingVertical: 8, paddingHorizontal: 6 }}>
        {art}
        <Text style={{ fontFamily: KF.title, fontSize: 16, color: K.ink, textAlign: 'center' }}>{label}</Text>
      </View>
    </Pressable>
  );
}
