// Tabuleiro vivo: cada conjunto tem um desenho clarinho nas casas escuras e algumas partículas passando devagar
// (neve, folhas, brasas, bolhas, estrelas...). Fica por baixo das peças, sem tocar nas cores das casas nem atrapalhar a leitura.
// Com "Animações calmas" ficam só os desenhos das casas, parados.
import React, { memo, useEffect, useRef } from 'react';
import { Animated, Easing, Platform, View } from 'react-native';
import Svg, { G, Path, Rect } from 'react-native-svg';
import { boardById, BoardId, marksAt, ShopBoard } from './boards';
import { useCalm } from './motion';
import { BoardLook, boardLook, SkinId } from './skins';

const ND = Platform.OS !== 'web';
export type MotifId = 'estrela' | 'floco' | 'folha' | 'chama' | 'raio' | 'onda' | 'vento' | 'ovo' | 'bandeira' | 'engrenagem' | 'helice' | 'planeta' | 'morcego' | 'concha' | 'balao';
/** Desenhos em volta de (0,0), uns 20 de largura; `line` = só traço. */
export const MOTIF: Record<MotifId, { d: string; line?: boolean }> = {
  estrela: { d: 'M0 -10 L3 -3 L10 -3 L4.5 1.5 L6.5 9 L0 4.5 L-6.5 9 L-4.5 1.5 L-10 -3 L-3 -3 Z' },
  floco: { d: 'M0 -9 V9 M-7.8 -4.5 L7.8 4.5 M-7.8 4.5 L7.8 -4.5 M-3 -8 L0 -5 L3 -8 M-3 8 L0 5 L3 8', line: true },
  folha: { d: 'M-8 8 Q-10 -8 8 -8 Q10 8 -8 8 Z' },
  chama: { d: 'M0 -10 Q7 -2 5 4 Q4 10 0 10 Q-4 10 -5 4 Q-7 0 -3 -4 Q-2 -1 0 0 Q-1 -5 0 -10 Z' },
  raio: { d: 'M3 -10 L-7 2 H-1 L-3 10 L7 -2 H1 Z' },
  onda: { d: 'M-10 -3 q5 -6 10 0 t10 0 M-10 5 q5 -6 10 0 t10 0', line: true },
  vento: { d: 'M-9 -3 H3 a3.5 3.5 0 1 0 -3.5 -3.5 M-9 3 H6 a3.5 3.5 0 1 1 -3.5 3.5', line: true },
  ovo: { d: 'M0 -10 C6 -8 8 0 7 4 C5 11 -5 11 -7 4 C-8 0 -6 -8 0 -10 Z' },
  bandeira: { d: 'M-7 -8 H7 V8 L0 2 L-7 8 Z' },
  engrenagem: { d: 'M-2 -10 H2 L3 -7 L6 -8 L8 -5 L7 -3 L10 -1 V2 L7 3 L8 6 L5 8 L3 7 L2 10 H-2 L-3 7 L-6 8 L-8 5 L-7 3 L-10 1 V-2 L-7 -3 L-8 -6 L-5 -8 L-3 -7 Z M0 -4 A4 4 0 1 0 0.01 -4 Z' },
  helice: { d: 'M0 0 Q-10 -8 -10 0 Q-10 5 0 0 Q10 -5 10 0 Q10 8 0 0 Z' },
  planeta: { d: 'M0 -6 A6 6 0 1 0 0.01 -6 Z M-10 4 Q0 8 10 -4 Q2 10 -10 4 Z' },
  morcego: { d: 'M0 -2 L2 -5 L3 -2 Q8 -6 10 -1 Q7 -1 6 3 Q3 1 0 6 Q-3 1 -6 3 Q-7 -1 -10 -1 Q-8 -6 -3 -2 L-2 -5 Z' },
  concha: { d: 'M0 8 L-9 -1 Q-8 -8 0 -8 Q8 -8 9 -1 Z' },
  balao: { d: 'M0 4 C-8 2 -8 -10 0 -10 C8 -10 8 2 0 4 L2 7 H-2 Z' },
};

