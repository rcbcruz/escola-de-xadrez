// Peças com carinha, tabuleiro pequeno animado, voz e cores do setor Kids.
import React, { memo, useEffect, useRef, useState } from 'react';
import { Captured, Slide, StarPop } from '../components/Fx';
import { Animated, Easing, Platform, Pressable, Text, View } from 'react-native';
import Svg, { Circle, Path, Rect, SvgXml } from 'react-native-svg';
import { PIECES } from '../data/pieces';
import { Kind, xy } from './engine';

export const K = {
  bg: '#eaf6ee', card: '#ffffff', ink: '#173b2a', mute: '#5f7d6c', line: '#cfe7d8',
  yellow: '#ffd25e', yellowEdge: '#e3ad2c', light: '#fff3d6', dark: '#9ed8ad',
  ok: '#2fae6c', bad: '#ff6b6b', sky: '#4fb3ff', dot: 'rgba(23,59,42,0.28)', danger: 'rgba(255,107,107,0.45)',
};
export const KF = { title: 'Fredoka_700Bold', semi: 'Fredoka_600SemiBold', med: 'Fredoka_500Medium' };

// Posição dos olhos em cada peça (no desenho de 45×45).
const EYES: Record<Kind, [number, number, number]> = { p: [22.5, 13.5, 2.7], r: [22.5, 20, 3.2], b: [22.5, 16.5, 2.7], n: [17.5, 15, 2.6], q: [22.5, 24, 3.4], k: [22.5, 25, 3.4] };

/** Peça do xadrez com olhos: os personagens do Kids. */
export const KidPiece = memo(function KidPiece({ kind, color = 'w', size, happy = true }: { kind: Kind; color?: 'w' | 'b'; size: number; happy?: boolean }) {
  const [cx, cy, d] = EYES[kind];
  const white = color === 'w';
  return (
    <View style={{ width: size, height: size }}>
      <SvgXml xml={PIECES[color + kind.toUpperCase()]} width={size} height={size} />
      <Svg width={size} height={size} viewBox="0 0 45 45" style={{ position: 'absolute', left: 0, top: 0 }}>
        {[-d, d].map((dx, i) => (
          <React.Fragment key={i}>
            <Circle cx={cx + dx} cy={cy} r={1.9} fill="#fff" stroke={white ? '#000' : 'none'} strokeWidth={0.5} />
            <Circle cx={cx + dx + (kind === 'n' ? -0.4 : 0)} cy={cy + 0.3} r={1} fill="#111" />
          </React.Fragment>
        ))}
        {happy ? <Path d={`M${cx - 2} ${cy + 3.4} Q${cx} ${cy + 5.2} ${cx + 2} ${cy + 3.4}`} stroke={white ? '#000' : '#fff'} strokeWidth={0.9} fill="none" strokeLinecap="round" /> : null}
      </Svg>
    </View>
  );
});

export const Star = ({ size, on = true }: { size: number; on?: boolean }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24"><Path d="M12 2.5l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.4 6.1 20.5l1.2-6.5L2.5 9.4l6.6-.9z" fill={on ? K.yellow : '#dfe9e2'} stroke={on ? K.yellowEdge : '#c6d6cb'} strokeWidth={1.2} strokeLinejoin="round" /></Svg>
);
const Rock = ({ size }: { size: number }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24"><Path d="M4 17c-1-3 1-7 4-9 2-2 6-2 8 0 3 1 5 5 4 9-1 2-4 3-8 3s-7-1-8-3z" fill="#9aa5a0" stroke="#6f7a75" strokeWidth={1.3} /><Path d="M9 10c1-1 3-1 4 0" stroke="#c3ccc7" strokeWidth={1.3} fill="none" strokeLinecap="round" /></Svg>
);

export type Cell = { kind?: Kind; color?: 'w' | 'b'; star?: boolean; rock?: boolean; shield?: boolean };

