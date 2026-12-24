// As moedas que a criança acabou de ganhar: saem do cartão (`CoinGain`), voam em arco até o selo do topo (`CoinBadge`) e só
// então o número sobe. O cartão fica dentro da rolagem e o selo no topo fixo, então as moedas voam numa camada por cima de
// tudo (`CoinSky`, no `KidsApp`). O saldo já está salvo quando o cartão aparece: aqui só se segura o que o selo MOSTRA.
import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Animated, Easing, Platform, Text, useWindowDimensions, View } from 'react-native';
import { E, rnd } from './fxKit';
import { Glide, path } from './Glide';
import { useCalm } from './motion';
import { CoinPill } from './Pieces';
import { coinSound } from './sfx';
import { Coin, K, KCard, KF, talking } from './ui';

const ND = Platform.OS !== 'web';
/** Voo de cada moeda, intervalo entre elas e o máximo de moedas (teto de partículas). */
const FLY = 700, STEP = 80, MAX = 5;
/** Quanto esperar a fala acabar, no máximo (uma coisa de cada vez: a voz, depois as moedas). */
const HUSH = 2600;

type P = { x: number; y: number };
type Box = React.ComponentRef<typeof View>;
type Flight = { id: number; n: number; from: P; to: P };
/** `held` = moedas ainda no ar (o selo mostra o saldo sem elas); `gains` = cartões na tela; `hits` = moedas que já chegaram. */
const purse = { held: 0, gains: 0, hits: 0, flights: [] as Flight[], badge: null as Box | null, id: 0 };
const subs = new Set<() => void>(); const change = (p: Partial<typeof purse>) => { Object.assign(purse, p); subs.forEach(f => f()); };
/** Escuta antes de a tela ser pintada: o selo nunca mostra o número novo nem por um quadro. */
function usePurse<T>(pick: () => T): T {
  const [v, set] = useState<T>(pick);
  useLayoutEffect(() => { const f = () => set(() => pick()); subs.add(f); f(); return () => { subs.delete(f); }; }, []);
  return v;
}
const spot = (v: Box | null, ok: (r: { x: number; y: number; w: number; h: number } | null) => void) => { if (v) v.measureInWindow((x, y, w, h) => ok(w ? { x, y, w, h } : null)); else ok(null); };

/** Tem moeda para chegar nesta tela? (o topo mostra o selo) */
export const useGaining = () => usePurse(() => purse.gains > 0);
/** Segura `n` moedas já salvas que só vão aparecer num `CoinGain` que ainda não está na tela (ex.: a medalha que vem depois). */
export function useCoinHold(n: number) {
  useLayoutEffect(() => { if (n <= 0) return; change({ held: purse.held + n, gains: purse.gains + 1 }); return () => change({ held: purse.held - n, gains: purse.gains - 1 }); }, [n]);
}

/** Cartão do que a criança ganhou: já ocupa o lugar, aparece com um pulinho depois de `delay` ms, solta as moedas e avisa em
 *  `onDone`. Se `delay` virar 0 no meio da espera, solta na hora (um toque pula). "Sem animações": cartão parado, som e número. */
