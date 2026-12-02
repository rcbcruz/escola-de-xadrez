// A historinha de abertura do Xequinho: a caixa mágica no sótão, as peças que acordam,
// o Vento Bagunça que embaralha tudo e o convite do Pepe para a Festa da Coroação.
import React, { useEffect, useRef, useState } from 'react';
import { Animated, Easing, Platform, Pressable, Text, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Circle, Defs, Ellipse, G, LinearGradient, Path, RadialGradient, Rect, Stop } from 'react-native-svg';
import type { Kind } from './engine';
import { Faisca, Twinkle } from './Faisca';
import { sfx } from './sfx';
import { K, KBtn, KF, KidPiece, speak } from './ui';

const ND = Platform.OS !== 'web';
const INK = '#26324d';
const CAST: Kind[] = ['r', 'n', 'b', 'q', 'k', 'p'];

type Step = { who: 'narrador' | 'pepe' | 'faisca'; text: string; cta: string };

/** Caixa de madeira com faixas douradas; a tampa é desenhada à parte para abrir. */
const BoxBody = ({ w }: { w: number }) => (
  <Svg width={w} height={w * 0.62} viewBox="0 0 220 136">
    <Rect x={8} y={10} width={204} height={118} rx={14} fill="#b5733f" stroke={INK} strokeWidth={5} />
    <Path d="M14 40 H206 M14 76 H206 M14 108 H206" stroke="#94592c" strokeWidth={3} />
    <Rect x={40} y={10} width={18} height={118} fill="#ffc93c" stroke={INK} strokeWidth={4} />
    <Rect x={162} y={10} width={18} height={118} fill="#ffc93c" stroke={INK} strokeWidth={4} />
    <Rect x={94} y={4} width={32} height={34} rx={8} fill="#ffc93c" stroke={INK} strokeWidth={4} />
    <Circle cx={110} cy={20} r={5} fill={INK} /><Rect x={108} y={20} width={4} height={10} rx={2} fill={INK} />
  </Svg>
);
const BoxLid = ({ w }: { w: number }) => (
  <Svg width={w} height={w * 0.3} viewBox="0 0 220 66">
    <Path d="M8 60 Q8 6 110 6 Q212 6 212 60 Z" fill="#c98a52" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
    <Path d="M40 60 Q42 16 49 12 L58 12 Q52 18 58 60 Z" fill="#ffc93c" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
    <Path d="M162 60 Q168 18 162 12 L171 12 Q178 16 180 60 Z" fill="#ffc93c" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
    <Path d="M30 30 Q110 14 190 30" stroke="#e0a874" strokeWidth={4} fill="none" strokeLinecap="round" />
  </Svg>
);

/** O Vento Bagunça: uma nuvem travessa de bochechas cheias, soprando. */
const Wind = ({ size }: { size: number }) => (
  <Svg width={size} height={size * 0.7} viewBox="0 0 160 112">
    <Path d="M30 86 Q4 86 8 64 Q10 44 32 46 Q34 18 62 20 Q78 2 102 14 Q130 8 136 34 Q156 38 154 60 Q152 86 126 84 Z" fill="#dff3ff" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
    <Path d="M52 58 q6 -8 12 0" stroke={INK} strokeWidth={4.5} fill="none" strokeLinecap="round" />
    <Path d="M86 58 q6 -8 12 0" stroke={INK} strokeWidth={4.5} fill="none" strokeLinecap="round" />
    <Path d="M46 46 l12 4 M104 46 l-12 4" stroke={INK} strokeWidth={4} strokeLinecap="round" />
    <Ellipse cx={46} cy={70} rx={9} ry={6} fill="#ffb3c7" /><Ellipse cx={106} cy={70} rx={9} ry={6} fill="#ffb3c7" />
    <Circle cx={76} cy={74} r={6} fill={INK} />
    <Path d="M120 60 q10 -10 20 0 q10 10 18 0" stroke="#9fd8ff" strokeWidth={5} fill="none" strokeLinecap="round" />
  </Svg>
);

