import { SchibstedGrotesk_400Regular } from '@expo-google-fonts/schibsted-grotesk/400Regular';
import { SchibstedGrotesk_500Medium } from '@expo-google-fonts/schibsted-grotesk/500Medium';
import { SchibstedGrotesk_600SemiBold } from '@expo-google-fonts/schibsted-grotesk/600SemiBold';
import { SchibstedGrotesk_700Bold } from '@expo-google-fonts/schibsted-grotesk/700Bold';
import { Unbounded_500Medium } from '@expo-google-fonts/unbounded/500Medium';
import { Unbounded_700Bold } from '@expo-google-fonts/unbounded/700Bold';
import { useFonts } from 'expo-font';
import { StatusBar } from 'expo-status-bar';
import React, { useMemo, useState } from 'react';
import { ActivityIndicator, Platform, Pressable, Text, useColorScheme, useWindowDimensions, View } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import Svg, { Circle, Path, Rect } from 'react-native-svg';
import EngineHost from './src/chess/EngineHost';
import { CoachAvatar } from './src/components/Coach';
import { NavCtx, Route, TabKey } from './src/nav';
import GamesScreen from './src/screens/GamesScreen';
import LessonScreen from './src/screens/LessonScreen';
import OpeningsScreen from './src/screens/OpeningsScreen';
import PlayScreen from './src/screens/PlayScreen';
import ProfileScreen from './src/screens/ProfileScreen';
import ProgressScreen from './src/screens/ProgressScreen';
import TestScreen from './src/screens/TestScreen';
import ReviewScreen from './src/screens/ReviewScreen';
import SummaryScreen from './src/screens/SummaryScreen';
import TrainScreen from './src/screens/TrainScreen';
import { StoreProvider, useStore } from './src/store';
import { DARK, F, LIGHT, ThemeCtx } from './src/theme';

