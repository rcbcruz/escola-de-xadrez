// A festa da vitória, por cima da tela: três tamanhos, para a festa crescer com o feito. Tudo em `Glide` (o React não redesenha
// nada), com teto de partículas, sem clarão de tela inteira e com menos de 3 estouros por segundo.
import React, { useEffect, useState } from 'react';
import { useWindowDimensions, View } from 'react-native';
import { Motif, MotifId } from './BoardFx';
import { E, rnd } from './fxKit';
import { Glide, path } from './Glide';
import { useCalm } from './motion';
import { sfx } from './sfx';
import { K } from './ui';

/** 1 = fase: chuva de confete · 2 = robô: canhões de confete dos dois lados, com as cores dele · 3 = primeira vitória sobre chefão
 *  ou mestre: fogos nas cores dele (`motif` = o desenho do conjunto, de `AURA`), com som. Ponha fora da rolagem; não segura
 *  toque. Com "sem animações" não desenha nada (o som dos fogos continua, se "Sons" estiver ligado). */
export function Party({ level = 1, colors = [], motif }: { level?: 1 | 2 | 3; colors?: string[]; motif?: MotifId }) {
  const calm = useCalm(); const { width: w, height: h } = useWindowDimensions(); const [over, setOver] = useState(false);
  useEffect(() => { if (level === 3) sfx('fireworks'); const t = setTimeout(() => setOver(true), 2800); return () => clearTimeout(t); }, []);
  if (calm || over) return null;
  const c = level === 1 || !colors.length ? [K.yellow, K.bad, K.ok, K.sky, K.uva, '#ff9a3d'] : [...colors, K.yellow, '#ffffff'];
  return (
    <View pointerEvents="none" style={{ position: 'absolute', left: 0, top: 0, right: 0, bottom: 0, zIndex: 50, overflow: 'hidden' }}>
      {level === 1 ? <Rain w={w} h={h} colors={c} /> : level === 2 ? <Cannons w={w} h={h} colors={c} /> : <Fireworks w={w} h={h} colors={c} motif={motif} />}
    </View>
  );
}

type Area = { w: number; h: number; colors: string[] };
/** Papelzinho de confete: três formatos, com contorno. */
const paper = (i: number, c: string) => { const w = 9 + rnd(i, 7) * 7; const k = i % 3; return { width: w, height: k === 0 ? w * 1.5 : k === 1 ? w * 0.6 : w, borderRadius: k === 2 ? w : 3, backgroundColor: c, borderWidth: 1.5, borderColor: K.ink }; };
/** Cai do alto balançando e virando. */
const Rain = ({ w, h, colors }: Area) => <>{Array.from({ length: 28 }, (_, i) => {
  const sway = 14 + rnd(i, 2) * 22, turn = (rnd(i, 4) - 0.5) * 300, waves = 1.2 + rnd(i, 6), end = h * (0.75 + rnd(i, 8) * 0.35);
  return <Glide key={i} ms={1600 + rnd(i, 3) * 700} delay={rnd(i, 5) * 450} style={[paper(i, colors[i % colors.length]), { left: ((i + rnd(i)) / 28) * w, top: -26 }]}
    frames={path(t => ({ x: Math.sin(t * Math.PI * 2 * waves) * sway, y: end * (0.35 * t + 0.65 * t * t), turn: turn * t, flip: 900 * t * (i % 2 ? 1 : -1), o: t > 0.85 ? (1 - t) / 0.15 : 1 }), 14)} />;
})}</>;
/** Dois canhões, um em cada lado: o confete sobe com força, freia no ar e cai. */
const Cannons = ({ w, h, colors }: Area) => <>{Array.from({ length: 36 }, (_, i) => {
  const side = i % 2 ? 1 : -1; const a = 0.75 + rnd(i, 2) * 0.62, far = Math.min(w, 620) * (0.5 + rnd(i, 3) * 0.7), up = h * (0.42 + rnd(i, 9) * 0.42); const turn = (rnd(i, 4) - 0.5) * 700;
  return <Glide key={i} ms={1700 + rnd(i, 6) * 500} delay={(i % 5) * 50} style={[paper(i, colors[Math.floor(i / 2) % colors.length]), { left: side < 0 ? -6 : w - 6, top: h * 0.74 }]}
    frames={path(t => ({ x: -side * Math.cos(a) * far * E.out(t) * 1.3, y: -up * E.out(Math.min(1, t * 1.5)) + h * 0.7 * t * t, turn: turn * t, flip: 1080 * t, s: t < 0.1 ? 0.4 + t * 6 : 1, o: t > 0.85 ? (1 - t) / 0.15 : 1 }), 16)} />;
})}</>;
/** Três fogos, um de cada vez: onde (em parte da tela) e quando. */
const SHOTS: [number, number, number][] = [[0.22, 0.22, 0], [0.78, 0.27, 540], [0.5, 0.15, 1080]];
const Fireworks = ({ w, h, colors, motif }: Area & { motif?: MotifId }) => <>{SHOTS.map(([x, y, t0], k) => {
  const cx = x * w, cy = y * h, R = Math.min(w, 520) * (k === 2 ? 0.34 : 0.27), N = 12, UP = 420, c = colors[k % colors.length], c2 = colors[(k + 1) % colors.length];
  return (
    <React.Fragment key={k}>
      {/* O foguete sobe, */}
      <Glide ms={UP} delay={t0} style={{ left: cx - 5, top: cy - 5, width: 10, height: 24, borderRadius: 5, backgroundColor: K.yellow, borderWidth: 2, borderColor: K.ink }} frames={path(t => ({ y: (h * 0.75 - cy) * (1 - E.out(t)), s: 1 - 0.3 * t, o: t === 0 || t === 1 ? 0 : 1 }), 8)} />
      {/* solta as faíscas, que freiam no ar e caem um pouco, */}
      {Array.from({ length: N }, (_, i) => {
        const a = (i / N) * Math.PI * 2 + k, long = i % 2 === 0, r = R * (long ? 1 : 0.66), L = long ? 22 : 12;
        return <Glide key={i} ms={1050} delay={t0 + UP} style={{ left: cx - 5, top: cy - L / 2, width: 10, height: L, borderRadius: 5, backgroundColor: long ? c : c2, borderWidth: 2, borderColor: K.ink }}
          frames={path(t => ({ x: Math.cos(a) * r * E.out3(t), y: Math.sin(a) * r * E.out3(t) + 60 * t * t, turn: (a * 180) / Math.PI + 90, s: t < 0.55 ? 1 : 1 - (t - 0.55) * 1.4, o: t === 0 ? 0 : t > 0.75 ? (1 - t) / 0.25 : 1 }), 10)} />;
      })}
      {/* e o desenho do adversário abre no meio. */}
      <Glide ms={1000} delay={t0 + UP - 20} style={{ left: cx - 34, top: cy - 34 }} frames={path(t => ({ s: t < 0.25 ? 0.3 + 0.95 * E.out(t / 0.25) : 1.25 - 0.25 * t, turn: -14 + 24 * t, o: t === 0 ? 0 : t > 0.7 ? (1 - t) / 0.3 : 1 }), 10)}><Motif id={motif ?? 'estrela'} color={c} size={68} stroke={K.ink} /></Glide>
    </React.Fragment>
  );
})}</>;
