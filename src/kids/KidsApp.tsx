// O app das crianças: mapa de mundos, conversa com o personagem, fases, resultado, figurinhas e faixas.
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Animated, Easing, Platform, Pressable, ScrollView, Text, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Path } from 'react-native-svg';
import { BELTS, Level, MAX_STARS, World, WORLDS } from './data';
import { CollectGame, EscapeGame, FriendlyGame, MateGame, MoveGame, QuizGame, RaceGame } from './Levels';
import { currentBelt, Kid, today, totalStars, unlocked, useKids, worldDone, worldStars } from './profiles';
import { setCalm, useCalm } from './motion';
import { setSfx, sfx } from './sfx';
import { XLogo } from './Logo';
import { TrailMap } from './Map';
import { Scene } from './Scene';
import Story from './Story';
import Coronation from './Coronation';
import { CastleRoom, CastleShelf, DEFAULT_CASTLE, drawGift, giftReady, GiftPop, Item } from './Castle';
import { Faisca } from './Faisca';
import { BeltIcon, Bubble, K, KBtn, KCard, KF, KidPiece, speak, Star } from './ui';

type View_ = { k: 'map' } | { k: 'story' } | { k: 'castle' } | { k: 'party' } | { k: 'world'; w: string; step: number } | { k: 'level'; w: string; l: string; run: number } | { k: 'result'; w: string; l: string; stars: number; best: number; belt?: string }
  | { k: 'album' } | { k: 'cert'; belt: string } | { k: 'rest' };

const REST_AFTER = 20; // minutos

export function ParentGate({ onPass, onCancel, title = 'Pergunta para um adulto' }: { onPass: () => void; onCancel: () => void; title?: string }) {
  const q = useMemo(() => { const a = 6 + Math.floor(Math.random() * 4), b = 6 + Math.floor(Math.random() * 4); const r = a * b; const opts = [r, r + a, r - b, r + 10].sort(() => Math.random() - 0.5); return { a, b, r, opts }; }, []);
  const [wrong, setWrong] = useState(false);
  return (
    <View style={{ position: 'absolute', left: 0, top: 0, right: 0, bottom: 0, backgroundColor: 'rgba(10,30,20,0.6)', alignItems: 'center', justifyContent: 'center', padding: 24, zIndex: 80 }}>
      <View style={{ backgroundColor: K.card, borderRadius: 24, padding: 22, width: '100%', maxWidth: 380, gap: 14 }}>
        <Text style={{ fontFamily: KF.title, fontSize: 22, color: K.ink }}>{title}</Text>
        <Text style={{ fontFamily: KF.med, fontSize: 17, color: K.mute }}>Para continuar, um adulto precisa responder: quanto é {q.a} × {q.b}?</Text>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
          {q.opts.map(o => <KBtn key={o} small kind="white" title={String(o)} style={{ flexBasis: '45%', flexGrow: 1 }} onPress={() => (o === q.r ? onPass() : setWrong(true))} />)}
        </View>
        {wrong ? <Text style={{ fontFamily: KF.semi, fontSize: 15, color: '#d9473f' }}>Não é esse. Chame um adulto!</Text> : null}
        <KBtn small kind="green" title="Voltar a jogar" onPress={onCancel} />
      </View>
    </View>
  );
}

function Pop({ children, delay = 0 }: { children: React.ReactNode; delay?: number }) {
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => { Animated.timing(v, { toValue: 1, duration: 420, delay, easing: Easing.out(Easing.back(2)), useNativeDriver: false }).start(); }, []);
  return <Animated.View style={{ opacity: v, transform: [{ scale: v.interpolate({ inputRange: [0, 1], outputRange: [0.4, 1] }) }] }}>{children}</Animated.View>;
}