/** Tabuleiro pequeno (n×n) de toque. A peça do herói desliza de casa em casa. */
export function KidBoard({ n, px, cells, hero, dots = [], danger = [], sel, onTap, flash, last }: {
  n: number; px: number; cells: Record<string, Cell>; hero?: { kind: Kind; at: string; color?: 'w' | 'b' } | null;
  dots?: string[]; danger?: string[]; sel?: string | null; onTap: (s: string) => void; flash?: 'ok' | 'bad' | null;
  /** Último lance de uma peça das casas (Guerra dos Peões): ela desliza de `from` até `to`. */
  last?: { from: string; to: string; n: number } | null;
}) {
  const s = px / n;
  // Efeitos: peça capturada some com estrelinhas; estrela pega sobe e some.
  const prev = useRef<{ cells: Record<string, Cell>; hero?: string }>({ cells, hero: hero?.at });
  const [fx, setFx] = useState<{ id: number; sq: string; cell: Cell; star?: boolean }[]>([]);
  const fxId = useRef(0);
  useEffect(() => {
    const old = prev.current.cells; const add: { id: number; sq: string; cell: Cell; star?: boolean }[] = [];
    for (const k of Object.keys(old)) {
      const o = old[k], nw = cells[k];
      if (o.star && !nw?.star) add.push({ id: ++fxId.current, sq: k, cell: o, star: true });
      else if (o.kind && (hero?.at === k || (nw?.kind && nw.color !== o.color))) add.push({ id: ++fxId.current, sq: k, cell: o });
    }
    prev.current = { cells, hero: hero?.at };
    if (add.length) { setFx(f => [...f, ...add]); const ids = add.map(a => a.id); setTimeout(() => setFx(f => f.filter(x => !ids.includes(x.id))), 900); }
  });
  const pos = (a: string) => { const [x, y] = xy(a); return { left: x * s, top: (n - 1 - y) * s }; };
  const anim = useRef(new Animated.ValueXY(hero ? { x: pos(hero.at).left, y: pos(hero.at).top } : { x: 0, y: 0 })).current;
  const heroWas = useRef(hero?.at);
  const hop = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    if (!hero) return;
    const p = pos(hero.at);
    if (heroWas.current === undefined || heroWas.current === hero.at) anim.setValue({ x: p.left, y: p.top });
    else {
      Animated.spring(anim, { toValue: { x: p.left, y: p.top }, useNativeDriver: false, speed: 14, bounciness: 7 }).start();
      hop.setValue(0); Animated.timing(hop, { toValue: 1, duration: 320, easing: Easing.out(Easing.quad), useNativeDriver: false }).start();
    }
    heroWas.current = hero.at;
  }, [hero?.at, px]);
  const squares: React.ReactNode[] = [];
  for (let y = n - 1; y >= 0; y--) for (let x = 0; x < n; x++) {
    const a = 'abcdefgh'[x] + (y + 1); const c = cells[a];
    const light = (x + y) % 2 === 1;
    squares.push(
      <Pressable key={a} accessibilityLabel={a} onPress={() => onTap(a)} style={{ position: 'absolute', left: x * s, top: (n - 1 - y) * s, width: s, height: s, backgroundColor: light ? K.light : K.dark, alignItems: 'center', justifyContent: 'center' }}>
        {danger.includes(a) ? <View style={{ position: 'absolute', left: 0, top: 0, right: 0, bottom: 0, backgroundColor: K.danger }} /> : null}
        {sel === a ? <View style={{ position: 'absolute', left: 0, top: 0, right: 0, bottom: 0, backgroundColor: 'rgba(79,179,255,0.35)' }} /> : null}
        {c?.rock ? <Rock size={s * 0.78} /> : null}
        {c?.star ? <Star size={s * 0.62} /> : null}
        {c?.kind ? (last && last.to === a
          ? <Slide key={`${last.from}${last.to}${last.n}`} dx={(xy(last.from)[0] - x) * s} dy={(y - xy(last.from)[1]) * s} ms={260}><KidPiece kind={c.kind} color={c.color ?? 'b'} size={s * 0.92} happy={c.color === 'w'} /></Slide>
          : <View style={{ opacity: c.shield ? 0.95 : 1 }}><KidPiece kind={c.kind} color={c.color ?? 'b'} size={s * 0.92} happy={c.color === 'w'} /></View>) : null}
        {dots.includes(a) ? (c?.kind || c?.star
          ? <View pointerEvents="none" style={{ position: 'absolute', left: 3, top: 3, right: 3, bottom: 3, borderRadius: s, borderWidth: 4, borderColor: K.dot }} />
          : <View pointerEvents="none" style={{ width: s * 0.3, height: s * 0.3, borderRadius: s, backgroundColor: K.dot }} />) : null}
      </Pressable>,
    );
  }
  return (
    <View style={{ width: px + 12, height: px + 12, padding: 6, borderRadius: 22, backgroundColor: flash === 'ok' ? K.ok : flash === 'bad' ? K.bad : '#5aa874', alignSelf: 'center' }}>
      <View style={{ width: px, height: px, borderRadius: 16, overflow: 'hidden' }}>
        {squares}
        {fx.map(f => { const [fx_, fy] = xy(f.sq); return (
          <View key={f.id} pointerEvents="none" style={{ position: 'absolute', left: fx_ * s, top: (n - 1 - fy) * s, width: s, height: s, alignItems: 'center', justifyContent: 'center', zIndex: 3 }}>
            {f.star ? <StarPop size={s}><Star size={s * 0.62} /></StarPop> : <Captured size={s} burst><KidPiece kind={f.cell.kind!} color={f.cell.color ?? 'b'} size={s * 0.92} happy={false} /></Captured>}
          </View>
        ); })}
        {hero ? (
          <Animated.View pointerEvents="none" style={{ position: 'absolute', width: s, height: s, alignItems: 'center', justifyContent: 'center', transform: [...anim.getTranslateTransform(), { scale: hop.interpolate({ inputRange: [0, 0.4, 1], outputRange: [1, 1.22, 1] }) }] }}>
            <KidPiece kind={hero.kind} color={hero.color ?? 'w'} size={s * 0.95} />
          </Animated.View>
        ) : null}
      </View>
    </View>
  );
}

