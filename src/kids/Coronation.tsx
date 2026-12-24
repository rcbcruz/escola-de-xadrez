// A Festa da Coroação: o fim da trilha. O reino inteiro comemora, a coroa desce do céu
// e o Pepe vira rainha (a promoção do peão), graças à criança. Enquanto o Lorde Bagunça não perder, ele aparece no fim e
// desafia a criança: é o gancho para a escolha do campeão e a Liga.
import React, { useEffect, useRef, useState } from 'react';
import { Animated, Easing, Platform, Text, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Circle, Defs, LinearGradient, Path, Rect, Stop } from 'react-native-svg';
import { botById } from './arena';
import type { Kind } from './engine';
import { Faisca, Twinkle } from './Faisca';
import { useCalm } from './motion';
import { Robot, RobotArt } from './Robot';
import { sfx } from './sfx';
import { stageH, Wind } from './Story';
import { partyTale } from './tale';
import { DialogBar, KF, KidPiece, speak } from './ui';

const ND = Platform.OS !== 'web';
const I = '#26324d';
const LORDE = botById('bagunca');
const CROWN = 'M6 34 L10 10 L22 24 L32 4 L42 24 L54 10 L58 34 Q32 42 6 34 Z';

function Hall({ w, h }: { w: number; h: number }) {
  return (
    <Svg width={w} height={h} style={{ position: 'absolute' }}>
      <Defs>
        <LinearGradient id="festa" x1="0" y1="0" x2="0" y2="1"><Stop offset="0" stopColor="#ffb3c7" /><Stop offset="1" stopColor="#ffe3a3" /></LinearGradient>
      </Defs>
      <Rect x={0} y={0} width={w} height={h} fill="url(#festa)" />
      {/* Castelo ao fundo */}
      <Path d={`M${w * 0.08} ${h * 0.62} V${h * 0.22} H${w * 0.2} V${h * 0.3} H${w * 0.32} V${h * 0.12} H${w * 0.44} V${h * 0.3} H${w * 0.56} V${h * 0.12} H${w * 0.68} V${h * 0.3} H${w * 0.8} V${h * 0.22} H${w * 0.92} V${h * 0.62} Z`} fill="#f7d1ff" stroke={I} strokeWidth={4} strokeLinejoin="round" />
      {[0.38, 0.62].map(x => <Path key={x} d={`M${w * x} ${h * 0.12} V${h * 0.02} L${w * x + 18} ${h * 0.05} L${w * x} ${h * 0.08}`} fill="#ff6b6b" stroke={I} strokeWidth={3} strokeLinejoin="round" />)}
      <Rect x={w * 0.43} y={h * 0.36} width={w * 0.14} height={h * 0.26} rx={w * 0.07} fill="#9b7fe0" stroke={I} strokeWidth={4} />
      {/* Bandeirinhas */}
      <Path d={`M0 ${h * 0.05} Q${w / 2} ${h * 0.16} ${w} ${h * 0.05}`} stroke={I} strokeWidth={2} fill="none" />
      {Array.from({ length: 9 }, (_, i) => { const x = (i + 0.5) * (w / 9); const y = h * 0.05 + Math.sin((x / w) * Math.PI) * h * 0.11 * 0.55; return <Path key={i} d={`M${x - 9} ${y} L${x + 9} ${y} L${x} ${y + 16} Z`} fill={['#ff6b6b', '#ffc93c', '#5cb86a', '#7cc8ff', '#9b7fe0'][i % 5]} stroke={I} strokeWidth={2} strokeLinejoin="round" />; })}
      {/* Chão e tapete vermelho */}
      <Rect x={0} y={h * 0.62} width={w} height={h * 0.38} fill="#fff4dc" stroke={I} strokeWidth={4} />
      <Path d={`M${w * 0.4} ${h * 0.62} H${w * 0.6} L${w * 0.72} ${h} H${w * 0.28} Z`} fill="#ff6b6b" stroke={I} strokeWidth={4} strokeLinejoin="round" />
      <Path d={`M${w * 0.42} ${h * 0.66} H${w * 0.58} M${w * 0.4} ${h * 0.94} H${w * 0.6}`} stroke="#ffc93c" strokeWidth={4} strokeDasharray="6 8" />
    </Svg>
  );
}

