// O app das crianças: mapa de mundos, conversa com o personagem, fases, resultado, figurinhas e faixas.
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Animated, Easing, Platform, Pressable, ScrollView, Text, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Path } from 'react-native-svg';
import { BELTS, Level, MAX_STARS, World, WORLDS } from './data';
import { CollectGame, EscapeGame, FriendlyGame, MateGame, MoveGame, QuizGame, RaceGame } from './Levels';
import { currentBelt, Kid, today, totalStars, unlocked, useKids, worldDone, worldStars } from './profiles';
import { setSfx, sfx } from './sfx';
import { BeltIcon, Bubble, K, KBtn, KF, KidPiece, speak, Star } from './ui';

type View_ = { k: 'map' } | { k: 'world'; w: string; step: number } | { k: 'level'; w: string; l: string; run: number } | { k: 'result'; w: string; l: string; stars: number; best: number; belt?: string }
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

export default function KidsApp({ kidId, onExit }: { kidId: string; onExit: () => void }) {
  const { get, update } = useKids();
  const kid = get(kidId);
  const ins = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const [v, setV] = useState<View_>({ k: 'map' });
  const [gate, setGate] = useState<null | 'exit' | 'more'>(null);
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
        <Pressable accessibilityLabel="Voltar" onPress={() => setV(v.k === 'level' ? { k: 'world', w: v.w, step: 99 } : v.k === 'cert' ? { k: 'album' } : { k: 'map' })} style={{ width: 46, height: 46, borderRadius: 23, backgroundColor: K.card, alignItems: 'center', justifyContent: 'center' }}>
          <Svg width={14} height={22} viewBox="0 0 12 20"><Path d="M10 2L2 10l8 8" stroke={K.ink} strokeWidth={3} fill="none" strokeLinecap="round" strokeLinejoin="round" /></Svg>
        </Pressable>
      ) : (
        <View style={{ width: 46, height: 46, borderRadius: 23, backgroundColor: K.yellow, alignItems: 'center', justifyContent: 'center' }}><KidPiece kind={kid.avatar} size={38} /></View>
      )}
      <View style={{ flex: 1 }}>
        <Text style={{ fontFamily: KF.title, fontSize: 20, color: K.ink }} numberOfLines={1}>{v.k === 'map' ? `Oi, ${kid.name}!` : v.k === 'album' ? 'Meu álbum' : v.k === 'cert' ? 'Certificado' : ''}</Text>
        {v.k === 'map' && belt ? <Text style={{ fontFamily: KF.med, fontSize: 14, color: K.mute }}>{belt.name}</Text> : null}
      </View>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: K.card, borderRadius: 20, paddingHorizontal: 12, paddingVertical: 8 }}>
        <Star size={20} /><Text style={{ fontFamily: KF.title, fontSize: 17, color: K.ink }}>{totalStars(kid)}</Text>
      </View>
      {v.k === 'map' ? (
        <Pressable accessibilityLabel="Sair do modo Kids" onPress={() => setGate('exit')} style={{ paddingHorizontal: 12, height: 40, borderRadius: 20, backgroundColor: K.card, alignItems: 'center', justifyContent: 'center' }}>
          <Text style={{ fontFamily: KF.semi, fontSize: 15, color: K.mute }}>Sair</Text>
        </Pressable>
      ) : null}
    </View>
  );

  let body: React.ReactNode = null;
  if (v.k === 'map') {
    body = (
      <View style={{ gap: 14 }}>
        <Text style={{ fontFamily: KF.med, fontSize: 17, color: K.mute }}>Escolha um mundo. Cada mundo ensina uma peça!</Text>
        {WORLDS.map((w, i) => {
          const open = unlocked(kid, i); const done = worldDone(kid, w.id); const st = worldStars(kid, w.id);
          return (
            <Pop key={w.id} delay={i * 60}>
              <Pressable disabled={!open} onPress={() => { const seen = kid.seen.includes(w.id); setV({ k: 'world', w: w.id, step: seen ? 99 : 0 }); if (!seen) say(w.intro[0]); }}
                style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'center', gap: 14, padding: 14, borderRadius: 24, backgroundColor: open ? K.card : '#dfeee4', borderBottomWidth: pressed ? 1 : 5, borderColor: open ? w.color : '#cfe0d5', marginLeft: i % 2 ? 28 : 0, marginRight: i % 2 ? 0 : 28, opacity: open ? 1 : 0.7 })}>
                <View style={{ width: 66, height: 66, borderRadius: 33, backgroundColor: open ? w.color : '#c9d9ce', alignItems: 'center', justifyContent: 'center' }}>
                  {open ? <KidPiece kind={w.hero} size={54} /> : <Svg width={28} height={28} viewBox="0 0 24 24"><Path d="M7 11V8a5 5 0 0 1 10 0v3M5 11h14v10H5z" stroke="#6f8a79" strokeWidth={2.2} fill="none" strokeLinejoin="round" /></Svg>}
                </View>
                <View style={{ flex: 1, gap: 4 }}>
                  <Text style={{ fontFamily: KF.title, fontSize: 19, color: K.ink }}>{w.name}</Text>
                  <View style={{ flexDirection: 'row', gap: 2, alignItems: 'center' }}>
                    {Array.from({ length: w.levels.length * 3 }, (_, k) => <Star key={k} size={15} on={k < st} />)}
                  </View>
                  {w.belt ? <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}><BeltIcon color={w.belt.color} size={26} /><Text style={{ fontFamily: KF.med, fontSize: 13, color: K.mute }}>{done ? 'Conquistada!' : `Vale a ${w.belt.name.toLowerCase()}`}</Text></View> : null}
                </View>
              </Pressable>
            </Pop>
          );
        })}
        <KBtn kind="white" title="Meu álbum de figurinhas" onPress={() => setV({ k: 'album' })} />
      </View>
    );
  } else if (v.k === 'world') {
    const w = world(v.w);
    if (v.step < w.intro.length) {
      body = (
        <View style={{ gap: 20, paddingTop: 10 }}>
          <Text style={{ fontFamily: KF.title, fontSize: 30, color: K.ink, textAlign: 'center' }}>{w.name}</Text>
          <Pop><View style={{ alignSelf: 'center', width: 150, height: 150, borderRadius: 75, backgroundColor: w.color, alignItems: 'center', justifyContent: 'center' }}><KidPiece kind={w.hero} size={124} /></View></Pop>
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
            <View style={{ width: 70, height: 70, borderRadius: 35, backgroundColor: w.color, alignItems: 'center', justifyContent: 'center' }}><KidPiece kind={w.hero} size={58} /></View>
            <View style={{ flex: 1 }}><Text style={{ fontFamily: KF.title, fontSize: 26, color: K.ink }}>{w.name}</Text><Text style={{ fontFamily: KF.med, fontSize: 15, color: K.mute }}>{w.char}</Text></View>
          </View>
          {w.levels.map((l, i) => {
            const prevOk = i === 0 || (kid.stars[w.levels[i - 1].id] ?? 0) > 0; const st = kid.stars[l.id] ?? 0;
            return (
              <Pressable key={l.id} disabled={!prevOk} onPress={() => { setV({ k: 'level', w: w.id, l: l.id, run: Date.now() }); say(l.say); }}
                style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'center', gap: 14, padding: 16, borderRadius: 22, backgroundColor: prevOk ? K.card : '#dfeee4', borderBottomWidth: pressed ? 1 : 5, borderColor: prevOk ? w.color : '#cfe0d5' })}>
                <View style={{ width: 44, height: 44, borderRadius: 22, backgroundColor: prevOk ? w.color : '#c9d9ce', alignItems: 'center', justifyContent: 'center' }}><Text style={{ fontFamily: KF.title, fontSize: 21, color: '#fff' }}>{i + 1}</Text></View>
                <View style={{ flex: 1 }}><Text style={{ fontFamily: KF.title, fontSize: 19, color: K.ink }}>{l.name}{l.bonus ? <Text style={{ fontFamily: KF.semi, fontSize: 14, color: K.uva }}>  bônus</Text> : null}</Text><View style={{ flexDirection: 'row', gap: 3, marginTop: 4 }}>{[0, 1, 2].map(k => <Star key={k} size={18} on={k < st} />)}</View></View>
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
        <Text style={{ fontFamily: KF.title, fontSize: 24, color: K.ink, textAlign: 'center' }}>{l.name}</Text>
        <Bubble kind={w.hero} color={w.color} text={l.say} onSpeak={() => speak(`${l.say} ${l.tip}`)} />
        <View key={v.run}>{game}</View>
        <Text style={{ fontFamily: KF.med, fontSize: 15, color: K.mute, textAlign: 'center' }}>Dica: {l.tip}</Text>
      </View>
    );
  } else if (v.k === 'result') {
    const w = world(v.w); const i = w.levels.findIndex(x => x.id === v.l); const next = w.levels[i + 1];
    const wi = WORLDS.findIndex(x => x.id === w.id); const nextWorld = !next ? WORLDS[wi + 1] : null;
    const bt = v.belt ? BELTS.find(b => b.name === v.belt) : null;
    body = (
      <View style={{ gap: 18, alignItems: 'stretch', paddingTop: 10 }}>
        <Text style={{ fontFamily: KF.title, fontSize: 34, color: K.ink, textAlign: 'center' }}>{v.stars === 3 ? 'Incrível!' : v.stars === 2 ? 'Muito bem!' : 'Conseguiu!'}</Text>
        <View style={{ flexDirection: 'row', justifyContent: 'center', gap: 10 }}>{[0, 1, 2].map(k => <Pop key={k} delay={200 + k * 220}><Star size={72} on={k < v.stars} /></Pop>)}</View>
        {v.stars < 3 ? <Text style={{ fontFamily: KF.med, fontSize: 16, color: K.mute, textAlign: 'center' }}>Jogue de novo para tentar as 3 estrelas!</Text> : null}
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
          : <KBtn title="Ver meu álbum" onPress={() => setV({ k: 'album' })} />}
        <KBtn kind="white" title="Jogar de novo" onPress={() => setV({ k: 'level', w: w.id, l: v.l, run: Date.now() })} />
        <KBtn kind="white" title="Voltar ao mapa" onPress={() => setV({ k: 'map' })} />
      </View>
    );
  } else if (v.k === 'album') {
    body = (
      <View style={{ gap: 14 }}>
        <Text style={{ fontFamily: KF.med, fontSize: 17, color: K.mute }}>Termine um mundo para ganhar a figurinha. Você tem {totalStars(kid)} de {MAX_STARS} estrelas.</Text>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12 }}>
          {WORLDS.map(w => {
            const got = worldDone(kid, w.id);
            return (
              <View key={w.id} style={{ flexBasis: '46%', flexGrow: 1, backgroundColor: K.card, borderRadius: 20, padding: 14, alignItems: 'center', gap: 8, borderWidth: 3, borderColor: got ? w.color : K.line }}>
                <View style={{ width: 86, height: 86, borderRadius: 43, backgroundColor: got ? w.color : '#e3ece6', alignItems: 'center', justifyContent: 'center' }}>
                  {got ? <KidPiece kind={w.hero} size={72} /> : <Text style={{ fontFamily: KF.title, fontSize: 34, color: '#b8c9be' }}>?</Text>}
                </View>
                <Text style={{ fontFamily: KF.semi, fontSize: 15, color: got ? K.ink : K.mute, textAlign: 'center' }}>{got ? w.sticker : w.name}</Text>
              </View>
            );
          })}
        </View>
        <Text style={{ fontFamily: KF.title, fontSize: 22, color: K.ink, marginTop: 6 }}>Minhas faixas</Text>
        {BELTS.map(b => {
          const got = kid.belts.find(x => x.name === b.name);
          return (
            <Pressable key={b.name} disabled={!got} onPress={() => setV({ k: 'cert', belt: b.name })} style={{ flexDirection: 'row', alignItems: 'center', gap: 14, backgroundColor: K.card, borderRadius: 18, padding: 12, opacity: got ? 1 : 0.55 }}>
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
            <Text style={{ fontFamily: KF.semi, fontSize: 16, color: K.mute, letterSpacing: 1 }}>rcpolgar Kids</Text>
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
        <View style={{ width: 160, height: 160, borderRadius: 80, backgroundColor: '#ff9a3d', alignItems: 'center', justifyContent: 'center' }}><KidPiece kind="n" size={130} happy={false} /></View>
        <Text style={{ fontFamily: KF.title, fontSize: 28, color: K.ink, textAlign: 'center' }}>O Caco cansou!</Text>
        <Text style={{ fontFamily: KF.med, fontSize: 18, color: K.mute, textAlign: 'center' }}>Vocês jogaram {REST_AFTER} minutos. Hora de descansar os olhos e brincar um pouco longe da tela. Amanhã tem mais!</Text>
        <KBtn title="Tchau por hoje!" onPress={onExit} style={{ alignSelf: 'stretch' }} />
        <KBtn kind="white" title="Um adulto deixou continuar" onPress={() => setGate('more')} style={{ alignSelf: 'stretch' }} />
      </View>
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: K.bg }}>
      <View style={{ height: ins.top, backgroundColor: K.bg }} />
      {top}
      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: ins.bottom + 32, width: '100%', maxWidth: 560, alignSelf: 'center' }}>{body}</ScrollView>
      {gate ? <ParentGate onCancel={() => setGate(null)} onPass={() => { const g = gate; setGate(null); if (g === 'exit') onExit(); else setV({ k: 'map' }); }} /> : null}
    </View>
  );
}
