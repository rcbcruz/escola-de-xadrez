// O final da história: a criança venceu o Lorde Bagunça. O vento para, o céu clareia, os cinco robôs viram amigos da turma
// e todo mundo agradece à criança. Abre pelo botão da tela de vitória e, depois, pela engrenagem do mapa ("Ver o final").
import React, { useEffect, useRef, useState } from 'react';
import { Animated, Easing, Platform, Text, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Path } from 'react-native-svg';
import { BOTS, botById } from './arena';
import type { Mood } from './Character';
import type { Kind } from './engine';
import { Faisca, Twinkle } from './Faisca';
import { useCalm } from './motion';
import { Party } from './Party';
import type { Kid } from './profiles';
import { Robot, RobotArt } from './Robot';
import { Scene } from './Scene';
import { sfx } from './sfx';
import { kidSkin } from './skins';
import { stageH, Wind } from './Story';
import { finaleTale } from './tale';
import { DialogBar, K, KF, KidPiece, speak } from './ui';

const ND = Platform.OS !== 'web';
const LORDE = botById('bagunca');
/** Os outros quatro robôs, dois de cada lado do Lorde. */
const [BIP, BOP, CAPITAO, DRAGAO] = BOTS;
const FRIENDS = [BIP, CAPITAO, LORDE, DRAGAO, BOP];
const LEFT: Kind[] = ['r', 'b', 'n'], RIGHT: Kind[] = ['q', 'k', 'p'];

