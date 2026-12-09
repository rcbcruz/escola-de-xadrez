import { Archivo_400Regular } from '@expo-google-fonts/archivo/400Regular';
import { Archivo_500Medium } from '@expo-google-fonts/archivo/500Medium';
import { Archivo_600SemiBold } from '@expo-google-fonts/archivo/600SemiBold';
import { Archivo_700Bold } from '@expo-google-fonts/archivo/700Bold';
import { YoungSerif_400Regular } from '@expo-google-fonts/young-serif/400Regular';
import { useFonts } from 'expo-font';
import { StatusBar } from 'expo-status-bar';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ActivityIndicator, Animated, Easing, Platform, Pressable, Text, useColorScheme, useWindowDimensions, View } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import Svg, { Circle, Path, Rect } from 'react-native-svg';
import AutoSync from './src/autoSync';
import EngineHost from './src/chess/EngineHost';
import Drawer from './src/components/Drawer';
import { Lockup } from './src/components/Logo';
import WelcomeScreen from './src/screens/WelcomeScreen';
import ChooserScreen from './src/screens/ChooserScreen';
import { KIDS_ONLY } from './src/kidsOnly';
import { countOpen } from './src/analytics';
import ParentsScreen from './src/screens/ParentsScreen';
import WhyChessScreen from './src/screens/WhyChessScreen';
import DrillScreen from './src/screens/DrillScreen';
import KidsApp from './src/kids/KidsApp';
import { Fredoka_500Medium } from '@expo-google-fonts/fredoka/500Medium';
import { Fredoka_600SemiBold } from '@expo-google-fonts/fredoka/600SemiBold';
import { Fredoka_700Bold } from '@expo-google-fonts/fredoka/700Bold';
import { HOME_TAB, NavCtx, Route, TabKey, TrainSub } from './src/nav';
import AtlasScreen from './src/screens/AtlasScreen';
import EndgameScreen from './src/screens/EndgameScreen';
import GamesScreen from './src/screens/GamesScreen';
import LessonScreen from './src/screens/LessonScreen';
import OpeningsScreen from './src/screens/OpeningsScreen';
import PlanScreen from './src/screens/PlanScreen';
import PlayScreen from './src/screens/PlayScreen';
import ProfileScreen from './src/screens/ProfileScreen';
import ProgressScreen from './src/screens/ProgressScreen';
import ReviewScreen from './src/screens/ReviewScreen';
import RushScreen from './src/screens/RushScreen';
import SummaryScreen from './src/screens/SummaryScreen';
import TestScreen from './src/screens/TestScreen';
import TrainScreen from './src/screens/TrainScreen';
import { StoreProvider, useStore } from './src/store';
import { DARK, F, LIGHT, Theme, ThemeCtx } from './src/theme';

