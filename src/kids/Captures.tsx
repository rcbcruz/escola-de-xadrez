// O que acontece com a peça capturada. Três tempos:
//  1. espera: ela vê o ataque chegando (cara de susto) até o impacto (`hit`, de Attacks.tsx);
//  2. impacto: clarão, anéis de choque, estilhaços e a palavra de quadrinho; quanto mais vale a peça, maior;
//  3. palco: ela é arremessada para fora da casa (quem capturou fica na casa e não tapa nada) e lá acontece a graça do conjunto.
// Um conjunto novo precisa de uma entrada em `CAP` e outra em `WORD`. Com "Animações calmas", a peça só some devagar.
import React, { useEffect, useState } from 'react';
import { Animated, View } from 'react-native';
import { Circle, Ellipse, Path, Rect } from 'react-native-svg';
import { Captured } from '../components/Fx';
import { Anim, Art, at, Bit, box, Burst, curve, E, INK, Puff, Ring, rnd, spread, Sunburst, useRun, Word } from './fxKit';
import { isCalm } from './motion';
import { hitSound, Sfx, sfx } from './sfx';
export { stageOf } from './stage';
import type { Skin, SkinId } from './skins';

/** Duração do palco e fim do voo: até `F` a peça ainda está no ar, rodopiando. */
const STAGE = 1650, F = 0.2;
/** Quanto o robô (e o fim da partida) espera a mais quando a última jogada foi captura, para dar tempo de ver a cena. */
export const capturePause = (took: boolean) => (took && !isCalm() ? 1000 : 0);
type Scene = { s: number; v: Anim; piece: React.ReactNode; skin: Skin };
/** A peça capturada dentro da cena: some entre `out[0]` e `out[1]`. */
const Who = ({ v, piece, out, tf }: { v: Anim; piece: React.ReactNode; out: [number, number]; tf?: any[] }) => <Animated.View style={{ opacity: at(v, out[0], out[1], [1, 0]), transform: tf ?? [] }}>{piece}</Animated.View>;
const bolt = 'M3 -10 L-7 2 H-1 L-3 10 L7 -2 H1 Z';
const FLAME = 'M1 -10 Q8 -4 6 1 Q8.5 0 8 -3 Q10 5 6 7.5 Q3 9.5 0 9.5 Q-7 9.5 -7 3 Q-7 -1 -4 -4 Q-4 0 -2 0 Q-3 -5 1 -10 Z';
const SPARK = 'M0 -5 L1.3 -1.3 L5 0 L1.3 1.3 L0 5 L-1.3 1.3 L-5 0 L-1.3 -1.3 Z';
/** Brilho de quatro pontas que acende e apaga. */
const Glint = ({ s, v, a, b, x, y, w = 0.5, color = '#ffffff' }: { s: number; v: Anim; a: number; b: number; x: number; y: number; w?: number; color?: string }) => <Bit s={s} w={w} style={{ opacity: at(v, a, b, [0, 1, 1, 0]), transform: [{ translateX: x * s }, { translateY: y * s }, { scale: at(v, a, b, [0.1, 1.2, 0.1]) }, { rotate: at(v, a, b, ['0deg', '90deg']) }] }}><Art r={6}><Path d={SPARK} fill={color} stroke={INK} strokeWidth={0.5} /></Art></Bit>;

/** Turma: fica tonta, com estrelinhas girando na cabeça, e some num "puf" de estrelas. */
function CapDizzy({ s, v, piece, skin }: Scene) {
  return (
    <>
      <Who v={v} piece={piece} out={[0.62, 0.68]} tf={[{ translateY: s * 0.42 }, { rotate: curve(v, F, 0.62, t => Math.sin(t * Math.PI * 5) * 13, 'deg', 24) }, { translateY: -s * 0.42 }, { scale: at(v, 0.55, 0.68, [1, 1.12, 0.4]) }]} />
      {[0, 1, 2, 3].map(i => { const o = (i / 4) * Math.PI * 2; return (
        <Bit key={i} s={s} w={0.24} style={{ opacity: at(v, F, 0.66, [0, 1, 1, 1, 0]), transform: [{ translateX: curve(v, F, 0.66, t => Math.cos(o + t * 13) * 0.46 * s, undefined, 26) }, { translateY: curve(v, F, 0.66, t => (-0.46 + Math.sin(o + t * 13) * 0.13) * s, undefined, 26) }, { scale: curve(v, F, 0.66, t => 0.95 + Math.sin(o + t * 13) * 0.35, undefined, 26) }] }}>
          <Art r={11}><Path d="M0 -10 L3 -3 L10 -3 L4.5 1.5 L6.5 9 L0 4.5 L-6.5 9 L-4.5 1.5 L-10 -3 L-3 -3 Z" fill={i % 2 ? '#ffffff' : '#ffc93c'} stroke={INK} strokeWidth={1.8} strokeLinejoin="round" /></Art>
        </Bit>
      ); })}
      <Puff s={s} v={v} a={0.6} b={0.92} color="#ffffff" />
      <Burst s={s} v={v} a={0.62} b={1} n={9} colors={skin.burst} m="estrela" size={0.26} />
    </>
  );
}

/** Robô: curto-circuito. Raios estalam em volta, ela pisca, incha e desmonta em parafusos, molas e fumaça. */
function CapZap({ s, v, piece, skin }: Scene) {
  return (
    <>
      <Who v={v} piece={piece} out={[0.62, 0.66]} tf={[{ translateX: at(v, F, 0.62, [0, -0.06, 0.06, -0.07, 0.07, -0.08, 0.08, -0.08, 0.08, 0].map(k => k * s)) }, { scale: at(v, F, 0.66, [1, 1.05, 0.98, 1.1, 1, 1.28]) }]} />
      {[0, 1, 2].map(i => (
        <Bit key={i} s={s} w={1.45} style={{ opacity: at(v, F + i * 0.03, 0.64, i % 2 ? [0, 1, 0, 1, 0, 1, 1, 0] : [1, 0, 1, 0, 1, 0, 1, 0]), transform: [{ rotate: `${i * 47}deg` }, { scale: at(v, F, 0.64, [0.8, 1, 0.85, 1.05]) }] }}>
          <Art r={20}><Path d="M-16 -3 L-11 -9 L-9 -4 L-3 -13 L0 -7 L6 -14 L8 -7 L14 -8 L12 -1 L17 3" stroke={INK} strokeWidth={4.4} fill="none" strokeLinejoin="round" strokeLinecap="round" /><Path d="M-16 -3 L-11 -9 L-9 -4 L-3 -13 L0 -7 L6 -14 L8 -7 L14 -8 L12 -1 L17 3" stroke={i % 2 ? '#ffffff' : '#ffe14d'} strokeWidth={2.2} fill="none" strokeLinejoin="round" strokeLinecap="round" /></Art>
        </Bit>
      ))}
      <Bit s={s} w={1.1} style={{ borderRadius: s, backgroundColor: skin.fx, opacity: at(v, 0.6, 0.76, [0, 0.9, 0]), transform: [{ scale: at(v, 0.6, 0.76, [0.4, 1.5]) }] }} />
      <Puff s={s} v={v} a={0.64} b={0.96} color="#c9d2da" size={0.42} />
      <Burst s={s} v={v} a={0.62} b={1} n={10} size={0.24} g={1.5} colors={['#c9d6df', '#ffc93c', skin.b.shade, '#8fa8b8']} draw={(i, c) => (
        <Art r={10}>{i % 3 === 0 ? <><Path d="M-8 0 L-4 -7 L4 -7 L8 0 L4 7 L-4 7 Z" fill={c} stroke={INK} strokeWidth={1.8} /><Circle r={3} fill="#ffffff" stroke={INK} strokeWidth={1.4} /></> : i % 3 === 1 ? <Path d="M-6 8 L6 5 L-6 2 L6 -1 L-6 -4 L6 -7" stroke={c === '#ffc93c' ? c : '#6b7690'} strokeWidth={2.8} fill="none" strokeLinejoin="round" strokeLinecap="round" /> : <><Path d="M-5 -8 H5 V-3 H2.5 V8 H-2.5 V-3 H-5 Z" fill={c} stroke={INK} strokeWidth={1.7} strokeLinejoin="round" /><Path d="M-2.5 1 H2.5 M-2.5 4.5 H2.5" stroke={INK} strokeWidth={1.2} /></>}</Art>
      )} />
    </>
  );
}

/** Drone: nasce uma hélice na cabeça, ela dá uma volta no ar e some lá longe com um brilho. */
function CapLoop({ s, v, piece }: Scene) {
  // Sobe, faz um círculo e vai embora encolhendo.
  const X = (t: number) => t < 0.62 ? Math.sin(t / 0.62 * Math.PI * 2) * 0.5 : 0.7 * E.in((t - 0.62) / 0.38), Y = (t: number) => t < 0.62 ? -(1 - Math.cos(t / 0.62 * Math.PI * 2)) * 0.28 : -0.9 * E.in((t - 0.62) / 0.38);
  const path = [{ translateX: curve(v, F, 0.86, t => X(t) * s, undefined, 26) }, { translateY: curve(v, F, 0.86, t => Y(t) * s, undefined, 26) }];
  const size = curve(v, F, 0.86, t => (t < 0.55 ? 1 : 1 - 0.85 * E.in((t - 0.55) / 0.45)));
  return (
    <>
      {[0.1, 0.22, 0.34, 0.46, 0.58, 0.72, 0.85].map((t, i) => (
        <Bit key={i} s={s} w={0.3 - i * 0.02} style={{ opacity: at(v, F + t * 0.66, Math.min(1, F + t * 0.66 + 0.3), [0, 0.95, 0]), transform: [{ translateX: X(t) * s }, { translateY: (Y(t) + 0.25) * s }, { scale: at(v, F + t * 0.66, F + t * 0.66 + 0.3, [0.4, 1.3]) }] }}><Art r={10}><Circle r={8} fill="#ffffff" stroke={INK} strokeWidth={1.4} /></Art></Bit>
      ))}
      <Animated.View style={{ opacity: at(v, 0.8, 0.86, [1, 0]), transform: [...path, { rotate: curve(v, F, 0.86, t => (t < 0.62 ? (t / 0.62) * 360 : 360 + 25), 'deg', 20) }, { scale: size }] }}>
        {piece}
        <Animated.View pointerEvents="none" style={{ position: 'absolute', left: 0, top: -0.22 * s, width: s * 0.94, height: 0.3 * s, opacity: at(v, 0.1, F, [0, 1]), transform: [{ scaleX: at(v, F, 0.86, Array.from({ length: 25 }, (_, i) => (i % 2 ? 0.15 : 1))) }] }}>
          <Art r={10}><Ellipse cx={-10} cy={0} rx={10} ry={3} fill="#ff9a3d" stroke={INK} strokeWidth={1.6} /><Ellipse cx={10} cy={0} rx={10} ry={3} fill="#ff9a3d" stroke={INK} strokeWidth={1.6} /><Circle r={2.6} fill="#ffc93c" stroke={INK} strokeWidth={1.4} /></Art>
        </Animated.View>
      </Animated.View>
      <Glint s={s} v={v} a={0.82} b={1} x={0.7} y={-0.9} w={0.8} color="#fff3a6" />
    </>
  );
}

