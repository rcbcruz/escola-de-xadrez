// Tela de vitória (faixa, raios, estrelas que caem uma a uma, fala do herói) e o cartão de "tente de novo"
// depois de perder uma partida. Cada personagem tem a sua fala e a sua reação.
import React, { useEffect, useRef, useState } from 'react';
import { Animated, Easing, Platform, Pressable, Text, useWindowDimensions, View } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';
import type { Mood } from './Character';
import type { Kind } from './engine';
import { Faisca } from './Faisca';
import { useCalm } from './motion';
import { chime, jingle, sfx } from './sfx';
import { CHEER, OOPS, WIN } from './talk';
import { K, KBtn, KCard, KF, KidPiece, Star } from './ui';

const ND = Platform.OS !== 'web';
const I = K.ink;

/** Faixa de título, como as de festa. A cor muda com o número de estrelas. */
function Ribbon({ text, stars, small }: { text: string; stars: number; small?: boolean }) {
  const v = useRef(new Animated.Value(0)).current; const calm = useCalm();
  useEffect(() => { Animated.spring(v, { toValue: 1, speed: 9, bounciness: calm ? 0 : 14, useNativeDriver: ND }).start(); }, []);
  const [band, dark] = stars === 3 ? ['#ff6b6b', '#d9473f'] : stars === 2 ? ['#4fa8f0', '#2f7fc4'] : ['#5cb86a', '#3d8f4b'];
  return (
    <View style={{ height: small ? 68 : 88, alignItems: 'center', justifyContent: 'center' }}>
    <Animated.View style={{ width: 330, height: 88, transform: [{ scale: v.interpolate({ inputRange: [0, 1], outputRange: [0.4, small ? 0.77 : 1] }) }, { rotate: v.interpolate({ inputRange: [0, 0.7, 1], outputRange: ['-6deg', '2deg', '0deg'] }) }] }}>
      <Svg width={330} height={88} viewBox="0 0 330 88" style={{ position: 'absolute' }}>
        <Path d="M8 34 H52 V78 H8 L24 56 Z" fill={dark} stroke={I} strokeWidth={3.5} strokeLinejoin="round" />
        <Path d="M322 34 H278 V78 H322 L306 56 Z" fill={dark} stroke={I} strokeWidth={3.5} strokeLinejoin="round" />
        <Path d="M42 66 L54 78 V66 Z M288 66 L276 78 V66 Z" fill={I} />
        <Path d="M40 14 Q165 -2 290 14 V66 Q165 50 40 66 Z" fill={band} stroke={I} strokeWidth={4} strokeLinejoin="round" />
        <Path d="M54 20 Q165 6 276 20" stroke="#ffffff" strokeOpacity={0.45} strokeWidth={4} fill="none" strokeLinecap="round" />
      </Svg>
      <Text style={{ position: 'absolute', left: 40, right: 40, top: 14, fontFamily: KF.title, fontSize: 34, color: '#fff', textAlign: 'center', textShadowColor: I, textShadowOffset: { width: 0, height: 3 }, textShadowRadius: 0.1 }}>{text}</Text>
    </Animated.View>
    </View>
  );
}

/** Raios de sol girando atrás dos personagens. */
function Rays({ size, color }: { size: number; color: string }) {
  const r = useRef(new Animated.Value(0)).current; const calm = useCalm();
  useEffect(() => {
    if (calm) return;
    const loop = Animated.loop(Animated.timing(r, { toValue: 1, duration: 24000, easing: Easing.linear, useNativeDriver: ND }));
    loop.start(); return () => loop.stop();
  }, [calm]);
  const c = size / 2; const n = 14;
  const wedge = (i: number) => {
    const a = (i / n) * Math.PI * 2, d = Math.PI / n / 1.6;
    return `M${c} ${c} L${c + c * Math.cos(a - d)} ${c + c * Math.sin(a - d)} L${c + c * Math.cos(a + d)} ${c + c * Math.sin(a + d)} Z`;
  };
  return (
    <Animated.View pointerEvents="none" style={{ position: 'absolute', width: size, height: size, transform: [{ rotate: r.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '360deg'] }) }] }}>
      <Svg width={size} height={size}>
        {Array.from({ length: n }, (_, i) => <Path key={i} d={wedge(i)} fill="#fff3b0" opacity={0.75} />)}
        <Circle cx={c} cy={c} r={size * 0.33} fill={color} stroke={I} strokeWidth={4} />
      </Svg>
    </Animated.View>
  );
}

