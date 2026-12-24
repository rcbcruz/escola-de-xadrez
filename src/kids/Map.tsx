// Mapa do Xequinho: uma trilha que sobe pelos mundos. Cada mundo é uma ilha redonda com o personagem;
// o mundo da vez pulsa e o herói dele chama com um balão "Vamos!" (um personagem só, sem o avatar repetido).
import React, { useEffect, useRef } from 'react';
import { Animated, Easing, Platform, Pressable, Text, View } from 'react-native';
import Svg, { Circle, Path, Rect } from 'react-native-svg';
import { TRAIL, World } from './data';
import { Kid, trailDone, unlocked, worldDone, worldStars } from './profiles';
import { Faisca, Twinkle } from './Faisca';
import { at, Burst, useRun } from './fxKit';
import { useCalm } from './motion';
import { Flower, Tree } from './Scene';
import { sfx } from './sfx';
import { K, KF, KidPiece, Star } from './ui';

const ND = Platform.OS !== 'web';
const ROW = 168, NODE = 96;

function Pulse({ color }: { color: string }) {
  const v = useRef(new Animated.Value(0)).current;
  const calm = useCalm();
  useEffect(() => { if (calm) { v.setValue(0.3); return; } const a = Animated.loop(Animated.timing(v, { toValue: 1, duration: 1400, easing: Easing.out(Easing.quad), useNativeDriver: ND })); a.start(); return () => a.stop(); }, [calm]);
  return <Animated.View pointerEvents="none" style={{ position: 'absolute', width: NODE, height: NODE, borderRadius: NODE, borderWidth: 6, borderColor: color, opacity: v.interpolate({ inputRange: [0, 1], outputRange: [0.8, 0] }), transform: [{ scale: v.interpolate({ inputRange: [0, 1], outputRange: [1, 1.45] }) }] }} />;
}

const Lock = () => (
  <Svg width={34} height={34} viewBox="0 0 24 24"><Path d="M7 11V8a5 5 0 0 1 10 0v3" stroke={K.ink} strokeWidth={2.6} fill="none" strokeLinecap="round" /><Rect x={4.5} y={11} width={15} height={10} rx={3} fill="#e8eef5" stroke={K.ink} strokeWidth={2.4} /></Svg>
);