/** Pirata: abre um laguinho, ela mergulha com um splash alto, sobem bolhas e passa uma barbatana. */
function CapSplash({ s, v, piece }: Scene) {
  return (
    <>
      <Bit s={s} w={1.7} style={{ opacity: at(v, 0.06, 1, [0, 1, 1, 1, 1, 1, 0]), transform: [{ translateY: 0.42 * s }, { scaleX: curve(v, 0.06, 0.32, t => E.back(t)) }, { scaleY: 0.34 }] }}>
        <Art r={20}><Circle r={18.5} fill="#3f8fc4" stroke={INK} strokeWidth={2.2} /><Circle r={14} fill="#5aa7d6" /><Circle r={8} fill="#8fd0f5" /></Art>
      </Bit>
      <Who v={v} piece={piece} out={[0.4, 0.44]} tf={[{ translateY: curve(v, F, 0.44, t => (-0.45 * Math.sin(Math.min(1, t * 1.6) * Math.PI) * (t < 0.62 ? 1 : 0) + 0.55 * E.in(Math.max(0, (t - 0.4) / 0.6))) * s) }, { rotate: at(v, F, 0.44, ['0deg', '-20deg', '180deg']) }, { scale: at(v, 0.34, 0.44, [1, 0.6]) }]} />
      {/* Coroa de água. */}
      <Bit s={s} w={1.3} style={{ opacity: at(v, 0.4, 0.66, [0, 1, 1, 0]), transform: [{ translateY: 0.02 * s }, { translateY: 0.4 * s }, { scaleY: curve(v, 0.4, 0.66, t => Math.sin(Math.min(1, t * 1.15) * Math.PI) * 1.05 + 0.05) }, { scaleX: curve(v, 0.4, 0.66, t => 0.6 + 0.5 * t) }, { translateY: -0.4 * s }] }}>
        <Art r={20}><Path d="M-13 13 Q-18 0 -15 -9 Q-9 -4 -8 2 Q-8 -9 -4 -16 Q0 -8 0 0 Q1 -10 6 -15 Q9 -7 8 2 Q11 -5 16 -8 Q18 1 13 13 Q0 17 -13 13 Z" fill="#8fd0f5" stroke={INK} strokeWidth={1.7} strokeLinejoin="round" /><Path d="M-10 9 Q-12 2 -11 -2 M3 9 Q5 0 6 -7 M-4 8 Q-5 0 -4 -7" stroke="#ffffff" strokeWidth={2} fill="none" strokeLinecap="round" /></Art>
      </Bit>
      <Burst s={s} v={v} a={0.41} b={0.86} n={11} y={0.3} cone={2.2} reach={0.9} up={0.5} g={1.9} size={0.17} colors={['#8fd0f5', '#ffffff', '#5aa7d6']} draw={(_, c) => <Art r={10}><Path d="M0 -9 Q7 2 0 8 Q-7 2 0 -9 Z" fill={c} stroke={INK} strokeWidth={1.6} /></Art>} />
      {[0.5, 0.62].map((a, i) => <Bit key={i} s={s} w={1.2} style={{ opacity: at(v, a, a + 0.3, [0.95, 0]), transform: [{ translateY: 0.42 * s }, { scaleX: at(v, a, a + 0.3, [0.4, 1.35]) }, { scaleY: at(v, a, a + 0.3, [0.13, 0.44]) }] }}><Art r={20}><Circle r={17} fill="none" stroke="#ffffff" strokeWidth={2.4} /></Art></Bit>)}
      <Bit s={s} w={0.52} style={{ opacity: at(v, 0.58, 0.98, [0, 1, 1, 1, 0]), transform: [{ translateX: curve(v, 0.58, 0.98, t => (-0.55 + 1.1 * t) * s) }, { translateY: curve(v, 0.58, 0.98, t => (0.27 + Math.sin(t * 9) * 0.03) * s) }] }}><Art r={10}><Path d="M-8 9 Q-3 -8 5 -9 Q2 0 8 9 Z" fill="#6b7f9c" stroke={INK} strokeWidth={1.8} strokeLinejoin="round" /></Art></Bit>
    </>
  );
}

/** Dragão: pega fogo embaixo, ela pula de pé quente e dispara para o alto como um foguete. */
function CapHotFoot({ s, v, piece }: Scene) {
  return (
    <>
      <Puff s={s} v={v} a={0.6} b={0.98} color="#c9d2da" size={0.46} y={0.3} reach={0.5} />
      {[[-0.32, '#ff6b3d'], [0.3, '#ff6b3d'], [-0.16, '#ff9a3d'], [0.16, '#ffc93c'], [0, '#ffe38a']].map(([x, c], i) => (
        <Bit key={i} s={s} w={0.62 - i * 0.04} style={{ opacity: at(v, 0.14, 0.72, [0, 1, 1, 1, 1, 0]), transform: [{ translateX: +x * s }, { translateY: (0.3 + (i % 2) * 0.04) * s }, { translateY: 0.25 * s }, { scaleY: curve(v, 0.14, 0.72, t => 0.55 + 0.75 * E.out(Math.min(1, t * 2)) + Math.sin(t * 26 + i * 2) * 0.16, undefined, 26) }, { scaleX: curve(v, 0.14, 0.72, t => 1 + Math.sin(t * 22 + i) * 0.1, undefined, 26) }, { translateY: -0.25 * s }] }}><Art r={10.5}><Path d={FLAME} fill={c as string} stroke={INK} strokeWidth={1.3} strokeLinejoin="round" /></Art></Bit>
      ))}
      <Who v={v} piece={piece} out={[0.82, 0.9]} tf={[{ translateY: curve(v, F, 0.9, t => (t < 0.55 ? -Math.abs(Math.sin(t / 0.55 * Math.PI * 3)) * 0.3 : -2.1 * E.in3((t - 0.55) / 0.45)) * s, undefined, 30) }, { rotate: curve(v, F, 0.9, t => (t < 0.55 ? Math.sin(t / 0.55 * Math.PI * 6) * 12 : 0), 'deg', 30) }, { scaleY: at(v, 0.55, 0.9, [1, 0.82, 1.3, 1.2]) }]} />
      <Burst s={s} v={v} a={0.5} b={1} n={10} y={0.25} cone={2.4} g={-0.5} reach={0.55} up={0.5} size={0.13} colors={['#ffc93c', '#ff8a3d', '#ffe38a']} draw={(_, c) => <Art r={10}><Circle r={8} fill={c} stroke={INK} strokeWidth={1.6} /></Art>} />
    </>
  );
}

/** Lorde Bagunça: um funil de vento cresce, ela roda em volta dele subindo e o vento engole. */
function CapTwister({ s, v, piece, skin, leaves }: Scene & { leaves?: boolean }) {
  const orbit = (t: number, amp: number, o = 0) => Math.sin(t * Math.PI * 7 + o) * amp;
  const colors = leaves ? ['#4fb868', '#ffd23c', '#ff9a3d'] : skin.burst;
  return (
    <>
      <Animated.View style={{ position: 'absolute', left: 0, top: 0, width: s, height: s, alignItems: 'center', justifyContent: 'center', opacity: at(v, 0.08, 0.98, [0, 1, 1, 1, 0]), transform: [{ translateY: 0.45 * s }, { scaleY: curve(v, 0.08, 0.34, t => E.back(t)) }, { translateY: -0.45 * s }, { translateX: curve(v, 0.7, 1, t => 0.5 * E.in(t) * s) }] }}>
        {[0, 1, 2, 3, 4].map(i => (
          <Bit key={i} s={s} w={0.5 + i * 0.24} style={{ transform: [{ translateY: (0.42 - i * 0.25) * s }, { translateX: curve(v, 0.08, 1, t => Math.sin(t * 24 + i * 0.9) * 0.05 * s, undefined, 30) }, { scaleY: 0.34 }, { rotate: at(v, 0, 1, ['0deg', `${1300 + i * 120}deg`]) }] }}>
            <Art r={20}><Circle r={17} fill="#ffffff" fillOpacity={0.32} stroke={INK} strokeWidth={1.5} strokeOpacity={0.6} /><Path d="M-17 0 A17 17 0 0 1 12 -12 M17 0 A17 17 0 0 1 -12 12" stroke={skin.fx} strokeWidth={5} fill="none" strokeLinecap="round" /><Path d="M-11 4 A11.5 11.5 0 0 0 9 7" stroke="#ffffff" strokeWidth={3} fill="none" strokeLinecap="round" /></Art>
          </Bit>
        ))}
      </Animated.View>
      <Who v={v} piece={piece} out={[0.74, 0.84]} tf={[{ translateX: curve(v, F, 0.84, t => orbit(t, 0.45 * (1 - t * 0.5)) * s, undefined, 30) }, { translateY: curve(v, F, 0.84, t => (0.05 - 0.75 * E.in(t)) * s) }, { rotate: at(v, F, 0.84, ['0deg', '900deg']) }, { scale: at(v, F, 0.84, [1, 0.85, 0.3]) }]} />
      {[0, 1, 2, 3, 4, 5].map(i => (
        <Bit key={i} s={s} w={0.2} style={{ opacity: at(v, 0.16, 0.95, [0, 1, 1, 1, 0]), transform: [{ translateX: curve(v, 0.16, 0.95, t => orbit(t, 0.62 - i * 0.04, i * 1.1) * s, undefined, 30) }, { translateY: curve(v, 0.16, 0.95, t => (0.35 - i * 0.16 - t * 0.35) * s) }, { rotate: at(v, 0.16, 0.95, ['0deg', `${i % 2 ? 700 : -700}deg`]) }] }}>
          <Art r={9}><Path d={leaves ? 'M-6 6 Q-7 -6 6 -6 Q7 6 -6 6 Z' : i % 2 ? 'M-6 -4 H6 V4 H-6 Z' : SPARK} fill={colors[i % colors.length]} stroke={INK} strokeWidth={1.5} strokeLinejoin="round" /></Art>
        </Bit>
      ))}
    </>
  );
}
/** Saci: o redemoinho leva a peça, sobram folhas e o gorro vermelho desce balançando. */
function CapSaci(g: Scene) {
  const { s, v } = g;
  return (
    <>
      <CapTwister {...g} leaves />
      <Bit s={s} w={0.62} style={{ opacity: at(v, 0.62, 1, [0, 1, 1, 1, 1, 0]), transform: [{ translateY: curve(v, 0.62, 0.95, t => (-0.75 + 1.05 * t) * s) }, { translateX: curve(v, 0.62, 0.95, t => Math.sin(t * 9) * 0.2 * (1 - t) * s) }, { rotate: curve(v, 0.62, 0.95, t => Math.sin(t * 9) * 24 * (1 - t), 'deg') }] }}>
        <Art r={28}><Path d="M-24 13 Q-25 -11 -2 -18 Q24 -21 29 0 Q31 8 25 8 Q20 -2 18 13 Q-3 20 -24 13 Z" fill="#e8392f" stroke={INK} strokeWidth={3.4} strokeLinejoin="round" /><Path d="M-17 4 Q-14 -8 -3 -11" stroke="#ffffff" strokeOpacity={0.6} strokeWidth={3} fill="none" strokeLinecap="round" /></Art>
      </Bit>
    </>
  );
}