type Way = 'cai' | 'sobe' | 'passa';
/** Desenho das casas e das partículas de cada conjunto, para onde elas vão e as cores. */
export const AURA: Record<SkinId | BoardId, { m: MotifId; way: Way; c: string[]; p?: MotifId }> = {
  turma: { m: 'estrela', way: 'sobe', c: ['#fff3c4', '#ffffff'] },
  bip: { m: 'engrenagem', way: 'passa', c: ['#ffffff', '#5cb86a'] },
  bop: { m: 'helice', way: 'passa', c: ['#ffffff', '#ff9a3d'] },
  ferrugem: { m: 'onda', way: 'passa', c: ['#ffffff', '#e3f6ff'] },
  dragao: { m: 'chama', way: 'sobe', c: ['#ffc93c', '#ff6b3d'] },
  bagunca: { m: 'vento', way: 'passa', c: ['#ffffff', '#d9c8ff'] },
  natal: { m: 'floco', way: 'cai', c: ['#ffffff', '#ffffff'] },
  ferias: { m: 'concha', way: 'passa', c: ['#ffffff', '#ffe38a'], p: 'onda' },
  pascoa: { m: 'ovo', way: 'cai', c: ['#ff9ac0', '#fff3a6'], p: 'folha' },
  junina: { m: 'bandeira', way: 'sobe', c: ['#ffc93c', '#ff6b3d'], p: 'chama' },
  criancas: { m: 'balao', way: 'sobe', c: ['#ff6b8a', '#ffc93c', '#7de0a8'] },
  saci: { m: 'folha', way: 'passa', c: ['#ffffff', '#b6f0d8'], p: 'vento' },
  gelo: { m: 'floco', way: 'cai', c: ['#ffffff', '#ffffff'] },
  espaco: { m: 'planeta', way: 'passa', c: ['#ffe38a', '#ffffff'], p: 'estrela' },
  monstros: { m: 'morcego', way: 'passa', c: ['#3a3350', '#5b4f7d'] },
  judit: { m: 'chama', way: 'sobe', c: ['#ffc93c', '#ff9a3d'] },
  kasparov: { m: 'raio', way: 'cai', c: ['#ffe14d', '#ffffff'] },
  mequinho: { m: 'folha', way: 'cai', c: ['#ffd23c', '#d8ffb0'] },
  magnus: { m: 'floco', way: 'cai', c: ['#ffffff', '#ffffff'] },
  fischer: { m: 'estrela', way: 'cai', c: ['#ffe38a', '#ffffff'] },
  // Tabuleiros da Loja: só as partículas (o desenho das casas deles está em boards.ts).
  madeira: { m: 'folha', way: 'cai', c: ['#f2deb8', '#d8a868'] },
  lousa: { m: 'estrela', way: 'sobe', c: ['#ffffff', '#ffe38a'] },
  chocolate: { m: 'estrela', way: 'cai', c: ['#f0c65a', '#f8e6cd'] },
  mar: { m: 'onda', way: 'passa', c: ['#ffffff', '#ffd2bd'] },
  doces: { m: 'balao', way: 'sobe', c: ['#ffffff', '#9fe0c8'] },
  bosque: { m: 'folha', way: 'cai', c: ['#c7e08a', '#ffffff'] },
  lua: { m: 'planeta', way: 'passa', c: ['#ffe38a', '#ffffff'], p: 'estrela' },
  salao: { m: 'estrela', way: 'cai', c: ['#ffd98a', '#ffffff'] },
};

export function Motif({ id, color, size, stroke }: { id: MotifId; color: string; size: number; stroke?: string }) {
  const m = MOTIF[id];
  return <Svg width={size} height={size} viewBox="-12 -12 24 24"><Path d={m.d} fill={m.line ? 'none' : color} stroke={m.line ? color : stroke} strokeWidth={m.line ? 2.4 : stroke ? 1.6 : 0} strokeLinecap="round" strokeLinejoin="round" /></Svg>;
}

/** Desenho de uma casa dos tabuleiros da Loja, no meio de (0,0), numa casa de 40×40. */
const Marks = ({ b, x, y, light }: { b: ShopBoard; x: number; y: number; light: boolean }) => <>{marksAt(b, x, y, light).map((m, i) => <Path key={i} d={m.d} fill={m.w ? 'none' : m.c} stroke={m.w ? m.c : 'none'} strokeWidth={m.w ?? 0} strokeLinecap="round" strokeLinejoin="round" opacity={m.o} />)}</>;
/** Uma casa só (o tabuleiro pequeno, em que cada casa entra animada). */
export const SquareArt = memo(function SquareArt({ id, x, y, light, size }: { id: BoardId; x: number; y: number; light: boolean; size: number }) {
  return <Svg width={size} height={size} viewBox="-20 -20 40 40" style={{ position: 'absolute', left: 0, top: 0 }} pointerEvents="none"><Marks b={boardById(id)!} x={x} y={y} light={light} /></Svg>;
});
/** Enfeite da moldura dos tabuleiros da Loja: uma linha (ouro, listras ou luzinhas) por cima dela. `radius` = canto de fora. */
export const FrameTrim = ({ id, radius }: { id: string; radius: number }) => {
  const b = boardById(id); if (!b) return null;
  const solid = b.edge === 'solid'; const at = solid ? 1.5 : 1;
  return <View pointerEvents="none" style={{ position: 'absolute', left: at, top: at, right: at, bottom: at, borderRadius: radius - at, borderWidth: solid ? 1.5 : 3, borderStyle: b.edge, borderColor: b.trim }} />;
};

