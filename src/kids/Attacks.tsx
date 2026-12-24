// Como cada peça captura (o ataque vem antes do impacto; o efeito do conjunto vem depois, em Captures.tsx):
// o peão dá uma cabeçada, a torre toma distância e atropela, o bispo passa rodopiando e risca um X, o cavalo salta e
// cai de cima, a rainha chega em piruetas com um anel de estrelas e o rei dá dois passos e carimba com a coroa.
// `hitMs` é o momento do impacto: quem é capturado só reage nessa hora.
import React from 'react';
import { Animated, View } from 'react-native';
import { Circle, Path } from 'react-native-svg';
import type { Kind } from './engine';
import { Art, at, Bit, curve, E, INK, Ring, spread, useRun, V } from './fxKit';
import { isCalm } from './motion';
import type { Skin } from './skins';
import { Trail } from './SkinMoves';
import { Slide } from '../components/Fx';

const HIT: Record<Kind, number> = { p: 320, n: 560, b: 400, r: 470, q: 560, k: 560 };
/** Milissegundos até o impacto. `far` = distância em casas; `drop` = a criança soltou a peça com o dedo (cai direto na casa). */
export const hitMs = (kind: Kind, far: number, drop?: boolean) => isCalm() ? 0 : drop ? 90 : HIT[kind] + Math.min(150, Math.max(0, far - 1) * 25);
/** Nome do golpe, para a Coleção e a Loja. */
export const ATTACK_NAME: Record<Kind, string> = { p: 'Peão: cabeçada!', n: 'Cavalo: salto do alto!', b: 'Bispo: corte em X!', r: 'Torre: trombada!', q: 'Rainha: pirueta estrelada!', k: 'Rei: carimbo real!' };
const AFTER = 420;

type P = { s: number; dx: number; dy: number; v: V; h: number; skin: Skin; children: React.ReactNode };
/** Anda da casa de origem até o destino: `f` diz a fração do caminho em cada momento (0 a 1 do relógio). */
const go = ({ v, dx, dy }: P, f: (t: number) => number, n = 22) => [{ translateX: curve(v, 0, 1, t => dx * (1 - f(t)), undefined, n) }, { translateY: curve(v, 0, 1, t => dy * (1 - f(t)), undefined, n) }];
/** Amassa e estica com os pés no chão. */
const squash = (s: number, sx: any, sy: any) => [{ translateY: s * 0.42 }, { scaleX: sx }, { scaleY: sy }, { translateY: -s * 0.42 }];
const part = (t: number, a: number, b: number) => Math.max(0, Math.min(1, (t - a) / (b - a)));
/** Molejo depois do impacto: volta para 1 balançando. */
const settle = (t: number, h: number, amp: number) => (t < h ? 0 : amp * Math.cos((t - h) / (1 - h) * Math.PI * 3) * Math.pow(1 - (t - h) / (1 - h), 1.6));

function Pawn(p: P) {
  const { s, dx, v, h } = p; const lean = dx > 0 ? -1 : 1;
  // Agacha, pula de cabeça, bate, recua um tiquinho e entra na casa.
  const f = (t: number) => t < h * 0.32 ? 0 : t < h ? E.in(part(t, h * 0.32, h)) : 1 - 0.2 * Math.sin(part(t, h, h + (1 - h) * 0.7) * Math.PI);
  return (
    <Animated.View style={{ transform: [...go(p, f), { translateY: curve(v, h * 0.32, h, t => -Math.sin(t * Math.PI) * 0.35 * s) }, { rotate: curve(v, 0, 1, t => lean * (t < h * 0.32 ? -10 * part(t, 0, h * 0.32) : t < h ? -10 + 38 * part(t, h * 0.32, h) : 28 * (1 - E.out(part(t, h, h + (1 - h) * 0.6)))), 'deg', 22) },
      ...squash(s, curve(v, 0, 1, t => 1 + (t < h * 0.32 ? 0.16 * part(t, 0, h * 0.32) : 0) + settle(t, h, 0.14), undefined, 22), curve(v, 0, 1, t => 1 - (t < h * 0.32 ? 0.24 * part(t, 0, h * 0.32) : 0) - settle(t, h, 0.18), undefined, 22))] }}>{p.children}</Animated.View>
  );
}