const TABS: { key: TabKey; label: string; icon: (c: string) => React.ReactNode }[] = [
  { key: 'games', label: 'Revisar', icon: c => <Svg width={24} height={24} viewBox="0 0 24 24" fill="none"><Rect x={3} y={3} width={18} height={18} rx={3} stroke={c} strokeWidth={1.8} /><Path d="M3 9h6V3M15 21v-6h6M9 15h6V9" stroke={c} strokeWidth={1.8} /></Svg> },
  { key: 'play', label: 'Jogar', icon: c => <Svg width={24} height={24} viewBox="0 0 24 24" fill="none"><Path d="M9 20h6M8 17h8l-1-5 2-3c0-3-2-5-5-5S7 6 7 9l2 3z" stroke={c} strokeWidth={1.8} strokeLinejoin="round" /><Circle cx={12} cy={8.5} r={1.4} fill={c} /></Svg> },
  { key: 'openings', label: 'Aberturas', icon: c => <Svg width={24} height={24} viewBox="0 0 24 24" fill="none"><Path d="M12 6.5C9.7 4.7 6.6 4.3 4 4.8v13.4c2.6-.5 5.7-.1 8 1.7 2.3-1.8 5.4-2.2 8-1.7V4.8c-2.6-.5-5.7-.1-8 1.7zM12 6.5v13.4" stroke={c} strokeWidth={1.8} strokeLinejoin="round" /></Svg> },
  { key: 'train', label: 'Treinar', icon: c => <Svg width={24} height={24} viewBox="0 0 24 24" fill="none"><Circle cx={12} cy={12} r={9} stroke={c} strokeWidth={1.8} /><Circle cx={12} cy={12} r={5} stroke={c} strokeWidth={1.8} /><Circle cx={12} cy={12} r={1.6} fill={c} /></Svg> },
  { key: 'progress', label: 'Progresso', icon: c => <Svg width={24} height={24} viewBox="0 0 24 24" fill="none"><Path d="M4 19h16M6 15l4-4 3 3 5-6" stroke={c} strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" /><Circle cx={18} cy={8} r={1.6} fill={c} /></Svg> },
];

function Shell() {
  const { ready, settings } = useStore();
  const sys = useColorScheme();
  const theme = settings.theme === 'light' || (settings.theme === 'system' && sys === 'light') ? LIGHT : DARK;
  const { width, height } = useWindowDimensions();
  const wide = width >= 900;
  const [tab, setTabState] = useState<TabKey>('games');
  const [stack, setStack] = useState<Route[]>([]);
  const sideW = wide ? 220 : 0;
  const nav = useMemo(() => ({
    tab, setTab: (k: TabKey) => { setTabState(k); setStack([]); },
    stack, push: (r: Route) => setStack(s => [...s, r]), pop: () => setStack(s => s.slice(0, -1)), replace: (r: Route) => setStack(s => [...s.slice(0, -1), r]),
    wide, width: width - sideW, height,
  }), [tab, stack, wide, width, height]);

  const top = stack[stack.length - 1];
  let screen: React.ReactNode;
  if (!ready) screen = <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}><ActivityIndicator color={theme.primary} /></View>;
  else if (top?.name === 'summary') screen = <SummaryScreen key={top.id} id={top.id} />;
  else if (top?.name === 'review') screen = <ReviewScreen key={top.id + (top.ply ?? '') + (top.onlyMine ? 'm' : '')} id={top.id} ply={top.ply} onlyMine={top.onlyMine} />;
  else if (top?.name === 'lesson') screen = <LessonScreen key={top.id + (top.ply ?? '')} id={top.id} mode={top.mode} ply={top.ply} />;
  else if (top?.name === 'test') screen = <TestScreen key={String(top.lessonId)} lessonId={top.lessonId ?? null} />;
  else if (top?.name === 'settings') screen = <ProfileScreen />;
  else screen = tab === 'games' ? <GamesScreen /> : tab === 'play' ? <PlayScreen /> : tab === 'openings' ? <OpeningsScreen /> : tab === 'train' ? <TrainScreen /> : <ProgressScreen />;

  const tabButton = (x: (typeof TABS)[number], vertical: boolean) => {
    const on = tab === x.key; const c = on ? theme.ink : theme.mute;
    return (
      <Pressable key={x.key} accessibilityRole="tab" accessibilityState={{ selected: on }} onPress={() => nav.setTab(x.key)}
        style={vertical
          ? { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 48, paddingHorizontal: 14, borderRadius: 12, backgroundColor: on ? theme.surf2 : 'transparent' }
          : { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 2, minHeight: 52 }}>
        {x.icon(on ? theme.primary : c)}
        <Text style={{ fontFamily: on ? F.bold : F.semi, fontSize: vertical ? 15 : 11, color: c }}>{x.label}</Text>
      </Pressable>
    );
  };

  return (
    <ThemeCtx.Provider value={theme}>
      <NavCtx.Provider value={nav}>
        <StatusBar style={theme.dark ? 'light' : 'dark'} />
        <EngineHost />
        <SafeAreaView edges={['top', 'left', 'right']} style={{ flex: 1, backgroundColor: theme.bg, flexDirection: wide ? 'row' : 'column' }}>
          {wide ? (
            <View style={{ width: sideW, borderRightWidth: 1, borderRightColor: theme.line, padding: 14, gap: 4 }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 12, paddingHorizontal: 6, marginBottom: 8 }}>
                <CoachAvatar size={36} />
                <Text style={{ fontFamily: F.display, fontSize: 15, color: theme.ink, lineHeight: 18 }}>Escola de{'\n'}xadrez</Text>
              </View>
              {TABS.map(x => tabButton(x, true))}
            </View>
          ) : null}
          <View style={{ flex: 1 }}>{screen}</View>
        </SafeAreaView>
        {!wide ? (
          <SafeAreaView edges={['bottom']} style={{ backgroundColor: theme.surf, borderTopWidth: 1, borderTopColor: theme.line }}>
            <View style={{ flexDirection: 'row', paddingHorizontal: 6 }}>{TABS.map(x => tabButton(x, false))}</View>
          </SafeAreaView>
        ) : null}
      </NavCtx.Provider>
    </ThemeCtx.Provider>
  );
}

export default function App() {
  const [loaded] = useFonts({ Unbounded_500Medium, Unbounded_700Bold, SchibstedGrotesk_400Regular, SchibstedGrotesk_500Medium, SchibstedGrotesk_600SemiBold, SchibstedGrotesk_700Bold });
  if (!loaded && Platform.OS !== 'web') return <View style={{ flex: 1, backgroundColor: DARK.bg }} />;
  return (
    <SafeAreaProvider>
      <StoreProvider><Shell /></StoreProvider>
    </SafeAreaProvider>
  );
}
