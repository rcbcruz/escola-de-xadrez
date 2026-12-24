// Movimento de partículas sem pesar: no site, os quadros vão para o navegador (`element.animate`, só `transform` e
// `opacity`) e o React não redesenha nada no meio; no app, vira um `Animated` com o motor nativo. Toca uma vez, ao montar.
import React, { useEffect, useLayoutEffect, useRef } from 'react';
import { Animated, Easing, Platform, View } from 'react-native';

/** Um quadro do caminho: `at` de 0 a 1, lugar (x, y), giro e virada em graus, tamanho e transparência. */
export type Frame = { at: number; x?: number; y?: number; turn?: number; flip?: number; s?: number; o?: number };
const WEB = Platform.OS === 'web';
const full = (f: Frame) => ({ at: f.at, x: f.x ?? 0, y: f.y ?? 0, turn: f.turn ?? 0, flip: f.flip ?? 0, s: f.s ?? 1, o: f.o ?? 1 });

export function Glide({ frames, ms, delay = 0, style, children }: { frames: Frame[]; ms: number; delay?: number; style?: any; children?: React.ReactNode }) {
  const el = useRef<React.ComponentRef<typeof View>>(null); const v = useRef(new Animated.Value(0)).current;
  useLayoutEffect(() => {
    if (!WEB) return;
    const node = el.current as unknown as HTMLElement | null; if (!node) return;
    if (!node.animate) { node.style.opacity = '0'; return; } // navegador antigo: sem efeito
    const a = node.animate(frames.map(full).map(f => ({ offset: f.at, opacity: f.o, transform: `translate(${f.x.toFixed(1)}px,${f.y.toFixed(1)}px) rotate(${f.turn}deg) rotateY(${f.flip}deg) scale(${f.s})` })), { duration: ms, delay, fill: 'both' });
    return () => a.cancel();
  }, []);
  useEffect(() => {
    if (WEB) return;
    const a = Animated.timing(v, { toValue: 1, duration: ms, delay, easing: Easing.linear, useNativeDriver: true }); a.start(); return () => a.stop();
  }, []);
  if (WEB) return <View ref={el} pointerEvents="none" style={[{ position: 'absolute' }, style]}>{children}</View>;
  const fs = frames.map(full); const go = (f: (k: ReturnType<typeof full>) => number | string) => v.interpolate({ inputRange: fs.map(k => k.at), outputRange: fs.map(f) as any });
  return <Animated.View pointerEvents="none" style={[{ position: 'absolute' }, style, { opacity: go(f => f.o), transform: [{ translateX: go(f => f.x) }, { translateY: go(f => f.y) }, { rotate: go(f => `${f.turn}deg`) }, { rotateY: go(f => `${f.flip}deg`) }, { scale: go(f => f.s) }] } as any]}>{children}</Animated.View>;
}
/** Quadros tirados de uma conta: `f` recebe de 0 a 1. */
export const path = (f: (t: number) => Omit<Frame, 'at'>, n = 12): Frame[] => Array.from({ length: n + 1 }, (_, i) => ({ at: i / n, ...f(i / n) }));
