// Pecinhas usadas por várias telas do Xequinho: pergunta para o adulto, bolinhas das fases, entrada com pulinho e confete.
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Animated, Easing, Platform, Text, useWindowDimensions, View } from 'react-native';
import { K, KBtn, KF } from '../ui';

// Errou, a pergunta fecha por um minuto: não dá para testar os botões até acertar.
const LOCK_MS = 60000; let lockedUntil = 0;

export function ParentGate({ onPass, onCancel, title = 'Pergunta para um adulto' }: { onPass: () => void; onCancel: () => void; title?: string }) {
  const [locked, setLocked] = useState(() => Date.now() < lockedUntil);
  useEffect(() => { if (!locked) return; const id = setTimeout(() => setLocked(false), lockedUntil - Date.now()); return () => clearTimeout(id); }, [locked]);
  const q = useMemo(() => { const a = 6 + Math.floor(Math.random() * 4), b = 6 + Math.floor(Math.random() * 4); const r = a * b; const opts = [r, r + a, r - b, r + 10].sort(() => Math.random() - 0.5); return { a, b, r, opts }; }, [locked]);
  return (
    <View style={{ position: 'absolute', left: 0, top: 0, right: 0, bottom: 0, backgroundColor: 'rgba(10,30,20,0.6)', alignItems: 'center', justifyContent: 'center', padding: 24, zIndex: 80 }}>
      <View style={{ backgroundColor: K.card, borderRadius: 24, padding: 22, width: '100%', maxWidth: 380, gap: 14 }}>
        <Text style={{ fontFamily: KF.title, fontSize: 22, color: K.ink }}>{title}</Text>
        {locked ? <Text style={{ fontFamily: KF.semi, fontSize: 17, color: '#d9473f' }}>Não é esse. A pergunta fechou por 1 minuto. Chame um adulto!</Text> : <>
          <Text style={{ fontFamily: KF.med, fontSize: 17, color: K.mute }}>Para continuar, um adulto precisa responder: quanto é {q.a} × {q.b}?</Text>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
            {q.opts.map(o => <KBtn key={o} small kind="white" title={String(o)} style={{ flexBasis: '45%', flexGrow: 1 }} onPress={() => { if (o === q.r) { onPass(); return; } lockedUntil = Date.now() + LOCK_MS; setLocked(true); }} />)}
          </View>
        </>}
        <KBtn small kind="green" title="Voltar a jogar" onPress={onCancel} />
      </View>
    </View>
  );
}

/** Fases do mundo: uma bolinha por fase, a da vez maior (sem precisar ler "Fase 1 de 3"). */
export function PhaseDots({ n, i, color }: { n: number; i: number; color: string }) {
  return (
    <View accessibilityLabel={`Fase ${i + 1} de ${n}`} style={{ flexDirection: 'row', justifyContent: 'center', gap: 8 }}>
      {Array.from({ length: n }, (_, k) => <View key={k} style={{ width: k === i ? 26 : 16, height: 16, borderRadius: 8, borderWidth: 3, borderColor: K.ink, backgroundColor: k < i ? '#5cb86a' : k === i ? color : '#ffffff' }} />)}
    </View>
  );
}

/** Aparece com um pulinho. */
export function Pop({ children, delay = 0 }: { children: React.ReactNode; delay?: number }) {
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => { Animated.timing(v, { toValue: 1, duration: 420, delay, easing: Easing.out(Easing.back(2)), useNativeDriver: false }).start(); }, []);
  return <Animated.View style={{ opacity: v, transform: [{ scale: v.interpolate({ inputRange: [0, 1], outputRange: [0.4, 1] }) }] }}>{children}</Animated.View>;
}

/** Chuva de confete na vitória. */
export function Confetti() {
  const { width, height } = useWindowDimensions();
  const bits = useMemo(() => Array.from({ length: 36 }, (_, i) => ({ x: Math.random() * width, d: 1600 + Math.random() * 1400, delay: Math.random() * 500, c: [K.yellow, K.bad, K.ok, K.sky, K.uva, '#ff9a3d'][i % 6], r: Math.random() * 720 - 360, w: 8 + Math.random() * 8, drift: Math.random() * 80 - 40 })), [width]);
  return (
    <View pointerEvents="none" style={{ position: 'absolute', left: 0, top: 0, right: 0, bottom: 0, zIndex: 50 }}>
      {bits.map((b, i) => <Bit key={i} b={b} h={height} />)}
    </View>
  );
}
function Bit({ b, h }: { b: { x: number; d: number; delay: number; c: string; r: number; w: number; drift: number }; h: number }) {
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => { Animated.timing(v, { toValue: 1, duration: b.d, delay: b.delay, easing: Easing.in(Easing.quad), useNativeDriver: Platform.OS !== 'web' }).start(); }, []);
  return <Animated.View style={{ position: 'absolute', left: b.x, top: -20, width: b.w, height: b.w * 1.4, borderRadius: 3, backgroundColor: b.c, borderWidth: 1.5, borderColor: K.ink, transform: [{ translateY: v.interpolate({ inputRange: [0, 1], outputRange: [0, h + 40] }) }, { translateX: v.interpolate({ inputRange: [0, 1], outputRange: [0, b.drift] }) }, { rotate: v.interpolate({ inputRange: [0, 1], outputRange: ['0deg', `${b.r}deg`] }) }] }} />;
}