/** Monstros: some numa fumaça roxa e verde, sobe um fantasminha dançando e saem morcegos batendo asa. */
function CapBoo({ s, v, piece, skin }: Scene) {
  return (
    <>
      <Who v={v} piece={piece} out={[0.34, 0.42]} tf={[{ scaleX: at(v, F, 0.42, [1, 1.25, 0.6]) }, { scaleY: at(v, F, 0.42, [1, 0.75, 1.35]) }]} />
      <Puff s={s} v={v} a={0.26} b={0.68} color={skin.fx} size={0.56} /><Puff s={s} v={v} a={0.3} b={0.78} color="#b79cf0" size={0.44} reach={0.6} n={5} />
      {[[-1, 0.7], [1, 0.55], [0.35, 0.95]].map(([d, h], i) => (
        <Bit key={i} s={s} w={0.46} style={{ opacity: at(v, 0.36 + i * 0.04, 0.95, [0, 1, 1, 1, 0]), transform: [{ translateX: curve(v, 0.36 + i * 0.04, 0.95, t => (d * t * 0.95 + Math.sin(t * 9) * 0.08) * s) }, { translateY: curve(v, 0.36 + i * 0.04, 0.95, t => (-h * E.out(t) + Math.sin(t * 12) * 0.05) * s) }] }}>
          <Animated.View style={{ flex: 1, transform: [{ scaleY: at(v, 0.36, 0.95, Array.from({ length: 15 }, (_, k) => (k % 2 ? 0.35 : 1))) }] }}><Art r={11}><Path d="M0 -2 L2 -5 L3 -2 Q8 -6 10 -1 Q7 -1 6 3 Q3 1 0 6 Q-3 1 -6 3 Q-7 -1 -10 -1 Q-8 -6 -3 -2 L-2 -5 Z" fill="#5b4f7d" stroke={INK} strokeWidth={1.3} strokeLinejoin="round" /></Art></Animated.View>
        </Bit>
      ))}
      <Bit s={s} w={0.95} style={{ opacity: at(v, 0.34, 1, [0, 1, 1, 1, 0]), transform: [{ translateY: curve(v, 0.34, 1, t => (0.15 - 0.95 * t) * s) }, { translateX: curve(v, 0.34, 1, t => Math.sin(t * 10) * 0.14 * s, undefined, 20) }, { rotate: curve(v, 0.34, 1, t => Math.cos(t * 10) * 10, 'deg', 20) }, { scale: curve(v, 0.34, 0.5, t => 0.3 + 0.7 * E.back(t)) }] }}>
        <Art r={13}><Path d="M-8 10 V-2 C-8 -12 8 -12 8 -2 V10 L5 7 L2 10 L-1 7 L-4 10 L-6 8 Z" fill="#ffffff" stroke={INK} strokeWidth={1.4} strokeLinejoin="round" /><Path d="M-8 0 Q-12 -2 -11 -6 M8 0 Q12 -2 11 -6" stroke={INK} strokeWidth={3.4} strokeLinecap="round" fill="none" /><Path d="M-8 0 Q-12 -2 -11 -6 M8 0 Q12 -2 11 -6" stroke="#ffffff" strokeWidth={1.4} strokeLinecap="round" fill="none" /><Ellipse cx={-3} cy={-3} rx={1.5} ry={2.1} fill={INK} /><Ellipse cx={3} cy={-3} rx={1.5} ry={2.1} fill={INK} /><Ellipse cx={0} cy={2.5} rx={2} ry={2.8} fill="#ff6b8a" stroke={INK} strokeWidth={1.1} /><Circle cx={-5.5} cy={0} r={1.2} fill="#ffb3c7" /><Circle cx={5.5} cy={0} r={1.2} fill="#ffb3c7" /></Art>
      </Bit>
    </>
  );
}

const ICE = ['M-7 -6 L8 -2 L-2 8 Z', 'M-6 -8 L7 0 L-4 6 Z', 'M-3 -9 L6 -3 L3 8 L-6 3 Z'];
/** Bloco de gelo que sobe em volta da peça. `a`–`b`: tempo de congelar; some em `out`. */
const IceBlock = ({ s, v, a, b, out }: { s: number; v: Anim; a: number; b: number; out: number }) => (
  <Bit s={s} w={1.16} style={{ opacity: Animated.multiply(at(v, a, a + 0.05, [0, 1]), at(v, out, out + 0.03, [1, 0])), transform: [{ translateY: 0.5 * s }, { scaleY: curve(v, a, b, t => 0.1 + 0.9 * E.back(t)) }, { translateY: -0.5 * s }] }}>
    <Art r={20}><Path d="M-15 -14 L-6 -18 L8 -17 L16 -11 L17 12 L10 18 L-12 18 L-17 10 Z" fill="#bfeaff" fillOpacity={0.72} stroke={INK} strokeWidth={1.8} strokeLinejoin="round" /><Path d="M-15 -14 L-8 -9 L8 -9 L16 -11 M-8 -9 L-9 18 M8 -9 L10 18" stroke="#ffffff" strokeWidth={1.6} fill="none" strokeLinejoin="round" /><Path d="M-13 -3 L-11 6 M-5 -5 L4 -5" stroke="#ffffff" strokeWidth={2.6} strokeLinecap="round" /></Art>
  </Bit>
);
const Shards = ({ s, v, a, seed }: { s: number; v: Anim; a: number; seed?: number }) => <><Burst s={s} v={v} a={a} b={1} n={12} seed={seed} reach={1.05} g={1.7} size={0.27} colors={['#d6f1ff', '#ffffff', '#9fdcff']} draw={(i, c) => <Art r={10}><Path d={ICE[i % 3]} fill={c} stroke={INK} strokeWidth={1.5} strokeLinejoin="round" /></Art>} /><Burst s={s} v={v} a={a} b={1} n={6} seed={7} reach={0.7} g={0.4} size={0.22} colors={['#ffffff', '#7cd3ff']} m="floco" /></>;
/** Gelo: congela de baixo para cima, as rachaduras correm pelo bloco e ele estoura em caquinhos. */
function CapFreeze({ s, v, piece }: Scene) {
  const cracks = ['M2 -17 L-2 -8 L4 -3 L0 4', 'M4 -3 L12 1 L10 8 L15 12', 'M0 4 L-8 7 L-6 14 L-12 17'];
  return (
    <>
      <Who v={v} piece={piece} out={[0.62, 0.64]} tf={[{ translateX: at(v, 0.5, 0.62, [0, -0.03 * s, 0.03 * s, -0.04 * s, 0.04 * s, 0]) }]} />
      <IceBlock s={s} v={v} a={0.17} b={0.36} out={0.62} />
      {cracks.map((d, i) => <Bit key={i} s={s} w={1.16} style={{ opacity: Animated.multiply(at(v, 0.42 + i * 0.06, 0.44 + i * 0.06, [0, 1]), at(v, 0.62, 0.65, [1, 0])) }}><Art r={20}><Path d={d} stroke={INK} strokeWidth={2} fill="none" strokeLinejoin="round" strokeLinecap="round" /></Art></Bit>)}
      <Glint s={s} v={v} a={0.34} b={0.5} x={-0.3} y={-0.3} w={0.42} />
      <Shards s={s} v={v} a={0.61} />
    </>
  );
}
/** Magnus: congela e um martelão de brinquedo viking desce e estilhaça o gelo. */
function CapHammer({ s, v, piece }: Scene) {
  return (
    <>
      <Who v={v} piece={piece} out={[0.6, 0.62]} tf={[{ scaleY: at(v, 0.57, 0.61, [1, 0.6]) }]} />
      <IceBlock s={s} v={v} a={0.17} b={0.34} out={0.595} />
      <Animated.View pointerEvents="none" style={{ position: 'absolute', left: 0.25 * s, top: -0.72 * s, width: 1.3 * s, height: 1.3 * s, opacity: at(v, 0.3, 0.94, [0, 1, 1, 1, 1, 0]), transform: [{ translateX: 0.42 * s }, { translateY: 0.42 * s }, { rotate: curve(v, 0.3, 0.94, t => (t < 0.32 ? 20 + 32 * E.out(t / 0.32) : t < 0.46 ? 52 - 112 * E.in3((t - 0.32) / 0.14) : -60 + 14 * Math.sin(Math.min(1, (t - 0.46) / 0.2) * Math.PI)), 'deg', 40) }, { translateX: -0.42 * s }, { translateY: -0.42 * s }] }}>
        <Art r={20}><Path d="M-7 -8 L13 12 L16 9 L-4 -11 Z" fill="#a8703e" stroke={INK} strokeWidth={1.7} strokeLinejoin="round" /><Path d="M-18 -5 L-5 -18 L3 -10 L-10 3 Z" fill="#c7ced9" stroke={INK} strokeWidth={1.8} strokeLinejoin="round" /><Path d="M-16 -7 L-13 -4 M-7 -16 L-4 -13" stroke="#ffc93c" strokeWidth={2.6} strokeLinecap="round" /><Path d="M-13 -8 L-7 -14" stroke="#ffffff" strokeWidth={2} strokeLinecap="round" /></Art>
      </Animated.View>
      <Ring s={s} v={v} a={0.59} b={0.82} to={2.2} color="#dff3ff" />
      <Shards s={s} v={v} a={0.59} seed={3} />
    </>
  );
}