function Rook(p: P) {
  const { s, dx, dy, v, h } = p; const len = Math.hypot(dx, dy) || 1; const flat = Math.abs(dx) >= Math.abs(dy);
  const back = (0.24 * s) / len; const w = h * 0.45;
  // Toma distância tremendo e dispara: chega mais rápido do que saiu e passa um pouco do ponto.
  const f = (t: number) => t < w ? -back * E.out(part(t, 0, w)) : t < h ? -back + (1 + back + (0.1 * s) / len) * E.in3(part(t, w, h)) : 1 + ((0.1 * s) / len) * (1 - E.out(part(t, h, h + (1 - h) * 0.5)));
  const along = (t: number) => t < w ? 1 - 0.14 * part(t, 0, w) : t < h ? 0.86 + 0.42 * part(t, w, h) : 1 - settle(t, h, 0.3);
  const across = (t: number) => t < w ? 1 + 0.1 * part(t, 0, w) : t < h ? 1.1 - 0.26 * part(t, w, h) : 1 + settle(t, h, 0.2);
  const ang = (Math.atan2(-dy, -dx) * 180) / Math.PI;
  return (
    <>
      <Animated.View pointerEvents="none" style={{ position: 'absolute', left: s / 2 + dx / 2 - len / 2, top: s / 2 + dy / 2 - s * 0.4, width: len, height: s * 0.8, justifyContent: 'space-between', opacity: at(v, w, h + 0.12, [0, 0.95, 0.9, 0]), transform: [{ rotate: `${ang}deg` }, { scaleX: curve(v, w, h, t => 0.2 + 0.8 * E.in(t)) }] }}>
        {[0.62, 0.85, 0.5].map((q, i) => <View key={i} style={{ height: s * 0.09, width: `${q * 100}%`, borderRadius: s, backgroundColor: '#ffffff', borderWidth: 1.2, borderColor: INK, opacity: 0.85 }} />)}
      </Animated.View>
      <Animated.View style={{ transform: [...go(p, f, 30), { translateX: at(v, 0, w, [0, -0.04 * s, 0.04 * s, -0.05 * s, 0.05 * s, -0.05 * s, 0.05 * s, 0]) }, ...squash(s, curve(v, 0, 1, flat ? along : across, undefined, 26), curve(v, 0, 1, flat ? across : along, undefined, 26))] }}>{p.children}</Animated.View>
    </>
  );
}

function Bishop(p: P) {
  const { s, dx, v, h, skin } = p; const side = dx > 0 ? -1 : 1;
  const f = (t: number) => t < h ? E.io(part(t, h * 0.12, h)) : 1;
  const slash = (dir: 1 | -1, a: number) => (
    <Bit key={dir} s={s} w={1.9} style={{ opacity: at(v, a, a + 0.34, [0, 1, 1, 1, 0]), transform: [{ rotate: `${dir * 45}deg` }, { scaleX: curve(v, a, a + 0.14, t => 0.05 + 0.95 * E.out3(t)) }, { scaleY: at(v, a + 0.1, a + 0.3, [1, 0.15]) }] }}>
      <Art r={20}><Path d="M-19 0 Q0 -5.5 19 0 Q0 5.5 -19 0 Z" fill="#ffffff" stroke={skin.fx === '#ffffff' ? '#5fb8f0' : skin.fx} strokeWidth={2} /><Path d="M-15 0 Q0 -2 15 0 Q0 2 -15 0 Z" fill="#fff6cf" /></Art>
    </Bit>
  );
  return (
    <>
      <Animated.View style={{ transform: [...go(p, f), { translateY: curve(v, 0, h, t => -Math.sin(t * Math.PI) * 0.18 * s) }, { rotate: curve(v, 0, 1, t => side * (t < h ? 360 * E.io(part(t, h * 0.12, h)) : 360 + 60 * settle(t, h, 0.3)), 'deg', 24) }, ...squash(s, curve(v, 0, 1, t => 1 + settle(t, h, 0.12)), curve(v, 0, 1, t => 1 - settle(t, h, 0.14)))] }}>{p.children}</Animated.View>
      {slash(1, h - 0.04)}{slash(-1, h + 0.08)}
    </>
  );
}