const I = '#26324d';
/** Enfeite de cada terra do reino, ao lado da ilha. */
function WorldProp({ id, s }: { id: string; s: number }) {
  const sw = 3;
  if (id === 'peao') return (
    <Svg width={s * 1.3} height={s} viewBox="0 0 66 50">
      <Path d="M4 26 L18 12 L32 26 V46 H4 Z" fill="#fff4dc" stroke={I} strokeWidth={sw} strokeLinejoin="round" /><Path d="M1 27 L18 9 L35 27" fill="none" stroke="#ff6b6b" strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" /><Rect x={14} y={33} width={8} height={13} fill="#c98a52" stroke={I} strokeWidth={2.5} />
      <Path d="M36 32 L48 20 L60 32 V46 H36 Z" fill="#fff4dc" stroke={I} strokeWidth={sw} strokeLinejoin="round" /><Path d="M33 33 L48 17 L63 33" fill="none" stroke="#7cc8ff" strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" /><Rect x={44} y={37} width={8} height={9} fill="#ffc93c" stroke={I} strokeWidth={2.5} />
    </Svg>);
  if (id === 'torre') return (
    <Svg width={s * 0.7} height={s * 1.2} viewBox="0 0 34 60">
      <Path d="M6 58 L8 18 H26 L28 58 Z" fill="#d7dde6" stroke={I} strokeWidth={sw} strokeLinejoin="round" /><Path d="M4 10 H10 V14 H14 V10 H20 V14 H24 V10 H30 V20 H4 Z" fill="#d7dde6" stroke={I} strokeWidth={sw} strokeLinejoin="round" />
      <Path d="M17 10 V0 M17 1 L27 4 L17 7" stroke={I} strokeWidth={2.5} fill="#ff6b6b" strokeLinejoin="round" /><Rect x={13} y={28} width={8} height={10} rx={4} fill="#4f86ff" stroke={I} strokeWidth={2.5} />
    </Svg>);
  if (id === 'bispo') return (
    <Svg width={s * 1.2} height={s * 1.1} viewBox="0 0 60 56">
      {[[14, 0], [40, 6]].map(([x, d], i) => <Path key={i} d={`M${x} 54 L${x + 14} 26`} stroke="#9a6a44" strokeWidth={6} strokeLinecap="round" />)}
      <Circle cx={30} cy={20} r={14} fill="#9b7fe0" stroke={I} strokeWidth={sw} /><Circle cx={52} cy={28} r={9} fill="#b79cf0" stroke={I} strokeWidth={sw} />
      <Circle cx={26} cy={15} r={2.5} fill="#ffc93c" /><Circle cx={35} cy={24} r={2.5} fill="#ffc93c" />
    </Svg>);
  if (id === 'cavalo') return (
    <Svg width={s * 1.3} height={s} viewBox="0 0 66 50">
      <Path d="M6 40 Q2 32 10 30 Q12 22 22 26 Q28 20 34 28 Q42 28 40 36 Q40 42 32 42 H10 Q6 42 6 40 Z" fill="#ffffff" stroke={I} strokeWidth={sw} strokeLinejoin="round" />
      <Path d="M36 22 Q34 14 42 14 Q46 6 54 12 Q62 12 60 20 Q60 26 52 26 H40 Q36 26 36 22 Z" fill="#ffffff" stroke={I} strokeWidth={sw} strokeLinejoin="round" />
      <Path d="M30 30 V20 H40" stroke="#ff9a3d" strokeWidth={4} fill="none" strokeLinecap="round" strokeLinejoin="round" strokeDasharray="2 5" />
    </Svg>);
  if (id === 'rainha') return (
    <Svg width={s * 1.2} height={s * 1.2} viewBox="0 0 60 60">
      <Path d="M4 52 Q0 44 8 42 Q10 34 20 38 Q28 30 36 38 Q46 34 50 42 Q58 44 54 52 Z" fill="#ffffff" stroke={I} strokeWidth={sw} strokeLinejoin="round" />
      <Path d="M16 42 V22 H22 V16 H28 V22 H32 V12 H38 V22 H44 V42 Z" fill="#ffb3c7" stroke={I} strokeWidth={sw} strokeLinejoin="round" /><Path d="M35 12 V2 L44 5 L35 8" fill="#ffc93c" stroke={I} strokeWidth={2.5} strokeLinejoin="round" />
      <Rect x={26} y={30} width={8} height={12} rx={4} fill="#ff6b8a" stroke={I} strokeWidth={2.5} />
    </Svg>);
  if (id === 'rei') return (
    <Svg width={s} height={s * 1.1} viewBox="0 0 50 56">
      <Path d="M10 54 V30 H40 V54" fill="none" stroke={I} strokeWidth={sw} /><Path d="M12 30 V8 Q25 0 38 8 V30 Z" fill="#ff6b6b" stroke={I} strokeWidth={sw} strokeLinejoin="round" />
      <Rect x={8} y={28} width={34} height={10} rx={4} fill="#ffc93c" stroke={I} strokeWidth={sw} /><Path d="M18 14 L22 8 L25 13 L28 8 L32 14 Z" fill="#ffc93c" stroke={I} strokeWidth={2} strokeLinejoin="round" />
    </Svg>);
  if (id === 'mate') return (
    <Svg width={s * 1.2} height={s} viewBox="0 0 60 50">
      {[[8, '#ff6b6b'], [28, '#ffc93c'], [48, '#7cc8ff']].map(([x, c], i) => <React.Fragment key={i}><Path d={`M${x} 48 V8`} stroke={I} strokeWidth={2.5} /><Path d={`M${x} 8 L${+x + 12} 13 L${x} 18 Z`} fill={c as string} stroke={I} strokeWidth={2.5} strokeLinejoin="round" /></React.Fragment>)}
      <Path d="M2 48 H58" stroke={I} strokeWidth={sw} strokeLinecap="round" />
    </Svg>);
  if (id === 'especiais') return (
    <Svg width={s * 1.3} height={s * 1.1} viewBox="0 0 66 56">
      <Path d="M4 50 Q33 36 62 50 Z" fill="#f2dfb4" stroke={I} strokeWidth={sw} strokeLinejoin="round" /><Path d="M22 46 Q20 30 26 16" stroke="#9a6a44" strokeWidth={5} fill="none" strokeLinecap="round" />
      <Path d="M26 16 Q14 10 6 18 M26 16 Q30 4 42 6 M26 16 Q38 14 44 24 M26 16 Q20 24 12 28" stroke="#3f9d57" strokeWidth={5} fill="none" strokeLinecap="round" />
      <Rect x={38} y={36} width={18} height={12} rx={3} fill="#c98a52" stroke={I} strokeWidth={2.5} /><Rect x={45} y={36} width={4} height={12} fill="#ffc93c" />
    </Svg>);
  return (
    <Svg width={s} height={s * 1.1} viewBox="0 0 50 56">
      <Path d="M12 6 H38 V18 Q38 34 25 36 Q12 34 12 18 Z" fill="#ffc93c" stroke={I} strokeWidth={sw} strokeLinejoin="round" /><Path d="M12 10 Q2 10 4 18 Q6 24 13 24 M38 10 Q48 10 46 18 Q44 24 37 24" stroke={I} strokeWidth={sw} fill="none" />
      <Path d="M21 36 V44 H29 V36" fill="#ffc93c" stroke={I} strokeWidth={sw} /><Rect x={14} y={44} width={22} height={8} rx={3} fill="#c98a52" stroke={I} strokeWidth={sw} />
    </Svg>);
}