/** Uma estrela que cai do céu, gira e pousa. As ganhas tocam um sininho, cada uma mais aguda. */
function FallingStar({ i, on, size, onLand }: { i: number; on: boolean; size: number; onLand: () => void }) {
  const v = useRef(new Animated.Value(0)).current; const calm = useCalm();
  useEffect(() => {
    const delay = 450 + i * 430;
    Animated.timing(v, { toValue: 1, duration: calm ? 200 : 460, delay, easing: Easing.out(Easing.back(1.8)), useNativeDriver: ND }).start();
    const t = setTimeout(() => { if (on) { chime(i); onLand(); } }, delay + (calm ? 150 : 330));
    return () => clearTimeout(t);
  }, []);
  return (
    <Animated.View style={{ opacity: v.interpolate({ inputRange: [0, 0.2, 1], outputRange: [0, 1, 1] }), transform: [
      { translateY: v.interpolate({ inputRange: [0, 1], outputRange: [calm ? -10 : -140, i === 1 ? -14 : 0] }) },
      { scale: v.interpolate({ inputRange: [0, 1], outputRange: [0.3, 1] }) },
      { rotate: v.interpolate({ inputRange: [0, 1], outputRange: [calm ? '0deg' : '-200deg', '0deg'] }) },
    ] }}>
      <Star size={size} on={on} />
    </Animated.View>
  );
}

/** Topo da tela de resultado: faixa, palco com o herói e a criança, estrelas e a fala do herói. */
export function Victory({ hero, avatar, color, stars, note, onSay, partner, under }: { hero: Kind; avatar: Kind; color: string; stars: number; note?: string; onSay: (t: string) => void; partner?: React.ReactNode; /** Entre as estrelas e a fala (as moedas ganhas). */ under?: React.ReactNode }) {
  // Tela baixa: tudo menor, para o que vem embaixo aparecer sem rolar.
  const small = useWindowDimensions().height < 760;
  const [talk, setTalk] = useState(false);
  const hop = useRef(new Animated.Value(0)).current;
  const bubble = useRef(new Animated.Value(0)).current;
  const calm = useCalm();
  const s = (Math.max(1, Math.min(3, stars)) as 1 | 2 | 3);
  const line = WIN[hero][s];
  useEffect(() => {
    const t = setTimeout(() => {
      setTalk(true); jingle(hero); onSay(line);
      Animated.spring(bubble, { toValue: 1, speed: 10, bounciness: calm ? 0 : 10, useNativeDriver: ND }).start();
      // Com moedas embaixo (`CoinGain` com `delay={1250}`), a fala espera o tilintar delas.
    }, 450 + 3 * 430 + (under ? 950 : 250));
    return () => clearTimeout(t);
  }, []);
  const jump = () => { if (calm) return; hop.setValue(0); Animated.sequence([Animated.timing(hop, { toValue: 1, duration: 130, easing: Easing.out(Easing.quad), useNativeDriver: ND }), Animated.timing(hop, { toValue: 0, duration: 220, easing: Easing.in(Easing.quad), useNativeDriver: ND })]).start(); };
  const heroMood: Mood = !talk ? 'surpreso' : s === 3 ? 'vitoria' : s === 2 ? 'animado' : 'feliz';
  const kidMood: Mood = !talk ? 'feliz' : s === 3 ? 'vitoria' : 'animado';
  const ty = hop.interpolate({ inputRange: [0, 1], outputRange: [0, -22] });
  return (
    <View style={{ gap: 6 }}>
      <Ribbon text={s === 3 ? 'Perfeito!' : s === 2 ? 'Muito bem!' : 'Conseguiu!'} stars={s} small={small} />
      <View style={{ height: small ? 170 : 230, alignItems: 'center', justifyContent: 'center' }}>
        <Rays size={small ? 204 : 300} color={color} />
        {/* O palco fica atrás: o pé das peças aparece inteiro em cima dele. */}
        <View style={{ marginTop: small ? 20 : 30, paddingBottom: 10, alignItems: 'center' }}>
          <View style={{ position: 'absolute', bottom: 0, width: small ? 190 : 240, height: 22, borderRadius: 12, backgroundColor: '#5cb86a', borderWidth: 3, borderColor: I }} />
          <View style={{ flexDirection: 'row', alignItems: 'flex-end' }}>
            <Animated.View style={{ transform: [{ translateY: ty }] }}><KidPiece kind={hero} size={small ? 100 : 132} mood={heroMood} tickle /></Animated.View>
            <Animated.View style={{ marginLeft: small ? -14 : -18, transform: [{ translateY: Animated.multiply(ty, 0.6) }] }}>{partner ? <View style={small ? { width: 70, height: 70, alignItems: 'center', justifyContent: 'center' } : undefined}><View style={small ? { transform: [{ scale: 0.76 }] } : undefined}>{partner}</View></View> : <KidPiece kind={avatar} size={small ? 70 : 92} mood={kidMood} />}</Animated.View>
          </View>
        </View>
      </View>
      <View style={{ flexDirection: 'row', justifyContent: 'center', alignItems: 'flex-end', gap: 8, marginTop: -6, paddingTop: small ? 6 : 0 }}>
        {[0, 1, 2].map(i => <FallingStar key={i} i={i} on={i < stars} size={small ? (i === 1 ? 54 : 42) : i === 1 ? 80 : 62} onLand={jump} />)}
      </View>
      {under}
      <Animated.View style={{ opacity: bubble, transform: [{ scale: bubble.interpolate({ inputRange: [0, 1], outputRange: [0.6, 1] }) }] }}>
        <View style={{ alignSelf: 'center', width: 0, height: 0, borderLeftWidth: 12, borderRightWidth: 12, borderBottomWidth: 14, borderLeftColor: 'transparent', borderRightColor: 'transparent', borderBottomColor: I, marginTop: 6 }} />
        <Pressable accessibilityLabel="Ouvir de novo" onPress={() => { onSay(line); jingle(hero); }}>
          <KCard style={{ paddingVertical: 12 }}>
            <Text style={{ fontFamily: KF.semi, fontSize: 19, lineHeight: 25, color: I, textAlign: 'center' }}>{line}</Text>
          </KCard>
        </Pressable>
        {note && s < 3 ? (
          <KCard style={{ marginTop: 10, flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: '#fffbea', paddingVertical: 10 }}>
            <Faisca size={40} />
            <Text style={{ flex: 1, fontFamily: KF.semi, fontSize: 15, lineHeight: 20, color: I }}>Desafio das 3 estrelas: {note}</Text>
          </KCard>
        ) : null}
      </Animated.View>
    </View>
  );
}