function Knight(p: P) {
  const { s, dx, dy, v, h } = p; const lean = dx > 0 ? 1 : -1; const up = h * 0.24, top = h * 0.72;
  const f = (t: number) => t < up ? 0 : t < top ? E.io(part(t, up, top)) : 1;
  // Fica um instante parado lá no alto e despenca.
  const high = (t: number) => t < up ? 0 : t < top ? 1.35 * E.out(part(t, up, top)) : t < h ? 1.35 * (1 - E.in3(part(t, top, h))) : 0.12 * Math.sin(part(t, h, h + (1 - h) * 0.6) * Math.PI);
  return (
    <>
      <Animated.View pointerEvents="none" style={{ position: 'absolute', left: s * 0.16, top: s * 0.8, width: s * 0.68, height: s * 0.18, borderRadius: s, backgroundColor: '#141a2e', opacity: curve(v, 0, 1, t => (t < up ? 0.3 : t < h ? 0.3 - 0.16 * Math.sin(part(t, up, h) * Math.PI) : 0.34 * (1 - part(t, h, h + 0.25)))), transform: [...go(p, f), { scale: at(v, up, h, [1, 0.45, 0.45, 1.1]) }] }} />
      <Animated.View style={{ transform: [...go(p, f), { translateY: curve(v, 0, 1, t => -high(t) * s, undefined, 30) }, { scale: curve(v, 0, h, t => 1 + 0.42 * Math.sin(Math.min(1, t * 1.05) * Math.PI)) }, { rotate: curve(v, 0, h, t => lean * (t < 0.24 ? -8 * (t / 0.24) : t < 0.72 ? -8 + 26 * part(t, 0.24, 0.72) : 18 * (1 - part(t, 0.72, 0.95))), 'deg', 20) },
        ...squash(s, curve(v, 0, 1, t => 1 + (t < up ? 0.18 * part(t, 0, up) : 0) + settle(t, h, 0.34), undefined, 26), curve(v, 0, 1, t => 1 - (t < up ? 0.28 * part(t, 0, up) : 0) - settle(t, h, 0.38), undefined, 26))] }}>{p.children}</Animated.View>
      {/* Rachadinhas no chão e poeira em volta da pancada. */}
      <Bit s={s} w={1.7} style={{ opacity: at(v, h, 1, [0, 0.9, 0.7, 0]), transform: [{ translateY: 0.36 * s }, { scaleX: curve(v, h, h + 0.16, t => 0.3 + 0.7 * E.out3(t)) }, { scaleY: 0.36 }] }}>
        <Art r={20}><Path d="M-5 -2 L-10 -5 L-12 -2 L-19 -6 M5 -3 L9 -8 L13 -6 L18 -11 M-3 4 L-8 9 L-7 13 L-12 18 M4 4 L9 7 L10 12 L17 14 M0 -5 L-2 -11 L2 -14 L0 -19" stroke={INK} strokeWidth={2.2} fill="none" strokeLinecap="round" strokeLinejoin="round" /></Art>
      </Bit>
      <Ring s={s} v={v} a={h} b={Math.min(1, h + 0.34)} to={2.3} flat />
    </>
  );
}

function Queen(p: P) {
  const { s, dx, v, h, skin } = p;
  const f = (t: number) => t < h ? E.io(part(t, 0.02, h)) : 1;
  const star = 'M0 -5 L1.5 -1.5 L5 0 L1.5 1.5 L0 5 L-1.5 1.5 L-5 0 L-1.5 -1.5 Z';
  return (
    <>
      {/* Fita de brilhos que vai girando em volta dela e se abre no impacto. */}
      <Animated.View pointerEvents="none" style={{ position: 'absolute', left: 0, top: 0, width: s, height: s, transform: go(p, f) }}>
        <Bit s={s} w={2} style={{ opacity: at(v, 0.04, Math.min(1, h + 0.3), [0, 1, 1, 1, 0]), transform: [{ rotate: at(v, 0, 1, ['0deg', '760deg']) }, { scale: curve(v, 0, Math.min(1, h + 0.3), t => (t < 0.72 ? 0.35 + 0.3 * t : 0.57 + 0.75 * E.out3((t - 0.72) / 0.28))) }] }}>
          <Art r={20}>{spread(8).map((g, i) => <Path key={i} d={star} transform={`translate(${(Math.cos(g) * 15).toFixed(1)} ${(Math.sin(g) * 15).toFixed(1)}) scale(${i % 2 ? 0.75 : 1.05})`} fill={i % 2 ? '#ffffff' : skin.burst[i % skin.burst.length]} stroke={INK} strokeWidth={0.9} />)}</Art>
        </Bit>
      </Animated.View>
      <Animated.View style={{ transform: [...go(p, f), { translateY: curve(v, 0, h, t => -Math.sin(t * Math.PI) * 0.3 * s) }, { rotate: curve(v, 0, 1, t => (dx > 0 ? -1 : 1) * 14 * Math.sin(part(t, 0, h) * Math.PI), 'deg') }, ...squash(s, curve(v, 0, 1, t => (t < h ? Math.cos(part(t, 0.02, h) * Math.PI * 6) : 1 + settle(t, h, 0.16)), undefined, 40), curve(v, 0, 1, t => 1 + (t < h ? 0.08 : 0) - settle(t, h, 0.2)))] }}>{p.children}</Animated.View>
    </>
  );
}