/** Quanto dura a ilha abrindo; o começo é a rolagem do mapa até ela. */
export const OPEN_MS = 1450;
/** Altura do centro da ilha `i` dentro do mapa. */
export const islandY = (i: number) => 70 + i * ROW;
/** O cadeado treme, quebra e cai, e a ilha ganha cor. Fica por cima da ilha já aberta e some. */
function Unlock({ color }: { color: string }) {
  const v = useRun(OPEN_MS);
  useEffect(() => { const t = setTimeout(() => sfx('open'), OPEN_MS * 0.62); return () => clearTimeout(t); }, []);
  const part = (up: boolean) => (
    <Animated.View style={{ position: 'absolute', left: NODE / 2 - 22, top: NODE / 2 - 24, opacity: at(v, 0.7, 0.88, [1, 0]), transform: [{ translateY: at(v, 0.62, 0.88, up ? [0, -34] : [0, 30]) }, { translateX: at(v, 0.62, 0.88, up ? [0, 16] : [0, -8]) }, { rotate: at(v, 0.3, 0.62, ['0deg', '-13deg', '13deg', '-13deg', '13deg', '0deg']) }, { rotate: at(v, 0.62, 0.88, up ? ['0deg', '55deg'] : ['0deg', '-28deg']) }] }}>
      <Svg width={44} height={44} viewBox="0 0 24 24">{up ? <Path d="M7 11V8a5 5 0 0 1 10 0v3" stroke={K.ink} strokeWidth={2.6} fill="none" strokeLinecap="round" /> : <Rect x={4.5} y={11} width={15} height={10} rx={3} fill="#e8eef5" stroke={K.ink} strokeWidth={2.4} />}</Svg>
    </Animated.View>
  );
  return (
    <View testID="ilha-abrindo" pointerEvents="none" style={{ position: 'absolute', left: 0, top: 0, width: NODE, height: NODE }}>
      <Animated.View style={{ position: 'absolute', left: 0, top: 0, width: NODE, height: NODE - 7, borderRadius: NODE, backgroundColor: '#c9d6e3', borderWidth: 4, borderColor: K.ink, opacity: at(v, 0.64, 0.92, [1, 0]) }} />
      {part(true)}{part(false)}
      <Burst s={NODE} v={v} a={0.62} b={1} n={10} reach={0.75} colors={[color, K.yellow, '#ffffff']} m="estrela" />
    </View>
  );
}

