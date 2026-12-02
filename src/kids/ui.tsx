// Peças com carinha, tabuleiro pequeno animado, voz e cores do setor Kids.
import React, { memo, useEffect, useRef, useState } from 'react';
import { Captured, Slide, StarPop } from '../components/Fx';
import { Animated, Easing, Platform, Pressable, Text, View } from 'react-native';
import Svg, { Circle, Ellipse, Path, Rect } from 'react-native-svg';
import { Character, Mood } from './Character';
import { Faisca } from './Faisca';
import { useCalm } from './motion';
import { sfx } from './sfx';
import { Kind, xy } from './engine';

export const K = {
  bg: '#e3f4ff', card: '#ffffff', ink: '#26324d', mute: '#55627e', line: '#c9dcec',
  yellow: '#ffc93c', yellowEdge: '#d9a21c', light: '#fff4dc', dark: '#5cb86a',
  ok: '#3fae5e', bad: '#ff6b6b', sky: '#7cc8ff', dot: 'rgba(38,50,77,0.32)', danger: 'rgba(255,107,107,0.5)',
  frame: '#26324d', uva: '#6b4fa0',
};
export const KF = { title: 'Fredoka_700Bold', semi: 'Fredoka_600SemiBold', med: 'Fredoka_500Medium' };
const ND = Platform.OS !== 'web';

/** Personagem do Kids (Pepe, Teca, Bia, Caco, Rita, Beto; pretos = Uvinhas). Vivo: respira, pisca e reage ao humor. */
export const KidPiece = memo(function KidPiece({ kind, color = 'w', size, happy = true, mood, still, tickle, gaze }: { kind: Kind; color?: 'w' | 'b'; size: number; happy?: boolean; mood?: Mood; still?: boolean; tickle?: boolean; gaze?: [number, number] | null }) {
  return <Character kind={kind} color={color} size={size} mood={mood ?? (happy ? 'feliz' : 'ops')} still={still} tickle={tickle} gaze={gaze} />;
});

export const Star = ({ size, on = true }: { size: number; on?: boolean }) => (
  <Svg width={size} height={size} viewBox="-12 -12 24 24"><Path d="M0 -10 L3 -3 L10 -3 L4.5 1.5 L6.5 9 L0 4.5 L-6.5 9 L-4.5 1.5 L-10 -3 L-3 -3 Z" fill={on ? K.yellow : '#dfe7ee'} stroke={on ? K.ink : '#c3cfdb'} strokeWidth={1.8} strokeLinejoin="round" /></Svg>
);
const Rock = ({ size }: { size: number }) => (
  <Svg width={size} height={size} viewBox="0 0 40 40"><Path d="M6 30 L10 16 L20 9 L31 13 L35 28 L28 33 L12 34 Z" fill="#a7a9b4" stroke={K.ink} strokeWidth={2.5} strokeLinejoin="round" /><Path d="M14 18 L20 14" stroke="#fff" strokeWidth={2.5} strokeLinecap="round" /></Svg>
);
const Hole = ({ size }: { size: number }) => (
  <Svg width={size} height={size} viewBox="0 0 40 40"><Ellipse cx={20} cy={22} rx={16} ry={11} fill="#3b2a1e" stroke={K.ink} strokeWidth={2.5} /><Ellipse cx={20} cy={24} rx={11} ry={6} fill="#1a120c" /><Path d="M6 20 q4 -5 8 -1 M26 19 q4 -4 8 1" stroke="#7a5a3a" strokeWidth={2.5} fill="none" strokeLinecap="round" /></Svg>
);
const Portal = ({ size }: { size: number }) => (
  <Svg width={size} height={size} viewBox="0 0 40 40"><Circle cx={20} cy={20} r={16} fill="#8e6fd1" stroke={K.ink} strokeWidth={2.5} /><Path d="M20 8 a12 12 0 1 1 -12 12 a9 9 0 1 1 9 -9 a6 6 0 1 1 -6 6" fill="none" stroke="#fff" strokeWidth={2.6} strokeLinecap="round" /></Svg>
);
const Ice = ({ size }: { size: number }) => (
  <Svg width={size} height={size} viewBox="0 0 40 40"><Rect x={1.5} y={1.5} width={37} height={37} rx={5} fill="#d6f1ff" stroke="#9fd8ff" strokeWidth={2} /><Path d="M9 14 l8 -6 M10 22 l14 -11 M26 31 l6 -5" stroke="#fff" strokeWidth={3} strokeLinecap="round" /></Svg>
);