/** Cenário do sótão à noite: janela redonda com lua, chão de tábuas e poeirinha brilhando. */
function Attic({ w, h, light }: { w: number; h: number; light: Animated.Value }) {
  return (
    <View pointerEvents="none" style={{ position: 'absolute', left: 0, top: 0, width: w, height: h }}>
      <Svg width={w} height={h} style={{ position: 'absolute' }}>
        <Defs>
          <LinearGradient id="noite" x1="0" y1="0" x2="0" y2="1"><Stop offset="0" stopColor="#2a2560" /><Stop offset="1" stopColor="#5a4a92" /></LinearGradient>
        </Defs>
        <Rect x={0} y={0} width={w} height={h} fill="url(#noite)" />
        <Rect x={0} y={h * 0.74} width={w} height={h * 0.26} fill="#8a5a3a" />
        {Array.from({ length: 6 }, (_, i) => <Path key={i} d={`M0 ${h * 0.74 + i * h * 0.045} H${w}`} stroke="#6e4529" strokeWidth={2} />)}
        <Path d={`M0 ${h * 0.74} H${w}`} stroke={INK} strokeWidth={4} />
        <G transform={`translate(${w * 0.18} ${h * 0.2})`}>
          <Circle r={w * 0.12} fill="#3c3a85" stroke={INK} strokeWidth={5} />
          <Circle cx={w * 0.03} cy={-w * 0.02} r={w * 0.055} fill="#fff4dc" />
          <Circle cx={w * 0.055} cy={-w * 0.035} r={w * 0.05} fill="#3c3a85" />
          <Path d={`M${-w * 0.12} 0 H${w * 0.12} M0 ${-w * 0.12} V${w * 0.12}`} stroke={INK} strokeWidth={4} />
        </G>
      </Svg>
      {/* Luz quente que sai da caixa */}
      <Animated.View style={{ position: 'absolute', left: w / 2 - w * 0.45, top: h * 0.3, width: w * 0.9, height: w * 0.9, opacity: light }}>
        <Svg width="100%" height="100%" viewBox="0 0 100 100">
          <Defs><RadialGradient id="brilho" cx="50%" cy="50%" r="50%"><Stop offset="0" stopColor="#ffe38a" stopOpacity="0.85" /><Stop offset="1" stopColor="#ffe38a" stopOpacity="0" /></RadialGradient></Defs>
          <Circle cx={50} cy={50} r={50} fill="url(#brilho)" />
        </Svg>
      </Animated.View>
      {[[0.72, 0.16, 0], [0.86, 0.32, 500], [0.6, 0.08, 900], [0.38, 0.4, 300], [0.1, 0.5, 1200], [0.92, 0.6, 700]].map(([x, y, d], i) => (
        <View key={i} style={{ position: 'absolute', left: w * x, top: h * y }}><Twinkle size={12 + (i % 3) * 5} delay={d} color={i % 2 ? '#fff4dc' : '#ffe38a'} /></View>
      ))}
    </View>
  );
}