/** Espaço: o disco voador chega freando, puxa a peça no raio de luz, comemora e dispara para longe. */
function CapBeam({ s, v, piece }: Scene) {
  const fly = [{ translateX: curve(v, 0.05, 1, t => (t < 0.24 ? -1.5 * (1 - E.back(t / 0.24)) : t < 0.8 ? Math.sin(t * 14) * 0.05 : 1.9 * E.in3((t - 0.8) / 0.2)) * s, undefined, 40) }, { translateY: curve(v, 0.05, 1, t => (t < 0.8 ? -0.78 + Math.sin(t * 17) * 0.04 : -0.78 - 0.5 * E.in((t - 0.8) / 0.2)) * s, undefined, 40) }, { rotate: curve(v, 0.05, 1, t => (t < 0.24 ? 16 * (1 - t / 0.24) : t < 0.8 ? Math.sin(t * 20) * 5 : -16), 'deg', 40) }];
  return (
    <>
      <Animated.View pointerEvents="none" style={{ position: 'absolute', left: -0.18 * s, top: -0.72 * s, width: 1.36 * s, height: 1.7 * s, opacity: at(v, 0.24, 0.76, [0, 0.8, 0.6, 0.85, 0.6, 0.8, 0]), transform: [{ translateY: -0.85 * s }, { scaleY: at(v, 0.24, 0.32, [0.1, 1]) }, { translateY: 0.85 * s }] }}>
        <Art r={20}><Path d="M-5 -20 H5 L16 20 H-16 Z" fill="#fff3a6" /><Path d="M-2 -20 H2 L6 20 H-6 Z" fill="#ffffff" fillOpacity={0.7} /></Art>
      </Animated.View>
      {[0, 1, 2].map(i => <Bit key={i} s={s} w={0.95 - i * 0.12} style={{ opacity: at(v, 0.3 + i * 0.12, 0.52 + i * 0.12, [0, 1, 0]), transform: [{ translateY: at(v, 0.3 + i * 0.12, 0.52 + i * 0.12, [0.5 * s, -0.4 * s]) }, { scaleX: at(v, 0.3 + i * 0.12, 0.52 + i * 0.12, [1, 0.4]) }, { scaleY: 0.3 }] }}><Art r={20}><Circle r={17} fill="none" stroke="#ffffff" strokeWidth={3.4} /></Art></Bit>)}
      <Who v={v} piece={piece} out={[0.68, 0.74]} tf={[{ translateY: curve(v, 0.3, 0.74, t => -0.72 * E.io(t) * s) }, { rotate: at(v, 0.3, 0.74, ['0deg', '20deg', '-20deg', '360deg']) }, { scale: at(v, 0.3, 0.74, [1, 0.95, 0.75, 0.15]) }]} />
      <Bit s={s} w={1.25} style={{ opacity: at(v, 0.05, 1, [0, 1, 1, 1, 1, 1, 1, 0]), transform: fly }}>
        <Art r={20}><Ellipse cx={0} cy={-5} rx={9} ry={8} fill="#cfeeff" stroke={INK} strokeWidth={1.7} /><Ellipse cx={0} cy={-5} rx={4.2} ry={4.8} fill="#7ad36b" stroke={INK} strokeWidth={1.2} /><Circle cx={-1.7} cy={-6} r={1.1} fill={INK} /><Circle cx={1.7} cy={-6} r={1.1} fill={INK} /><Ellipse cx={0} cy={3} rx={18.5} ry={6.2} fill="#b07cff" stroke={INK} strokeWidth={1.9} /><Path d="M-14 1 Q0 -3 14 1" stroke="#ffffff" strokeOpacity={0.6} strokeWidth={1.8} fill="none" strokeLinecap="round" />{[-12, -4, 4, 12].map((x, i) => <Circle key={x} cx={x} cy={4.5} r={1.8} fill={i % 2 ? '#ffe38a' : '#7cf2ff'} stroke={INK} strokeWidth={0.8} />)}</Art>
      </Bit>
      <Glint s={s} v={v} a={0.7} b={0.84} x={0} y={-0.75} w={0.7} color="#fff3a6" />
    </>
  );
}

/** Judit: uma cabeça de dragão aparece do lado e sopra; a peça sai chamuscada num "puf" de brasas. */
function CapDragon({ s, v, piece }: Scene) {
  return (
    <>
      <Who v={v} piece={piece} out={[0.66, 0.72]} tf={[{ translateX: curve(v, 0.4, 0.68, t => (0.16 * E.out(t) + Math.sin(t * 40) * 0.025) * s, undefined, 24) }, { rotate: at(v, 0.4, 0.68, ['0deg', '10deg', '6deg', '14deg']) }]} />
      {/* Jato de fogo: labaredas saindo da boca, uma atrás da outra. */}
      {Array.from({ length: 9 }, (_, i) => { const a = 0.36 + i * 0.028; const c = ['#ff6b3d', '#ffc93c', '#ff9a3d', '#ffe38a'][i % 4]; return (
        <Bit key={i} s={s} w={0.42 + (i % 3) * 0.08} style={{ opacity: at(v, a, a + 0.2, [0, 1, 1, 0]), transform: [{ translateX: curve(v, a, a + 0.2, t => (-0.52 + 1.15 * E.out(t)) * s) }, { translateY: curve(v, a, a + 0.2, t => (0.02 + (rnd(i, 4) - 0.5) * 0.7 * t) * s) }, { rotate: '90deg' }, { scale: at(v, a, a + 0.2, [0.35, 1.15, 1.35]) }] }}><Art r={10.5}><Path d={FLAME} fill={c} stroke={INK} strokeWidth={1.1} strokeLinejoin="round" /></Art></Bit>
      ); })}
      <Bit s={s} w={1.12} style={{ opacity: at(v, 0.14, 0.94, [0, 1, 1, 1, 1, 0]), transform: [{ translateX: curve(v, 0.14, 0.94, t => (t < 0.25 ? -1.5 + 0.62 * E.back(t / 0.25) : t < 0.72 ? -0.88 - (t < 0.32 ? 0.08 : 0) : -0.88 - 0.6 * E.in((t - 0.72) / 0.28)) * s, undefined, 30) }, { translateY: -0.02 * s }, { rotate: curve(v, 0.14, 0.94, t => (t < 0.28 ? -14 * (t / 0.28) : t < 0.7 ? 5 + Math.sin(t * 60) * 1.5 : 0), 'deg', 30) }] }}>
        <Art r={20}><Path d="M-20 12 Q-16 -6 -6 -10 L-10 -19 L0 -12 L2 -20 L7 -10 Q16 -8 19 -2 L17 2 L8 2 L16 5 L14 9 Q2 12 -4 10 Q-8 14 -10 20 L-20 20 Z" fill="#d9382b" stroke={INK} strokeWidth={1.8} strokeLinejoin="round" /><Path d="M-10 -19 L0 -12 L-6 -10 Z M2 -20 L7 -10 L0 -12 Z" fill="#ffc93c" stroke={INK} strokeWidth={1.3} strokeLinejoin="round" /><Path d="M-20 20 L-13 11 L-7 12 L-10 20 Z" fill="#ffb066" stroke={INK} strokeWidth={1.2} /><Circle cx={3} cy={-4.5} r={3} fill="#ffffff" stroke={INK} strokeWidth={1.3} /><Circle cx={4} cy={-4.2} r={1.5} fill={INK} /><Path d="M-1 -9 L7 -7.5" stroke={INK} strokeWidth={1.7} strokeLinecap="round" /><Circle cx={15.5} cy={-3.5} r={1} fill={INK} /><Path d="M11 2 L12.2 4 L13.4 2" fill="#ffffff" stroke={INK} strokeWidth={0.8} /></Art>
      </Bit>
      <Puff s={s} v={v} a={0.64} b={0.96} color="#8b93a5" size={0.44} x={0.15} />
      <Burst s={s} v={v} a={0.62} b={1} n={11} x={0.15} g={-0.35} reach={0.75} up={0.3} size={0.14} colors={['#ffc93c', '#ff8a3d', '#ff6b3d', '#ffe38a']} draw={(_, c) => <Art r={10}><Circle r={8} fill={c} stroke={INK} strokeWidth={1.6} /></Art>} />
    </>
  );
}

/** Kasparov: fecha uma nuvem de tempestade em cima dela e caem três raios, cada um mais forte. */
function CapStorm({ s, v, piece }: Scene) {
  const hits = [0.34, 0.47, 0.6];
  return (
    <>
      {hits.map((a, i) => <Bit key={'f' + i} s={s} w={1.5 + i * 0.3} style={{ borderRadius: s * 2, backgroundColor: '#fffbe0', opacity: at(v, a, a + 0.09, [0, 0.95, 0]) }} />)}
      <Who v={v} piece={piece} out={[0.64, 0.72]} tf={[{ translateX: at(v, 0.34, 0.66, [0, -0.07, 0.07, -0.04, 0.04, -0.08, 0.08, -0.04, 0.09, 0].map(k => k * s)) }, { scaleY: at(v, 0.34, 0.72, [1, 0.88, 1.08, 0.86, 1.1, 0.4]) }]} />
      {hits.map((a, i) => (
        <Bit key={i} s={s} w={1 + i * 0.14} style={{ opacity: at(v, a, a + 0.12, [0, 1, 0.5, 1, 0]), transform: [{ translateX: [-0.12, 0.14, 0][i] * s }, { translateY: -0.2 * s }, { rotate: `${[10, -12, 0][i]}deg` }, { scaleY: at(v, a, a + 0.03, [0.3, 1.15]) }] }}><Art r={11}><Path d={bolt} fill="#ffe14d" stroke={INK} strokeWidth={1.2} strokeLinejoin="round" /></Art></Bit>
      ))}
      <Bit s={s} w={1.5} style={{ opacity: at(v, 0.1, 0.95, [0, 1, 1, 1, 1, 0]), transform: [{ translateY: curve(v, 0.1, 0.95, t => (-0.95 + 0.1 * Math.sin(t * 8)) * s) }, { translateX: curve(v, 0.1, 0.95, t => (t < 0.2 ? -0.7 * (1 - E.out3(t / 0.2)) : 0) * s) }, { scale: at(v, 0.34, 0.66, [1, 1.12, 1, 1.12, 1, 1.2, 1]) }] }}>
        <Art r={20}><Path d="M-15 7 Q-20 5 -18 -1 Q-17 -7 -10 -6 Q-8 -13 0 -12 Q7 -14 10 -7 Q17 -8 18 -1 Q19 6 13 7 Z" fill="#5b648f" stroke={INK} strokeWidth={1.8} strokeLinejoin="round" /><Path d="M-12 -2 Q-8 -8 -2 -7 M5 -6 Q10 -5 11 -1" stroke="#9aa6d8" strokeWidth={2.4} fill="none" strokeLinecap="round" /></Art>
      </Bit>
      <Burst s={s} v={v} a={0.61} b={1} n={13} reach={1} size={0.2} colors={['#ffe14d', '#ffffff', '#7c8cff']} draw={(i, c) => <Art r={i % 3 ? 6 : 11}><Path d={i % 3 ? SPARK : bolt} fill={c} stroke={INK} strokeWidth={i % 3 ? 0.8 : 1.4} strokeLinejoin="round" /></Art>} />
      <Puff s={s} v={v} a={0.64} b={0.94} color="#dfe6ff" size={0.4} n={5} />
    </>
  );
}

