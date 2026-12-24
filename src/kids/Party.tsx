// A festa da vitória, por cima da tela: três tamanhos, para a festa crescer com o feito. Tudo em `Glide` (o React não redesenha
// nada), com teto de partículas (uns 45), sem clarão de tela inteira e com menos de 3 estouros por segundo.
import React, { useEffect, useState } from 'react';
import { useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Motif, MotifId } from './BoardFx';
import { E, rnd } from './fxKit';
import { Frame, Glide, path } from './Glide';
import { useCalm } from './motion';
import { sfx } from './sfx';
import { K } from './ui';

/** 1 = fase: chuva de confete · 2 = robô: canhões de confete dos dois lados, com as cores dele · 3 = primeira vitória sobre chefão
 *  ou mestre: fogos nas cores dele (`motif` = o desenho do conjunto, de `AURA`), com som. Ponha fora da rolagem; não segura
 *  toque. Com "sem animações": nada nos dois primeiros; no 3, o som e os fogos parados. */
export function Party({ level = 1, colors = [], motif }: { level?: 1 | 2 | 3; colors?: string[]; motif?: MotifId }) {
  const calm = useCalm(); const { width: w, height: h } = useWindowDimensions(); const top = useSafeAreaInsets().top; const [over, setOver] = useState(false);
  useEffect(() => { if (level === 3) sfx('fireworks'); const t = setTimeout(() => setOver(true), 2800); return () => clearTimeout(t); }, []);
  if (over || (calm && level < 3)) return null;
  const c = [...new Set([...(level === 1 ? [] : colors.slice(0, 4)), ...(level === 3 && colors.length > 1 ? [] : [K.yellow, K.bad, K.sky, K.ok, K.uva, '#ff9a3d'])])];
  return (
    <View pointerEvents="none" style={{ position: 'absolute', left: 0, top: 0, right: 0, bottom: 0, zIndex: 50, overflow: 'hidden' }}>
      {level === 1 ? <Rain w={w} h={h} colors={c} /> : level === 2 ? <Cannons w={w} h={h} colors={c} /> : <Fireworks w={w} h={h} top={top} colors={c} motif={motif} still={calm} />}
    </View>
  );
}

type Area = { w: number; h: number; colors: string[] };
/** Papelzinho de confete: três formatos, com contorno. */
const paper = (i: number, c: string) => { const w = 11 + rnd(i, 7) * 8; const k = i % 3; return { width: w, height: k === 0 ? w * 1.5 : k === 1 ? w * 0.7 : w, borderRadius: k === 2 ? w : 3, backgroundColor: c, borderWidth: 2, borderColor: K.ink }; };
/** Cai do alto balançando e virando. */
const Rain = ({ w, h, colors }: Area) => <>{Array.from({ length: 30 }, (_, i) => {
  const sway = 14 + rnd(i, 2) * 22, turn = (rnd(i, 4) - 0.5) * 300, waves = 1.2 + rnd(i, 6), end = h * (0.75 + rnd(i, 8) * 0.35);
  return <Glide key={i} ms={1500 + rnd(i, 3) * 700} delay={rnd(i, 5) * 500} style={[paper(i, colors[i % colors.length]), { left: ((i + rnd(i)) / 30) * w, top: -30 }]}
    frames={path(t => ({ x: Math.sin(t * Math.PI * 2 * waves) * sway, y: end * (0.6 * t + 0.4 * t * t), turn: turn * t, flip: 540 * t * (i % 2 ? 1 : -1), o: t > 0.85 ? (1 - t) / 0.15 : 1 }), 14)} />;
})}</>;
/** Dois canhões, um em cada lado: o confete sobe com força, para no alto e cai. */
const Cannons = ({ w, h, colors }: Area) => <>{Array.from({ length: 40 }, (_, i) => {
  const left = i % 2 === 0; const far = Math.min(w, 620) * (0.08 + rnd(i, 3) * 0.72), up = h * (0.4 + rnd(i, 9) * 0.42); const turn = (rnd(i, 4) - 0.5) * 600;
  const y = (t: number) => (t < 0.34 ? -up * E.out(t / 0.34) : -up + h * 1.25 * (t - 0.34) * (t - 0.34) + 40 * (t - 0.34));
  return <Glide key={i} ms={1900 + rnd(i, 6) * 400} delay={(i % 4) * 45} style={[paper(i, colors[Math.floor(i / 2) % colors.length]), { left: left ? -10 : w - 6, top: h * 0.76 }]}
    frames={path(t => ({ x: (left ? 1 : -1) * (far * E.out(Math.min(1, t * 1.9)) + Math.sin(t * 9 + i) * 10 * t), y: y(t), turn: turn * t, flip: 720 * t, s: t < 0.08 ? 0.4 + t * 7.5 : 1, o: t > 0.85 ? (1 - t) / 0.15 : 1 }), 18)} />;
})}</>;