export default function Coronation({ name, voice, next, onDone }: { name: string; voice: boolean; /** Botão depois do desafio do Lorde (sem ele, o Lorde já perdeu). */ next?: string; onDone: (/** Aceitou o desafio (e não "Pular"). */ on: boolean) => void }) {
  const { width, height } = useWindowDimensions();
  const ins = useSafeAreaInsets();
  const calm = useCalm();
  const W = Math.min(width, 560), H = stageH(height);
  const [i, setI] = useState(0);
  const steps = partyTale(name, next);
  const st = steps[i];
  const crown = useRef(new Animated.Value(0)).current;
  const flash = useRef(new Animated.Value(0)).current;
  const cap = useRef(new Animated.Value(0)).current;
  const dark = useRef(new Animated.Value(0)).current;
  const guest = useRef(new Animated.Value(0)).current; // o vento e, depois, o Lorde entrando
  const [queen, setQueen] = useState(false);
  useEffect(() => {
    if (calm) cap.setValue(1); else { cap.setValue(0); Animated.timing(cap, { toValue: 1, duration: 380, easing: Easing.out(Easing.back(1.6)), useNativeDriver: ND }).start(); }
    if (voice) speak(st.text);
    if (i === 0) sfx('win');
    if (i === 2) {
      sfx('magic');
      if (calm) { setQueen(true); sfx('promo'); return; }
      crown.setValue(0); flash.setValue(0);
      // Um clarão só, macio (nada pisca).
      Animated.sequence([
        Animated.timing(crown, { toValue: 1, duration: 1100, easing: Easing.bounce, useNativeDriver: ND }),
        Animated.timing(flash, { toValue: 0.8, duration: 240, useNativeDriver: ND }),
      ]).start(() => { setQueen(true); sfx('promo'); Animated.timing(flash, { toValue: 0, duration: 500, useNativeDriver: ND }).start(); });
    }
    if (i === 3) sfx('win');
    if (i < 4) return;
    sfx(i === 4 ? 'whoosh' : 'thunder');
    if (calm) { dark.setValue(1); guest.setValue(1); return; }
    guest.setValue(0);
    Animated.parallel([
      Animated.timing(dark, { toValue: 1, duration: 700, useNativeDriver: ND }),
      Animated.timing(guest, { toValue: 1, duration: i === 4 ? 1400 : 600, easing: Easing.out(Easing.cubic), useNativeDriver: ND }),
    ]).start();
  }, [i]);
  const ps = Math.min(W / 6.5, 70), big = Math.min(W * 0.34, 160);
  // Quando o Lorde chega, a turma leva um susto e logo se anima para o desafio.
  const mood = i === 4 ? 'surpreso' : i === 5 ? 'animado' : 'vitoria'; const wind = Math.min(W * 0.5, H * 0.5), lorde = Math.min(W * 0.44, H * 0.44);
  const left: Kind[] = ['r', 'b', 'n'], right: Kind[] = ['q', 'k'];
  return (
    <View style={{ flex: 1, backgroundColor: '#ffe3a3' }}>
      <View style={{ width: '100%', maxWidth: 560, alignSelf: 'center', flex: 1, paddingTop: ins.top }}>
        <View style={{ width: W, height: H, alignSelf: 'center', overflow: 'hidden', borderBottomLeftRadius: 28, borderBottomRightRadius: 28, borderBottomWidth: 4, borderColor: I }}>
          <Hall w={W} h={H} />
          <Animated.View pointerEvents="none" style={{ position: 'absolute', left: 0, top: 0, right: 0, bottom: 0, backgroundColor: '#2b2547', opacity: dark.interpolate({ inputRange: [0, 1], outputRange: [0, 0.55] }) }} />
          {/* Uvinhas na arquibancada (os dois do meio se escondem do Lorde) */}
          <View style={{ position: 'absolute', left: 0, right: 0, top: H * 0.46, flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: W * 0.02 }}>
            {(['p', 'p', 'r', 'n'] as Kind[]).map((k, n) => <View key={n} style={{ opacity: i === 5 && n % 3 ? 0 : 1 }}><KidPiece kind={k} color="b" size={ps * 0.7} mood={i > 3 ? 'surpreso' : 'vitoria'} still={calm} /></View>)}
          </View>
          {/* A turma nos dois lados do tapete */}
          <View style={{ position: 'absolute', left: W * 0.01, top: H * 0.64, flexDirection: 'row' }}>
            {left.map((k, n) => <View key={k} style={{ marginTop: n * 10 }}><KidPiece kind={k} size={ps} mood={mood} /></View>)}
          </View>
          <View style={{ position: 'absolute', right: W * 0.01, top: H * 0.64, flexDirection: 'row' }}>
            {right.map((k, n) => <View key={k} style={{ marginTop: (1 - n) * 10 }}><KidPiece kind={k} size={ps} mood={mood} /></View>)}
          </View>
          {/* Pepe no meio, depois rainha */}
          <View style={{ position: 'absolute', left: W / 2 - big / 2, top: H - big - 6, alignItems: 'center' }}>
            <KidPiece kind={queen ? 'q' : 'p'} size={big} mood={i === 1 ? 'animado' : mood} tickle />
          </View>
          {i === 2 && !queen ? (
            <Animated.View pointerEvents="none" style={{ position: 'absolute', left: W / 2 - big * 0.28, top: 0, transform: [{ translateY: crown.interpolate({ inputRange: [0, 1], outputRange: [-big * 0.6, H - big - 6 - big * 0.18] }) }] }}>
              <Svg width={big * 0.56} height={big * 0.4} viewBox="0 0 64 44"><Path d={CROWN} fill="#ffc93c" stroke={I} strokeWidth={4} strokeLinejoin="round" /><Circle cx={32} cy={28} r={4} fill="#ff6b6b" stroke={I} strokeWidth={2} /></Svg>
            </Animated.View>
          ) : null}
          {i === 2 || i === 3 ? [[0.2, 0.3], [0.78, 0.26], [0.5, 0.18], [0.12, 0.55], [0.88, 0.5]].map(([x, y], n) => (
            <View key={n} pointerEvents="none" style={{ position: 'absolute', left: W * x, top: H * y }}><Twinkle size={20 + (n % 2) * 8} delay={n * 200} color={n % 2 ? '#ffffff' : '#ffe38a'} /></View>
          )) : null}
          {i === 3 ? <View pointerEvents="none" style={{ position: 'absolute', right: W * 0.06, top: H * 0.2 }}><Faisca size={Math.min(W * 0.2, 86)} /></View> : null}
          {/* O gancho: o vento volta com a nuvem escura, e o Lorde Bagunça desafia. */}
          {i === 4 ? (
            <Animated.View pointerEvents="none" style={{ position: 'absolute', left: (W - wind) / 2, top: H * 0.12, transform: [{ translateX: guest.interpolate({ inputRange: [0, 1], outputRange: [-W, 0] }) }, { translateY: guest.interpolate({ inputRange: [0, 0.4, 0.75, 1], outputRange: [0, -14, 8, 0] }) }] }}><Wind size={wind} /></Animated.View>
          ) : null}
          {i === 5 ? <>
            <View pointerEvents="none" style={{ position: 'absolute', left: W * 0.02, top: H * 0.03 }}><Wind size={wind * 0.5} /></View>
            <Animated.View pointerEvents="none" style={{ position: 'absolute', left: (W - lorde) / 2, top: H * 0.13, opacity: guest, transform: [{ scale: guest.interpolate({ inputRange: [0, 1], outputRange: [0.6, 1] }) }] }}><Robot color={LORDE.color} look={LORDE.look} size={lorde} mood="bravo" /></Animated.View>
          </> : null}
          <Animated.View pointerEvents="none" style={{ position: 'absolute', left: 0, top: 0, right: 0, bottom: 0, backgroundColor: '#ffffff', opacity: flash }} />
        </View>
        <View style={{ flex: 1, padding: 18, gap: 14, justifyContent: 'center', paddingBottom: ins.bottom + 18 }}>
          <Animated.View style={{ opacity: cap, transform: [{ translateY: cap.interpolate({ inputRange: [0, 1], outputRange: [14, 0] }) }], backgroundColor: '#ffffff', borderRadius: 22, borderWidth: 3, borderColor: I, padding: 16, flexDirection: 'row', gap: 12, alignItems: 'center' }}>
            {st.who === 'faisca' ? <Faisca size={50} /> : st.who === 'vento' ? <Wind size={58} /> : st.who === 'lorde' ? <RobotArt color={LORDE.color} look={LORDE.look} size={62} mood="bravo" /> : <Svg width={46} height={34} viewBox="0 0 64 44"><Path d={CROWN} fill="#ffc93c" stroke={I} strokeWidth={4} strokeLinejoin="round" /></Svg>}
            <Text style={{ flex: 1, fontFamily: KF.semi, fontSize: 19, lineHeight: 25, color: I }}>{st.text}</Text>
          </Animated.View>
          <DialogBar dark i={i} n={steps.length} cta={st.cta} onNext={() => (i + 1 >= steps.length ? onDone(!!next) : setI(i + 1))} onSkip={() => onDone(false)} />
        </View>
      </View>
    </View>
  );
}