const LEAF = 'M-8 8 Q-10 -8 8 -8 Q10 8 -8 8 Z M-8 8 L4 -4';
/** Mequinho: folhas rodam em volta, fecham um casulo e ele se abre em folhas e borboletas. */
function CapJungle({ s, v, piece }: Scene) {
  const cols = ['#2fa36b', '#ffd23c', '#4fb868', '#8fd65a'];
  return (
    <>
      <Who v={v} piece={piece} out={[0.44, 0.5]} tf={[{ rotate: at(v, F, 0.5, ['0deg', '-14deg', '14deg', '0deg']) }, { scale: at(v, 0.36, 0.5, [1, 0.6]) }]} />
      {Array.from({ length: 12 }, (_, i) => { const o = (i / 12) * Math.PI * 2; return (
        <Bit key={i} s={s} w={0.5} style={{ opacity: at(v, 0.12, 0.62, [0, 1, 1, 1, 1, 0]), transform: [{ translateX: curve(v, 0.12, 0.6, t => Math.cos(o + t * 7) * (1.05 - 0.85 * E.io(t)) * s, undefined, 22) }, { translateY: curve(v, 0.12, 0.6, t => Math.sin(o + t * 7) * (0.95 - 0.7 * E.io(t)) * s, undefined, 22) }, { rotate: at(v, 0.12, 0.6, [`${i * 30}deg`, `${i * 30 + 500}deg`]) }, { scale: at(v, 0.12, 0.6, [0.6, 1, 1.15]) }] }}><Art r={11}><Path d={LEAF} fill={cols[i % 4]} stroke={INK} strokeWidth={1.4} strokeLinejoin="round" /></Art></Bit>
      ); })}
      <Burst s={s} v={v} a={0.58} b={1} n={12} reach={1} g={0.75} size={0.3} colors={cols} draw={(_, c) => <Art r={11}><Path d={LEAF} fill={c} stroke={INK} strokeWidth={1.5} strokeLinejoin="round" /></Art>} />
      {[[-1, '#5aa9ff'], [1, '#ff9a3d']].map(([d, c], i) => (
        <Bit key={'b' + i} s={s} w={0.5} style={{ opacity: at(v, 0.58, 1, [0, 1, 1, 1, 1, 0]), transform: [{ translateX: curve(v, 0.58, 1, t => (+d * 0.75 * t + Math.sin(t * 11 + i) * 0.1) * s, undefined, 18) }, { translateY: curve(v, 0.58, 1, t => (-0.95 * t + Math.sin(t * 14) * 0.08) * s, undefined, 18) }, { rotate: `${+d * 18}deg` }] }}>
          <Animated.View style={{ flex: 1, transform: [{ scaleX: at(v, 0.58, 1, Array.from({ length: 15 }, (_, k) => (k % 2 ? 0.3 : 1))) }] }}><Art r={11}><Path d="M0 0 Q-9 -12 -10 -3 Q-10 3 -2 3 Q-9 6 -6 9 Q-2 10 0 3 Q2 10 6 9 Q9 6 2 3 Q10 3 10 -3 Q9 -12 0 0 Z" fill={c as string} stroke={INK} strokeWidth={1.5} strokeLinejoin="round" /><Path d="M0 -4 V7" stroke={INK} strokeWidth={2} strokeLinecap="round" /></Art></Animated.View>
        </Bit>
      ))}
    </>
  );
}

/** Fischer: um alvo colorido abre atrás dela, uma estrela cadente vem de longe e acerta bem no meio. */
function CapBullseye({ s, v, piece, skin }: Scene) {
  const h = 0.52;
  return (
    <>
      <Bit s={s} w={1.6} style={{ opacity: at(v, 0.12, 1, [0, 1, 1, 1, 1, 0]), transform: [{ scale: curve(v, 0.12, 0.34, t => E.back(t)) }, { rotate: curve(v, h, 1, t => Math.sin(t * 16) * 13 * (1 - t), 'deg', 20) }] }}>
        <Art r={20}><Circle r={18.5} fill="#ffffff" stroke={INK} strokeWidth={1.8} /><Circle r={14.5} fill="#e5483b" /><Circle r={10.5} fill="#ffffff" /><Circle r={6.5} fill="#e5483b" /><Circle r={2.6} fill="#ffc93c" /></Art>
      </Bit>
      <Who v={v} piece={piece} out={[0.7, 0.8]} tf={[{ translateX: curve(v, h, 0.8, t => 0.65 * t * s) }, { translateY: curve(v, h, 0.8, t => (-0.75 * Math.sin(t * Math.PI * 0.8) + 0.5 * t * t) * s) }, { rotate: at(v, h, 0.8, ['0deg', '520deg']) }, { scale: at(v, h, 0.8, [1, 0.45]) }]} />
      {[0, 1, 2, 3].map(i => <Bit key={i} s={s} w={0.34 - i * 0.05} style={{ opacity: at(v, 0.34 + i * 0.02, h + 0.06, [0, 0.9, 0]), transform: [{ translateX: curve(v, 0.34, h, t => (-1.7 * (1 - E.in(t)) - 0.14 * i) * s) }, { translateY: curve(v, 0.34, h, t => (-1.1 * (1 - E.in(t)) - 0.09 * i) * s) }] }}><Art r={6}><Path d={SPARK} fill="#fff3a6" stroke={INK} strokeWidth={0.6} /></Art></Bit>)}
      <Bit s={s} w={0.66} style={{ opacity: at(v, 0.34, 1, [0, 1, 1, 1, 1, 1, 0]), transform: [{ translateX: curve(v, 0.34, h, t => -1.7 * (1 - E.in(t)) * s) }, { translateY: curve(v, 0.34, h, t => -1.1 * (1 - E.in(t)) * s) }, { rotate: at(v, 0.34, h, ['0deg', '432deg']) }, { scale: curve(v, h, 0.8, t => 1 + 0.35 * Math.sin(t * 9) * (1 - t)) }] }}>
        <Art r={11}><Path d="M0 -10 L3 -3 L10 -3 L4.5 1.5 L6.5 9 L0 4.5 L-6.5 9 L-4.5 1.5 L-10 -3 L-3 -3 Z" fill="#ffd23c" stroke={INK} strokeWidth={1.6} strokeLinejoin="round" /></Art>
      </Bit>
      <Ring s={s} v={v} a={h} b={h + 0.22} to={2.4} color="#ffe38a" />
      <Burst s={s} v={v} a={h} b={1} n={12} colors={skin.burst} m="estrela" size={0.22} reach={1} />
    </>
  );
}

/** Natal: a caixa fecha em cima dela, o laço dá um nó, a caixa chacoalha e estoura em luz, estrelas e balas. */
function CapGift({ s, v, piece, skin }: Scene) {
  const shake = curve(v, 0.38, 0.6, t => Math.sin(t * Math.PI * 8) * 11 * (0.4 + t), 'deg', 26);
  const T = (extra: any[]) => [{ translateY: 0.1 * s }, { translateY: 0.42 * s }, { rotate: shake }, { scaleY: at(v, 0.56, 0.64, [1, 0.8, 1.08, 1]) }, { translateY: -0.42 * s }, ...extra];
  return (
    <>
      <Sunburst s={s} v={v} a={0.6} b={1} color="#fff3a6" w={2.3} />
      <Who v={v} piece={piece} out={[0.29, 0.33]} tf={[{ translateY: at(v, F, 0.33, [0, -0.25 * s, 0.2 * s]) }, { scale: at(v, F, 0.33, [1, 0.8, 0.45]) }]} />
      <Bit s={s} w={1.15} style={{ opacity: at(v, 0.14, 1, [0, 1, 1, 1, 1, 1, 0]), transform: T([{ scale: curve(v, 0.14, 0.3, t => 0.3 + 0.7 * E.back(t)) }]) }}>
        <Art r={20}><Rect x={-14} y={-6} width={28} height={23} rx={2} fill="#e5483b" stroke={INK} strokeWidth={1.9} /><Rect x={-3.5} y={-6} width={7} height={23} fill="#ffc93c" stroke={INK} strokeWidth={1.4} /><Path d="M-11 -2 V13" stroke="#ff8f80" strokeWidth={2.4} strokeLinecap="round" />{[[8, 0], [9, 10], [-8, 6]].map(([x, y]) => <Circle key={`${x}${y}`} cx={x} cy={y} r={1.5} fill="#ffffff" />)}</Art>
      </Bit>
      <Bit s={s} w={1.15} style={{ opacity: at(v, 0.2, 0.96, [0, 1, 1, 1, 1, 0]), transform: [...T([]), { translateY: curve(v, 0.2, 0.96, t => (t < 0.16 ? -0.6 * (1 - E.in(t / 0.16)) : t < 0.53 ? 0 : -1.35 * E.out((t - 0.53) / 0.47) + 0.6 * Math.pow((t - 0.53) / 0.47, 2)) * s, undefined, 30) }, { translateX: curve(v, 0.6, 0.96, t => 0.7 * t * s) }, { rotate: at(v, 0.6, 0.96, ['0deg', '300deg']) }] }}>
        <Art r={20}><Rect x={-16} y={-11} width={32} height={7} rx={2} fill="#e5483b" stroke={INK} strokeWidth={1.9} /><Path d="M0 -11 Q-12 -22 -12 -13 Q-10 -9 0 -11 Q10 -9 12 -13 Q12 -22 0 -11 Z" fill="#ffc93c" stroke={INK} strokeWidth={1.6} strokeLinejoin="round" /></Art>
      </Bit>
      <Burst s={s} v={v} a={0.61} b={1} n={8} y={-0.05} cone={3.4} reach={1.05} up={0.55} size={0.24} colors={skin.burst} m="estrela" />
      <Burst s={s} v={v} a={0.61} b={1} n={6} seed={5} y={-0.05} cone={2.6} reach={0.9} up={0.6} size={0.28} colors={['#e5483b', '#3f9d57', '#ffffff']} draw={(i, c) => <Art r={11}>{i % 2 ? <Path d="M-3 9 V-3 Q-3 -9 2 -9 Q7 -9 7 -3" stroke={c} strokeWidth={3.6} fill="none" strokeLinecap="round" /> : <><Path d="M-5 0 L-10 -5 V5 Z M5 0 L10 -5 V5 Z" fill={c} stroke={INK} strokeWidth={1.3} strokeLinejoin="round" /><Circle r={5.5} fill={c} stroke={INK} strokeWidth={1.5} /><Path d="M-3 -2 Q0 -5 3 -2" stroke="#ffffff" strokeWidth={1.5} fill="none" /></>}</Art>} />
    </>
  );
}