export type Cell = { kind?: Kind; color?: 'w' | 'b'; star?: boolean; rock?: boolean; shield?: boolean; hole?: boolean; portal?: boolean; ice?: boolean };
type Trap = { kind: 'hole' | 'portal' | 'ice'; at: string; to: string } | null | undefined;

/** Tabuleiro pequeno (n×n) de toque. As casas entram em onda, o herói desliza e reage, e as armadilhas se mexem. */
export function KidBoard({ n, px, cells, hero, dots = [], danger = [], sel, onTap, flash, last, trap, heroMood, hint, gaze, say, moods }: {
  n: number; px: number; cells: Record<string, Cell>; hero?: { kind: Kind; at: string; color?: 'w' | 'b' } | null;
  dots?: string[]; danger?: string[]; sel?: string | null; onTap: (s: string) => void; flash?: 'ok' | 'bad' | null;
  /** Último lance de uma peça das casas (Guerra dos Peões): ela desliza de `from` até `to`. */
  last?: { from: string; to: string; n: number } | null;
  /** Armadilha do último lance: portal e buraco fazem o herói sumir e reaparecer em vez de deslizar. */
  trap?: Trap;
  heroMood?: Mood;
  /** Humor das peças das casas por cor (ex.: fim da Guerra dos Peões). */ moods?: { w?: Mood; b?: Mood };
  /** Casa da dica: a Faísca voa até ela. */ hint?: string | null;
  /** Casa para onde o herói olha (a jogada boa). */ gaze?: string | null;
  /** Fala do herói num balãozinho em cima dele. */ say?: { t: string; n: number } | null;
}) {
  const s = px / n;
  // Efeitos: peça capturada fica tonta e some com estrelinhas; estrela pega sobe e some.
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
    if (add.length) { setFx(f => [...f, ...add]); const ids = add.map(a => a.id); setTimeout(() => setFx(f => f.filter(x => !ids.includes(x.id))), 1000); }
  });
  const pos = (a: string) => { const [x, y] = xy(a); return { left: x * s, top: (n - 1 - y) * s }; };
  // Faísca: voa do canto até a casa da dica e fica pulsando ali.
  const fly = useRef(new Animated.ValueXY({ x: px - s * 0.4, y: -s * 0.9 })).current;
  const ringH = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    if (!hint) return;
    const p = pos(hint);
    fly.setValue({ x: px - s * 0.4, y: -s * 0.9 });
    Animated.spring(fly, { toValue: { x: p.left + s * 0.15, y: p.top - s * 0.55 }, speed: 6, bounciness: 9, useNativeDriver: false }).start();
    const a = Animated.loop(Animated.timing(ringH, { toValue: 1, duration: 1100, easing: Easing.out(Easing.quad), useNativeDriver: ND }));
    ringH.setValue(0); a.start(); return () => a.stop();
  }, [hint, px]);
  // Balãozinho de fala do herói.
  const [bubble, setBubble] = useState<string | null>(null);
  const pop = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    if (!say) return;
    setBubble(say.t); pop.setValue(0);
    Animated.spring(pop, { toValue: 1, speed: 14, bounciness: 12, useNativeDriver: ND }).start();
    const t = setTimeout(() => setBubble(null), 2400); return () => clearTimeout(t);
  }, [say?.n]);
  const gz: [number, number] | null = hero && gaze ? (() => { const [hx, hy] = xy(hero.at), [gx, gy] = xy(gaze); return [Math.max(-1, Math.min(1, gx - hx)), Math.max(-1, Math.min(1, hy - gy))]; })() : null;
  // Entrada: as casas aparecem em onda, da diagonal de cima para baixo.
  const calm = useCalm();
  const enter = useRef(new Animated.Value(0)).current;
  useEffect(() => { if (calm) { enter.setValue(1); return; } enter.setValue(0); Animated.timing(enter, { toValue: 1, duration: 650 + n * 40, easing: Easing.out(Easing.quad), useNativeDriver: ND }).start(); }, [n]);
  // Giro contínuo dos portais e brilho das estrelas.
  const spin = useRef(new Animated.Value(0)).current;
  useEffect(() => { if (calm) return; const a = Animated.loop(Animated.timing(spin, { toValue: 1, duration: 2400, easing: Easing.linear, useNativeDriver: ND })); a.start(); return () => a.stop(); }, [calm]);
  const anim = useRef(new Animated.ValueXY(hero ? { x: pos(hero.at).left, y: pos(hero.at).top } : { x: 0, y: 0 })).current;
  const heroWas = useRef(hero?.at);
  const hop = useRef(new Animated.Value(0)).current;
  const warp = useRef(new Animated.Value(1)).current;
  const [ripple, setRipple] = useState<{ id: number; sq: string } | null>(null);
  const ring = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    if (!hero) return;
    const p = pos(hero.at);
    if (heroWas.current === undefined || heroWas.current === hero.at) anim.setValue({ x: p.left, y: p.top });
    else if (trap && trap.to === hero.at && trap.kind !== 'ice') {
      // Portal e buraco: some (girando ou caindo) e reaparece no outro lugar.
      Animated.timing(warp, { toValue: 0, duration: trap.kind === 'hole' ? 420 : 260, easing: Easing.in(Easing.quad), useNativeDriver: ND }).start(() => {
        anim.setValue({ x: p.left, y: p.top });
        Animated.spring(warp, { toValue: 1, speed: 12, bounciness: 12, useNativeDriver: ND }).start();
      });
    } else {
      Animated.spring(anim, { toValue: { x: p.left, y: p.top }, useNativeDriver: false, speed: trap?.kind === 'ice' ? 9 : 14, bounciness: 7 }).start();
      hop.setValue(0); Animated.timing(hop, { toValue: 1, duration: 320, easing: Easing.out(Easing.quad), useNativeDriver: false }).start();
      setTimeout(() => { setRipple({ id: Date.now(), sq: hero.at }); ring.setValue(0); Animated.timing(ring, { toValue: 1, duration: 520, easing: Easing.out(Easing.cubic), useNativeDriver: ND }).start(); }, 230);
    }
    heroWas.current = hero.at;
  }, [hero?.at, px]);
  const squares: React.ReactNode[] = [];
  for (let y = n - 1; y >= 0; y--) for (let x = 0; x < n; x++) {
    const a = 'abcdefgh'[x] + (y + 1); const c = cells[a];
    const light = (x + y) % 2 === 1;
    const d = (x + (n - 1 - y)) / (2 * n - 2 || 1) * 0.6;
    const sc = enter.interpolate({ inputRange: [d, d + 0.4], outputRange: [0, 1], extrapolate: 'clamp' });
    const capturable = !!c?.kind && c.color !== 'w' && dots.includes(a);
    squares.push(
      <Animated.View key={a} style={{ position: 'absolute', left: x * s, top: (n - 1 - y) * s, width: s, height: s, opacity: sc, transform: [{ scale: sc }] }}>
        <Pressable accessibilityLabel={a} onPress={() => onTap(a)} style={{ width: s, height: s, backgroundColor: light ? K.light : K.dark, alignItems: 'center', justifyContent: 'center' }}>
          {c?.ice ? <View style={{ position: 'absolute', left: 0, top: 0 }}><Ice size={s} /></View> : null}
          {danger.includes(a) ? <View style={{ position: 'absolute', left: 0, top: 0, right: 0, bottom: 0, backgroundColor: K.danger }} /> : null}
          {sel === a ? <View style={{ position: 'absolute', left: 0, top: 0, right: 0, bottom: 0, backgroundColor: 'rgba(124,200,255,0.45)' }} /> : null}
          {c?.hole ? <Hole size={s * 0.86} /> : null}
          {c?.portal ? <Animated.View style={{ transform: [{ rotate: spin.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '360deg'] }) }] }}><Portal size={s * 0.86} /></Animated.View> : null}
          {c?.rock ? <Rock size={s * 0.8} /> : null}
          {c?.star ? <Animated.View style={{ transform: [{ rotate: spin.interpolate({ inputRange: [0, 0.5, 1], outputRange: ['-8deg', '8deg', '-8deg'] }) }] }}><Star size={s * 0.62} /></Animated.View> : null}
          {c?.kind ? (last && last.to === a
            ? <Slide key={`${last.from}${last.to}${last.n}`} dx={(xy(last.from)[0] - x) * s} dy={(y - xy(last.from)[1]) * s} ms={260}><KidPiece kind={c.kind} color={c.color ?? 'b'} size={s * 0.92} /></Slide>
            : <View style={{ opacity: c.shield ? 0.95 : 1 }}><KidPiece kind={c.kind} color={c.color ?? 'b'} size={s * 0.92} mood={moods?.[c.color ?? 'b'] ?? (capturable ? 'perigo' : 'feliz')} /></View>) : null}
          {dots.includes(a) ? (c?.kind || c?.star
            ? <View pointerEvents="none" style={{ position: 'absolute', left: 3, top: 3, right: 3, bottom: 3, borderRadius: s, borderWidth: 4, borderColor: K.yellow }} />
            : <View pointerEvents="none" style={{ width: s * 0.3, height: s * 0.3, borderRadius: s, backgroundColor: K.yellow, borderWidth: 3, borderColor: K.ink }} />) : null}
        </Pressable>
      </Animated.View>,
    );
  }
  const mood: Mood = flash === 'bad' ? 'ops' : flash === 'ok' ? 'vitoria' : heroMood ?? 'feliz';
  return (
    <View style={{ width: px + 14, height: px + 14, padding: 7, borderRadius: 24, backgroundColor: flash === 'ok' ? K.ok : flash === 'bad' ? K.bad : K.frame, alignSelf: 'center' }}>
      <View style={{ width: px, height: px, borderRadius: 17, overflow: 'hidden', backgroundColor: K.frame }}>
        {squares}
        {ripple ? (() => { const p = pos(ripple.sq); return (
          <Animated.View key={ripple.id} pointerEvents="none" style={{ position: 'absolute', left: p.left, top: p.top, width: s, height: s, borderRadius: s, borderWidth: 4, borderColor: '#ffffff', opacity: ring.interpolate({ inputRange: [0, 1], outputRange: [0.9, 0] }), transform: [{ scale: ring.interpolate({ inputRange: [0, 1], outputRange: [0.5, 1.5] }) }] }} />
        ); })() : null}
        {fx.map(f => { const [fx_, fy] = xy(f.sq); return (
          <View key={f.id} pointerEvents="none" style={{ position: 'absolute', left: fx_ * s, top: (n - 1 - fy) * s, width: s, height: s, alignItems: 'center', justifyContent: 'center', zIndex: 3 }}>
            {f.star ? <StarPop size={s}><Star size={s * 0.62} /></StarPop> : <Captured size={s} burst colors={[K.yellow, K.bad, K.ok, '#ffffff', K.sky, K.uva]}><KidPiece kind={f.cell.kind!} color={f.cell.color ?? 'b'} size={s * 0.92} mood="tonto" still /></Captured>}
          </View>
        ); })}
        {hero ? (
          <Animated.View pointerEvents="none" style={{ position: 'absolute', width: s, height: s, alignItems: 'center', justifyContent: 'center', zIndex: 4, transform: [...anim.getTranslateTransform(), { scale: hop.interpolate({ inputRange: [0, 0.4, 1], outputRange: [1, 1.22, 1] }) }] }}>
            <Animated.View style={{ opacity: warp, transform: [{ scale: warp }, { rotate: warp.interpolate({ inputRange: [0, 1], outputRange: [trap?.kind === 'hole' ? '540deg' : '-200deg', '0deg'] }) }] }}>
              <KidPiece kind={hero.kind} color={hero.color ?? 'w'} size={s * 0.95} mood={mood} gaze={gz} />
            </Animated.View>
          </Animated.View>
        ) : null}
      </View>
      {hint ? (() => { const p = pos(hint); return (
        <Animated.View pointerEvents="none" style={{ position: 'absolute', left: 7 + p.left, top: 7 + p.top, width: s, height: s, borderRadius: s, borderWidth: 4, borderColor: K.yellow, opacity: ringH.interpolate({ inputRange: [0, 1], outputRange: [0.95, 0] }), transform: [{ scale: ringH.interpolate({ inputRange: [0, 1], outputRange: [0.6, 1.3] }) }] }} />
      ); })() : null}
      {hint ? (
        <Animated.View pointerEvents="none" style={{ position: 'absolute', left: 7, top: 7, zIndex: 9, transform: fly.getTranslateTransform() }}>
          <Faisca size={s * 0.7} />
        </Animated.View>
      ) : null}
      {bubble && hero ? (() => {
        const p = pos(hero.at); const bw = Math.min(230, px * 0.7);
        const left = Math.max(0, Math.min(px - bw, p.left + s / 2 - bw / 2)); const below = p.top < s * 1.2;
        return (
          <Animated.View pointerEvents="none" style={{ position: 'absolute', left: 7 + left, top: below ? 7 + p.top + s * 0.98 : undefined, bottom: below ? undefined : px + 7 - p.top + 2, width: bw, zIndex: 10, opacity: pop, transform: [{ scale: pop.interpolate({ inputRange: [0, 1], outputRange: [0.6, 1] }) }] }}>
            <View style={{ backgroundColor: '#ffffff', borderRadius: 16, borderWidth: 3, borderColor: K.ink, paddingHorizontal: 12, paddingVertical: 7 }}>
              <Text style={{ fontFamily: KF.title, fontSize: 16, color: K.ink, textAlign: 'center' }}>{bubble}</Text>
            </View>
          </Animated.View>
        );
      })() : null}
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

/** Botão de brinquedo: cor viva, contorno de tinta e "degrau" embaixo que afunda ao tocar. */
export function KBtn({ title, onPress, kind = 'yellow', small, style }: { title: string; onPress: () => void; kind?: 'yellow' | 'white' | 'green'; small?: boolean; style?: any }) {
  const bg = kind === 'yellow' ? K.yellow : kind === 'green' ? K.ok : K.card;
  const fg = kind === 'green' ? '#fff' : K.ink;
  return (
    <Pressable onPress={() => { sfx('pop'); onPress(); }} accessibilityRole="button" style={({ pressed }) => [{ borderRadius: 20, backgroundColor: K.ink, paddingBottom: pressed ? 1 : 5, marginTop: pressed ? 4 : 0 }, style]}>
      <View style={{ backgroundColor: bg, borderRadius: 18, borderWidth: 3, borderColor: K.ink, paddingVertical: small ? 9 : 14, paddingHorizontal: 20, alignItems: 'center' }}>
        <Text style={{ fontFamily: KF.title, fontSize: small ? 17 : 20, color: fg }}>{title}</Text>
      </View>
    </Pressable>
  );
}

/** Balão de fala do personagem, com botão de ouvir. Tocar no personagem faz cócegas. */
export function Bubble({ kind, color, text, onSpeak }: { kind: Kind; color: string; text: string; onSpeak?: () => void }) {
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => { v.setValue(0); Animated.timing(v, { toValue: 1, duration: 300, easing: Easing.out(Easing.back(1.8)), useNativeDriver: false }).start(); }, [text]);
  return (
    <View style={{ flexDirection: 'row', alignItems: 'flex-end', gap: 8 }}>
      <View style={{ width: 70, height: 70, borderRadius: 35, backgroundColor: color, borderWidth: 3, borderColor: K.ink, alignItems: 'center', justifyContent: 'center' }}><KidPiece kind={kind} size={58} mood="animado" tickle /></View>
      <Animated.View style={{ flex: 1, backgroundColor: K.card, borderRadius: 20, borderBottomLeftRadius: 6, borderWidth: 3, borderColor: K.ink, padding: 13, gap: 6, opacity: v, transform: [{ scale: v.interpolate({ inputRange: [0, 1], outputRange: [0.9, 1] }) }] }}>
        <Text style={{ fontFamily: KF.semi, fontSize: 18, lineHeight: 24, color: K.ink }}>{text}</Text>
        {onSpeak && canSpeak() ? (
          <Pressable onPress={onSpeak} hitSlop={8} style={{ alignSelf: 'flex-start', flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: '#e3f4ff', borderRadius: 12, borderWidth: 2, borderColor: K.ink, paddingHorizontal: 10, paddingVertical: 4 }}>
            <Svg width={16} height={16} viewBox="0 0 24 24"><Path d="M4 9v6h4l5 4V5L8 9z" fill={K.ink} /><Path d="M16 8.5c1.5 1.8 1.5 5.2 0 7M18.5 6c3 3.3 3 8.7 0 12" stroke={K.ink} strokeWidth={1.8} fill="none" strokeLinecap="round" /></Svg>
            <Text style={{ fontFamily: KF.semi, fontSize: 14, color: K.ink }}>Ouvir</Text>
          </Pressable>
        ) : null}
      </Animated.View>
    </View>
  );
}

