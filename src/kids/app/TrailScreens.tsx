// A trilha: abertura e lista de fases de um mundo, a fase e o resultado.
import React, { useState } from 'react';
import { Pressable, Text, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { Mood } from '../Character';
import { BulbIcon, SpeakerIcon } from '../Chrome';
import { BELTS, Level, TACTICS, World } from '../data';
import { BattleGame, CollectGame, EscapeGame, FriendlyGame, MateGame, MoveGame, QuizGame, RaceGame } from '../Levels';
import { MentorArt } from '../Mentor';
import { EvolveCard, kidStage, MasterTrack } from '../MentorScreens';
import { useCalm } from '../motion';
import { PieceCard } from '../PieceCard';
import { firstGameDone, trailDone } from '../profiles';
import { Victory } from '../Result';
import { sfx } from '../sfx';
import { COINS } from '../skins';
import { Bubble, Coin, DialogBar, Dots, K, KBtn, KCard, KF, KidPiece, Lock, speak, Star, WithBoard } from '../ui';
import { Confetti, Pop } from './bits';
import { Page, useKidApp } from './ctx';
import { KView, nextInTrail, worldById } from './views';

/** Como o personagem se sente ao contar o que o Vento Bagunça fez (primeira fala do mundo). */
const INTRO_MOOD: Record<string, Mood> = { peao: 'triste', torre: 'triste', bispo: 'triste', cavalo: 'animado', rainha: 'surpreso', rei: 'triste', mate: 'animado', especiais: 'surpreso', amigo: 'animado' };
/** Círculo colorido com o personagem do mundo. */
const Hero = ({ w, size, border, mood, piece }: { w: World; size: number; border: number; mood: Mood; piece: number }) => (
  <View style={{ width: size, height: size, borderRadius: size / 2, backgroundColor: w.color, borderWidth: border, borderColor: K.ink, alignItems: 'center', justifyContent: 'center' }}><KidPiece kind={w.hero} size={piece} mood={mood} tickle /></View>
);

export function WorldScreen({ v }: { v: Extract<KView, { k: 'world' }> }) {
  const w = worldById(v.w);
  return v.step < w.intro.length ? <WorldIntro w={w} step={v.step} /> : <WorldLevels w={w} />;
}

function WorldIntro({ w, step }: { w: World; step: number }) {
  const { kid, save, go, play, say } = useKidApp();
  const name = w.char.split(',')[0]; const last = step + 1 >= w.intro.length;
  const markSeen = () => save(k => ({ ...k, seen: k.seen.includes(w.id) ? k.seen : [...k.seen, w.id] }));
  /** Acabou a conversa: mundo novo começa direto na primeira fase; nos outros, a lista de fases. */
  const start = () => {
    markSeen();
    if (w.levels.some(l => kid.stars[l.id] > 0)) go({ k: 'world', w: w.id, step: w.intro.length }); else play(w, w.levels[0]);
  };
  const next = () => { if (last) { start(); return; } say(w.intro[step + 1]); go({ k: 'world', w: w.id, step: step + 1 }); };
  return (
    <Page>
      <View style={{ gap: 20, paddingTop: 10 }}>
        <Text style={{ fontFamily: KF.title, fontSize: 32, color: K.ink, textAlign: 'center' }}>{w.name}</Text>
        <Pop><View style={{ alignSelf: 'center' }}><WithBoard kind={w.hero} s={62}><Hero w={w} size={176} border={5} piece={150} mood={step === 0 ? INTRO_MOOD[w.id] ?? 'animado' : 'animado'} /></WithBoard></View></Pop>
        {w.char.includes(',') ? <View style={{ alignSelf: 'center', marginTop: -8, backgroundColor: 'rgba(255,255,255,0.9)', borderRadius: 14, borderWidth: 2, borderColor: K.ink, paddingHorizontal: 12, paddingVertical: 3 }}><Text style={{ fontFamily: KF.semi, fontSize: 14, color: K.ink }}>Toque {/, a /.test(w.char) ? 'na' : 'no'} {name} para fazer cócegas!</Text></View> : null}
        <Bubble faceless kind={w.hero} color={w.color} text={w.intro[step]} onSpeak={() => speak(w.intro[step])} onPress={next} />
        <DialogBar i={step} n={w.intro.length} cta={last ? 'Vamos jogar!' : 'Próximo'} onNext={next} onSkip={start} />
      </View>
    </Page>
  );
}

function WorldLevels({ w }: { w: World }) {
  const { kid, go, play, say } = useKidApp();
  return (
    <Page>
      <View style={{ gap: 14 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
          <Hero w={w} size={84} border={4} piece={70} mood="animado" />
          <View style={{ flex: 1 }}><Text style={{ fontFamily: KF.title, fontSize: 27, color: K.ink }}>{w.name}</Text><Text style={{ fontFamily: KF.semi, fontSize: 15, color: K.ink }}>{w.char}</Text></View>
        </View>
        {w.levels.map((l, i) => {
          const st = kid.stars[l.id] ?? 0; const open = i === 0 || st > 0 || (kid.stars[w.levels[i - 1].id] ?? 0) > 0;
          return (
            <Pressable key={l.id} accessibilityLabel={`${l.name}, ${open ? `${st} de 3 estrelas` : 'trancada'}`} disabled={!open} onPress={() => { sfx('pop'); play(w, l); }}
              style={({ pressed }) => ({ borderRadius: 24, backgroundColor: K.ink, paddingBottom: pressed ? 1 : 6, marginTop: pressed ? 5 : 0 })}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 14, padding: 14, borderRadius: 22, borderWidth: 3, borderColor: K.ink, backgroundColor: open ? K.card : '#e8eef5' }}>
                <View style={{ width: 48, height: 48, borderRadius: 24, backgroundColor: open ? w.color : '#dbe5ef', borderWidth: 3, borderColor: K.ink, alignItems: 'center', justifyContent: 'center' }}>{open ? <Text style={{ fontFamily: KF.title, fontSize: 22, color: K.ink }}>{i + 1}</Text> : <Lock size={20} />}</View>
                <View style={{ flex: 1 }}>
                  <Text style={{ fontFamily: KF.title, fontSize: 19, color: open ? K.ink : K.mute }}>{l.name}{l.bonus ? <Text style={{ fontFamily: KF.semi, fontSize: 14, color: K.uva }}>  bônus</Text> : null}</Text>
                  <View style={{ flexDirection: 'row', gap: 3, marginTop: 4 }}>{[0, 1, 2].map(k => <Star key={k} size={20} on={k < st} />)}</View>
                </View>
              </View>
            </Pressable>
          );
        })}
        <KBtn small kind="white" title={`Ouvir ${w.char.split(',')[0]} de novo`} onPress={() => { go({ k: 'world', w: w.id, step: 0 }); say(w.intro[0]); }} />
      </View>
    </Page>
  );
}

/** Tabuleiro da fase para a fala e os botões caberem sem rolar. Só encolhe se faltar altura, e só até 6×6 com casas de 48
 *  ou mais (o 8×8 já tem a largura da tela). O número é o que a fase ocupa além do tabuleiro, medido nas telas. */
export function boardPx(l: Level, px: number, height: number) {
  const rest = l.type === 'collect' ? (l.enemies?.length ? 388 : 330) : l.type === 'battle' ? 398 : l.type === 'race' ? 316 : 0;
  return rest && 'size' in l ? Math.min(px, Math.max(l.size * 48, height - rest)) : px;
}

/** O minijogo de cada tipo de fase. */
function Game({ l, px, first, onDone, short, onStart }: { l: Level; px: number; /** Ainda sem estrela: mostra o movimento com a peça fantasma. */ first: boolean; onDone: (stars: number, note?: string) => void; /** Celular baixo. */ short: boolean; /** Primeira jogada da mini-partida. */ onStart: () => void }) {
  switch (l.type) {
    case 'collect': return <CollectGame level={l} px={px} onDone={onDone} teach={first} />;
    case 'escape': return <EscapeGame level={l} px={px} onDone={onDone} />;
    case 'race': return <RaceGame level={l} px={px} onDone={onDone} />;
    case 'battle': return <BattleGame level={l} px={px} onDone={onDone} short={short} onStart={onStart} />;
    case 'quiz': return <QuizGame level={l} px={Math.round(px * 0.9)} onDone={onDone} />;
    case 'move': return <MoveGame level={l} px={px} onDone={onDone} />;
    case 'game': return <FriendlyGame px={px} onDone={onDone} />;
    default: return <MateGame level={l} px={px} onDone={onDone} />;
  }
}

export function LevelScreen({ v }: { v: Extract<KView, { k: 'level' }> }) {
  const { kid, px, say, finish, mentor } = useKidApp(); const [tip, setTip] = useState(false);
  const w = worldById(v.w); const l = w.levels.find(x => x.id === v.l)!;
  // Celular baixo: na mini-partida, depois da primeira jogada o enunciado dá lugar ao aviso e aos botões.
  const ins = useSafeAreaInsets(); const height = useWindowDimensions().height - ins.top - ins.bottom;
  const short = height < 660; const [playing, setPlaying] = useState(false); // Na partida completa a fala de baixo já diz o que fazer.
  const head = !(short && (playing || l.type === 'game'));
  const round = { width: 40, height: 40, borderRadius: 20, borderWidth: 3, borderColor: K.ink, alignItems: 'center', justifyContent: 'center' } as const;
  return (
    <Page dock>
      <View style={{ gap: 10 }}>
        {/* Tudo pequeno em cima e o tabuleiro logo abaixo, sem precisar rolar. A dica fica na lâmpada. */}
        {head ? <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
          <Hero w={w} size={52} border={3} piece={44} mood="animado" />
          <View testID="enunciado" style={{ flex: 1, backgroundColor: K.card, borderRadius: 16, borderBottomLeftRadius: 4, borderWidth: 3, borderColor: K.ink, paddingHorizontal: 10, paddingVertical: 6 }}>
            <Text numberOfLines={4} style={{ fontFamily: KF.semi, fontSize: 15, lineHeight: 20, color: K.ink }}>{l.say}</Text>
          </View>
          <View style={{ gap: 6, flexDirection: l.say.length <= 60 ? 'row' : 'column' }}>
            <Pressable accessibilityLabel="Ouvir" onPress={() => speak(l.say)} style={{ ...round, backgroundColor: '#ffffff' }}><SpeakerIcon /></Pressable>
            <Pressable accessibilityLabel="Dica" onPress={() => { sfx('pop'); setTip(!tip); if (!tip) say(l.tip); }} style={{ ...round, backgroundColor: tip ? K.yellow : '#ffffff' }}><BulbIcon on={tip} /></Pressable>
          </View>
        </View> : null}
        {tip && head ? (
          <KCard style={{ flexDirection: 'row', alignItems: 'center', gap: 8, paddingVertical: 8, backgroundColor: '#fffbea' }}>
            {mentor ? <MentorArt id={mentor.id} size={40} stage={kidStage(kid)} mood="pensando" /> : <BulbIcon size={30} on />}
            <Text style={{ flex: 1, fontFamily: KF.semi, fontSize: 15, lineHeight: 21, color: K.ink }}>{mentor ? `No estilo ${mentor.name}: ` : ''}{l.tip}</Text>
          </KCard>
        ) : null}
        <Game l={l} px={boardPx(l, px, height)} short={short} onStart={() => setPlaying(true)} first={!(kid.stars[l.id] > 0)} onDone={(stars, note) => finish(w, l, stars, note)} />
      </View>
    </Page>
  );
}

export function ResultScreen({ v }: { v: Extract<KView, { k: 'result' }> }) {
  const { kid, go, enter, play, say } = useKidApp(); const calm = useCalm(); const [step, setStep] = useState(0);
  const w = worldById(v.w); const next = w.levels[w.levels.findIndex(x => x.id === v.l) + 1];
  const nextWorld = next ? null : nextInTrail(w); const nextTrick = w.tactic ? TACTICS[TACTICS.findIndex(x => x.id === w.id) + 1] : undefined;
  const after = { ...kid, stars: { ...kid.stars, [v.l]: Math.max(kid.stars[v.l] ?? 0, v.stars) } };
  const pickStyle = !next && !nextWorld && !kid.mentor && firstGameDone(after);
  const worldEnd = !!v.belt && BELTS.some(b => b.name === v.belt); const coins = v.stars * COINS.star;
  // Uma coisa de cada vez: vitória → mundo completo → cartão da peça → evolução; o botão fica sempre embaixo.
  const pages: React.ReactNode[] = [
    <View key="win" style={{ gap: 14 }}>
      <Victory key={`${v.l}-${v.prev}-${v.stars}`} hero={w.hero} avatar={kid.avatar} color={w.color} stars={v.stars} note={v.note} onSay={say} />
      {v.stars ? <Pop delay={2200}><KCard style={{ flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 8, backgroundColor: '#fffbea' }}><Coin size={30} /><Text style={{ flex: 1, fontFamily: KF.title, fontSize: 17, color: K.ink }}>+{coins} {coins === 1 ? 'moeda' : 'moedas'} para a Loja</Text></KCard></Pop> : null}
    </View>,
  ];
  if (worldEnd || !next) pages.push(
    <Pop key="world"><View style={{ backgroundColor: K.card, borderRadius: 24, padding: 18, alignItems: 'center', gap: 12, borderWidth: 3, borderColor: K.yellow }}>
      <Text style={{ fontFamily: KF.title, fontSize: 28, color: K.ink, textAlign: 'center' }}>{worldEnd ? 'Mundo completo!' : 'Nova figurinha!'}</Text>
      <View style={{ width: 130, height: 130, borderRadius: 65, backgroundColor: w.color, borderWidth: 4, borderColor: K.ink, alignItems: 'center', justifyContent: 'center' }}><KidPiece kind={w.hero} size={108} mood="vitoria" /></View>
      <Text style={{ fontFamily: KF.semi, fontSize: 19, color: K.ink, textAlign: 'center' }}>Figurinha: {w.sticker}</Text>
      {worldEnd && kid.mentor ? <MasterTrack kid={kid} /> : null}
    </View></Pop>,
  );
  if (!next && !w.extra) pages.push(<Pop key="piece"><PieceCard kind={w.id === 'amigo' ? null : w.hero} /></Pop>);
  if (v.evolve) pages.push(<Pop key="evolve"><EvolveCard kid={kid} stage={v.evolve} /></Pop>);
  const page = Math.min(step, pages.length - 1);
  const [title, onNext] = ((): [string, () => void] => {
    if (page < pages.length - 1) return ['Continuar', () => { sfx('pop'); setStep(page + 1); }];
    if (next) return [`Próxima: ${next.name}`, () => play(w, next)];
    if (nextTrick) return [`Próximo truque: ${nextTrick.name}`, () => enter(nextTrick)];
    if (nextWorld) return [`Ir para ${nextWorld.name}`, () => enter(nextWorld)];
    if (pickStyle) return ['Escolher meu campeão!', () => go({ k: 'mentorPick' })];
    if (trailDone(after) && !kid.seen.includes('coroacao')) return ['Ir para a Festa da Coroação!', () => go({ k: 'party' })];
    return ['Ver meu álbum', () => go({ k: 'album' })];
  })();
  return (
    <>
      <Page footer={
        <View style={{ gap: 8 }}>
          <KBtn title={title} onPress={onNext} />
          <View style={{ flexDirection: 'row', gap: 8 }}>
            <KBtn small kind="white" title="Jogar de novo" onPress={() => go({ k: 'level', w: w.id, l: v.l, run: Date.now() })} style={{ flex: 1 }} />
            <KBtn small kind="white" title="Mapa" onPress={() => go({ k: 'map' })} style={{ flex: 1 }} />
          </View>
        </View>
      }>
        <View style={{ gap: 14, paddingTop: 6 }}>{pages[page]}{pages.length > 1 ? <Dots n={pages.length} i={page} label="Parte" /> : null}</View>
      </Page>
      {calm ? null : <Confetti />}
    </>
  );
}
