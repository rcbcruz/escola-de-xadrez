// Medalhas das conquistas: a grade do álbum, a medalha que cai na hora da vitória e a faixa do mapa com as que ficaram para pegar.
import React, { useEffect, useRef } from 'react';
import { Animated, Easing, Platform, Pressable, Text, View } from 'react-native';
import Svg, { Circle, Path, Rect } from 'react-native-svg';
import { Badge, BADGE_COINS, BadgeIcon, badgeProgress, BADGES, hasBadge } from './badges';
import { CoinGain } from './CoinFly';
import { Burst, Sunburst, useRun } from './fxKit';
import { useCalm } from './motion';
import type { Kid } from './profiles';
import { sfx } from './sfx';
import { K, KCard, KF, Lock } from './ui';

const I = K.ink;
function Icon({ icon, s }: { icon: BadgeIcon; s: number }) {
  const P = { stroke: I, strokeWidth: 2.4, strokeLinejoin: 'round' as const };
  return (
    <Svg width={s} height={s} viewBox="0 0 30 30">
      {icon === 'estrela' ? <Path d="M15 3 l3.4 7 7.6 1.1 -5.5 5.4 1.3 7.6 -6.8-3.6 -6.8 3.6 1.3-7.6 -5.5-5.4 7.6-1.1z" fill={K.yellow} {...P} /> : null}
      {icon === 'trofeu' ? <><Path d="M9 4h12v7q0 7-6 8q-6-1-6-8z" fill={K.yellow} {...P} /><Path d="M9 7H5q0 6 5 6 M21 7h4q0 6-5 6" fill="none" stroke={I} strokeWidth={2.4} /><Rect x={10} y={21} width={10} height={5} rx={2} fill="#c98a52" {...P} /></> : null}
      {icon === 'coroa' ? <Path d="M4 22 L6 9 L11 15 L15 6 L19 15 L24 9 L26 22 Z" fill={K.yellow} {...P} /> : null}
      {icon === 'calendario' ? <><Rect x={4} y={6} width={22} height={20} rx={4} fill="#fff" {...P} /><Rect x={4} y={6} width={22} height={6} rx={3} fill="#ff6b6b" {...P} /><Path d="M11 19 l3 3 6-7" fill="none" stroke={I} strokeWidth={2.6} strokeLinecap="round" /></> : null}
      {icon === 'casa' ? <><Path d="M4 15 L15 5 L26 15 V26 H4 Z" fill="#fff4dc" {...P} /><Rect x={12} y={17} width={6} height={9} rx={1.5} fill="#ff9a3d" {...P} /></> : null}
      {icon === 'raio' ? <Path d="M17 3 L6 17 h8 l-2 10 L24 12 h-8 z" fill="#ff9a3d" {...P} /> : null}
      {icon === 'presente' ? <><Rect x={5} y={12} width={20} height={14} rx={2} fill="#ff6b6b" {...P} /><Rect x={4} y={8} width={22} height={5} rx={2} fill="#ff8a8a" {...P} /><Path d="M15 8 V26 M15 8 q-6-6 -8-1 q2 3 8 1 q6-6 8-1 q-2 3-8 1" fill="none" stroke={I} strokeWidth={2.2} /></> : null}
      {icon === 'pecas' ? <><Circle cx={10} cy={11} r={4.5} fill="#fff4dc" {...P} /><Path d="M5 25 q0-8 5-9 q5 1 5 9 z" fill="#fff4dc" {...P} /><Circle cx={20} cy={11} r={4.5} fill="#6b4fa0" {...P} /><Path d="M15 25 q0-8 5-9 q5 1 5 9 z" fill="#6b4fa0" {...P} /></> : null}
      {icon === 'robo' ? <><Rect x={7} y={9} width={16} height={13} rx={4} fill="#dfe7ee" {...P} /><Circle cx={12} cy={15} r={2} fill={I} /><Circle cx={18} cy={15} r={2} fill={I} /><Path d="M15 9 V4" stroke={I} strokeWidth={2.4} /><Circle cx={15} cy={4} r={2} fill="#ff6b6b" /></> : null}
      {icon === 'medalha' ? <><Path d="M10 3 L15 12 L20 3" fill="none" stroke="#ff6b6b" strokeWidth={4} /><Circle cx={15} cy={18} r={8} fill={K.yellow} {...P} /></> : null}
    </Svg>
  );
}