/** Fogos: um de cada lado do palco e, por fim, uma roda de faíscas que sai de trás dele. Um de cada vez. */
function Fireworks({ w, h, top, colors, motif = 'estrela', still }: Area & { top: number; motif?: MotifId; still: boolean }) {
  const R = Math.min(w, 560) * 0.22, side = Math.min(w * 0.13, w / 2 - 60);
  return (
    <>
      <Shell h={h} x={side} y={top + h * 0.3} at={0} R={R} c={colors[0]} c2={colors[1 % colors.length]} motif={motif} still={still} />
      <Shell h={h} x={w - side} y={top + h * 0.36} at={450} R={R} c={colors[1 % colors.length]} c2={colors[2 % colors.length]} motif={motif} still={still} />
      {still ? null : <Sparks x={w / 2} y={top + (h < 640 ? 200 : h < 760 ? 232 : 290)} at={1280} n={16} from={h < 760 ? 60 : 84} to={Math.min(w, 560) * 0.5} colors={colors} />}
    </>
  );
}
/** Um foguete: sobe, abre em faíscas e mostra o desenho do adversário num medalhão. */
function Shell({ h, x, y, at, R, c, c2, motif, still }: { h: number; x: number; y: number; at: number; R: number; c: string; c2: string; motif: MotifId; still: boolean }) {
  const UP = 380;
  return (
    <>
      {still ? null : <Glide ms={UP} delay={at} style={{ left: x - 6, top: y - 6, width: 12, height: 28, borderRadius: 6, backgroundColor: K.yellow, borderWidth: 2.5, borderColor: K.ink }} frames={path(t => ({ y: (h * 0.78 - y) * (1 - E.out(t)), s: 1 - 0.3 * t, o: t === 0 || t === 1 ? 0 : 1 }), 8)} />}
      <Sparks x={x} y={y} at={at + UP} n={12} from={12} to={R} colors={[c, c2]} still={still} />
      <Glide ms={still ? 1 : 1150} delay={still ? 0 : at + UP - 20} style={{ left: x - 27, top: y - 27, width: 54, height: 54, borderRadius: 27, backgroundColor: '#ffffff', borderWidth: 3, borderColor: K.ink, alignItems: 'center', justifyContent: 'center' }}
        frames={still ? [{ at: 0 }, { at: 1 }] : path(t => ({ s: t < 0.2 ? 0.2 + 1.05 * E.out(t / 0.2) : t < 0.35 ? 1.25 - 1.67 * (t - 0.2) : 1, turn: -16 + 20 * E.out(t), o: t === 0 ? 0 : t > 0.78 ? (1 - t) / 0.22 : 1 }), 14)}>
        <Motif id={motif} color={c === '#ffffff' ? c2 : c} size={36} stroke={K.ink} />
      </Glide>
    </>
  );
}
/** Faíscas em roda, compridas e curtas: saem depressa, freiam no ar, encolhem e caem um pouco. */
const Sparks = ({ x, y, at, n, from, to, colors, still }: { x: number; y: number; at: number; n: number; from: number; to: number; colors: string[]; still?: boolean }) => <>{Array.from({ length: n }, (_, i) => {
  const a = (i / n) * Math.PI * 2 + 0.2, long = i % 2 === 0, L = long ? 30 : 13, W = long ? 11 : 13, r = to * (long ? 1 : 0.72); const turn = (a * 180) / Math.PI + 90;
  const go = (t: number): Omit<Frame, 'at'> => { const d = from + (r - from) * E.out3(t); return { x: Math.cos(a) * d, y: Math.sin(a) * d + 36 * t * t, turn, s: t < 0.45 ? 1 : 1 - (t - 0.45) * 1.3, o: t === 0 ? 0 : t > 0.7 ? (1 - t) / 0.3 : 1 }; };
  return <Glide key={i} ms={still ? 1 : 1000} delay={still ? 0 : at} style={{ left: x - W / 2, top: y - L / 2, width: W, height: L, borderRadius: W / 2, backgroundColor: colors[(long ? i / 2 : (i + 1) / 2) % Math.max(1, colors.length)] ?? colors[0], borderWidth: 2.5, borderColor: K.ink }}
    frames={still ? [{ at: 0, ...go(0.4) }, { at: 1, ...go(0.4) }] : path(go, 12)} />;
})}</>;