export default function Story({ name, voice, onDone }: { name: string; voice: boolean; onDone: () => void }) {
  const { width, height } = useWindowDimensions();
  const ins = useSafeAreaInsets();
  const W = Math.min(width, 560);
  const H = Math.min(height * 0.6, 520);
  const [i, setI] = useState(0);
  const steps: Step[] = [
    { who: 'narrador', text: 'Era uma vez uma caixa esquecida no sótão. Dizem que ela guarda um reino mágico...', cta: 'Toque na caixa!' },
    { who: 'narrador', text: 'Dentro dela morava um reino inteiro! Mas as peças estavam dormindo.', cta: 'Acordar as peças' },
    { who: 'pepe', text: `Oi, ${name}! Eu sou o Pepe. Este tabuleiro é o nosso reino mágico!`, cta: 'Próximo' },
    { who: 'narrador', text: 'De repente chegou o Vento Bagunça... Fuuuu! Ele embaralhou tudo, e ninguém lembra mais como andar!', cta: 'E agora?' },
    { who: 'faisca', text: 'Calma! Eu sou a Faísca. Vou te dar dicas pelo caminho. É só me chamar!', cta: 'Próximo' },
    { who: 'pepe', text: 'Você me ajuda a atravessar o reino até a Festa da Coroação? Lá eu viro rainha!', cta: 'Vamos!' },
  ];
  const st = steps[i];
  const shake = useRef(new Animated.Value(0)).current;
  const lid = useRef(new Animated.Value(0)).current;
  const light = useRef(new Animated.Value(0.25)).current;
  const pops = useRef(CAST.map(() => new Animated.Value(0))).current;
  const spin = useRef(new Animated.Value(0)).current;
  const wind = useRef(new Animated.Value(0)).current;
  const faisca = useRef(new Animated.Value(0)).current;
  const cap = useRef(new Animated.Value(0)).current;

  // A caixa respira de leve antes de abrir.
  useEffect(() => {
    const a = Animated.loop(Animated.sequence([
      Animated.timing(light, { toValue: 0.5, duration: 1200, useNativeDriver: ND }),
      Animated.timing(light, { toValue: 0.2, duration: 1200, useNativeDriver: ND }),
    ]));
    if (i === 0) a.start();
    return () => a.stop();
  }, [i]);
  useEffect(() => {
    cap.setValue(0); Animated.timing(cap, { toValue: 1, duration: 380, easing: Easing.out(Easing.back(1.6)), useNativeDriver: ND }).start();
    if (voice) speak(st.text);
    if (i === 1) {
      Animated.parallel([
        Animated.timing(lid, { toValue: 1, duration: 700, easing: Easing.out(Easing.back(1.8)), useNativeDriver: ND }),
        Animated.timing(light, { toValue: 1, duration: 600, useNativeDriver: ND }),
        Animated.stagger(140, pops.map(p => Animated.spring(p, { toValue: 1, speed: 10, bounciness: 14, useNativeDriver: ND }))),
      ]).start();
    }
    if (i === 3) {
      sfx('whoosh');
      wind.setValue(0); spin.setValue(0);
      Animated.parallel([
        Animated.timing(wind, { toValue: 1, duration: 2600, easing: Easing.inOut(Easing.quad), useNativeDriver: ND }),
        Animated.timing(spin, { toValue: 1, duration: 1600, easing: Easing.inOut(Easing.cubic), useNativeDriver: ND }),
      ]).start();
      setSpun(false); setTimeout(() => setSpun(true), 1700);
    }
    if (i === 4) { sfx('magic'); faisca.setValue(0); Animated.spring(faisca, { toValue: 1, speed: 6, bounciness: 10, useNativeDriver: ND }).start(); }
  }, [i]);

  const next = () => {
    if (i === 0) {
      sfx('open');
      Animated.sequence([0, 1, 2, 3].map(k => Animated.timing(shake, { toValue: k % 2 ? -1 : 1, duration: 70, useNativeDriver: ND })).concat([Animated.timing(shake, { toValue: 0, duration: 70, useNativeDriver: ND })])).start(() => setI(1));
      return;
    }
    if (i === 1) sfx('magic'); else sfx('pop');
    if (i + 1 >= steps.length) onDone(); else setI(i + 1);
  };

  const bw = Math.min(W * 0.62, 260);
  const ps = Math.min(W / 7.2, 66);
  const [spun, setSpun] = useState(false);
  const mood = i === 1 ? 'dormindo' : i === 3 ? (spun ? 'triste' : 'tonto') : 'animado';
  const boxTop = H * 0.74 - bw * 0.62 + 10;

  return (
    <View style={{ flex: 1, backgroundColor: '#2a2560' }}>
      <View style={{ width: '100%', maxWidth: 560, alignSelf: 'center', flex: 1, paddingTop: ins.top }}>
        <View style={{ width: W, height: H, alignSelf: 'center', overflow: 'hidden', borderBottomLeftRadius: 28, borderBottomRightRadius: 28 }}>
          <Attic w={W} h={H} light={light} />
          {/* Peças saindo da caixa */}
          {CAST.map((k, n) => {
            const x = (W - ps * CAST.length) / 2 + n * ps;
            const p = pops[n];
            const rot = spin.interpolate({ inputRange: [0, 1], outputRange: ['0deg', `${n % 2 ? -360 : 360}deg`] });
            return (
              <Animated.View key={k} style={{ position: 'absolute', left: x, top: boxTop - ps * 0.9, opacity: st.who === 'pepe' && k === 'p' ? 0 : p, transform: [{ translateY: p.interpolate({ inputRange: [0, 1], outputRange: [ps, 0] }) }, { scale: p }, { rotate: rot }] }}>
                <KidPiece kind={k} size={ps} mood={mood} still={i === 1} />
              </Animated.View>
            );
          })}
          {/* A caixa */}
          <Animated.View style={{ position: 'absolute', left: (W - bw) / 2, top: boxTop, transform: [{ rotate: shake.interpolate({ inputRange: [-1, 1], outputRange: ['-4deg', '4deg'] }) }] }}>
            <Pressable accessibilityLabel="Caixa mágica" disabled={i !== 0} onPress={next}>
              <Animated.View style={{ position: 'absolute', left: 0, top: -bw * 0.26, zIndex: 2, transform: [{ translateY: lid.interpolate({ inputRange: [0, 1], outputRange: [0, -bw * 0.28] }) }, { rotate: lid.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '-14deg'] }) }] }}>
                <BoxLid w={bw} />
              </Animated.View>
              <BoxBody w={bw} />
            </Pressable>
          </Animated.View>
          {/* Pepe à frente quando fala */}
          {st.who === 'pepe' ? (
            <View style={{ position: 'absolute', left: W * 0.06, bottom: H * 0.02 }}><KidPiece kind="p" size={Math.min(W * 0.3, 140)} mood="animado" tickle /></View>
          ) : null}
          {/* Vento Bagunça atravessando */}
          {i === 3 ? (
            <Animated.View pointerEvents="none" style={{ position: 'absolute', top: H * 0.12, left: 0, transform: [{ translateX: wind.interpolate({ inputRange: [0, 1], outputRange: [-W * 0.6, W * 1.05] }) }, { translateY: wind.interpolate({ inputRange: [0, 0.25, 0.5, 0.75, 1], outputRange: [0, -14, 8, -10, 0] }) }] }}>
              <Wind size={Math.min(W * 0.46, 200)} />
            </Animated.View>
          ) : null}
          {/* Faísca chegando */}
          {i >= 4 ? (
            <Animated.View pointerEvents="none" style={{ position: 'absolute', right: W * 0.08, top: H * 0.1, opacity: faisca, transform: [{ translateY: faisca.interpolate({ inputRange: [0, 1], outputRange: [-H * 0.3, 0] }) }, { scale: faisca }] }}>
              <Faisca size={Math.min(W * 0.22, 96)} />
            </Animated.View>
          ) : null}
          {i === 0 ? (
            <View pointerEvents="none" style={{ position: 'absolute', left: 0, right: 0, top: boxTop - bw * 0.26 - 44, alignItems: 'center' }}>
              <View style={{ backgroundColor: K.yellow, borderRadius: 14, borderWidth: 3, borderColor: INK, paddingHorizontal: 12, paddingVertical: 4 }}>
                <Text style={{ fontFamily: KF.title, fontSize: 16, color: INK }}>Toque em mim!</Text>
              </View>
            </View>
          ) : null}
          <Pressable accessibilityLabel="Pular a história" onPress={onDone} style={{ position: 'absolute', right: 12, top: 10, paddingHorizontal: 12, paddingVertical: 6, borderRadius: 16, backgroundColor: 'rgba(255,255,255,0.18)' }}>
            <Text style={{ fontFamily: KF.semi, fontSize: 14, color: '#fff4dc' }}>Pular</Text>
          </Pressable>
        </View>
        {/* Legenda e botão */}
        <View style={{ flex: 1, padding: 18, gap: 14, justifyContent: 'center', paddingBottom: ins.bottom + 18 }}>
          <Animated.View style={{ opacity: cap, transform: [{ translateY: cap.interpolate({ inputRange: [0, 1], outputRange: [14, 0] }) }], backgroundColor: '#fff4dc', borderRadius: 22, borderWidth: 3, borderColor: INK, padding: 16, flexDirection: 'row', gap: 12, alignItems: 'center' }}>
            {st.who === 'faisca' ? <Faisca size={52} /> : st.who === 'pepe' ? <KidPiece kind="p" size={52} mood="animado" /> : (
              <Svg width={44} height={44} viewBox="0 0 24 24"><Path d="M3 5.5C6 4 9 4 12 6c3-2 6-2 9-.5V19c-3-1.5-6-1.5-9 .5-3-2-6-2-9-.5z" fill="#ffc93c" stroke={INK} strokeWidth={1.6} strokeLinejoin="round" /><Path d="M12 6v13.5" stroke={INK} strokeWidth={1.6} /></Svg>
            )}
            <Text style={{ flex: 1, fontFamily: KF.semi, fontSize: 19, lineHeight: 25, color: INK }}>{st.text}</Text>
          </Animated.View>
          <View style={{ flexDirection: 'row', justifyContent: 'center', gap: 6 }}>
            {steps.map((_, n) => <View key={n} style={{ width: n === i ? 22 : 10, height: 10, borderRadius: 5, backgroundColor: n === i ? K.yellow : 'rgba(255,255,255,0.35)', borderWidth: n === i ? 2 : 0, borderColor: INK }} />)}
          </View>
          <KBtn title={st.cta} onPress={next} />
        </View>
      </View>
    </View>
  );
}
