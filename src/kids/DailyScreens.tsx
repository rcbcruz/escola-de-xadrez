// Desafio do dia: o cartão do mapa (semana em bolinhas) e a tela do fim. Faltar um dia não tira nada.
import React from 'react';
import { Pressable, Text, View } from 'react-native';
import Svg, { Path, Rect } from 'react-native-svg';
import { dayKey, weekDays } from './daily';
import type { Kid } from './profiles';
import { sfx } from './sfx';
import { K, KCard, KF, Star } from './ui';

export const DAILY_BONUS = 5;
export const daysDone = (k: Kid) => Object.keys(k.challenge ?? {}).length;
export const doneToday = (k: Kid) => (k.challenge?.[dayKey()] ?? 0) > 0;

/** Calendário com estrela: o ícone do desafio. */
export const CalendarIcon = ({ size = 40, done }: { size?: number; done?: boolean }) => (
  <Svg width={size} height={size} viewBox="0 0 40 40">
    <Rect x={4} y={7} width={32} height={29} rx={6} fill="#ffffff" stroke={K.ink} strokeWidth={3} />
    <Rect x={4} y={7} width={32} height={9} rx={4} fill={done ? '#5cb86a' : '#ff6b6b'} stroke={K.ink} strokeWidth={3} />
    <Path d="M12 4v7 M28 4v7" stroke={K.ink} strokeWidth={3} strokeLinecap="round" />
    <Path d="M20 19 l2.4 4.6 5 .7 -3.6 3.5 .9 5 -4.7-2.4 -4.7 2.4 .9-5 -3.6-3.5 5-.7z" fill={K.yellow} stroke={K.ink} strokeWidth={2} strokeLinejoin="round" />
  </Svg>
);

/** Bolinhas da semana (segunda a domingo): feito = verde com estrela, hoje = contorno amarelo. */
export function WeekDots({ kid, size = 28 }: { kid: Kid; size?: number }) {
  const today = dayKey();
  return (
    <View style={{ flexDirection: 'row', gap: 4 }}>
      {weekDays().map(d => {
        const ok = (kid.challenge?.[d.key] ?? 0) > 0; const now = d.key === today;
        return (
          <View key={d.key} accessibilityLabel={`${d.label}: ${ok ? 'feito' : 'não feito'}`} style={{ alignItems: 'center', gap: 1 }}>
            <View style={{ width: size, height: size, borderRadius: size / 2, borderWidth: now ? 3.5 : 2.5, borderColor: now ? '#e0a400' : K.ink, backgroundColor: ok ? '#5cb86a' : '#ffffff', alignItems: 'center', justifyContent: 'center' }}>
              {ok ? <Star size={size * 0.6} /> : null}
            </View>
            <Text style={{ fontFamily: KF.semi, fontSize: 13, color: K.ink }}>{d.label}</Text>
          </View>
        );
      })}
    </View>
  );
}

/** Cartão do mapa: abre o desafio do dia. */
export function DailyCard({ kid, onOpen }: { kid: Kid; onOpen: () => void }) {
  const done = doneToday(kid);
  return (
    <Pressable accessibilityLabel={done ? 'Desafio do dia: feito' : 'Desafio do dia'} onPress={() => { sfx('pop'); onOpen(); }}
      style={({ pressed }) => ({ alignSelf: 'stretch', borderRadius: 22, backgroundColor: K.ink, paddingBottom: pressed ? 1 : 5, marginTop: pressed ? 4 : 0 })}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: done ? '#e9f9ee' : '#fff1f1', borderRadius: 20, borderWidth: 3, borderColor: K.ink, padding: 10 }}>
        <CalendarIcon done={done} />
        <View style={{ flex: 1, gap: 4 }}>
          <Text style={{ fontFamily: KF.title, fontSize: 18, color: K.ink }}>{done ? 'Desafio de hoje: feito!' : 'Desafio do dia'}</Text>
          <WeekDots kid={kid} size={22} />
        </View>
      </View>
    </Pressable>
  );
}

/** Tela do fim do desafio: estrelas, a semana e quantos dias já fez. */
export function DailyDone({ kid, stars, coins }: { kid: Kid; stars: number; coins: number }) {
  const total = daysDone(kid);
  return (
    <View style={{ gap: 14, alignItems: 'stretch' }}>
      <KCard style={{ alignItems: 'center', gap: 10, paddingVertical: 18 }}>
        <CalendarIcon size={72} done />
        <Text style={{ fontFamily: KF.title, fontSize: 28, color: K.ink, textAlign: 'center' }}>Desafio feito!</Text>
        <View style={{ flexDirection: 'row', gap: 6 }}>{[0, 1, 2].map(i => <Star key={i} size={40} on={i < stars} />)}</View>
        {coins ? <Text style={{ fontFamily: KF.title, fontSize: 18, color: K.ink }}>+{coins} moedas para a Loja</Text> : <Text style={{ fontFamily: KF.semi, fontSize: 16, color: K.mute }}>Você já tinha feito o de hoje.</Text>}
      </KCard>
      <KCard style={{ alignItems: 'center', gap: 10 }}>
        <Text style={{ fontFamily: KF.title, fontSize: 18, color: K.ink }}>Sua semana</Text>
        <WeekDots kid={kid} size={34} />
        <Text style={{ fontFamily: KF.semi, fontSize: 16, color: K.ink, textAlign: 'center' }}>{total === 1 ? 'Seu primeiro desafio!' : `Você já fez ${total} desafios.`} Amanhã tem um novo!</Text>
      </KCard>
    </View>
  );
}