export function CoinGain({ amount, label, delay = 0, onDone, style, children }: { amount: number; label?: string; delay?: number; onDone?: () => void; style?: any; /** Embaixo da frase (ex.: a barrinha do desejo). */ children?: React.ReactNode }) {
  const calm = useCalm(); const { height } = useWindowDimensions();
  const icon = useRef<Box>(null); const pop = useRef(new Animated.Value(calm || !delay ? 1 : 0)).current; const hop = useRef(new Animated.Value(0)).current;
  const owed = useRef(0); const over = useRef(false); const done = useRef(onDone); done.current = onDone; const start = useRef<() => void>(() => {});
  useLayoutEffect(() => {
    /** As moedas chegaram: o selo pode contar. */
    const land = () => { if (owed.current) { const n = owed.current; owed.current = 0; change({ held: purse.held - n }); } };
    const finish = () => { land(); if (!over.current) { over.current = true; done.current?.(); } };
    if (amount <= 0) { finish(); return; }
    owed.current = amount; over.current = false; change({ held: purse.held + amount, gains: purse.gains + 1 });
    const ts: ReturnType<typeof setTimeout>[] = []; const at = (ms: number, f: () => void) => { ts.push(setTimeout(f, ms)); };
    const n = Math.min(MAX, amount); let id = 0, off = false, going = false; const clear = () => { if (id) change({ flights: purse.flights.filter(f => f.id !== id) }); };
    const fly = () => spot(icon.current, a => spot(purse.badge, b => {
      if (off) return; if (!a || !b) { coinSound(n); finish(); return; }
      // Cartão fora da vista (rolagem): as moedas saem da beirada, por cima dos botões.
      const from = { x: a.x + a.w / 2, y: Math.max(90, Math.min(a.y + a.h / 2, height - 150)) }; id = ++purse.id;
      change({ flights: [...purse.flights, { id, n, from, to: { x: b.x + b.w / 2, y: b.y + b.h / 2 } }] });
      Animated.sequence([Animated.timing(hop, { toValue: 1, duration: 110, easing: Easing.out(Easing.quad), useNativeDriver: ND }), Animated.timing(hop, { toValue: 0, duration: 260, easing: Easing.out(Easing.back(3)), useNativeDriver: ND })]).start();
      for (let i = 0; i < n; i++) at(FLY + i * STEP, () => { if (i === 0) { land(); coinSound(n); } change({ hits: purse.hits + 1 }); });
      at(FLY + n * STEP + 260, finish); at(FLY + n * STEP + 700, clear);
    }));
    const wait = (since: number) => { if (talking() && Date.now() - since < HUSH) at(120, () => wait(since)); else fly(); };
    start.current = () => {
      if (going) return; going = true;
      if (calm) { coinSound(1); finish(); return; }
      Animated.timing(pop, { toValue: 1, duration: 300, easing: Easing.out(Easing.back(2)), useNativeDriver: ND }).start();
      at(300, () => wait(Date.now()));
    };
    at(delay, () => start.current());
    // Saiu da tela no meio: o selo já mostra tudo.
    return () => { off = true; ts.forEach(clearTimeout); clear(); land(); change({ gains: purse.gains - 1 }); };
  }, []);
  useEffect(() => { if (delay <= 0) start.current(); }, [delay]);
  if (amount <= 0) return null;
  return (
    <Animated.View style={{ opacity: pop.interpolate({ inputRange: [0, 0.4, 1], outputRange: [0, 1, 1] }), transform: [{ scale: pop.interpolate({ inputRange: [0, 1], outputRange: [0.5, 1] }) }] }}>
      <KCard style={[{ gap: 8, paddingVertical: 8, backgroundColor: '#fffbea' }, style]}>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10 }}>
          <View ref={icon} collapsable={false}><Animated.View style={{ transform: [{ scale: hop.interpolate({ inputRange: [0, 1], outputRange: [1, 1.35] }) }] }}><Coin size={34} /></Animated.View></View>
          <Text style={{ flexShrink: 1, fontFamily: KF.title, fontSize: 20, color: K.ink }}>{label ?? `+${amount} ${amount === 1 ? 'moeda' : 'moedas'}`}</Text>
        </View>
        {children}
      </KCard>
    </Animated.View>
  );
}