/** Medalha redonda: colorida quando ganha, cinza com cadeado quando falta. */
export function Medal({ b, got, size = 64 }: { b: Badge; got: boolean; size?: number }) {
  return (
    <View style={{ width: size, height: size, borderRadius: size / 2, backgroundColor: got ? b.color : '#e8eef5', borderWidth: 3.5, borderColor: got ? I : '#9fb0c4', alignItems: 'center', justifyContent: 'center' }}>
      <View style={{ width: size * 0.74, height: size * 0.74, borderRadius: size, backgroundColor: got ? '#ffffff' : '#f4f7fa', alignItems: 'center', justifyContent: 'center' }}>
        {got ? <Icon icon={b.icon} s={size * 0.5} /> : <Lock size={size * 0.3} color="#9fb0c4" />}
      </View>
    </View>
  );
}

/** Grade de conquistas do álbum, com quanto falta em cada uma. */
export function BadgeGrid({ kid }: { kid: Kid }) {
  const got = BADGES.filter(b => hasBadge(kid, b)).length;
  return (
    <View style={{ gap: 10 }}>
      <KCard style={{ paddingVertical: 8 }}><Text style={{ fontFamily: KF.title, fontSize: 24, color: K.ink }}>Conquistas: {got} de {BADGES.length}</Text></KCard>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
        {BADGES.map(b => {
          const [n, of] = badgeProgress(kid, b); const ok = hasBadge(kid, b);
          return (
            <View key={b.id} accessibilityLabel={`${b.name}: ${ok ? 'conquistada' : `${n} de ${of}`}`} style={{ flexBasis: '30%', flexGrow: 1, alignItems: 'center', gap: 4, backgroundColor: K.card, borderRadius: 18, borderWidth: 3, borderColor: ok ? I : '#c9d6e3', padding: 8 }}>
              <Medal b={b} got={ok} />
              <Text style={{ fontFamily: KF.title, fontSize: 14, lineHeight: 17, color: ok ? K.ink : K.mute, textAlign: 'center' }}>{b.name}</Text>
              {ok ? null : (
                <>
                  <Text style={{ fontFamily: KF.semi, fontSize: 13, lineHeight: 16, color: K.mute, textAlign: 'center' }}>{b.hint}</Text>
                  {of > 1 ? <View style={{ alignSelf: 'stretch', height: 8, borderRadius: 4, backgroundColor: '#e3e9f0', overflow: 'hidden' }}><View style={{ width: `${Math.round((n / of) * 100)}%`, height: 8, backgroundColor: b.color }} /></View> : null}
                </>
              )}
            </View>
          );
        })}
      </View>
    </View>
  );
}

const coins = (n: number) => `+${n * BADGE_COINS} moedas`;

/** Faixa fina no mapa: as conquistas que ainda não foram pegas, todas num toque só. */
export function NewBadge({ list, onTake }: { list: Badge[]; onTake: () => void }) {
  const one = list.length === 1; const text = one ? list[0].name : `${list.length} conquistas novas!`;
  return (
    <Pressable accessibilityLabel={`${one ? `Nova conquista: ${text}.` : text} Pegar ${list.length * BADGE_COINS} moedas`} onPress={onTake}
      style={({ pressed }) => ({ alignSelf: 'stretch', borderRadius: 20, backgroundColor: I, paddingBottom: pressed ? 1 : 4, marginTop: pressed ? 3 : 0 })}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: '#fff7d6', borderRadius: 18, borderWidth: 3, borderColor: '#ffc93c', paddingVertical: 6, paddingHorizontal: 10 }}>
        <Medal b={list[0]} got size={40} />
        <Text numberOfLines={2} style={{ flex: 1, fontFamily: KF.title, fontSize: 17, lineHeight: 20, color: I }}>{text}</Text>
        <View style={{ backgroundColor: K.yellow, borderRadius: 12, borderWidth: 2.5, borderColor: I, paddingHorizontal: 8, paddingVertical: 4 }}><Text style={{ fontFamily: KF.title, fontSize: 15, color: I }}>{coins(list.length)}</Text></View>
      </View>
    </Pressable>
  );
}