/** Cartão de brinquedo (fundo branco, contorno de tinta). */
/** Cadeado para o que ainda não abriu (no lugar de deixar o cartão transparente). */
export const Lock = ({ size = 22, color = '#55627e' }: { size?: number; color?: string }) => (
  <Svg width={size} height={size * 1.15} viewBox="0 0 20 23"><Path d="M5 10 V7 a5 5 0 0 1 10 0 V10" stroke={color} strokeWidth={2.6} fill="none" strokeLinecap="round" /><Rect x={2} y={10} width={16} height={12} rx={3} fill={color} /><Circle cx={10} cy={15.5} r={1.8} fill="#fff" /></Svg>
);

export const KCard = ({ children, style }: { children: React.ReactNode; style?: any }) => (
  <View style={[{ backgroundColor: K.card, borderRadius: 22, borderWidth: 3, borderColor: K.ink, padding: 14 }, style]}>{children}</View>
);

export const BeltIcon = ({ color, tip, size = 40 }: { color: string; tip?: string; size?: number }) => (
  <Svg width={size} height={size * 0.6} viewBox="0 0 50 30"><Rect x={1} y={9} width={48} height={10} rx={3} fill={color} stroke="#26324d" strokeWidth={1.5} />{tip ? <><Rect x={4} y={10.5} width={5} height={7} fill={tip} /><Rect x={41} y={10.5} width={5} height={7} fill={tip} /></> : null}<Path d="M20 19l-5 10M30 19l5 10" stroke="#26324d" strokeWidth={6} strokeLinecap="round" /><Path d="M20 19l-5 10M30 19l5 10" stroke={color} strokeWidth={3.5} strokeLinecap="round" />{tip ? <Path d="M15.5 28l1-2M34.5 28l-1-2" stroke={tip} strokeWidth={3} strokeLinecap="round" /> : null}<Rect x={19} y={7} width={12} height={14} rx={3} fill={color} stroke="#26324d" strokeWidth={1.5} /></Svg>
);