const TABS: { key: TabKey; label: string; icon: (c: string) => React.ReactNode }[] = [
  { key: 'plan', label: 'Plano', icon: c => <Svg width={24} height={24} viewBox="0 0 24 24" fill="none"><Rect x={4} y={4.5} width={16} height={16} rx={3} stroke={c} strokeWidth={1.8} /><Path d="M8 3v3M16 3v3M8 12l2.5 2.5L16 9" stroke={c} strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" /></Svg> },
  { key: 'train', label: 'Treinar', icon: c => <Svg width={24} height={24} viewBox="0 0 24 24" fill="none"><Circle cx={12} cy={12} r={9} stroke={c} strokeWidth={1.8} /><Circle cx={12} cy={12} r={5} stroke={c} strokeWidth={1.8} /><Circle cx={12} cy={12} r={1.6} fill={c} /></Svg> },
  { key: 'play', label: 'Jogar', icon: c => <Svg width={24} height={24} viewBox="0 0 24 24" fill="none"><Path d="M9 20h6M8 17h8l-1-5 2-3c0-3-2-5-5-5S7 6 7 9l2 3z" stroke={c} strokeWidth={1.8} strokeLinejoin="round" /><Circle cx={12} cy={8.5} r={1.4} fill={c} /></Svg> },
  { key: 'games', label: 'Revisar', icon: c => <Svg width={24} height={24} viewBox="0 0 24 24" fill="none"><Rect x={3} y={3} width={18} height={18} rx={3} stroke={c} strokeWidth={1.8} /><Path d="M3 9h6V3M15 21v-6h6M9 15h6V9" stroke={c} strokeWidth={1.8} /></Svg> },
  { key: 'openings', label: 'Aberturas', icon: c => <Svg width={24} height={24} viewBox="0 0 24 24" fill="none"><Path d="M12 6.5C9.7 4.7 6.6 4.3 4 4.8v13.4c2.6-.5 5.7-.1 8 1.7 2.3-1.8 5.4-2.2 8-1.7V4.8c-2.6-.5-5.7-.1-8 1.7zM12 6.5v13.4" stroke={c} strokeWidth={1.8} strokeLinejoin="round" /></Svg> },
];

function Shell() {
  const { ready, settings, getJSON } = useStore();
  const [menu, setMenu] = useState(false);
  // Quem está usando: a tela de escolha (ao abrir o app), o adulto ou uma criança (modo Kids).
  const [mode, setMode] = useState<'choose' | 'adult' | 'parents' | 'why' | { kid: string }>('choose');
  const profile = ready ? getJSON<{ name: string } | null>('profile', null) : null;
  // Tira a tela de abertura animada (index.html) quando o app está pronto.
  useEffect(() => { if (ready && Platform.OS === 'web') (window as any).__hideSplash?.(); }, [ready]);
  useEffect(() => { countOpen(KIDS_ONLY); }, []);
  const sys = useColorScheme();
  const theme = settings.theme === 'light' || (settings.theme === 'system' && sys === 'light') ? LIGHT : DARK;
  const { width, height } = useWindowDimensions();
  const wide = width >= 900;
  const [tab, setTabState] = useState<TabKey>('plan');
  const [sub, setSub] = useState<TrainSub | null>(null);
  const [stack, setStack] = useState<Route[]>([]);
  const sideW = wide ? 232 : 0;
  const nav = useMemo(() => ({
    tab, setTab: (k: TabKey, s?: TrainSub) => { setTabState(k); if (s) setSub(s); setStack([]); },
    sub, setSub,
    stack, push: (r: Route) => setStack(s => [...s, r]), pop: () => setStack(s => s.slice(0, -1)), replace: (r: Route) => setStack(s => [...s.slice(0, -1), r]),
    wide, width: width - sideW, height,
    switchProfile: () => { setMenu(false); setStack([]); setMode('choose'); },
  }), [tab, sub, stack, wide, width, height]);

  const top = stack[stack.length - 1];
  // Direção da animação: entrar numa tela desliza da direita; voltar desliza da esquerda.
  const depth = useRef(stack.length); const dir = useRef<'fwd' | 'back'>('fwd');
  if (depth.current !== stack.length) { dir.current = stack.length < depth.current ? 'back' : 'fwd'; depth.current = stack.length; }
  let screen: React.ReactNode;
  if (!ready) screen = <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}><ActivityIndicator color={theme.primary} /></View>;
  else if (top?.name === 'summary') screen = <SummaryScreen key={top.id} id={top.id} />;
  else if (top?.name === 'review') screen = <ReviewScreen key={top.id + (top.ply ?? '') + (top.onlyMine ? 'm' : '')} id={top.id} ply={top.ply} onlyMine={top.onlyMine} />;
  else if (top?.name === 'lesson') screen = <LessonScreen key={top.id + (top.ply ?? '')} id={top.id} mode={top.mode} ply={top.ply} />;
  else if (top?.name === 'test') screen = <TestScreen key={String(top.lessonId)} lessonId={top.lessonId ?? null} />;
  else if (top?.name === 'parents') screen = <ParentsScreen />;
  else if (top?.name === 'drill') screen = <DrillScreen key={top.id} id={top.id} />;
  else if (top?.name === 'atlas') screen = <AtlasScreen id={top.id} />;
  else if (top?.name === 'rush') screen = <RushScreen />;
  else if (top?.name === 'endgame') screen = <EndgameScreen key={top.id} id={top.id} />;
  else if (top?.name === 'progress') screen = <ProgressScreen />;
  else if (top?.name === 'settings') screen = <ProfileScreen />;
  else if (!profile) screen = <WelcomeScreen />;
  else screen = tab === 'plan' ? <PlanScreen /> : tab === 'train' ? <TrainScreen /> : tab === 'play' ? <PlayScreen /> : tab === 'games' ? <GamesScreen /> : <OpeningsScreen />;

  const tabButton = (x: (typeof TABS)[number], vertical: boolean) => {
    const on = tab === x.key; const c = on ? theme.ink : theme.mute;
    return (
      <Pressable key={x.key} accessibilityRole="tab" accessibilityState={{ selected: on }} onPress={() => nav.setTab(x.key)}
        style={vertical
          ? { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 46, paddingHorizontal: 12, borderRadius: 10, backgroundColor: on ? theme.surf2 : 'transparent' }
          : { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 4, paddingTop: 8, paddingBottom: 6 }}>
        {vertical ? x.icon(on ? theme.accent : c) : <View style={{ width: 56, height: 30, borderRadius: 15, alignItems: 'center', justifyContent: 'center', backgroundColor: on ? theme.primary : 'transparent' }}>{x.icon(on ? theme.primaryInk : c)}</View>}
        <Text style={{ fontFamily: on ? F.bold : F.med, fontSize: vertical ? 15 : 11, color: c }}>{x.label}</Text>
      </Pressable>
    );
  };

  if (ready && mode !== 'adult') {
    return (
      <ThemeCtx.Provider value={theme}>
        <NavCtx.Provider value={nav}>
          <View style={{ flex: 1, backgroundColor: theme.bg }}>
            {mode === 'choose'
              ? <ChooserScreen onAdult={() => { setStack([]); setMode('adult'); }} onKid={id => setMode({ kid: id })} onParents={() => { if (KIDS_ONLY) setMode('parents'); else { setStack([{ name: 'parents' }]); setMode('adult'); } }} onWhy={() => setMode('why')} />
              : mode === 'why'
                ? <ThemeCtx.Provider value={XEQ_THEME}><View style={{ flex: 1, backgroundColor: XEQ_THEME.bg }}><WhyChessScreen onBack={() => setMode('choose')} backText="Voltar" /></View></ThemeCtx.Provider>
              : mode === 'parents'
                ? <ThemeCtx.Provider value={XEQ_THEME}><NavCtx.Provider value={{ ...nav, pop: () => setMode('choose') }}><View style={{ flex: 1, backgroundColor: XEQ_THEME.bg }}><ParentsScreen /></View></NavCtx.Provider></ThemeCtx.Provider>
                : <KidsApp kidId={mode.kid} onExit={() => setMode('choose')} />}
          </View>
          <EngineHost />
        </NavCtx.Provider>
      </ThemeCtx.Provider>
    );
  }
  return (
    <ThemeCtx.Provider value={theme}>
      <NavCtx.Provider value={nav}>
        <AutoSync />
        <StatusBar style={theme.dark ? 'light' : 'dark'} />
        <EngineHost />
        <SafeAreaView edges={['top', 'left', 'right']} style={{ flex: 1, backgroundColor: theme.bg, flexDirection: wide ? 'row' : 'column' }}>
          {wide ? (
            <View style={{ width: sideW, borderRightWidth: 1, borderRightColor: theme.line, paddingVertical: 18, paddingHorizontal: 12, gap: 2 }}>
              <View style={{ paddingHorizontal: 8, paddingBottom: 22 }}><Lockup size={32} color={theme.ink} sub="xadrez" subColor={theme.accent} /></View>
              {TABS.map(x => tabButton(x, true))}
            </View>
          ) : null}
          <View style={{ flex: 1 }}>
            {!wide && !top && profile ? (
              <View style={{ flexDirection: 'row', alignItems: 'center', height: 52, paddingHorizontal: 6, gap: 4 }}>
                <Pressable accessibilityLabel="Abrir menu" onPress={() => setMenu(true)} hitSlop={6} style={{ width: 44, height: 44, alignItems: 'center', justifyContent: 'center' }}>
                  <Svg width={22} height={22} viewBox="0 0 24 24"><Path d="M4 7h16M4 12h11M4 17h16" stroke={theme.ink} strokeWidth={2} strokeLinecap="round" /></Svg>
                </Pressable>
                <View style={{ flex: 1 }}><Lockup size={26} color={theme.ink} /></View>
                <Pressable accessibilityLabel="Progresso" onPress={() => { setTabState('plan'); setStack([{ name: 'progress' }]); }} hitSlop={6} style={{ width: 40, height: 40, alignItems: 'center', justifyContent: 'center' }}>
                  <Svg width={22} height={22} viewBox="0 0 24 24"><Path d="M4 20V10M10 20V4M16 20v-7M21 20H3" stroke={theme.ink} strokeWidth={2} strokeLinecap="round" /></Svg>
                </Pressable>
                <Pressable accessibilityLabel="Ajustes e perfil" onPress={() => nav.push({ name: 'settings' })} style={{ width: 36, height: 36, borderRadius: 18, marginRight: 8, backgroundColor: theme.primary, alignItems: 'center', justifyContent: 'center' }}>
                  <Text style={{ fontFamily: F.display, fontSize: 17, color: theme.primaryInk }}>{profile.name.slice(0, 1).toUpperCase()}</Text>
                </Pressable>
              </View>
            ) : null}
            <Enter key={top ? `${top.name}:${stack.length}` : `tab:${tab}:${profile ? 1 : 0}`} from={dir.current === 'back' ? -28 : top ? 28 : 0}>{screen}</Enter>
          </View>
        </SafeAreaView>
        {!wide && profile ? (
          <SafeAreaView edges={['bottom']} style={{ backgroundColor: theme.surf, borderTopWidth: 1, borderTopColor: theme.line }}>
            <View style={{ flexDirection: 'row', paddingHorizontal: 4 }}>{TABS.map(x => tabButton(x, false))}</View>
          </SafeAreaView>
        ) : null}
        {profile ? <Drawer open={menu} onClose={() => setMenu(false)} tab={tab} onSwitch={() => { setMenu(false); setMode('choose'); }} go={it => { if (it.route) { const h = HOME_TAB[it.route.name]; if (h) setTabState(h); setStack([it.route]); } else if (it.tab) nav.setTab(it.tab, it.trainSub); }} /> : null}
      </NavCtx.Provider>
    </ThemeCtx.Provider>
  );
}

