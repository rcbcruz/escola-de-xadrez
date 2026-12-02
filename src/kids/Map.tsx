// Mapa do Xequinho: uma trilha que sobe pelos mundos. Cada mundo é uma ilha redonda com o personagem;
// o mundo da vez pulsa e o avatar da criança espera ao lado dele.
import React, { useEffect, useRef } from 'react';
import { Animated, Easing, Platform, Pressable, Text, View } from 'react-native';
import Svg, { Path, Rect } from 'react-native-svg';
import { World, WORLDS } from './data';
import { Kid, unlocked, worldDone, worldStars } from './profiles';
import { Flower, Tree } from './Scene';
import { sfx } from './sfx';
import { BeltIcon, K, KF, KidPiece, Star } from './ui';

const ND = Platform.OS !== 'web';
const ROW = 168, NODE = 96;

function Pulse({ color }: { color: string }) {
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => { const a = Animated.loop(Animated.timing(v, { toValue: 1, duration: 1400, easing: Easing.out(Easing.quad), useNativeDriver: ND })); a.start(); return () => a.stop(); }, []);
  return <Animated.View pointerEvents="none" style={{ position: 'absolute', width: NODE, height: NODE, borderRadius: NODE, borderWidth: 6, borderColor: color, opacity: v.interpolate({ inputRange: [0, 1], outputRange: [0.8, 0] }), transform: [{ scale: v.interpolate({ inputRange: [0, 1], outputRange: [1, 1.45] }) }] }} />;
}

const Lock = () => (
  <Svg width={34} height={34} viewBox="0 0 24 24"><Path d="M7 11V8a5 5 0 0 1 10 0v3" stroke={K.ink} strokeWidth={2.6} fill="none" strokeLinecap="round" /><Rect x={4.5} y={11} width={15} height={10} rx={3} fill="#e8eef5" stroke={K.ink} strokeWidth={2.4} /></Svg>
);

export function TrailMap({ kid, width, onOpen }: { kid: Kid; width: number; onOpen: (w: World, i: number) => void }) {
  const n = WORLDS.length;
  const xs = WORLDS.map((_, i) => (i % 2 === 0 ? 0.3 : 0.7) * width);
  const ys = WORLDS.map((_, i) => 70 + i * ROW);
  const current = WORLDS.findIndex((w, i) => unlocked(kid, i) && !worldDone(kid, w.id));
  // Estrada: curvas suaves ligando o centro de cada ilha.
  let d = `M${xs[0]} ${ys[0]}`;
  for (let i = 1; i < n; i++) { const my = (ys[i - 1] + ys[i]) / 2; d += ` C${xs[i - 1]} ${my} ${xs[i]} ${my} ${xs[i]} ${ys[i]}`; }
  const H = ys[n - 1] + 120;
  return (
    <View style={{ width, height: H }}>
      <Svg width={width} height={H} style={{ position: 'absolute' }}>
        <Path d={d} stroke={K.ink} strokeWidth={30} fill="none" strokeLinecap="round" />
        <Path d={d} stroke="#f2dfb4" strokeWidth={23} fill="none" strokeLinecap="round" />
        <Path d={d} stroke="#ffffff" strokeWidth={4} fill="none" strokeLinecap="round" strokeDasharray="2 16" opacity={0.9} />
      </Svg>
      {WORLDS.map((w, i) => {
        // Enfeites entre as ilhas, do lado oposto ao da ilha.
        const side = i % 2 === 0 ? width * 0.78 : width * 0.12;
        return (
          <View key={'deco' + i} pointerEvents="none" style={{ position: 'absolute', left: side, top: ys[i] - 30, flexDirection: 'row', alignItems: 'flex-end', gap: 2 }}>
            {i % 3 === 0 ? <Tree s={30} /> : i % 3 === 1 ? <><Flower s={18} c="#ff6b6b" /><Flower s={14} c="#ffffff" /></> : <Tree s={24} fill="#4ea65c" />}
          </View>
        );
      })}
      {WORLDS.map((w, i) => {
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
              {done ? <View style={{ position: 'absolute', right: -6, top: -4, backgroundColor: '#ffffff', borderRadius: 16, borderWidth: 3, borderColor: K.ink, padding: 3 }}><Star size={20} /></View> : null}
            </View>
            {/* Plaquinha com o nome e as estrelas */}
            <View style={{ position: 'absolute', top: NODE + 4, [left ? 'left' : 'right']: -24, minWidth: 140, backgroundColor: open ? '#ffffff' : '#eef3f8', borderRadius: 14, borderWidth: 3, borderColor: K.ink, paddingHorizontal: 10, paddingVertical: 5, alignItems: 'center' }}>
              <Text numberOfLines={1} style={{ fontFamily: KF.title, fontSize: 16, color: open ? K.ink : K.mute }}>{w.name}</Text>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
                <Star size={14} on={st > 0} /><Text style={{ fontFamily: KF.semi, fontSize: 13, color: K.mute }}>{Math.min(st, max)}/{max}</Text>
                {w.belt ? <BeltIcon color={w.belt.color} size={22} /> : null}
              </View>
            </View>
            {here ? (
              <View pointerEvents="box-none" style={{ position: 'absolute', top: -20, [left ? 'left' : 'right']: NODE + 2, alignItems: 'center' }}>
                <View style={{ backgroundColor: K.yellow, borderRadius: 12, borderWidth: 3, borderColor: K.ink, paddingHorizontal: 8, paddingVertical: 2 }}><Text style={{ fontFamily: KF.title, fontSize: 14, color: K.ink }}>Vamos!</Text></View>
                <KidPiece kind={kid.avatar} size={64} mood="animado" tickle />
              </View>
            ) : null}
          </View>
        );
      })}
    </View>
  );
}
