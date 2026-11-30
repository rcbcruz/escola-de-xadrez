// Menu lateral: abre da esquerda com o perfil e todos os atalhos do app.
import React, { useEffect, useRef, useState } from 'react';
import { Animated, Easing, Linking, Pressable, ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Circle, Path, Rect } from 'react-native-svg';
import { Route, TabKey, TrainSub } from '../nav';
import { useStore } from '../store';
import { F, useTheme } from '../theme';
import { Lockup } from './Logo';

const GUIDE_URL = 'https://claude.ai/artifact/5kvNXFMQQBd1sP9BiBmHAY';
type Item = { label: string; sub?: string; tab?: TabKey; trainSub?: TrainSub; route?: Route; url?: string; kids?: boolean; icon: (c: string) => React.ReactNode };

const ic = {
  plan: (c: string) => <Svg width={22} height={22} viewBox="0 0 24 24" fill="none"><Rect x={4} y={4.5} width={16} height={16} rx={3} stroke={c} strokeWidth={1.8} /><Path d="M8 3v3M16 3v3M8 12l2.5 2.5L16 9" stroke={c} strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" /></Svg>,
  target: (c: string) => <Svg width={22} height={22} viewBox="0 0 24 24" fill="none"><Circle cx={12} cy={12} r={9} stroke={c} strokeWidth={1.8} /><Circle cx={12} cy={12} r={5} stroke={c} strokeWidth={1.8} /><Circle cx={12} cy={12} r={1.6} fill={c} /></Svg>,
  bolt: (c: string) => <Svg width={22} height={22} viewBox="0 0 24 24" fill="none"><Path d="M13 3L5 14h6l-1 7 8-11h-6l1-7z" stroke={c} strokeWidth={1.8} strokeLinejoin="round" /></Svg>,
  king: (c: string) => <Svg width={22} height={22} viewBox="0 0 24 24" fill="none"><Path d="M12 3v4M10 5h4M7 20h10M8 17h8l1-6c-1.5-1-3-1.5-5-1.5S8.5 10 7 11z" stroke={c} strokeWidth={1.8} strokeLinejoin="round" strokeLinecap="round" /></Svg>,
  pawn: (c: string) => <Svg width={22} height={22} viewBox="0 0 24 24" fill="none"><Path d="M9 20h6M8 17h8l-1-5 2-3c0-3-2-5-5-5S7 6 7 9l2 3z" stroke={c} strokeWidth={1.8} strokeLinejoin="round" /></Svg>,
  review: (c: string) => <Svg width={22} height={22} viewBox="0 0 24 24" fill="none"><Rect x={3} y={3} width={18} height={18} rx={3} stroke={c} strokeWidth={1.8} /><Path d="M3 9h6V3M15 21v-6h6M9 15h6V9" stroke={c} strokeWidth={1.8} /></Svg>,
  book: (c: string) => <Svg width={22} height={22} viewBox="0 0 24 24" fill="none"><Path d="M12 6.5C9.7 4.7 6.6 4.3 4 4.8v13.4c2.6-.5 5.7-.1 8 1.7 2.3-1.8 5.4-2.2 8-1.7V4.8c-2.6-.5-5.7-.1-8 1.7zM12 6.5v13.4" stroke={c} strokeWidth={1.8} strokeLinejoin="round" /></Svg>,
  map: (c: string) => <Svg width={22} height={22} viewBox="0 0 24 24" fill="none"><Path d="M4 6l5-2 6 2 5-2v14l-5 2-6-2-5 2z M9 4v14M15 6v14" stroke={c} strokeWidth={1.8} strokeLinejoin="round" /></Svg>,
  chart: (c: string) => <Svg width={22} height={22} viewBox="0 0 24 24" fill="none"><Path d="M4 20V10M10 20V4M16 20v-7M21 20H3" stroke={c} strokeWidth={1.8} strokeLinecap="round" /></Svg>,
  gear: (c: string) => <Svg width={22} height={22} viewBox="0 0 24 24" fill="none"><Circle cx={12} cy={12} r={3} stroke={c} strokeWidth={1.8} /><Path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5.3 5.3l2.1 2.1M16.6 16.6l2.1 2.1M5.3 18.7l2.1-2.1M16.6 7.4l2.1-2.1" stroke={c} strokeWidth={1.8} strokeLinecap="round" /></Svg>,
  guide: (c: string) => <Svg width={22} height={22} viewBox="0 0 24 24" fill="none"><Path d="M6 3h9l3 3v15H6z M9 10h6M9 14h6M9 18h4" stroke={c} strokeWidth={1.8} strokeLinejoin="round" /></Svg>,
};