/** Férias: uma onda grande cresce, quebra em cima dela e leva; pulam gotas, um peixe e uma estrela-do-mar. */
function CapWave({ s, v, piece }: Scene) {
  const X = (t: number) => (-1.35 + 2.5 * E.io(t));
  return (
    <>
      <Who v={v} piece={piece} out={[0.72, 0.82]} tf={[{ translateX: curve(v, 0.4, 0.82, t => 1.05 * E.in(t) * s) }, { translateY: curve(v, 0.36, 0.82, t => (-0.55 * Math.sin(Math.min(1, t * 1.2) * Math.PI)) * s) }, { rotate: at(v, 0.4, 0.82, ['0deg', '40deg', '400deg']) }]} />
      <Bit s={s} w={2} style={{ opacity: at(v, 0.14, 0.96, [0, 1, 1, 1, 1, 0]), transform: [{ translateX: curve(v, 0.14, 0.96, t => X(t) * s, undefined, 20) }, { translateY: -0.12 * s }, { translateY: 0.7 * s }, { scaleY: curve(v, 0.14, 0.96, t => 0.35 + 0.75 * Math.sin(Math.min(1, t * 1.05) * Math.PI)) }, { translateY: -0.7 * s }] }}>
        <Art r={20}><Path d="M-19 16 Q-14 -14 6 -14 Q18 -13 16 -2 Q10 -8 4 -3 Q-1 4 8 16 Z" fill="#4fc6e0" stroke={INK} strokeWidth={1.4} strokeLinejoin="round" /><Path d="M-19 16 Q-12 2 0 0 Q-4 8 0 16 Z" fill="#2fa8cc" /><Path d="M-13 14 Q-9 -8 5 -10 M-6 14 Q-5 2 0 -3" stroke="#d8f6ff" strokeWidth={1.5} fill="none" strokeLinecap="round" />{[[1, -15, 3], [7, -15.5, 3.6], [13, -13, 3.2], [17, -7, 3], [16, -1, 2.2]].map(([x, y, r]) => <Circle key={x} cx={x} cy={y} r={r} fill="#ffffff" stroke={INK} strokeWidth={0.8} />)}</Art>
      </Bit>
      <Burst s={s} v={v} a={0.5} b={0.98} n={11} cone={2.8} reach={0.95} up={0.55} g={1.7} size={0.16} colors={['#8fe3f5', '#ffffff', '#4fc6e0']} draw={(_, c) => <Art r={10}><Path d="M0 -9 Q7 2 0 8 Q-7 2 0 -9 Z" fill={c} stroke={INK} strokeWidth={1.6} /></Art>} />
      <Bit s={s} w={0.55} style={{ opacity: at(v, 0.5, 0.92, [0, 1, 1, 1, 0]), transform: [{ translateX: curve(v, 0.5, 0.92, t => (-0.55 + 0.9 * t) * s) }, { translateY: curve(v, 0.5, 0.92, t => (0.35 - 1.25 * Math.sin(t * Math.PI)) * s) }, { rotate: at(v, 0.5, 0.92, ['-55deg', '65deg']) }] }}><Art r={11}><Path d="M-10 0 L-5 0 Q0 -7 8 -1 Q10 1 8 2 Q0 8 -5 2 L-10 5 Q-8 2 -10 0 Z M-5 0 L-10 -5 Z" fill="#ff9a3d" stroke={INK} strokeWidth={1.6} strokeLinejoin="round" /><Circle cx={4.5} cy={-0.5} r={1.1} fill={INK} /><Path d="M0 -3 Q2 0.5 0 4" stroke="#ffffff" strokeWidth={1.6} fill="none" /></Art></Bit>
      <Bit s={s} w={0.4} style={{ opacity: at(v, 0.58, 1, [0, 1, 1, 1, 0]), transform: [{ translateX: curve(v, 0.58, 1, t => (0.1 - 0.75 * t) * s) }, { translateY: curve(v, 0.58, 1, t => (-0.2 - 0.6 * Math.sin(t * Math.PI) + 0.5 * t) * s) }, { rotate: at(v, 0.58, 1, ['0deg', '-420deg']) }] }}><Art r={11}><Path d="M0 -10 Q2 -4 9 -4 Q5 1 7 8 Q1 5 0 5 Q-1 5 -7 8 Q-5 1 -9 -4 Q-2 -4 0 -10 Z" fill="#ff8fa3" stroke={INK} strokeWidth={1.6} strokeLinejoin="round" /></Art></Bit>
    </>
  );
}

/** Páscoa: um ovo pintado se fecha nela, treme, racha e nasce um pintinho que sai voando atrapalhado. */
function CapEgg({ s, v, piece, skin }: Scene) {
  const c = skin.w.acc;
  const half = (top: boolean) => <Art r={20}><Path d={top ? 'M-13 2 C-12 -10 -5 -18 0 -18 C5 -18 12 -10 13 2 L8 -2 L4 3 L0 -2 L-4 3 L-8 -2 Z' : 'M-13 2 L-8 -2 L-4 3 L0 -2 L4 3 L8 -2 L13 2 C14 13 8 18 0 18 C-8 18 -14 13 -13 2 Z'} fill={c} stroke={INK} strokeWidth={1.7} strokeLinejoin="round" />{top ? <><Path d="M-8.5 -8 L-5 -11 L-1.5 -8 L2 -11 L5.5 -8 L8 -10" stroke="#ffffff" strokeWidth={2} fill="none" strokeLinejoin="round" strokeLinecap="round" /></> : <><Circle cx={-7} cy={8} r={2.2} fill="#ffc93c" /><Circle cx={0} cy={11} r={2.2} fill="#ffffff" /><Circle cx={7} cy={8} r={2.2} fill="#9fe0c8" /></>}</Art>;
  const wob = [{ translateY: 0.45 * s }, { rotate: curve(v, 0.34, 0.6, t => Math.sin(t * Math.PI * 7) * (6 + 10 * t), 'deg', 26) }, { translateY: -0.45 * s }];
  return (
    <>
      <Who v={v} piece={piece} out={[0.27, 0.31]} tf={[{ scale: at(v, F, 0.31, [1, 0.6]) }]} />
      <Bit s={s} w={0.85} style={{ opacity: at(v, 0.58, 1, [0, 1, 1, 1, 1, 0]), transform: [{ translateY: curve(v, 0.6, 1, t => (0.1 - 1.05 * E.out(t) + Math.sin(t * 16) * 0.05) * s, undefined, 22) }, { translateX: curve(v, 0.6, 1, t => Math.sin(t * 8) * 0.22 * s, undefined, 22) }, { rotate: curve(v, 0.6, 1, t => Math.sin(t * 10) * 15, 'deg', 22) }, { scale: at(v, 0.58, 0.7, [0.5, 1.12, 1]) }] }}>
        <Art r={15}><Circle r={10} fill="#ffe14d" stroke={INK} strokeWidth={1.6} /><Path d="M-1 -10 Q-3 -14 -5 -13 M1 -10 Q1 -14 4 -14" stroke={INK} strokeWidth={1.6} fill="none" strokeLinecap="round" /><Circle cx={-3.6} cy={-2} r={1.9} fill={INK} /><Circle cx={3.6} cy={-2} r={1.9} fill={INK} /><Circle cx={-3} cy={-2.7} r={0.6} fill="#ffffff" /><Circle cx={4.2} cy={-2.7} r={0.6} fill="#ffffff" /><Path d="M-2.6 1 H2.6 L0 4.6 Z" fill="#ff9a3d" stroke={INK} strokeWidth={1.1} strokeLinejoin="round" /><Circle cx={-6.5} cy={2} r={1.5} fill="#ffb3a6" /><Circle cx={6.5} cy={2} r={1.5} fill="#ffb3a6" /></Art>
        {[-1, 1].map(d => <Animated.View key={d} style={{ position: 'absolute', left: d < 0 ? '-6%' : '70%', top: '38%', width: '36%', height: '30%', transform: [{ rotate: at(v, 0.6, 1, Array.from({ length: 17 }, (_, k) => `${(k % 2 ? 42 : -30) * d}deg`)) }] }}><Art r={6}><Path d={d < 0 ? 'M5 -2 Q-6 -4 -5 3 Q0 5 5 2 Z' : 'M-5 -2 Q6 -4 5 3 Q0 5 -5 2 Z'} fill="#ffc93c" stroke={INK} strokeWidth={1.2} strokeLinejoin="round" /></Art></Animated.View>)}
      </Bit>
      <Bit s={s} w={1.2} style={{ opacity: at(v, 0.2, 1, [0, 1, 1, 1, 1, 1, 0]), transform: [...wob, { translateY: curve(v, 0.2, 0.3, t => 0.5 * (1 - E.out(t)) * s) }] }}>{half(false)}</Bit>
      <Bit s={s} w={1.2} style={{ opacity: at(v, 0.2, 0.98, [0, 1, 1, 1, 1, 0]), transform: [...wob, { translateY: curve(v, 0.2, 0.98, t => (t < 0.13 ? -0.6 * (1 - E.in(t / 0.13)) : t < 0.51 ? 0 : (-0.8 * E.out((t - 0.51) / 0.49) + 1.25 * Math.pow((t - 0.51) / 0.49, 2))) * s, undefined, 30) }, { translateX: curve(v, 0.6, 0.98, t => -0.75 * t * s) }, { rotate: at(v, 0.6, 0.98, ['0deg', '-260deg']) }] }}>{half(true)}</Bit>
      <Burst s={s} v={v} a={0.59} b={1} n={10} colors={skin.burst} reach={0.9} size={0.15} />
    </>
  );
}