/** Lê o texto em voz alta (português do Brasil), quando o aparelho tem voz. */
export function speak(text: string) {
  if (Platform.OS !== 'web' || typeof window === 'undefined' || !('speechSynthesis' in window)) return;
  const synth = window.speechSynthesis; synth.cancel();
  const u = new SpeechSynthesisUtterance(text.replace(/[!?]/g, m => m + ' '));
  u.lang = 'pt-BR'; u.rate = 0.95; u.pitch = 1.1;
  const v = synth.getVoices().find(x => x.lang?.toLowerCase().startsWith('pt-br')) ?? synth.getVoices().find(x => x.lang?.toLowerCase().startsWith('pt'));
  if (v) u.voice = v;
  synth.speak(u);
}
export const canSpeak = () => Platform.OS === 'web' && typeof window !== 'undefined' && 'speechSynthesis' in window;

export function KBtn({ title, onPress, kind = 'yellow', small, style }: { title: string; onPress: () => void; kind?: 'yellow' | 'white' | 'green'; small?: boolean; style?: any }) {
  const bg = kind === 'yellow' ? K.yellow : kind === 'green' ? K.ok : K.card;
  const edge = kind === 'yellow' ? K.yellowEdge : kind === 'green' ? '#228a54' : K.line;
  const fg = kind === 'green' ? '#fff' : K.ink;
  return (
    <Pressable onPress={onPress} style={({ pressed }) => [{ backgroundColor: bg, borderRadius: 18, borderBottomWidth: pressed ? 2 : 5, borderColor: edge, borderWidth: kind === 'white' ? 2 : 0, paddingVertical: small ? 10 : 15, paddingHorizontal: 20, alignItems: 'center', marginTop: pressed ? 3 : 0 }, style]}>
      <Text style={{ fontFamily: KF.semi, fontSize: small ? 16 : 19, color: fg }}>{title}</Text>
    </Pressable>
  );
}

/** Balão de fala do personagem, com botão de ouvir. */
export function Bubble({ kind, color, text, onSpeak }: { kind: Kind; color: string; text: string; onSpeak?: () => void }) {
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => { v.setValue(0); Animated.timing(v, { toValue: 1, duration: 280, easing: Easing.out(Easing.back(1.6)), useNativeDriver: false }).start(); }, [text]);
  return (
    <View style={{ flexDirection: 'row', alignItems: 'flex-end', gap: 10 }}>
      <View style={{ width: 64, height: 64, borderRadius: 32, backgroundColor: color, alignItems: 'center', justifyContent: 'center' }}><KidPiece kind={kind} size={52} /></View>
      <Animated.View style={{ flex: 1, backgroundColor: K.card, borderRadius: 20, borderBottomLeftRadius: 4, padding: 14, gap: 6, opacity: v, transform: [{ scale: v.interpolate({ inputRange: [0, 1], outputRange: [0.92, 1] }) }] }}>
        <Text style={{ fontFamily: KF.med, fontSize: 18, lineHeight: 24, color: K.ink }}>{text}</Text>
        {onSpeak && canSpeak() ? (
          <Pressable onPress={onSpeak} hitSlop={8} style={{ alignSelf: 'flex-start', flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: K.bg, borderRadius: 12, paddingHorizontal: 10, paddingVertical: 5 }}>
            <Svg width={16} height={16} viewBox="0 0 24 24"><Path d="M4 9v6h4l5 4V5L8 9z" fill={K.ink} /><Path d="M16 8.5c1.5 1.8 1.5 5.2 0 7M18.5 6c3 3.3 3 8.7 0 12" stroke={K.ink} strokeWidth={1.8} fill="none" strokeLinecap="round" /></Svg>
            <Text style={{ fontFamily: KF.semi, fontSize: 14, color: K.ink }}>Ouvir</Text>
          </Pressable>
        ) : null}
      </Animated.View>
    </View>
  );
}

export const BeltIcon = ({ color, size = 40 }: { color: string; size?: number }) => (
  <Svg width={size} height={size * 0.6} viewBox="0 0 50 30"><Rect x={1} y={9} width={48} height={10} rx={3} fill={color} stroke="#173b2a" strokeWidth={1.5} /><Path d="M20 19l-5 10M30 19l5 10" stroke="#173b2a" strokeWidth={6} strokeLinecap="round" /><Path d="M20 19l-5 10M30 19l5 10" stroke={color} strokeWidth={3.5} strokeLinecap="round" /><Rect x={19} y={7} width={12} height={14} rx={3} fill={color} stroke="#173b2a" strokeWidth={1.5} /></Svg>
);