/** Chuva de confete na vitória. */
function Confetti() {
  const { width, height } = useWindowDimensions();
  const bits = useMemo(() => Array.from({ length: 36 }, (_, i) => ({ x: Math.random() * width, d: 1600 + Math.random() * 1400, delay: Math.random() * 500, c: [K.yellow, K.bad, K.ok, K.sky, K.uva, '#ff9a3d'][i % 6], r: Math.random() * 720 - 360, w: 8 + Math.random() * 8, drift: Math.random() * 80 - 40 })), [width]);
  return (
    <View pointerEvents="none" style={{ position: 'absolute', left: 0, top: 0, right: 0, bottom: 0, zIndex: 50 }}>
      {bits.map((b, i) => <Bit key={i} b={b} h={height} />)}
    </View>
  );
}
function Bit({ b, h }: { b: { x: number; d: number; delay: number; c: string; r: number; w: number; drift: number }; h: number }) {
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => { Animated.timing(v, { toValue: 1, duration: b.d, delay: b.delay, easing: Easing.in(Easing.quad), useNativeDriver: Platform.OS !== 'web' }).start(); }, []);
  return <Animated.View style={{ position: 'absolute', left: b.x, top: -20, width: b.w, height: b.w * 1.4, borderRadius: 3, backgroundColor: b.c, borderWidth: 1.5, borderColor: K.ink, transform: [{ translateY: v.interpolate({ inputRange: [0, 1], outputRange: [0, h + 40] }) }, { translateX: v.interpolate({ inputRange: [0, 1], outputRange: [0, b.drift] }) }, { rotate: v.interpolate({ inputRange: [0, 1], outputRange: ['0deg', `${b.r}deg`] }) }] }} />;
}

