// Medalhas das conquistas (álbum) e o aviso de "Nova conquista!" no mapa.
import React from 'react';
import { Pressable, Text, View } from 'react-native';
import Svg, { Circle, Path, Rect } from 'react-native-svg';
import { Badge, BADGE_COINS, BadgeIcon, BADGES, hasBadge } from './badges';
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
      <Text style={{ fontFamily: KF.title, fontSize: 24, color: K.ink }}>Conquistas: {got} de {BADGES.length}</Text>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
        {BADGES.map(b => {
          const [n, of] = b.progress(kid); const ok = n >= of;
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

/** Aviso no mapa: conquista nova, com as moedas para pegar. */
export function NewBadge({ b, more, onTake }: { b: Badge; more: number; onTake: () => void }) {
  return (
    <Pressable accessibilityLabel={`Nova conquista: ${b.name}. Pegar ${BADGE_COINS} moedas`} onPress={() => { sfx('win'); onTake(); }}
      style={({ pressed }) => ({ alignSelf: 'stretch', borderRadius: 22, backgroundColor: I, paddingBottom: pressed ? 1 : 5, marginTop: pressed ? 4 : 0 })}>
      <KCard style={{ flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: '#fff7d6', borderColor: '#ffc93c' }}>
        <Medal b={b} got size={58} />
        <View style={{ flex: 1 }}>
          <Text style={{ fontFamily: KF.title, fontSize: 14, color: K.mute }}>Nova conquista!{more ? ` (+${more})` : ''}</Text>
          <Text style={{ fontFamily: KF.title, fontSize: 19, color: K.ink }}>{b.name}</Text>
        </View>
        <View style={{ backgroundColor: K.yellow, borderRadius: 14, borderWidth: 3, borderColor: I, paddingHorizontal: 10, paddingVertical: 6 }}>
          <Text style={{ fontFamily: KF.title, fontSize: 16, color: I }}>+{BADGE_COINS} moedas</Text>
        </View>
      </KCard>
    </Pressable>
  );
}
