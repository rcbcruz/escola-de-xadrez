// O desejo da criança ("Quero este"): o que ela marcou, quanto já juntou e quanto falta. Sem prazo e sem cobrança.
import React, { useEffect, useRef } from 'react';
import { Animated, Easing, Pressable, Text, View } from 'react-native';
import type { BoardId } from './boards';
import { MiniBoard } from './BoardFx';
import { useCalm } from './motion';
import type { Kid } from './profiles';
import { sfx } from './sfx';
import { ShopItem, wishOf } from './shop';
import { boardLook, coinsOf, SkinId } from './skins';
import { K, KCard, KF, KidPiece, Star } from './ui';

/** Miniatura do que está à venda: o cavalo do conjunto ou um pedacinho do tabuleiro. */
export function ItemThumb({ item, size }: { item: Pick<ShopItem, 'id' | 'kind'>; size: number }) {
  if (item.kind === 'tabuleiro') return <MiniBoard id={item.id as BoardId} cols={2} s={(size - 6) / 2} frame={3} />;
  return <View style={{ width: size, height: size, borderRadius: size * 0.26, borderWidth: 3, borderColor: K.ink, backgroundColor: boardLook(item.id).board.dark, alignItems: 'center', justifyContent: 'center' }}><KidPiece kind="n" size={size * 0.82} skin={item.id as SkinId} still /></View>;
}

/** "Faltam 35 moedas": a barrinha do desejo. Sem desejo marcado, não desenha nada.
 *  `gain` = moedas que acabaram de entrar (já gravadas): a barra sobe do valor antigo até o novo, depois de `delay` ms. */
export function WishBar({ kid, gain = 0, delay = 0, onPress }: { kid: Kid; gain?: number; delay?: number; onPress?: () => void }) {
  const calm = useCalm(); const w = wishOf(kid); const have = coinsOf(kid); const part = (n: number) => (w ? Math.max(0.03, Math.min(1, n / w.price)) : 0);
  const v = useRef(new Animated.Value(part(have - (calm ? 0 : gain)))).current;
  useEffect(() => { const a = Animated.timing(v, { toValue: part(have), duration: calm ? 0 : 700, delay: calm ? 0 : delay, easing: Easing.out(Easing.quad), useNativeDriver: false }); a.start(); return () => a.stop(); }, [have, w?.id]);
  if (!w) return null;
  const left = w.price - have; const text = left > 0 ? `${left === 1 ? 'Falta' : 'Faltam'} ${left} ${left === 1 ? 'moeda' : 'moedas'}` : 'Já dá para pegar!';
  return (
    <Pressable disabled={!onPress} accessibilityRole={onPress ? 'button' : undefined} accessibilityLabel={`Meu desejo: ${w.name}. ${text}`} onPress={() => { sfx('pop'); onPress?.(); }}>
      <KCard style={{ flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 8, paddingHorizontal: 10, backgroundColor: left > 0 ? K.card : '#fff7d6' }}>
        <ItemThumb item={w} size={52} />
        <View style={{ flex: 1, gap: 3 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}><Star size={16} /><Text numberOfLines={1} style={{ flex: 1, fontFamily: KF.semi, fontSize: 15, color: K.ink }}>{w.name}</Text></View>
          <View style={{ height: 14, borderRadius: 8, borderWidth: 2.5, borderColor: K.ink, backgroundColor: '#e8eef5', overflow: 'hidden' }}>
            <Animated.View style={{ height: '100%', backgroundColor: K.yellow, width: v.interpolate({ inputRange: [0, 1], outputRange: ['0%', '100%'] }) }} />
          </View>
          <Text style={{ fontFamily: KF.title, fontSize: 15, color: K.ink }}>{text}</Text>
        </View>
      </KCard>
    </Pressable>
  );
}