const GROUPS: { title: string; items: Item[] }[] = [
  { title: 'Treino', items: [
    { label: 'Plano de férias', tab: 'plan', icon: ic.plan },
    { label: 'Táticas', sub: 'Lichess por tema', tab: 'train', trainSub: 'taticas', icon: ic.target },
    { label: 'Corrida de 3 minutos', route: { name: 'rush' }, icon: ic.bolt },
    { label: 'Meus erros', sub: 'Das suas partidas', tab: 'train', trainSub: 'erros', icon: ic.review },
    { label: 'Finais essenciais', tab: 'train', trainSub: 'finais', icon: ic.king },
  ] },
  { title: 'Jogo', items: [
    { label: 'Jogar contra o bot', tab: 'play', icon: ic.pawn },
    { label: 'Revisar partidas', tab: 'games', icon: ic.review },
  ] },
  { title: 'Estudo', items: [
    { label: 'Aberturas', sub: 'Lições e testes', tab: 'openings', icon: ic.book },
    { label: 'Atlas de aberturas', sub: '40 aberturas', route: { name: 'atlas' }, icon: ic.map },
    { label: 'Guia do treinador', url: GUIDE_URL, icon: ic.guide },
  ] },
  { title: 'Você', items: [
    { label: 'Progresso', route: { name: 'progress' }, icon: ic.chart },
    { label: 'Ajustes', sub: 'Conta, backup, instalar', route: { name: 'settings' }, icon: ic.gear },
  ] },
  { title: 'Família', items: [
    { label: 'rcpolgar Kids', sub: 'Trocar de perfil', icon: ic.pawn, kids: true },
    { label: 'Área dos pais', sub: 'Progresso das crianças', route: { name: 'parents' }, icon: ic.chart },
  ] },
];

export default function Drawer({ open, onClose, go, tab, onSwitch }: { open: boolean; onClose: () => void; go: (i: { tab?: TabKey; trainSub?: TrainSub; route?: Route }) => void; tab: TabKey; onSwitch: () => void }) {
  const t = useTheme(); const ins = useSafeAreaInsets();
  const { settings, getJSON } = useStore();
  const name = getJSON<{ name: string } | null>('profile', null)?.name || 'Jogador';
  const v = useRef(new Animated.Value(0)).current;
  const [shown, setShown] = useState(open);
  useEffect(() => {
    if (open) setShown(true);
    Animated.timing(v, { toValue: open ? 1 : 0, duration: open ? 260 : 200, easing: open ? Easing.out(Easing.cubic) : Easing.in(Easing.cubic), useNativeDriver: false })
      .start(() => { if (!open) setShown(false); });
  }, [open]);
  if (!shown) return null;
  const W = 304;
  return (
    <View style={{ position: 'absolute', left: 0, top: 0, right: 0, bottom: 0, zIndex: 50 }}>
      <Animated.View style={{ position: 'absolute', left: 0, top: 0, right: 0, bottom: 0, backgroundColor: '#000', opacity: v.interpolate({ inputRange: [0, 1], outputRange: [0, 0.55] }) }}>
        <Pressable accessibilityLabel="Fechar menu" onPress={onClose} style={{ flex: 1 }} />
      </Animated.View>
      <Animated.View style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: W, backgroundColor: t.surf, borderRightWidth: 1, borderRightColor: t.line, transform: [{ translateX: v.interpolate({ inputRange: [0, 1], outputRange: [-W, 0] }) }] }}>
        <ScrollView contentContainerStyle={{ paddingTop: ins.top + 18, paddingBottom: ins.bottom + 24 }}>
          <View style={{ paddingHorizontal: 20, paddingBottom: 18 }}><Lockup size={30} color={t.ink} sub="xadrez" subColor={t.accent} /></View>
          <Pressable onPress={() => { go({ route: { name: 'settings' } }); onClose(); }} style={{ marginHorizontal: 14, marginBottom: 8, padding: 14, borderRadius: 14, backgroundColor: t.surf2, flexDirection: 'row', alignItems: 'center', gap: 12 }}>
            <View style={{ width: 44, height: 44, borderRadius: 22, backgroundColor: t.primary, alignItems: 'center', justifyContent: 'center' }}>
              <Text style={{ fontFamily: F.display, fontSize: 22, color: t.primaryInk }}>{name.slice(0, 1).toUpperCase()}</Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={{ fontFamily: F.bold, fontSize: 16, color: t.ink }} numberOfLines={1}>{name}</Text>
              <Text style={{ fontFamily: F.body, fontSize: 13, color: t.mute }} numberOfLines={1}>{settings.user ? `${settings.user} no chess.com` : 'Ligar ao chess.com'}</Text>
            </View>
          </Pressable>
          {GROUPS.map(g => (
            <View key={g.title} style={{ paddingTop: 12 }}>
              <Text style={{ fontFamily: F.semi, fontSize: 12.5, color: t.mute, paddingHorizontal: 24, paddingBottom: 4 }}>{g.title}</Text>
              {g.items.map(it => {
                const on = !!it.tab && it.tab === tab && !it.trainSub && !it.route;
                return (
                  <Pressable key={it.label} onPress={() => { if (it.kids) { onSwitch(); return; } if (it.url) Linking.openURL(it.url); else go(it); onClose(); }}
                    style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'center', gap: 14, minHeight: 48, marginHorizontal: 10, paddingHorizontal: 14, borderRadius: 12, backgroundColor: on ? t.primary : pressed ? t.surf2 : 'transparent' })}>
                    {it.icon(on ? t.primaryInk : t.ink)}
                    <View style={{ flex: 1 }}>
                      <Text style={{ fontFamily: F.semi, fontSize: 15.5, color: on ? t.primaryInk : t.ink }}>{it.label}</Text>
                      {it.sub ? <Text style={{ fontFamily: F.body, fontSize: 12.5, color: on ? t.primaryInk : t.mute }}>{it.sub}</Text> : null}
                    </View>
                  </Pressable>
                );
              })}
            </View>
          ))}
        </ScrollView>
      </Animated.View>
    </View>
  );
}