function King(p: P) {
  const { s, v, h } = p; const mid = h * 0.45;
  const f = (t: number) => t < mid ? 0.4 * E.io(part(t, 0, mid)) : t < h * 0.6 ? 0.4 : t < h ? 0.4 + 0.6 * E.in(part(t, h * 0.6, h)) : 1;
  const step = (t: number) => (t < mid ? 0.16 * Math.sin(part(t, 0, mid) * Math.PI) : t < h * 0.6 ? 0 : t < h ? 0.3 * Math.sin(part(t, h * 0.6, h) * Math.PI) : 0);
  return (
    <>
      <Animated.View style={{ transform: [...go(p, f, 26), { translateY: curve(v, 0, 1, t => -step(t) * s, undefined, 26) }, { rotate: curve(v, 0, 1, t => (t < mid ? -7 * Math.sin(part(t, 0, mid) * Math.PI) : t < h ? 8 * Math.sin(part(t, h * 0.6, h) * Math.PI) : 0), 'deg', 24) }, ...squash(s, curve(v, 0, 1, t => 1 + settle(t, h, 0.22), undefined, 26), curve(v, 0, 1, t => 1 - settle(t, h, 0.24), undefined, 26))] }}>{p.children}</Animated.View>
      {/* A coroa gigante cai de cima e carimba. */}
      <Bit s={s} w={1.5} style={{ opacity: at(v, h * 0.45, Math.min(1, h + 0.3), [0, 0.95, 1, 1, 0]), transform: [{ translateY: curve(v, h * 0.45, h, t => (-1.7 + 1.45 * E.in3(t)) * s) }, { scale: at(v, h, Math.min(1, h + 0.3), [1, 1.25, 1.5]) }] }}>
        <Art r={20}><Path d="M-13 9 L-15 -7 L-7 0 L0 -12 L7 0 L15 -7 L13 9 Q0 13 -13 9 Z" fill="#ffc93c" stroke={INK} strokeWidth={1.8} strokeLinejoin="round" /><Path d="M-12.5 4.5 Q0 8.5 12.5 4.5" stroke="#d9a21c" strokeWidth={1.8} fill="none" />{[[-15, -8, '#ff6b6b'], [0, -13, '#5aa9ff'], [15, -8, '#ff6b6b']].map(([x, y, c]) => <Circle key={x} cx={+x} cy={+y} r={2.4} fill={c as string} stroke={INK} strokeWidth={1.2} />)}<Path d="M-9 5 L-10 -2" stroke="#fff3c4" strokeWidth={2} strokeLinecap="round" /></Art>
      </Bit>
      <Ring s={s} v={v} a={h} b={Math.min(1, h + 0.36)} to={2.4} color="#ffe38a" flat />
    </>
  );
}
/** Solta com o dedo: a peça cai na casa e amassa. */
function Drop({ s, v, children }: P) {
  return <Animated.View style={{ transform: [{ translateY: curve(v, 0, 0.18, t => -0.35 * s * (1 - E.in(t))) }, { scale: curve(v, 0, 0.18, t => 1.22 - 0.22 * t) }, ...squash(s, curve(v, 0, 1, t => 1 + settle(t, 0.18, 0.26), undefined, 24), curve(v, 0, 1, t => 1 - settle(t, 0.18, 0.28), undefined, 24))] }}>{children}</Animated.View>;
}

const ATTACK: Record<Kind, (p: P) => React.ReactElement> = { p: Pawn, n: Knight, b: Bishop, r: Rook, q: Queen, k: King };
/** A peça que captura, indo de (dx, dy) até a casa dela com o golpe próprio; o impacto é em `hit` ms. */
export function AttackFx({ kind, skin, size, dx, dy, hit, drop, children }: { kind: Kind; skin: Skin; size: number; dx: number; dy: number; hit: number; drop?: boolean; children: React.ReactNode }) {
  // "Animações calmas": só desliza até a casa.
  if (isCalm()) return dx || dy ? <Slide dx={dx} dy={dy}>{children}</Slide> : <>{children}</>;
  return <Strike {...{ kind, skin, size, dx, dy, hit, drop }}>{children}</Strike>;
}
function Strike({ kind, skin, size, dx, dy, hit, drop, children }: { kind: Kind; skin: Skin; size: number; dx: number; dy: number; hit: number; drop?: boolean; children: React.ReactNode }) {
  const total = hit + AFTER; const v = useRun(total);
  const A = drop || (!dx && !dy) ? Drop : ATTACK[kind];
  return (
    <View pointerEvents="none" style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
      {drop ? null : <Trail skin={skin} s={size} dx={dx} dy={dy} ms={hit * 0.75} n={5} />}
      <A s={size} dx={dx} dy={dy} v={v} h={hit / total} skin={skin}>{children}</A>
    </View>
  );
}