/** O selo de moedas do topo: conta até o saldo quando as moedas chegam (ou quando a criança gasta na Loja). */
export function CoinBadge({ n, big }: { n: number; big?: boolean }) {
  const calm = useCalm(); const held = usePurse(() => purse.held); const hits = usePurse(() => purse.hits);
  const goal = Math.max(0, n - held); const [shown, setShown] = useState(goal); const now = useRef(goal); const was = useRef(held);
  const coin = useRef<Box>(null); const bump = useRef(new Animated.Value(0)).current; const first = useRef(hits);
  useLayoutEffect(() => { const me = coin.current; purse.badge = me; return () => { if (purse.badge === me) purse.badge = null; }; }, []);
  useLayoutEffect(() => {
    const put = (x: number) => { now.current = x; setShown(x); };
    const hold = held > was.current; was.current = held;
    // Segurar é na hora; chegar (ou gastar) é contando.
    const from = now.current, dif = goal - from; if (!dif) return; if (hold || calm) { put(goal); return; }
    const steps = Math.min(12, Math.abs(dif)); let i = 0;
    const t = setInterval(() => { i++; put(Math.round(from + (dif * i) / steps)); if (i >= steps) clearInterval(t); }, 420 / steps);
    return () => clearInterval(t);
  }, [goal, held, calm]);
  useEffect(() => {
    if (hits === first.current || calm) return;
    bump.setValue(1); const a = Animated.timing(bump, { toValue: 0, duration: 260, easing: Easing.out(Easing.quad), useNativeDriver: ND }); a.start(); return () => a.stop();
  }, [hits]);
  return <Animated.View style={{ transform: [{ scale: bump.interpolate({ inputRange: [0, 1], outputRange: [1, 1.16] }) }] }}><CoinPill big={big} n={shown} coinRef={coin} /></Animated.View>;
}

/** A camada das moedas no ar, por cima de tudo e sem segurar nenhum toque. */
export function CoinSky() {
  const flights = usePurse(() => purse.flights); const me = useRef<Box>(null); const [o, setO] = useState<P>({ x: 0, y: 0 });
  useEffect(() => { spot(me.current, r => { if (r && (r.x || r.y)) setO({ x: r.x, y: r.y }); }); }, []);
  return (
    <View ref={me} collapsable={false} pointerEvents="none" style={{ position: 'absolute', left: 0, top: 0, right: 0, bottom: 0, zIndex: 60, overflow: 'hidden' }}>
      {flights.map(f => <Coins key={f.id} n={f.n} from={{ x: f.from.x - o.x, y: f.from.y - o.y }} to={{ x: f.to.x - o.x, y: f.to.y - o.y }} />)}
    </View>
  );
}
const SIZE = 34;
function Coins({ n, from, to }: Omit<Flight, 'id'>) {
  const mid = (n - 1) / 2;
  return (
    <>
      {Array.from({ length: n }, (_, i) => {
        // Pula do cartão, para um instante no ar e corre para o selo pela direita (sem passar na cara de ninguém).
        const top = { x: from.x + (i - mid) * 26 + 22, y: from.y - 52 - rnd(i, 3) * 26 }; const c = { x: to.x + 46 - rnd(i, 5) * 40, y: from.y - 6 - rnd(i, 6) * 40 };
        const at = (t: number) => {
          if (t < 0.36) { const k = E.out(t / 0.36); return { x: from.x + (top.x - from.x) * k, y: from.y + (top.y - from.y) * k, s: 0.5 + 0.62 * k, flip: 0 }; }
          const k = Math.pow((t - 0.36) / 0.64, 1.7), q = 1 - k;
          return { x: q * q * top.x + 2 * q * k * c.x + k * k * to.x, y: q * q * top.y + 2 * q * k * c.y + k * k * to.y, s: 1.12 - 0.46 * k, flip: 360 * k };
        };
        return (
          <Glide key={i} ms={FLY} delay={i * STEP} style={{ left: -SIZE / 2, top: -SIZE / 2 }}
            frames={path(t => ({ ...at(t), turn: (i - mid) * 10 * (1 - t), o: t === 0 || t === 1 ? 0 : 1 }), 16)}><Coin size={SIZE} /></Glide>
        );
      })}
      {/* Chegou: faíscas em volta da moeda do selo (do lado do número, não). */}
      {Array.from({ length: 6 }, (_, i) => {
        const a = Math.PI * (0.45 + (i / 5) * 1.1);
        return <Glide key={`f${i}`} ms={420} delay={FLY + (n - 1) * STEP} style={{ left: to.x - 4, top: to.y - 4, width: 8, height: 8, borderRadius: 4, backgroundColor: i % 2 ? '#ffffff' : K.yellow, borderWidth: 1.5, borderColor: K.ink }}
          frames={path(t => ({ x: Math.cos(a) * 36 * E.out(t), y: Math.sin(a) * 36 * E.out(t), s: 1.2 - 0.8 * t, o: t === 0 || t === 1 ? 0 : 1 }), 6)} />;
      })}
    </>
  );
}