/** Entrada suave de cada tela: as abas aparecem com um fade curto; telas empilhadas deslizam da direita. */
function Enter({ children, from }: { children: React.ReactNode; from: number }) {
  const push = from !== 0;
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => { Animated.timing(v, { toValue: 1, duration: push ? 240 : 170, easing: Easing.out(Easing.cubic), useNativeDriver: Platform.OS !== 'web' }).start(); }, []);
  return (
    <Animated.View style={{ flex: 1, opacity: v, transform: [{ translateX: v.interpolate({ inputRange: [0, 1], outputRange: [from, 0] }) }] }}>
      {children}
    </Animated.View>
  );
}

/** Cores do Xequinho para a área dos pais no link só das crianças (mesmo layout, sem o verde do app adulto). */
const XEQ_THEME: Theme = { ...LIGHT, bg: '#e9f5ff', surf: '#ffffff', surf2: '#d9eaf7', line: '#c9dcec', ink: '#26324d', mute: '#55627e', accent: '#2f6fb0', primary: '#ffc93c', primaryInk: '#26324d', primaryEdge: '#d9a21f' };

export default function App() {
  const [loaded] = useFonts({
    YoungSerif_400Regular, Fredoka_500Medium, Fredoka_600SemiBold, Fredoka_700Bold,
    Archivo_400Regular, Archivo_500Medium, Archivo_600SemiBold, Archivo_700Bold,
    'ArchivoX-Bold': require('./assets/fonts/ArchivoX-Bold.ttf'),
    'ArchivoX-SemiBold': require('./assets/fonts/ArchivoX-SemiBold.ttf'),
    'ArchivoX-Black': require('./assets/fonts/ArchivoX-Black.ttf'),
  });
  // Na web, espera as fontes (no máximo 4 s) para não aparecer letra trocada; a tela de abertura cobre a espera.
  const [late, setLate] = useState(false);
  useEffect(() => { const id = setTimeout(() => setLate(true), 4000); return () => clearTimeout(id); }, []);
  if (!loaded && !(Platform.OS === 'web' && late)) return <View style={{ flex: 1, backgroundColor: DARK.bg }} />;
  return (
    <SafeAreaProvider>
      <StoreProvider><Shell /></StoreProvider>
    </SafeAreaProvider>
  );
}