/** Cartão que sobe por cima do jogo quando a criança perde: o personagem fica triste, depois anima e chama para tentar de novo. */
export function TryAgain({ who, title, tip, draw, onRetry, onLook, onReplay }: { who: Kind; title: string; tip?: string; draw?: boolean; onRetry: () => void; onLook: () => void; /** Rever a partida (Liga). */ onReplay?: () => void }) {
  const v = useRef(new Animated.Value(0)).current; const calm = useCalm();
  const [up, setUp] = useState(false);
  useEffect(() => {
    sfx('aww');
    Animated.spring(v, { toValue: 1, speed: 9, bounciness: calm ? 0 : 9, useNativeDriver: ND }).start();
    const t = setTimeout(() => { setUp(true); sfx('pop'); }, 1600);
    return () => clearTimeout(t);
  }, []);
  return (
    <View style={{ position: 'absolute', left: -6, right: -6, top: -6, bottom: -6, borderRadius: 24, backgroundColor: 'rgba(38,50,77,0.38)', alignItems: 'center', justifyContent: 'center', padding: 14, zIndex: 40 }}>
      <Animated.View style={{ width: '100%', maxWidth: 380, opacity: v, transform: [{ translateY: v.interpolate({ inputRange: [0, 1], outputRange: [80, 0] }) }] }}>
        <KCard style={{ alignItems: 'center', gap: 10, padding: 18 }}>
          <KidPiece kind={who} size={112} mood={up ? 'animado' : draw ? 'pensando' : 'triste'} tickle />
          <Text style={{ fontFamily: KF.title, fontSize: 23, color: I, textAlign: 'center' }}>{up ? CHEER[who] : `${draw ? 'Hmm...' : OOPS[who]} ${title}`}</Text>
          {tip ? <View style={{ alignSelf: 'stretch', backgroundColor: '#fffbea', borderRadius: 14, borderWidth: 2, borderColor: K.yellowEdge, padding: 10 }}><Text style={{ fontFamily: KF.semi, fontSize: 15, lineHeight: 20, color: I, textAlign: 'center' }}>Dica: {tip}</Text></View> : null}
          <KBtn title="Tentar de novo" onPress={onRetry} style={{ alignSelf: 'stretch' }} />
          {onReplay ? <KBtn small kind="white" title="Rever a partida" onPress={onReplay} style={{ alignSelf: 'stretch' }} /> : null}
          <KBtn small kind="white" title="Ver o tabuleiro" onPress={onLook} style={{ alignSelf: 'stretch' }} />
        </KCard>
      </Animated.View>
    </View>
  );
}