/** Arraiá: ela sobe como rojão, com faísca atrás, e estoura três flores de fogos, uma de cada cor. */
function CapFireworks({ s, v, piece, skin }: Scene) {
  const bloom = (x: number, y: number, a: number, r: number, n: number, c1: string, c2: string, k: string) => (
    <React.Fragment key={k}>
      <Bit s={s} w={r * 1.3} style={{ borderRadius: s * 2, backgroundColor: '#fffbe0', opacity: at(v, a, a + 0.08, [0, 0.95, 0]), transform: [{ translateX: x * s }, { translateY: y * s }] }} />
      {spread(n, a * 7).map((g, i) => { const q = i % 2 ? r * 0.62 : r; return (
        <Bit key={i} s={s} w={0.12} style={{ opacity: at(v, a, a + 0.34, [0, 1, 1, 1, 0]), transform: [{ translateX: curve(v, a, a + 0.34, t => (x + Math.cos(g) * q * E.out3(t)) * s) }, { translateY: curve(v, a, a + 0.34, t => (y + Math.sin(g) * q * E.out3(t) + 0.28 * t * t) * s) }, { rotate: `${(g * 180) / Math.PI + 90}deg` }, { scaleY: at(v, a, a + 0.34, [1, 3.6, 2.2, 1, 0.5]) }] }}><View style={{ flex: 1, borderRadius: s, backgroundColor: i % 2 ? c2 : c1, borderWidth: 0.8, borderColor: INK }} /></Bit>
      ); })}
    </React.Fragment>
  );
  return (
    <>
      {[0, 1, 2, 3, 4].map(i => { const a = 0.24 + i * 0.035; return <Bit key={i} s={s} w={0.34} style={{ opacity: at(v, a, a + 0.18, [0, 1, 0]), transform: [{ translateY: curve(v, a, a + 0.18, t => (0.55 - i * 0.2 + 0.3 * t) * s) }, { translateX: (rnd(i) - 0.5) * 0.25 * s }, { rotate: '180deg' }, { scale: at(v, a, a + 0.18, [0.5, 1.1, 0.4]) }] }}><Art r={10.5}><Path d={FLAME} fill={i % 2 ? '#ffc93c' : '#ff8a3d'} stroke={INK} strokeWidth={1.3} /></Art></Bit>; })}
      <Who v={v} piece={piece} out={[0.42, 0.46]} tf={[{ translateX: at(v, F, 0.3, [0, -0.04 * s, 0.04 * s, -0.04 * s, 0]) }, { translateY: curve(v, F, 0.46, t => (t < 0.35 ? 0.12 * E.out(t / 0.35) : 0.12 - 0.85 * E.in((t - 0.35) / 0.65)) * s) }, { scaleY: at(v, F, 0.46, [1, 0.8, 1.2, 1]) }, { scale: at(v, 0.3, 0.46, [1, 0.6]) }]} />
      {bloom(0, -0.72, 0.44, 0.95, 16, skin.burst[0], skin.burst[1], 'a')}{bloom(-0.6, -0.15, 0.55, 0.62, 12, skin.burst[2], '#ffffff', 'b')}{bloom(0.6, -0.25, 0.63, 0.66, 12, skin.burst[3], skin.burst[1], 'c')}
    </>
  );
}

/** Semana das Crianças: três balões enchem, levam a peça passeando e estouram um por um, com confete. */
function CapBalloons({ s, v, piece, skin }: Scene) {
  const up = curve(v, 0.28, 0.72, t => -0.5 * E.io(t) * s), sway = curve(v, 0.28, 0.76, t => Math.sin(t * 9) * 0.1 * s, undefined, 22);
  const pops = [0.62, 0.68, 0.74]; const B: [number, number, string][] = [[-10, -5, '#ff6b8a'], [10, -5, '#5aa9ff'], [0, -11, '#ffc93c']];
  return (
    <>
      <Animated.View style={{ position: 'absolute', left: 0, top: 0, width: s, height: s, alignItems: 'center', justifyContent: 'center', transform: [{ translateX: sway }, { translateY: up }] }}>
        <Who v={v} piece={piece} out={[0.84, 0.92]} tf={[{ translateY: curve(v, 0.74, 0.92, t => 0.75 * E.in(t) * s) }, { rotate: curve(v, F, 0.92, t => Math.sin(t * 13) * 9 + (t > 0.75 ? (t - 0.75) * 700 : 0), 'deg', 26) }]} />
        {B.map(([x, y, c], i) => (
          <Bit key={i} s={s} w={1.3} style={{ opacity: at(v, pops[i], pops[i] + 0.02, [1, 0]), transform: [{ translateY: -0.62 * s }, { translateY: 0.6 * s }, { scale: curve(v, 0.1 + i * 0.03, 0.27 + i * 0.03, t => 0.02 + 0.98 * E.back(t)) }, { translateY: -0.6 * s }, { rotate: curve(v, 0.28, 0.76, t => Math.sin(t * 12 + i) * 6, 'deg', 20) }] }}>
            <Art r={20}><Path d={`M${x} ${y + 8} Q${x * 0.4} 10 0 19`} stroke={INK} strokeWidth={1} fill="none" /><Path d={`M${x - 1.8} ${y + 10} L${x} ${y + 7.5} L${x + 1.8} ${y + 10} Z`} fill={c} stroke={INK} strokeWidth={1} /><Ellipse cx={x} cy={y} rx={7} ry={8.4} fill={c} stroke={INK} strokeWidth={1.4} /><Ellipse cx={x - 2.4} cy={y - 3} rx={1.6} ry={2.6} fill="#ffffff" opacity={0.85} /></Art>
          </Bit>
        ))}
      </Animated.View>
      {B.map(([x, y], i) => (
        <React.Fragment key={'p' + i}>
          <Bit s={s} w={0.8} style={{ opacity: at(v, pops[i], pops[i] + 0.1, [0, 1, 0]), transform: [{ translateX: (x / 20) * 0.65 * s }, { translateY: (-1.1 + (y / 20) * 0.65) * s }, { scale: at(v, pops[i], pops[i] + 0.1, [0.5, 1.3]) }] }}><Art r={20}><Path d={Array.from({ length: 8 }, (_, k) => { const g = (k / 8) * Math.PI * 2; return `M${(Math.cos(g) * 8).toFixed(1)} ${(Math.sin(g) * 8).toFixed(1)} L${(Math.cos(g) * 17).toFixed(1)} ${(Math.sin(g) * 17).toFixed(1)}`; }).join(' ')} stroke={INK} strokeWidth={3} strokeLinecap="round" /></Art></Bit>
          <Burst s={s} v={v} a={pops[i]} b={1} n={6} seed={i + 2} x={(x / 20) * 0.65} y={-1.05 + (y / 20) * 0.65} reach={0.55} up={0.15} g={1.1} size={0.14} colors={skin.burst} />
        </React.Fragment>
      ))}
    </>
  );
}

const CAP: Record<SkinId, (g: Scene) => React.ReactElement> = {
  turma: CapDizzy, bip: CapZap, bop: CapLoop, ferrugem: CapSplash, dragao: CapHotFoot, bagunca: CapTwister, monstros: CapBoo, gelo: CapFreeze, espaco: CapBeam,
  judit: CapDragon, kasparov: CapStorm, mequinho: CapJungle, magnus: CapHammer, fischer: CapBullseye,
  natal: CapGift, ferias: CapWave, pascoa: CapEgg, junina: CapFireworks, criancas: CapBalloons, saci: CapSaci,
};
/** Palavra de quadrinho do impacto e os sons da cena: [som, ms depois do impacto]. */
export const WORD: Record<SkinId, { t: string; c: string; s: [Sfx, number][] }> = {
  turma: { t: 'POF!', c: '#ffc93c', s: [['giggle', 330], ['star', 1000]] }, bip: { t: 'ZAP!', c: '#a6ff6b', s: [['zap', 330], ['zap', 660], ['crack', 1020]] }, bop: { t: 'VRUM!', c: '#7cc8ff', s: [['fly', 330], ['star', 1360]] },
  ferrugem: { t: 'TIBUM!', c: '#8fd0f5', s: [['splash', 660]] }, dragao: { t: 'FUUU!', c: '#ff9a3d', s: [['fire', 250], ['fly', 880]] }, bagunca: { t: 'VUPT!', c: '#d9c8ff', s: [['twister', 200]] },
  monstros: { t: 'BUUU!', c: '#b6f59a', s: [['boo', 450]] }, gelo: { t: 'CRAC!', c: '#bff0ff', s: [['slide', 280], ['crack', 1000]] }, espaco: { t: 'ZUUUM!', c: '#ffe38a', s: [['beam', 420], ['fly', 1300]] },
  judit: { t: 'ROAR!', c: '#ff8a3d', s: [['roar', 420], ['fire', 620]] }, kasparov: { t: 'CABRUM!', c: '#ffe14d', s: [['zap', 560], ['zap', 780], ['thunder', 990]] }, mequinho: { t: 'VAPT!', c: '#8fd65a', s: [['whoosh', 200], ['magic', 960]] },
  magnus: { t: 'TOIM!', c: '#dff3ff', s: [['slide', 280], ['hit', 975], ['crack', 985]] }, fischer: { t: 'NA MOSCA!', c: '#ffd23c', s: [['fly', 560], ['star', 860]] },
  natal: { t: 'HO HO!', c: '#ff8f80', s: [['gift', 620]] }, ferias: { t: 'XUÁÁÁ!', c: '#8fe3f5', s: [['wave', 230], ['splash', 850]] }, pascoa: { t: 'PIU!', c: '#ffe14d', s: [['pop', 330], ['chick', 980]] },
  junina: { t: 'VIVA!', c: '#ffc93c', s: [['fireworks', 330], ['hit', 900], ['hit', 1040]] }, criancas: { t: 'POP!', c: '#ff9ac0', s: [['magic', 200], ['balloon', 1020]] }, saci: { t: 'FIU!', c: '#ff8f80', s: [['twister', 200], ['giggle', 1050]] },
};
const POWER: Record<string, number> = { p: 0, n: 1, b: 1, r: 2, q: 3 };
/** Conjunto que decide o efeito da captura: o da peça capturada, menos quando quem captura joga com as peças
 *  de um mestre (aí vale o do mestre: fogo da Judit, raio do Kasparov...). */
