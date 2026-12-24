import { Archivo_400Regular } from '@expo-google-fonts/archivo/400Regular';
import { Archivo_500Medium } from '@expo-google-fonts/archivo/500Medium';
import { Archivo_600SemiBold } from '@expo-google-fonts/archivo/600SemiBold';
import { Archivo_700Bold } from '@expo-google-fonts/archivo/700Bold';
import { Fredoka_500Medium } from '@expo-google-fonts/fredoka/500Medium';
import { Fredoka_600SemiBold } from '@expo-google-fonts/fredoka/600SemiBold';
import { Fredoka_700Bold } from '@expo-google-fonts/fredoka/700Bold';
import { YoungSerif_400Regular } from '@expo-google-fonts/young-serif/400Regular';
import { useFonts } from 'expo-font';
import React, { lazy, Suspense, useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, Platform, useColorScheme, useWindowDimensions, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { countOpen } from './src/analytics';
import EngineHost from './src/chess/EngineHost';
import Crash from './src/components/Crash';
import KidsApp from './src/kids/KidsApp';
import { KIDS_ONLY } from './src/kidsOnly';
import { Nav, NavCtx } from './src/nav';
import ChooserScreen from './src/screens/ChooserScreen';
import ParentsScreen from './src/screens/ParentsScreen';
import PrivacyScreen from './src/screens/PrivacyScreen';
import WhyChessScreen from './src/screens/WhyChessScreen';
import { StoreProvider, useStore } from './src/store';
import { DARK, LIGHT, Theme, ThemeCtx } from './src/theme';

/** O app adulto fica num arquivo separado: quem abre o Xequinho não espera por ele. */
const AdultApp = lazy(() => import('./src/AdultApp'));

type Mode = 'choose' | 'adult' | 'adultParents' | 'parents' | 'why' | 'privacy' | { kid: string };
function Shell() {
  const { ready, settings, getJSON } = useStore();
  // Quem está usando: a tela de escolha (ao abrir o app), o adulto ou uma criança (modo Kids).
  const [mode, setMode] = useState<Mode>('choose');
  // Tira a tela de abertura animada (index.html) quando o app está pronto.
  useEffect(() => { if (ready && Platform.OS === 'web') (window as any).__hideSplash?.(); }, [ready]);
  useEffect(() => { countOpen(KIDS_ONLY); }, []);
  // Pede ao navegador para não apagar o progresso quando faltar espaço (onde ele deixa pedir).
  useEffect(() => { if (ready && Platform.OS === 'web' && getJSON<unknown[]>('kids', []).length) (navigator as any).storage?.persist?.().catch?.(() => {}); }, [ready]);
  const sys = useColorScheme();
  const theme = settings.theme === 'light' || (settings.theme === 'system' && sys === 'light') ? LIGHT : DARK;
  const { width, height } = useWindowDimensions();
  const home = () => setMode('choose');
  /** Navegação da Área dos pais no link só das crianças: uma tela só, e o voltar leva para "Quem vai jogar?". */
  const nav = useMemo<Nav>(() => ({ tab: 'plan', setTab: () => {}, sub: null, setSub: () => {}, stack: [], push: () => {}, replace: () => {}, pop: home, wide: width >= 900, width, height, switchProfile: home }), [width, height]);
  const wait = <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}><ActivityIndicator color={theme.primary} /></View>;

  let screen: React.ReactNode;
  if (!ready) screen = wait;
  else if (mode === 'choose') screen = <ChooserScreen onAdult={() => setMode('adult')} onKid={id => setMode({ kid: id })} onParents={() => setMode(KIDS_ONLY ? 'parents' : 'adultParents')} onWhy={() => setMode('why')} onPrivacy={() => setMode('privacy')} />;
  else if (mode === 'adult' || mode === 'adultParents') screen = <Suspense fallback={wait}><AdultApp parents={mode === 'adultParents'} onSwitch={home} /></Suspense>;
  else if (mode === 'why' || mode === 'privacy' || mode === 'parents') screen = <ThemeCtx.Provider value={XEQ_THEME}><View style={{ flex: 1, backgroundColor: XEQ_THEME.bg }}>{mode === 'why' ? <WhyChessScreen onBack={home} backText="Voltar" /> : mode === 'privacy' ? <PrivacyScreen onBack={home} backText="Voltar" /> : <ParentsScreen />}</View></ThemeCtx.Provider>;
  else screen = <KidsApp kidId={mode.kid} onExit={home} />;
  const key = typeof mode === 'object' ? 'kid' : mode;
  return (
    <ThemeCtx.Provider value={theme}>
      <NavCtx.Provider value={nav}>
        <View style={{ flex: 1, backgroundColor: theme.bg }}>
          <Crash key={key} where={key} kids={KIDS_ONLY || key === 'kid'} onHome={home}>{screen}</Crash>
        </View>
        <EngineHost />
      </NavCtx.Provider>
    </ThemeCtx.Provider>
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