export function TrailMap({ kid, width, onOpen, onFinale, opening }: { kid: Kid; width: number; onOpen: (w: World, i: number) => void; onFinale: () => void; /** Ilha que está abrindo agora. */ opening?: string | null }) {
  const n = TRAIL.length + 1; // a última parada é a Festa da Coroação
  const xs = Array.from({ length: n }, (_, i) => (i === n - 1 ? 0.5 : i % 2 === 0 ? 0.3 : 0.7) * width);
  const ys = Array.from({ length: n }, (_, i) => islandY(i));
  const allDone = trailDone(kid);
  const party = kid.seen.includes('coroacao');
  const current = TRAIL.findIndex((w, i) => unlocked(kid, i) && !worldDone(kid, w.id));
  // Estrada: curvas suaves ligando o centro de cada ilha.
  let d = `M${xs[0]} ${ys[0]}`;
  for (let i = 1; i < n; i++) { const my = (ys[i - 1] + ys[i]) / 2; d += ` C${xs[i - 1]} ${my} ${xs[i]} ${my} ${xs[i]} ${ys[i]}`; }
  const H = ys[n - 1] + 150;
  return (
    <View style={{ width, height: H }}>
      <Svg width={width} height={H} style={{ position: 'absolute' }}>
        <Path d={d} stroke={K.ink} strokeWidth={30} fill="none" strokeLinecap="round" />
        <Path d={d} stroke="#f2dfb4" strokeWidth={23} fill="none" strokeLinecap="round" />
        <Path d={d} stroke="#ffffff" strokeWidth={4} fill="none" strokeLinecap="round" strokeDasharray="2 16" opacity={0.9} />
      </Svg>
      {[[0.1, 30], [0.86, 210], [0.5, 380], [0.08, 560], [0.92, 740], [0.4, 900], [0.15, 1100], [0.88, 1280]].map(([x, y], i) => (
        <View key={'tw' + i} pointerEvents="none" style={{ position: 'absolute', left: width * x, top: y }}><Twinkle size={14 + (i % 3) * 4} delay={i * 260} color={i % 2 ? '#ffffff' : '#ffe38a'} /></View>
      ))}
      {TRAIL.map((w, i) => {
        // Enfeites entre as ilhas, do lado oposto ao da ilha.
        return (
          <View key={'deco' + i} pointerEvents="none" style={{ position: 'absolute', left: i % 2 === 0 ? width * 0.62 : width * 0.04, top: ys[i] - 44, flexDirection: 'row', alignItems: 'flex-end', gap: 2 }}>
            <WorldProp id={w.id} s={44} />
            {i % 2 ? <Flower s={16} c="#ff6b6b" /> : <Tree s={22} fill="#4ea65c" />}
          </View>
        );
      })}
      {TRAIL.map((w, i) => {
        const open = unlocked(kid, i); const done = worldDone(kid, w.id); const st = worldStars(kid, w.id); const max = w.levels.filter(l => !l.bonus).length * 3;
        const here = i === current;
        const left = i % 2 === 0;
        return (
          <View key={w.id} style={{ position: 'absolute', left: xs[i] - NODE / 2, top: ys[i] - NODE / 2, width: NODE, alignItems: 'center' }}>
            <View style={{ width: NODE, height: NODE, alignItems: 'center', justifyContent: 'center' }}>
              {here ? <Pulse color={w.color} /> : null}
              <Pressable accessibilityLabel={w.name} disabled={!open} onPress={() => { sfx('pop'); onOpen(w, i); }}
                style={({ pressed }) => ({ width: NODE, height: NODE, borderRadius: NODE, backgroundColor: K.ink, paddingBottom: pressed ? 2 : 7, marginTop: pressed ? 5 : 0 })}>
                <View style={{ flex: 1, borderRadius: NODE, backgroundColor: open ? w.color : '#c9d6e3', borderWidth: 4, borderColor: K.ink, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}>
                  <View style={{ position: 'absolute', left: 10, top: 8, width: 22, height: 12, borderRadius: 10, backgroundColor: 'rgba(255,255,255,0.45)', transform: [{ rotate: '-25deg' }] }} />
                  {open ? <KidPiece kind={w.hero} size={70} mood={here ? 'animado' : done ? 'feliz' : 'feliz'} still={!here && !done} /> : <Lock />}
                </View>
              </Pressable>
              {opening === w.id ? <Unlock color={w.color} /> : null}
              {done ? <View style={{ position: 'absolute', right: -6, top: -4, backgroundColor: '#ffffff', borderRadius: 16, borderWidth: 3, borderColor: K.ink, padding: 3 }}><Star size={20} /></View> : null}
            </View>
            {/* Plaquinha com o nome e as estrelas */}
            <View style={{ position: 'absolute', top: NODE + 4, [left ? 'left' : 'right']: -24, minWidth: 140, backgroundColor: open ? '#ffffff' : '#eef3f8', borderRadius: 14, borderWidth: 3, borderColor: K.ink, paddingHorizontal: 10, paddingVertical: 5, alignItems: 'center' }}>
              <Text numberOfLines={1} style={{ fontFamily: KF.title, fontSize: 16, color: open ? K.ink : K.mute }}>{w.name}</Text>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
                <Star size={14} on={st > 0} /><Text style={{ fontFamily: KF.semi, fontSize: 14, color: K.mute }}>{Math.min(st, max)}/{max}</Text>
              </View>
            </View>
            {here && opening !== w.id ? (
              // Um personagem só: o herói da ilha fala "Vamos!" num balão, e a Faísca voa do lado.
              <View pointerEvents="none" style={{ position: 'absolute', top: -14, [left ? 'left' : 'right']: NODE - 26, flexDirection: 'row', alignItems: 'center', gap: 2 }}>
                <View style={{ backgroundColor: K.yellow, borderRadius: 14, borderWidth: 3, borderColor: K.ink, paddingHorizontal: 10, paddingVertical: 3 }}><Text style={{ fontFamily: KF.title, fontSize: 15, color: K.ink }}>Vamos!</Text></View>
                <Faisca size={30} />
              </View>
            ) : null}
          </View>
        );
      })}
      {/* Festa da Coroação: o castelo no fim da trilha */}
      <View style={{ position: 'absolute', left: xs[n - 1] - 70, top: ys[n - 1] - 64, width: 140, alignItems: 'center' }}>
        {allDone && !party ? <Pulse color="#ffc93c" /> : null}
        <Pressable accessibilityLabel="Festa da Coroação" disabled={!allDone} onPress={() => { sfx('magic'); onFinale(); }} style={({ pressed }) => ({ opacity: allDone ? 1 : 0.55, transform: [{ translateY: pressed ? 3 : 0 }] })}>
          <Svg width={140} height={120} viewBox="0 0 140 120">
            <Path d="M14 112 V44 H34 V58 H54 V24 H86 V58 H106 V44 H126 V112 Z" fill={allDone ? '#ffb3c7' : '#c9d6e3'} stroke={I} strokeWidth={5} strokeLinejoin="round" />
            <Path d="M70 24 V4 L88 10 L70 16" fill={allDone ? '#ffc93c' : '#e8eef5'} stroke={I} strokeWidth={4} strokeLinejoin="round" />
            <Rect x={56} y={76} width={28} height={36} rx={14} fill={allDone ? '#9b7fe0' : '#aab7c6'} stroke={I} strokeWidth={4} />
            <Path d="M50 46 L56 34 L62 42 L70 30 L78 42 L84 34 L90 46 Z" fill="#ffc93c" stroke={I} strokeWidth={3.5} strokeLinejoin="round" />
          </Svg>
        </Pressable>
        <View style={{ marginTop: 2, backgroundColor: allDone ? K.yellow : '#eef3f8', borderRadius: 14, borderWidth: 3, borderColor: I, paddingHorizontal: 12, paddingVertical: 5, alignItems: 'center' }}>
          <Text style={{ fontFamily: KF.title, fontSize: 16, color: K.ink }}>Festa da Coroação</Text>
          <Text style={{ fontFamily: KF.semi, fontSize: 14, color: K.ink }}>{allDone ? (party ? 'Rever a festa' : 'Toque para entrar!') : 'Termine todos os mundos'}</Text>
        </View>
      </View>
    </View>
  );
}