export const captureSkin = (set: { w: SkinId; b: SkinId }, captured: 'w' | 'b', byId: (id: SkinId) => Skin) => {
  const atk = byId(set[captured === 'w' ? 'b' : 'w']);
  return atk.master ? atk : byId(set[captured]);
};
/** Impacto na casa: clarão, anéis, riscos, estilhaços, a palavra e os pontos. */
function Impact({ s, skin, power, ox, oy, points, room }: { s: number; skin: Skin; power: number; ox: number; oy: number; points?: number; room?: [number, number] }) {
  const v = useRun(1500); const W = WORD[skin.id]; const big = 1 + power * 0.16;
  const lines = Array.from({ length: 10 }, (_, i) => { const g = (i / 10) * Math.PI * 2 + 0.2, a = 9 + (i % 2) * 2, b = 17 + (i % 3) * 1.4; return `M${(Math.cos(g) * a).toFixed(1)} ${(Math.sin(g) * a).toFixed(1)} L${(Math.cos(g) * b).toFixed(1)} ${(Math.sin(g) * b).toFixed(1)}`; }).join(' ');
  // A palavra fica do outro lado do palco, para não tapar a cena.
  const side = -Math.sign(ox || 1) * 0.72, wy = oy <= 0 ? -0.62 : 0.72;
  // Palavra comprida perto da borda: empurra para dentro (e diminui, se nem assim couber).
  const [left, right] = room ?? [9, 9]; const wide = (t: string, z: number) => t.length * 0.66 * z + 0.12;
  const size = Math.min(0.44 + power * 0.05, (left + right - 0.3) / (W.t.length * 0.66)); const half = wide(W.t, size) / 2;
  const wx = Math.max(half - left, Math.min(right - half, side)); const psize = 0.52 + power * 0.06; const ph = wide('+9', psize) / 2; const px = Math.max(ph - left, Math.min(right - ph, side * 0.85));
  return (
    <View pointerEvents="none" style={box(s)}>
      {power >= 3 ? <Sunburst s={s} v={v} a={0} b={0.7} w={5} color="#ffe38a" n={14} hole={0.62} /> : null}
      <Bit s={s} w={1.5 * big} style={{ borderRadius: s * 2, backgroundColor: '#ffffff', opacity: at(v, 0, 0.1, [0.95, 0.8, 0]), transform: [{ scale: at(v, 0, 0.1, [0.35, 1.05]) }] }} />
      <Bit s={s} w={2.3 * big} style={{ opacity: at(v, 0, 0.17, [1, 1, 0]), transform: [{ scale: curve(v, 0, 0.17, t => 0.45 + 0.6 * E.out3(t)) }] }}><Art r={20}><Path d={lines} stroke={INK} strokeWidth={2.6} strokeLinecap="round" /><Path d={lines} stroke="#ffffff" strokeWidth={1.3} strokeLinecap="round" /></Art></Bit>
      <Ring s={s} v={v} a={0} b={0.26} to={2.1 * big} color="#ffffff" />
      {power >= 1 ? <Ring s={s} v={v} a={0.05} b={0.34} to={2.7 * big} color={W.c} w={4} /> : null}
      {power >= 2 ? <Ring s={s} v={v} a={0.1} b={0.44} to={3.6 * big} color="#ffffff" w={3} /> : null}
      <Burst s={s} v={v} a={0} b={0.5} n={5 + power * 2} reach={0.8 * big} size={0.14} colors={skin.burst} seed={11} />
      <Word s={s} v={v} a={0.02} b={0.46} text={W.t} color={W.c} x={wx} y={wy} size={size} tilt={W.t.length > 6 ? (side < 0 ? -5 : 5) : side < 0 ? -9 : 9} />
      {points ? <Word s={s} v={v} a={0.48} b={1} text={`+${points}`} color="#ffc93c" x={px} y={wy * 0.9} size={psize} tilt={0} /> : null}
    </View>
  );
}
/** Palco: leva a peça da casa até (ox, oy) num arco e faz a cena do conjunto lá. */
function Stage({ s, skin, ox, oy, power, flip, children }: { s: number; skin: Skin; ox: number; oy: number; power: number; flip: boolean; children: React.ReactNode }) {
  const v = useRun(STAGE); const C = CAP[skin.id] ?? CapDizzy;
  const k = (s < 60 ? 1.22 : 1.05) + power * 0.05;
  useEffect(() => { hitSound(power); const ts = WORD[skin.id].s.map(([n, t]) => setTimeout(() => sfx(n), t)); return () => ts.forEach(clearTimeout); }, []);
  const spun = <Animated.View style={{ transform: [{ rotate: at(v, 0, F, ['0deg', `${ox < 0 ? -360 : 360}deg`]) }] }}>{children}</Animated.View>;
  return (
    <Animated.View pointerEvents="none" style={[box(s), { transform: [{ translateX: curve(v, 0, F, t => ox * s * E.out(t)) }, { translateY: curve(v, 0, F, t => (oy * E.out(t) - 0.35 * Math.sin(t * Math.PI)) * s) }, { scale: at(v, 0, F, [1, k]) }] }]}>
      <View style={{ width: s, height: s, alignItems: 'center', justifyContent: 'center', transform: [{ scaleX: flip ? -1 : 1 }] }}><C s={s} v={v} skin={skin} piece={spun} /></View>
    </Animated.View>
  );
}

export type CapInfo = { /** Tipo da peça capturada. */ kind: string; /** Milissegundos até o impacto. */ hit: number; /** Para onde ela voa, em casas. */ ox: number; oy: number; /** Mostra os pontos dela ("+3"). */ points?: number; /** Casas livres à esquerda e à direita do meio da casa (para a palavra não sair do tabuleiro). */ room?: [number, number] };
/** Captura completa: `before` é a peça assustada esperando; `children`, ela já tonta. */
export function CaptureFx({ skin, size, info, before, children }: { skin: Skin; size: number; info?: Partial<CapInfo>; before?: React.ReactNode; children: React.ReactNode }) {
  const hit = info?.hit ?? 0; const calm = isCalm();
  const [on, setOn] = useState(hit <= 0);
  useEffect(() => { if (on) return; const t = setTimeout(() => setOn(true), hit); return () => clearTimeout(t); }, []);
  if (calm) return <Captured size={size}>{children}</Captured>;
  if (!on) return <Scared size={size} ms={hit}>{before ?? children}</Scared>;
  const power = POWER[info?.kind ?? 'p'] ?? 0, ox = info?.ox ?? 0.95, oy = info?.oy ?? -0.92;
  return (
    <View pointerEvents="none" style={box(size)}>
      <Impact s={size} skin={skin} power={power} ox={ox} oy={oy} points={info?.points} room={info?.room} />
      <Stage s={size} skin={skin} ox={ox} oy={oy} power={power} flip={!!info?.room && info.room[0] + ox < 1.5 && info.room[1] - ox > 1.5}>{children}</Stage>
    </View>
  );
}
/** Esperando a pancada: treme e se encolhe cada vez mais. */
function Scared({ size: s, ms, children }: { size: number; ms: number; children: React.ReactNode }) {
  const v = useRun(ms);
  return <View pointerEvents="none" style={box(s)}><Animated.View style={{ transform: [{ translateX: curve(v, 0.2, 1, t => Math.sin(t * 34) * 0.035 * t * s, undefined, 30) }, { translateY: 0.42 * s }, { scaleY: at(v, 0.2, 1, [1, 0.94, 0.86]) }, { scaleX: at(v, 0.2, 1, [1, 1.03, 1.08]) }, { translateY: -0.42 * s }] }}>{children}</Animated.View></View>;
}

/** Peão que vira outra peça: coluna de luz, coroinha descendo, brilhos e confete. */
export function PromoteFx({ size: s, skin, delay = 0, room }: { size: number; skin: Skin; delay?: number; room?: [number, number] }) {
  const [on, setOn] = useState(false);
  useEffect(() => { const t = setTimeout(() => { setOn(true); sfx('promo'); sfx('magic'); }, delay); return () => clearTimeout(t); }, []);
  return on && !isCalm() ? <PromoteScene s={s} skin={skin} room={room} /> : null;
}
function PromoteScene({ s, skin, room = [9, 9] }: { s: number; skin: Skin; room?: [number, number] }) {
  const half = 1.6; const wx = Math.max(half - room[0], Math.min(room[1] - half, 0));
  const v = useRun(1700);
  return (
    <View pointerEvents="none" style={box(s)}>
      <Sunburst s={s} v={v} a={0} b={1} w={4.2} color="#ffe38a" n={14} hole={0.6} />
      <Animated.View style={{ position: 'absolute', left: 0.12 * s, top: -2.4 * s, width: 0.76 * s, height: 3.3 * s, borderRadius: s, backgroundColor: '#fff6cf', opacity: at(v, 0, 0.6, [0, 0.85, 0.7, 0]), transform: [{ scaleX: curve(v, 0, 0.6, t => (t < 0.3 ? E.back(t / 0.3) : 1 - 0.8 * ((t - 0.3) / 0.7))) }] }} />
      <Ring s={s} v={v} a={0.05} b={0.4} to={3} color="#ffc93c" /><Ring s={s} v={v} a={0.16} b={0.52} to={3.8} color="#ffffff" w={3} />
      <Bit s={s} w={0.95} style={{ opacity: at(v, 0.1, 0.85, [0, 1, 1, 1, 0]), transform: [{ translateY: curve(v, 0.1, 0.5, t => (-1.7 + 1.15 * E.back(t)) * s) }, { rotate: curve(v, 0.1, 0.85, t => Math.sin(t * 10) * 8 * (1 - t), 'deg') }] }}>
        <Art r={20}><Path d="M-13 9 L-15 -7 L-7 0 L0 -12 L7 0 L15 -7 L13 9 Q0 13 -13 9 Z" fill="#ffc93c" stroke={INK} strokeWidth={2} strokeLinejoin="round" /><Circle cx={0} cy={5} r={2.4} fill="#ff6b6b" stroke={INK} strokeWidth={1.2} /></Art>
      </Bit>
      <Burst s={s} v={v} a={0.14} b={1} n={14} reach={1.35} size={0.18} colors={skin.burst} seed={4} /><Burst s={s} v={v} a={0.2} b={0.95} n={8} reach={1.1} g={0.3} size={0.26} colors={['#ffc93c', '#ffffff']} m="estrela" seed={8} />
      <Word s={s} v={v} a={0.12} b={0.8} text="PROMOÇÃO!" color="#ffc93c" x={wx} y={0.95} size={0.48} tilt={-4} />
    </View>
  );
}
/** Aviso no tabuleiro: "XEQUE!" perto do rei, ou "XEQUE-MATE!" grande no meio. `s` = tamanho da casa. */
export function CheckFx({ size: s, mate, x = 0, y = 0, delay = 0, lost }: { size: number; mate?: boolean; x?: number; y?: number; delay?: number; /** Quem levou o mate foi a criança. */ lost?: boolean }) {
  const [on, setOn] = useState(false);
  // O som fica aqui, fora da animação: com "Sem animações" o xeque e o mate continuam soando.
  useEffect(() => { const t = setTimeout(() => { setOn(true); sfx(!mate ? 'alert' : lost ? 'matebot' : 'mate'); }, delay); return () => clearTimeout(t); }, []);
  return on && !isCalm() ? <CheckWord s={s} mate={mate} x={x} y={y} /> : null;
}
function CheckWord({ s, mate, x, y }: { s: number; mate?: boolean; x: number; y: number }) {
  const v = useRun(mate ? 1800 : 1200);
  return (
    <View pointerEvents="none" style={box(s)}>
      {mate ? <View style={[box(s), { opacity: 0.5 }]}><Sunburst s={s} v={v} a={0} b={1} w={9} color="#fff3a6" n={16} /></View> : <><Ring s={s} v={v} a={0} b={0.4} to={2} color="#ff5a5a" /><Ring s={s} v={v} a={0.16} b={0.56} to={2} color="#ff5a5a" w={3} /></>}
      <Word s={s} v={v} a={0} b={1} text={mate ? 'XEQUE-MATE!' : 'XEQUE!'} color={mate ? '#ffc93c' : '#ff8f80'} x={x} y={y} size={mate ? 1.02 : 0.62} tilt={mate ? -5 : -8} />
    </View>
  );
}