export default function Finale({ kid, onDone }: { kid: Kid; onDone: () => void }) {
  const { width, height } = useWindowDimensions(); const ins = useSafeAreaInsets(); const calm = useCalm();
  const W = Math.min(width, 560), H = stageH(height);
  const [i, setI] = useState(0);
  const steps = finaleTale(kid.name); const st = steps[i];
  /** Relógio de cada cena: as entradas saem dele. */ const t = useRef(new Animated.Value(0)).current;
  const at = (a: number, b: number, out: number[]) => t.interpolate({ inputRange: [a, b], outputRange: out, extrapolate: 'clamp' });
  useEffect(() => {
    if (kid.voice) speak(st.text);
    if (i === 2) sfx('friend'); else if (i === 3) sfx('win'); else if (i === 4) sfx('magic');
    if (calm) { t.setValue(1); return; }
    t.setValue(0);
    const a = Animated.timing(t, { toValue: 1, duration: i === 0 ? 2600 : 900, easing: i === 0 ? Easing.linear : Easing.out(Easing.cubic), useNativeDriver: ND });
    a.start(); return () => a.stop();
  }, [i]);

  const together = i >= 2; const cheer = i >= 3;
  // O desenho das peças é mais estreito que o quadro delas: a turma pode chegar perto da criança.
  const big = Math.min(W * 0.32, H * 0.36, 160), ps = Math.min((W / 2 - big * 0.3) / 2.35, H * 0.2, 86), rs = Math.min(W / 4.5, H * 0.28, 116), lorde = Math.min(W * 0.42, H * 0.44, 210), wind = Math.min(W * 0.42, 200);
  const mood: Mood = cheer ? 'vitoria' : i === 0 ? 'surpreso' : i === 1 ? 'pensando' : 'animado';
  const side = (kinds: Kind[], right: boolean) => (
    <View style={{ position: 'absolute', [right ? 'right' : 'left']: 0, bottom: H * 0.02, flexDirection: 'row' }}>
      {kinds.map((k, n) => <View key={k} style={{ marginLeft: n ? -ps * 0.3 : 0, marginBottom: (right ? n : 2 - n) * ps * 0.12, alignSelf: 'flex-end' }}><KidPiece kind={k} size={ps} mood={mood} /></View>)}
    </View>
  );
  return (
    <View style={{ flex: 1, backgroundColor: '#5cb86a' }}>
      <View style={{ width: '100%', maxWidth: 560, alignSelf: 'center', flex: 1, paddingTop: ins.top }}>
        <View style={{ width: W, height: H, alignSelf: 'center', overflow: 'hidden', borderBottomLeftRadius: 28, borderBottomRightRadius: 28, borderBottomWidth: 4, borderColor: K.ink }}>
          <Scene />
          {/* A tempestade do Lorde vai embora junto com o vento. */}
          {i === 0 ? <Animated.View pointerEvents="none" style={{ position: 'absolute', left: 0, top: 0, right: 0, bottom: 0, backgroundColor: '#2b2547', opacity: at(0.25, 1, [0.6, 0]) }} /> : null}
          {/* O vento: chega soprando e vai parando, até cochilar no canto. */}
          <Animated.View pointerEvents="none" style={{ position: 'absolute', left: W * 0.03, top: H * 0.04, transform: i ? [{ translateX: -W * 0.07 }, { scale: 0.62 }] : [{ translateX: t.interpolate({ inputRange: [0, 0.18, 0.36, 0.54, 0.72, 0.86, 1], outputRange: [W * 0.3, 0, W * 0.2, 0, W * 0.03, -W * 0.03, -W * 0.07] }) }, { scale: at(0.3, 1, [1, 0.62]) }] }}><Wind size={wind} asleep={i > 0 || calm} /></Animated.View>
          {together ? (
            // Os cinco robôs, lado a lado: os quatro chegam pelos lados e o Lorde já está no meio.
            <View style={{ position: 'absolute', left: (W - rs * 4.4) / 2, bottom: H * 0.29, flexDirection: 'row', alignItems: 'flex-end' }}>
              {FRIENDS.map((b, n) => (
                <Animated.View key={b.id} style={{ marginLeft: n ? -rs * 0.15 : 0, marginBottom: n === 2 ? rs * 0.14 : n % 4 ? rs * 0.05 : 0, transform: i === 2 && n !== 2 ? [{ translateX: at(0, 1, [(n < 2 ? -1 : 1) * W * 0.6, 0]) }] : [] }}>
                  <Robot color={b.color} look={b.look} size={rs} mood="amigo" />
                </Animated.View>
              ))}
            </View>
          ) : (
            <View style={{ position: 'absolute', left: (W - lorde) / 2, bottom: H * 0.28 }}><Robot color={LORDE.color} look={LORDE.look} size={lorde} mood="triste" /></View>
          )}
          {side(LEFT, false)}{side(RIGHT, true)}
          {/* A criança no meio, com as peças dela. */}
          <View style={{ position: 'absolute', left: (W - big) / 2, bottom: H * 0.02, alignItems: 'center' }}><KidPiece kind={kid.avatar} size={big} mood={mood} skin={kidSkin(kid).id} tickle /></View>
          {cheer ? [[0.3, 0.1], [0.62, 0.07], [0.9, 0.2], [0.08, 0.5], [0.94, 0.52]].map(([x, y], n) => (
            <View key={n} pointerEvents="none" style={{ position: 'absolute', left: W * x, top: H * y }}><Twinkle size={18 + (n % 2) * 8} delay={n * 220} color={n % 2 ? '#ffffff' : '#ffe38a'} /></View>
          )) : null}
          {i === 4 ? (
            <Animated.View pointerEvents="none" style={{ position: 'absolute', left: 0, right: 0, top: H * 0.06, alignItems: 'center', opacity: t, transform: [{ scale: at(0, 1, [0.7, 1]) }] }}>
              <View style={{ backgroundColor: K.yellow, borderRadius: 22, borderWidth: 4, borderColor: K.ink, paddingHorizontal: 34, paddingVertical: 2 }}><Text style={{ fontFamily: KF.title, fontSize: 48, lineHeight: 58, color: K.ink }}>Fim</Text></View>
            </Animated.View>
          ) : null}
        </View>
        <View style={{ flex: 1, padding: 18, gap: 14, justifyContent: 'center', paddingBottom: ins.bottom + 18 }}>
          <View style={{ backgroundColor: '#ffffff', borderRadius: 22, borderWidth: 3, borderColor: K.ink, padding: 16, flexDirection: 'row', gap: 12, alignItems: 'center' }}>
            {st.who === 'vento' ? <Wind size={58} asleep /> : st.who === 'lorde' ? <RobotArt color={LORDE.color} look={LORDE.look} size={62} mood="triste" /> : st.who === 'faisca' ? <Faisca size={50} /> : st.who === 'pepe' ? <KidPiece kind="p" size={56} mood="vitoria" /> : (
              <Svg width={44} height={44} viewBox="0 0 24 24"><Path d="M3 5.5C6 4 9 4 12 6c3-2 6-2 9-.5V19c-3-1.5-6-1.5-9 .5-3-2-6-2-9-.5z" fill="#ffc93c" stroke={K.ink} strokeWidth={1.6} strokeLinejoin="round" /><Path d="M12 6v13.5" stroke={K.ink} strokeWidth={1.6} /></Svg>
            )}
            <Text style={{ flex: 1, fontFamily: KF.semi, fontSize: 19, lineHeight: 25, color: K.ink }}>{st.text}</Text>
          </View>
          <DialogBar dark i={i} n={steps.length} cta={st.cta} onNext={() => (i + 1 >= steps.length ? onDone() : setI(i + 1))} onSkip={onDone} />
        </View>
      </View>
      {i === 3 ? <Party level={2} colors={[LORDE.color, BIP.color, BOP.color, CAPITAO.color]} /> : null}
    </View>
  );
}