/** Raios e estrelinhas que saem de trás da medalha quando ela pousa. */
function Shine({ s, colors }: { s: number; colors: string[] }) {
  const v = useRun(2200);
  return (
    <View pointerEvents="none" style={{ position: 'absolute', width: s, height: s }}>
      <Sunburst s={s} v={v} a={0.22} b={1} w={2.1} hole={0.42} color="#ffd86b" />
      <Burst s={s} v={v} a={0.24} b={0.8} n={10} reach={1.1} g={0.5} up={0.15} size={0.17} colors={colors} m="estrela" seed={5} />
    </View>
  );
}

const SHOW = 4;
/** A hora da conquista: a medalha cai girando num cartão por cima da tela e solta as moedas. Um toque em qualquer lugar fecha,
 *  e os botões do rodapé (`bottom` = altura deles) continuam valendo. Quem abre já pagou as moedas (`takeBadges`). */
export function MedalDrop({ list, onClose, top = 0, bottom = 0 }: { list: Badge[]; onClose: () => void; top?: number; bottom?: number }) {
  const calm = useCalm(); const v = useRef(new Animated.Value(calm ? 1 : 0)).current; const born = useRef(Date.now()).current;
  useEffect(() => { sfx('gift'); if (!calm) Animated.timing(v, { toValue: 1, duration: 620, easing: Easing.out(Easing.back(1.4)), useNativeDriver: Platform.OS !== 'web' }).start(); }, []);
  const one = list.length === 1; const size = one ? 104 : 64; const more = list.length - SHOW;
  const drop = { opacity: v.interpolate({ inputRange: [0, 0.15, 1], outputRange: [0, 1, 1] }), transform: [{ perspective: 600 }, { translateY: v.interpolate({ inputRange: [0, 1], outputRange: [-220, 0] }) }, { rotateY: v.interpolate({ inputRange: [0, 1], outputRange: ['-720deg', '0deg'] }) }, { scale: v.interpolate({ inputRange: [0, 1], outputRange: [0.6, 1] }) }] };
  return (
    // O primeiro meio segundo não fecha: o toque que pulou a espera não pode levar a medalha junto.
    <Pressable accessibilityLabel="Fechar a conquista" onPress={() => { if (Date.now() - born > 600) { sfx('pop'); onClose(); } }}
      style={{ position: 'absolute', left: 0, right: 0, top, bottom, backgroundColor: 'rgba(38,50,77,0.45)', alignItems: 'center', justifyContent: 'center', padding: 16, zIndex: 55 }}>
      <KCard style={{ width: '100%', maxWidth: 380, alignItems: 'center', gap: 8, overflow: 'hidden', backgroundColor: '#fff7d6', borderColor: '#ffc93c', borderWidth: 4, paddingVertical: 16 }}>
        <Text style={{ fontFamily: KF.title, fontSize: 18, color: K.mute }}>{one ? 'Nova conquista!' : `${list.length} conquistas novas!`}</Text>
        {/* Atrás dos textos: os raios nunca passam por cima do nome. */}
        <View style={{ height: size + 16, alignItems: 'center', justifyContent: 'center', zIndex: -1 }}>
          {calm ? null : <Shine s={size} colors={[list[0].color, K.yellow, '#ffffff']} />}
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
            {list.slice(0, SHOW).map(b => <Animated.View key={b.id} accessibilityLabel={b.name} style={drop}><Medal b={b} got size={size} /></Animated.View>)}
            {more > 0 ? <Text style={{ fontFamily: KF.title, fontSize: 22, color: I }}>+{more}</Text> : null}
          </View>
        </View>
        {one ? <Text style={{ fontFamily: KF.title, fontSize: 25, lineHeight: 29, color: I, textAlign: 'center' }}>{list[0].name}</Text> : null}
        <Text style={{ fontFamily: KF.semi, fontSize: 16, lineHeight: 21, color: I, textAlign: 'center' }}>{one ? list[0].did : 'Estão todas no seu álbum.'}</Text>
        <CoinGain amount={list.length * BADGE_COINS} label={coins(list.length)} delay={calm ? 0 : 750} />
      </KCard>
    </Pressable>
  );
}