/** O desenho clarinho das casas escuras (e das claras, nos tabuleiros da Loja). `n` = casas por lado. */
export const BoardPattern = memo(function BoardPattern({ skin, size, n = 8 }: { skin: BoardLook; size: number; n?: number }) {
  const own = boardById(skin.id);
  if (own) return (
    <Svg width={size} height={size} viewBox={`0 0 ${n * 40} ${n * 40}`} style={{ position: 'absolute' }} pointerEvents="none">
      {Array.from({ length: n * n }, (_, i) => { const x = i % n, y = Math.floor(i / n); return <G key={i} transform={`translate(${x * 40 + 20} ${y * 40 + 20})`}><Marks b={own} x={x} y={y} light={(x + n - 1 - y) % 2 === 1} /></G>; })}
    </Svg>
  );
  const m = MOTIF[AURA[skin.id].m];
  const cells: [number, number][] = [];
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if ((x + n - 1 - y) % 2 === 0) cells.push([x, y]);
  return (
    <Svg width={size} height={size} viewBox={`0 0 ${n * 40} ${n * 40}`} style={{ position: 'absolute' }} pointerEvents="none">
      {cells.map(([x, y]) => <G key={x + '-' + y} transform={`translate(${x * 40 + 20} ${y * 40 + 20}) rotate(${((x * 7 + y * 13) % 5 - 2) * 9}) scale(1.05)`}><Path d={m.d} fill={m.line ? 'none' : '#ffffff'} stroke={m.line ? '#ffffff' : 'none'} strokeWidth={2} strokeLinecap="round" opacity={0.17} /></G>)}
    </Svg>
  );
});

/** Tabuleirinho parado, com as cores, os desenhos e a moldura de verdade (vitrine da Loja). `children` = peças por cima, em casas de `s`. */
export const MiniBoard = memo(function MiniBoard({ id, s, cols = 4, rows = cols, frame = 5, children }: { id: SkinId | BoardId; /** Tamanho da casa. */ s: number; cols?: number; rows?: number; frame?: number; children?: React.ReactNode }) {
  const b = boardLook(id); const own = boardById(id); const m = MOTIF[AURA[id].m]; const r = Math.min(14, s * 0.3) + frame;
  return (
    <View style={{ padding: frame, borderRadius: r, backgroundColor: b.board.frame, alignSelf: 'center' }}>
      {frame > 3 ? <FrameTrim id={id} radius={r} /> : null}
      <View style={{ width: cols * s, height: rows * s, borderRadius: r - frame, overflow: 'hidden' }}>
        <Svg width={cols * s} height={rows * s} viewBox={`0 0 ${cols * 40} ${rows * 40}`} style={{ position: 'absolute' }}>
          {Array.from({ length: cols * rows }, (_, i) => {
            const x = i % cols, y = Math.floor(i / cols); const light = (x + y) % 2 === 0;
            return (
              <G key={i} transform={`translate(${x * 40 + 20} ${y * 40 + 20})`}>
                <Rect x={-20.2} y={-20.2} width={40.4} height={40.4} fill={light ? b.board.light : b.board.dark} />
                {own ? <Marks b={own} x={x} y={y} light={light} /> : light ? null : <Path d={m.d} fill={m.line ? 'none' : '#ffffff'} stroke={m.line ? '#ffffff' : 'none'} strokeWidth={2} strokeLinecap="round" opacity={0.12} />}
              </G>
            );
          })}
        </Svg>
        {children}
      </View>
    </View>
  );
});

const SPOTS = [[0.08, 0], [0.27, 0.42], [0.44, 0.8], [0.61, 0.2], [0.78, 0.6], [0.93, 0.95]] as const;
/** Partículas passando pelo tabuleiro, bem devagar (um relógio só, 14 s por volta). */
export const BoardParticles = memo(function BoardParticles({ skin, size, opacity = 0.75 }: { skin: BoardLook; size: number; opacity?: number }) {
  const calm = useCalm(); const v = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    if (calm) return;
    const a = Animated.loop(Animated.timing(v, { toValue: 1, duration: 14000, easing: Easing.linear, useNativeDriver: ND }));
    a.start(); return () => a.stop();
  }, [calm]);
  if (calm) return null;
  const A = AURA[skin.id]; const w = Math.max(11, size * 0.045);
  return (
    <View pointerEvents="none" style={{ position: 'absolute', left: 0, top: 0, width: size, height: size, overflow: 'hidden', opacity }}>
      {SPOTS.map(([a, d], i) => {
        const p = Animated.modulo(Animated.add(v, d), 1);
        const along = p.interpolate({ inputRange: [0, 1], outputRange: A.way === 'sobe' ? [size + w, -w * 2] : [-w * 2, size + w] });
        const sway = p.interpolate({ inputRange: [0, 0.25, 0.5, 0.75, 1], outputRange: [0, w, 0, -w, 0] });
        const spin = p.interpolate({ inputRange: [0, 1], outputRange: ['0deg', A.way === 'passa' ? '0deg' : `${i % 2 ? 360 : -360}deg`] });
        const side = A.way === 'passa';
        return (
          <Animated.View key={i} style={{ position: 'absolute', left: side ? 0 : a * size - w / 2, top: side ? a * size - w / 2 : 0, transform: side ? [{ translateX: along }, { translateY: sway }] : [{ translateY: along }, { translateX: sway }, { rotate: A.m === 'balao' || A.m === 'chama' ? '0deg' : spin }] }}>
            <Motif id={A.p ?? A.m} color={A.c[i % A.c.length]} size={w * (i % 3 === 0 ? 1.25 : 1)} />
          </Animated.View>
        );
      })}
    </View>
  );
});