export default function KidsApp({ kidId, onExit }: { kidId: string; onExit: () => void }) {
  const { get, update } = useKids();
  const kid = get(kidId);
  const ins = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const [v, setV] = useState<View_>(() => (get(kidId)?.seen.includes('historia') ? { k: 'map' } : { k: 'story' }));
  const [gate, setGate] = useState<null | 'exit' | 'more'>(null);
  const [gift, setGift] = useState<{ item: Item | null } | null>(null);
  const session = useRef({ min: 0, rested: false });
  const W = Math.min(width, 560);
  const px = Math.min(W - 40, 440);

  // Conta os minutos de uso e sugere descanso depois de 20 minutos seguidos.
  useEffect(() => {
    const id = setInterval(() => {
      session.current.min++;
      update(kidId, k => ({ ...k, minutes: { ...k.minutes, [today()]: (k.minutes[today()] ?? 0) + 1 } }));
      if (session.current.min >= REST_AFTER && !session.current.rested) { session.current.rested = true; setV({ k: 'rest' }); }
    }, 60000);
    return () => clearInterval(id);
  }, [kidId]);

  useEffect(() => { setSfx(kid?.sound !== false); }, [kid?.sound]);
  useEffect(() => { setCalm(!!kid?.calm); return () => setCalm(false); }, [kid?.calm]);
  const calm = useCalm();
  if (!kid) return null;
  const say = (t: string) => { if (kid.voice) speak(t); };
  const world = (id: string) => WORLDS.find(w => w.id === id)!;
  const belt = currentBelt(kid);

  const finish = (w: World, l: Level, stars: number) => {
    const before = kid.stars[l.id] ?? 0;
    const best = Math.max(before, stars);
    let earned: string | undefined;
    update(kid.id, k => {
      const nk: Kid = { ...k, stars: { ...k.stars, [l.id]: best } };
      if (w.belt && w.levels.every(x => (nk.stars[x.id] ?? 0) > 0) && !nk.belts.some(b => b.name === w.belt!.name)) { earned = w.belt.name; nk.belts = [...nk.belts, { name: w.belt.name, at: Date.now() }]; }
      return nk;
    });
    // `earned` é calculado de novo aqui para a tela (a gravação acima é assíncrona).
    const after = { ...kid.stars, [l.id]: best };
    if (w.belt && w.levels.every(x => (after[x.id] ?? 0) > 0) && !kid.belts.some(b => b.name === w.belt!.name)) earned = w.belt.name;
    setV({ k: 'result', w: w.id, l: l.id, stars, best, belt: earned });
    sfx('win'); say(stars === 3 ? 'Incrível! Três estrelas!' : 'Muito bem!');
  };

  const top = (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 16, paddingTop: 8, paddingBottom: 6 }}>
      {v.k !== 'map' ? (
        <Pressable accessibilityLabel="Voltar" onPress={() => { sfx('pop'); setV(v.k === 'level' ? { k: 'world', w: v.w, step: 99 } : v.k === 'cert' ? { k: 'album' } : { k: 'map' }); }} style={{ width: 48, height: 48, borderRadius: 24, backgroundColor: K.card, borderWidth: 3, borderColor: K.ink, alignItems: 'center', justifyContent: 'center' }}>
          <Svg width={14} height={22} viewBox="0 0 12 20"><Path d="M10 2L2 10l8 8" stroke={K.ink} strokeWidth={3} fill="none" strokeLinecap="round" strokeLinejoin="round" /></Svg>
        </Pressable>
      ) : (
        <View style={{ width: 50, height: 50, borderRadius: 25, backgroundColor: K.yellow, borderWidth: 3, borderColor: K.ink, alignItems: 'center', justifyContent: 'center' }}><KidPiece kind={kid.avatar} size={40} tickle /></View>
      )}
      <View style={{ flex: 1 }}>
        <Text style={{ fontFamily: KF.title, fontSize: 20, color: K.ink }} numberOfLines={1}>{v.k === 'map' ? `Oi, ${kid.name}!` : v.k === 'castle' ? 'Meu Castelo' : v.k === 'album' ? 'Meu álbum' : v.k === 'cert' ? 'Certificado' : ''}</Text>
        {v.k === 'map' && belt ? <Text style={{ fontFamily: KF.semi, fontSize: 14, color: K.ink }}>{belt.name}</Text> : null}
      </View>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: K.card, borderRadius: 20, borderWidth: 3, borderColor: K.ink, paddingHorizontal: 11, paddingVertical: 6 }}>
        <Star size={20} /><Text style={{ fontFamily: KF.title, fontSize: 17, color: K.ink }}>{totalStars(kid)}</Text>
      </View>
      {v.k === 'map' ? (
        <Pressable accessibilityLabel="Sair do modo Kids" onPress={() => setGate('exit')} style={{ paddingHorizontal: 12, height: 42, borderRadius: 21, backgroundColor: K.card, borderWidth: 3, borderColor: K.ink, alignItems: 'center', justifyContent: 'center' }}>
          <Text style={{ fontFamily: KF.semi, fontSize: 15, color: K.ink }}>Sair</Text>
        </Pressable>
      ) : null}
    </View>
  );

  let body: React.ReactNode = null;
  if (v.k === 'map') {
    const mw = Math.min(W - 32, 528);
    body = (
      <View style={{ gap: 8, alignItems: 'center' }}>
        <XLogo height={Math.min(64, mw / 6.4)} />
        <View style={{ backgroundColor: 'rgba(255,255,255,0.85)', borderRadius: 16, borderWidth: 3, borderColor: K.ink, paddingHorizontal: 14, paddingVertical: 6, marginBottom: 6 }}>
          <Text style={{ fontFamily: KF.semi, fontSize: 16, color: K.ink, textAlign: 'center' }}>Siga a trilha: cada mundo ensina uma peça!</Text>
        </View>
        {giftReady(kid) ? (
          <Pressable accessibilityLabel="Presente da Faísca" onPress={() => {
            const item = drawGift(kid);
            update(kid.id, k => ({ ...k, giftDay: today(), gifts: item ? [...(k.gifts ?? []), item.id] : k.gifts }));
            sfx('magic'); setGift({ item });
          }} style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'center', gap: 10, alignSelf: 'stretch', backgroundColor: K.yellow, borderRadius: 20, borderWidth: 3, borderColor: K.ink, paddingHorizontal: 12, paddingVertical: 8, transform: [{ translateY: pressed ? 2 : 0 }] })}>
            <Faisca size={46} />
            <View style={{ flex: 1 }}>
              <Text style={{ fontFamily: KF.title, fontSize: 18, color: K.ink }}>A Faísca trouxe um presente!</Text>
              <Text style={{ fontFamily: KF.semi, fontSize: 14, color: K.ink }}>Toque para abrir. Amanhã tem outro.</Text>
            </View>
          </Pressable>
        ) : null}
        <TrailMap kid={kid} width={mw} onOpen={(w) => { const seen = kid.seen.includes(w.id); setV({ k: 'world', w: w.id, step: seen ? 99 : 0 }); if (!seen) say(w.intro[0]); }} onFinale={() => setV({ k: 'party' })} />
        <View style={{ flexDirection: 'row', gap: 8, alignSelf: 'stretch' }}>
          <KBtn small kind="white" title="Castelo" onPress={() => setV({ k: 'castle' })} style={{ flex: 1 }} />
          <KBtn small kind="white" title="Álbum" onPress={() => setV({ k: 'album' })} style={{ flex: 1 }} />
          <KBtn small kind="white" title="História" onPress={() => setV({ k: 'story' })} style={{ flex: 1 }} />
        </View>
      </View>
    );
  } else if (v.k === 'world') {
    const w = world(v.w);
    if (v.step < w.intro.length) {
      body = (
        <View style={{ gap: 20, paddingTop: 10 }}>
          <Text style={{ fontFamily: KF.title, fontSize: 32, color: K.ink, textAlign: 'center' }}>{w.name}</Text>
          <Pop><View style={{ alignSelf: 'center', width: 176, height: 176, borderRadius: 88, backgroundColor: w.color, borderWidth: 5, borderColor: K.ink, alignItems: 'center', justifyContent: 'center' }}><KidPiece kind={w.hero} size={150} mood="animado" tickle /></View></Pop>
          {w.char.includes(',') ? <Text style={{ fontFamily: KF.semi, fontSize: 14, color: K.ink, textAlign: 'center', marginTop: -10 }}>Toque {/, a /.test(w.char) ? 'na' : 'no'} {w.char.split(',')[0]} para fazer cócegas!</Text> : null}
          <Bubble kind={w.hero} color={w.color} text={w.intro[v.step]} onSpeak={() => speak(w.intro[v.step])} />
          <KBtn title={v.step + 1 < w.intro.length ? 'Próximo' : 'Vamos jogar!'} onPress={() => {
            const n = v.step + 1;
            if (n >= w.intro.length) update(kid.id, k => ({ ...k, seen: k.seen.includes(w.id) ? k.seen : [...k.seen, w.id] })); else say(w.intro[n]);
            setV({ k: 'world', w: w.id, step: n });
          }} />
        </View>
      );
    } else {
      body = (
        <View style={{ gap: 14 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
            <View style={{ width: 84, height: 84, borderRadius: 42, backgroundColor: w.color, borderWidth: 4, borderColor: K.ink, alignItems: 'center', justifyContent: 'center' }}><KidPiece kind={w.hero} size={70} mood="animado" tickle /></View>
            <View style={{ flex: 1 }}><Text style={{ fontFamily: KF.title, fontSize: 27, color: K.ink }}>{w.name}</Text><Text style={{ fontFamily: KF.semi, fontSize: 15, color: K.ink }}>{w.char}</Text></View>
          </View>
          {w.levels.map((l, i) => {
            const prevOk = i === 0 || (kid.stars[w.levels[i - 1].id] ?? 0) > 0; const st = kid.stars[l.id] ?? 0;
            return (
              <Pressable key={l.id} disabled={!prevOk} onPress={() => { sfx('pop'); setV({ k: 'level', w: w.id, l: l.id, run: Date.now() }); say(l.say); }}
                style={({ pressed }) => ({ borderRadius: 24, backgroundColor: K.ink, paddingBottom: pressed ? 1 : 6, marginTop: pressed ? 5 : 0, opacity: prevOk ? 1 : 0.6 })}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 14, padding: 14, borderRadius: 22, borderWidth: 3, borderColor: K.ink, backgroundColor: prevOk ? K.card : '#e8eef5' }}>
                <View style={{ width: 48, height: 48, borderRadius: 24, backgroundColor: prevOk ? w.color : '#c9d6e3', borderWidth: 3, borderColor: K.ink, alignItems: 'center', justifyContent: 'center' }}><Text style={{ fontFamily: KF.title, fontSize: 22, color: K.ink }}>{i + 1}</Text></View>
                <View style={{ flex: 1 }}><Text style={{ fontFamily: KF.title, fontSize: 19, color: K.ink }}>{l.name}{l.bonus ? <Text style={{ fontFamily: KF.semi, fontSize: 14, color: K.uva }}>  bônus</Text> : null}</Text><View style={{ flexDirection: 'row', gap: 3, marginTop: 4 }}>{[0, 1, 2].map(k => <Star key={k} size={20} on={k < st} />)}</View></View>
                </View>
              </Pressable>
            );
          })}
          <KBtn small kind="white" title={`Ouvir ${w.char.split(',')[0]} de novo`} onPress={() => { setV({ k: 'world', w: w.id, step: 0 }); say(w.intro[0]); }} />
        </View>
      );
    }
  } else if (v.k === 'level') {
    const w = world(v.w); const l = w.levels.find(x => x.id === v.l)!;
    const done = (s: number) => finish(w, l, s);
    const game = l.type === 'collect' ? <CollectGame level={l} px={px} onDone={done} />
      : l.type === 'escape' ? <EscapeGame level={l} px={px} onDone={done} />
      : l.type === 'race' ? <RaceGame level={l} px={px} onDone={done} />
      : l.type === 'quiz' ? <QuizGame level={l} px={Math.min(px, 360)} onDone={done} />
      : l.type === 'move' ? <MoveGame level={l} px={Math.min(px, 380)} onDone={done} />
      : l.type === 'game' ? <FriendlyGame px={Math.min(px, 400)} onDone={done} />
      : <MateGame level={l} px={Math.min(px, 380)} onDone={done} />;
    body = (
      <View style={{ gap: 14 }}>
        <Text style={{ fontFamily: KF.title, fontSize: 26, color: K.ink, textAlign: 'center' }}>{l.name}</Text>
        <Bubble kind={w.hero} color={w.color} text={l.say} onSpeak={() => speak(`${l.say} ${l.tip}`)} />
        <View key={v.run}>{game}</View>
        <KCard style={{ paddingVertical: 10, backgroundColor: '#fffbea' }}><Text style={{ fontFamily: KF.semi, fontSize: 15, color: K.ink, textAlign: 'center' }}>Dica: {l.tip}</Text></KCard>
      </View>
    );
  } else if (v.k === 'result') {
    const w = world(v.w); const i = w.levels.findIndex(x => x.id === v.l); const next = w.levels[i + 1];
    const wi = WORLDS.findIndex(x => x.id === w.id); const nextWorld = !next ? WORLDS[wi + 1] : null;
    const bt = v.belt ? BELTS.find(b => b.name === v.belt) : null;
    body = (
      <View style={{ gap: 18, alignItems: 'stretch', paddingTop: 10 }}>
        <Text style={{ fontFamily: KF.title, fontSize: 38, color: K.ink, textAlign: 'center' }}>{v.stars === 3 ? 'Incrível!' : v.stars === 2 ? 'Muito bem!' : 'Conseguiu!'}</Text>
        <View style={{ alignItems: 'center' }}>
          <View style={{ flexDirection: 'row', alignItems: 'flex-end' }}>
            <KidPiece kind={w.hero} size={130} mood="vitoria" tickle />
            <View style={{ marginLeft: -20 }}><KidPiece kind={kid.avatar} size={90} mood="vitoria" /></View>
          </View>
          <View style={{ width: 230, height: 22, borderRadius: 12, backgroundColor: '#5cb86a', borderWidth: 3, borderColor: K.ink, marginTop: -12 }} />
        </View>
        <View style={{ flexDirection: 'row', justifyContent: 'center', gap: 10 }}>{[0, 1, 2].map(k => <Pop key={k} delay={300 + k * 260}><Star size={64} on={k < v.stars} /></Pop>)}</View>
        {v.stars < 3 ? <Text style={{ fontFamily: KF.semi, fontSize: 16, color: K.ink, textAlign: 'center' }}>Jogue de novo para tentar as 3 estrelas!</Text> : null}
        {bt ? (
          <Pop delay={900}><View style={{ backgroundColor: K.card, borderRadius: 24, padding: 18, alignItems: 'center', gap: 10, borderWidth: 3, borderColor: K.yellow }}>
            <BeltIcon color={bt.color} size={90} />
            <Text style={{ fontFamily: KF.title, fontSize: 24, color: K.ink, textAlign: 'center' }}>Você ganhou a {bt.name.toLowerCase()}!</Text>
            <KBtn kind="green" title="Ver meu certificado" onPress={() => setV({ k: 'cert', belt: bt.name })} />
          </View></Pop>
        ) : !next ? (
          <Pop delay={900}><View style={{ backgroundColor: K.card, borderRadius: 24, padding: 16, alignItems: 'center', gap: 8 }}>
            <Text style={{ fontFamily: KF.title, fontSize: 20, color: K.ink }}>Nova figurinha: {w.sticker}!</Text>
            <View style={{ width: 90, height: 90, borderRadius: 45, backgroundColor: w.color, alignItems: 'center', justifyContent: 'center' }}><KidPiece kind={w.hero} size={74} /></View>
          </View></Pop>
        ) : null}
        {next ? <KBtn title={`Próxima: ${next.name}`} onPress={() => { setV({ k: 'level', w: w.id, l: next.id, run: Date.now() }); say(next.say); }} />
          : nextWorld ? <KBtn title={`Ir para ${nextWorld.name}`} onPress={() => { setV({ k: 'world', w: nextWorld.id, step: kid.seen.includes(nextWorld.id) ? 99 : 0 }); if (!kid.seen.includes(nextWorld.id)) say(nextWorld.intro[0]); }} />
          : WORLDS.every(x => worldDone({ ...kid, stars: { ...kid.stars, [v.l]: Math.max(kid.stars[v.l] ?? 0, v.stars) } }, x.id)) ? <KBtn title="Ir para a Festa da Coroação!" onPress={() => setV({ k: 'party' })} />
          : <KBtn title="Ver meu álbum" onPress={() => setV({ k: 'album' })} />}
        <KBtn kind="white" title="Jogar de novo" onPress={() => setV({ k: 'level', w: w.id, l: v.l, run: Date.now() })} />
        <KBtn kind="white" title="Voltar ao mapa" onPress={() => setV({ k: 'map' })} />
      </View>
    );
  } else if (v.k === 'castle') {
    body = (
      <View style={{ gap: 14 }}>
        <CastleRoom kid={kid} w={Math.min(W - 32, 480)} onChange={(slot, id) => update(kid.id, k => ({ ...k, castle: { ...(k.castle ?? DEFAULT_CASTLE), [slot]: id ?? '' } }))} />
        <View style={{ backgroundColor: 'rgba(255,255,255,0.88)', borderRadius: 16, borderWidth: 3, borderColor: K.ink, padding: 10 }}>
          <Text style={{ fontFamily: KF.semi, fontSize: 16, color: K.ink, textAlign: 'center' }}>Toque nos cantinhos com + para decorar. Tocar de novo troca o enfeite.</Text>
        </View>
        <CastleShelf kid={kid} />
      </View>
    );
  } else if (v.k === 'album') {
    body = (
      <View style={{ gap: 14 }}>
        <Text style={{ fontFamily: KF.semi, fontSize: 17, color: K.ink }}>Termine um mundo para ganhar a figurinha. Você tem {totalStars(kid)} de {MAX_STARS} estrelas.</Text>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12 }}>
          {WORLDS.map(w => {
            const got = worldDone(kid, w.id);
            return (
              <View key={w.id} style={{ flexBasis: '46%', flexGrow: 1, backgroundColor: K.card, borderRadius: 20, padding: 14, alignItems: 'center', gap: 8, borderWidth: 3, borderColor: K.ink, transform: [{ rotate: `${(w.id.length % 3) - 1}deg` }] }}>
                <View style={{ width: 90, height: 90, borderRadius: 45, backgroundColor: got ? w.color : '#e8eef5', borderWidth: 3, borderColor: K.ink, alignItems: 'center', justifyContent: 'center' }}>
                  {got ? <KidPiece kind={w.hero} size={76} tickle /> : <Text style={{ fontFamily: KF.title, fontSize: 34, color: '#9fb0c4' }}>?</Text>}
                </View>
                <Text style={{ fontFamily: KF.semi, fontSize: 15, color: got ? K.ink : K.mute, textAlign: 'center' }}>{got ? w.sticker : w.name}</Text>
              </View>
            );
          })}
        </View>
        <Text style={{ fontFamily: KF.title, fontSize: 24, color: K.ink, marginTop: 6 }}>Minhas faixas</Text>
        {BELTS.map(b => {
          const got = kid.belts.find(x => x.name === b.name);
          return (
            <Pressable key={b.name} disabled={!got} onPress={() => setV({ k: 'cert', belt: b.name })} style={{ flexDirection: 'row', alignItems: 'center', gap: 14, backgroundColor: K.card, borderRadius: 18, borderWidth: 3, borderColor: K.ink, padding: 12, opacity: got ? 1 : 0.6 }}>
              <BeltIcon color={b.color} size={50} />
              <View style={{ flex: 1 }}><Text style={{ fontFamily: KF.title, fontSize: 18, color: K.ink }}>{b.name}</Text><Text style={{ fontFamily: KF.med, fontSize: 14, color: K.mute }}>{got ? 'Toque para ver o certificado' : 'Ainda não'}</Text></View>
            </Pressable>
          );
        })}
      </View>
    );
  } else if (v.k === 'cert') {
    const b = BELTS.find(x => x.name === v.belt)!; const got = kid.belts.find(x => x.name === v.belt);
    const date = new Date(got?.at ?? Date.now()).toLocaleDateString('pt-BR', { day: 'numeric', month: 'long', year: 'numeric' });
    body = (
      <View style={{ gap: 16 }}>
        <View style={{ backgroundColor: '#fffdf6', borderRadius: 20, padding: 10, borderWidth: 4, borderColor: K.yellow }}>
          <View style={{ borderWidth: 2, borderColor: K.yellowEdge, borderRadius: 14, padding: 22, alignItems: 'center', gap: 12 }}>
            <XLogo height={40} animate={false} />
            <Text style={{ fontFamily: KF.title, fontSize: 34, color: K.ink }}>Certificado</Text>
            <Text style={{ fontFamily: KF.med, fontSize: 17, color: K.mute }}>Este certificado é de</Text>
            <Text style={{ fontFamily: KF.title, fontSize: 32, color: K.ink, textAlign: 'center' }}>{kid.name}</Text>
            <BeltIcon color={b.color} size={110} />
            <Text style={{ fontFamily: KF.semi, fontSize: 19, color: K.ink, textAlign: 'center' }}>que conquistou a {b.name.toLowerCase()} no xadrez</Text>
            <Text style={{ fontFamily: KF.med, fontSize: 15, color: K.mute }}>em {date}</Text>
            <View style={{ flexDirection: 'row', gap: 4, marginTop: 6 }}>{(['p', 'r', 'b', 'n', 'q', 'k'] as const).map(k => <KidPiece key={k} kind={k} size={36} />)}</View>
          </View>
        </View>
        {Platform.OS === 'web' ? <KBtn title="Imprimir ou salvar" onPress={() => window.print()} /> : null}
      </View>
    );
  } else if (v.k === 'rest') {
    body = (
      <View style={{ gap: 18, alignItems: 'center', paddingTop: 30 }}>
        <View style={{ width: 170, height: 170, borderRadius: 85, backgroundColor: '#ff9a3d', borderWidth: 5, borderColor: K.ink, alignItems: 'center', justifyContent: 'center' }}><KidPiece kind="n" size={140} mood="tonto" /></View>
        <Text style={{ fontFamily: KF.title, fontSize: 28, color: K.ink, textAlign: 'center' }}>O Caco cansou!</Text>
        <Text style={{ fontFamily: KF.semi, fontSize: 18, color: K.ink, textAlign: 'center' }}>Vocês jogaram {REST_AFTER} minutos. Hora de descansar os olhos e brincar um pouco longe da tela. Amanhã tem mais!</Text>
        <KBtn title="Tchau por hoje!" onPress={onExit} style={{ alignSelf: 'stretch' }} />
        <KBtn kind="white" title="Um adulto deixou continuar" onPress={() => setGate('more')} style={{ alignSelf: 'stretch' }} />
      </View>
    );
  }

  if (v.k === 'party') {
    return <Coronation name={kid.name} voice={!!kid.voice} onDone={() => { update(kid.id, k => ({ ...k, seen: k.seen.includes('coroacao') ? k.seen : [...k.seen, 'coroacao'] })); setV({ k: 'map' }); }} />;
  }
  if (v.k === 'story') {
    return <Story name={kid.name} voice={!!kid.voice} onDone={() => { update(kid.id, k => ({ ...k, seen: k.seen.includes('historia') ? k.seen : [...k.seen, 'historia'] })); setV({ k: 'map' }); }} />;
  }

  return (
    <View style={{ flex: 1, backgroundColor: K.bg }}>
      <Scene tint={v.k === 'world' || v.k === 'level' || v.k === 'result' ? world(v.w).color : '#9fd4a6'}  />
      <View style={{ height: ins.top }} />
      {top}
      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: ins.bottom + 32, width: '100%', maxWidth: 560, alignSelf: 'center' }}>{body}</ScrollView>
      {gift ? <GiftPop item={gift.item} onClose={() => setGift(null)} onPlace={() => { const it = gift.item; if (it) update(kid.id, k => ({ ...k, castle: { ...(k.castle ?? DEFAULT_CASTLE), [it.slot]: it.id } })); setGift(null); setV({ k: 'castle' }); }} /> : null}
      {v.k === 'result' && !calm ? <Confetti key={v.l + v.stars} /> : null}
      {gate ? <ParentGate onCancel={() => setGate(null)} onPass={() => { const g = gate; setGate(null); if (g === 'exit') onExit(); else setV({ k: 'map' }); }} /> : null}
    </View>
  );
}
