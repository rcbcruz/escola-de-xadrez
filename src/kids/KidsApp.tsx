// O app das crianças: mapa de mundos, conversa com o personagem, fases, resultado, figurinhas e faixas.
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Animated, Easing, Platform, Pressable, ScrollView, Text, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Path, Rect } from 'react-native-svg';
import { BELTS, EXTRAS, Level, MAX_STARS, TACTICS, TRAIL, World, WORLDS } from './data';
import { PieceCard } from './PieceCard';
import { BottomBar, BulbIcon, Gear, Icons, PlayButton, SettingsSheet, SpeakerIcon } from './Chrome';
import { pieceStyle, setPrefs } from './prefs';
import { CalendarIcon, DailyDone, DAILY_BONUS, doneToday } from './DailyScreens';
import { dailyLevel, dayKey } from './daily';
import { HOME_GAMES, HomeEnd, HomeFull, HomeKind, HomeMini, HomeSetup, Player } from './HomeGame';
import { CollectGame, EscapeGame, FriendlyGame, MateGame, MoveGame, QuizGame, RaceGame, BattleGame } from './Levels';
import { Kid, today, totalStars, unlocked, useKids, worldDone, worldStars, syncBelts, dailyOf, MISSIONS, firstGameDone, trailDone, nextLevel, LevelStat } from './profiles';
import { setCalm, useCalm } from './motion';
import { setSfx, sfx } from './sfx';
import type { Mood } from './Character';
import { XLogo } from './Logo';
import { TrailMap } from './Map';
import { Scene } from './Scene';
import Story from './Story';
import Coronation from './Coronation';
import { CoinPill, CollectionScreen, ShopScreen, SkinPrize, SkinRow } from './Pieces';
import { coinsOf, COINS, goldToday, kidSkin, leagueCoins, SkinCtx, skinOfBot, skinsOf, SKINS, masterSkin, skinsShown } from './skins';
import { onKid } from './events';
import { ArenaGame, ArenaList } from './Arena';
import { botById, BotId, BOTS, nextTrainLevel, o, OLD_IDS, PREP, seasonBot, TRAIN_START, trainBot } from './arena';
import { activeSeason, dayMonth, isSeason } from './season';
import { BADGE_COINS, newBadges } from './badges';
import { BadgeGrid, NewBadge } from './Badges';
import { Mentor as MentorAnim, MentorArt } from './Mentor';
import { EvolveCard, kidStage, soft, LegendCard, MasterTrack, MentorCard, MentorHome, MentorPick, PathList } from './MentorScreens';
import { MENTORS, mentorBot, mentorById, migrateMentor, stageName, stageOf, switchMentor } from './mentors';
import { Robot, RobotArt } from './Robot';
import { Victory } from './Result';
import { Faisca } from './Faisca';
import { countEvent } from '../analytics';
import { Bubble, Coin, Dots, K, FRAME, KBtn, KCard, KF, KidPiece, speak, Star, Lock, WithBoard, DialogBar, stopSpeak } from './ui';

type View_ = { k: 'map' } | { k: 'story' } | { k: 'colecao' } | { k: 'loja' } | { k: 'party' } | { k: 'league' } | { k: 'leagueGame'; bot: BotId; run: number } | { k: 'leagueWin'; bot: BotId; stars: number; note?: string; first: boolean } | { k: 'leaguePrep'; bot: BotId; run: number } | { k: 'leaguePrepDone'; bot: BotId; stars: number; note?: string } | { k: 'world'; w: string; step: number } | { k: 'level'; w: string; l: string; run: number } | { k: 'result'; w: string; l: string; stars: number; best: number; belt?: string; prev: number; now: number; note?: string; evolve?: number }
  | { k: 'album' } | { k: 'rest' }
  | { k: 'homeSetup' } | { k: 'homeGame'; g: HomeKind; w: Player; b: Player; run: number } | { k: 'homeEnd'; g: HomeKind; w: Player; b: Player; end: { winner: 'w' | 'b' | 'd'; why: string } }
  | { k: 'trainGame'; run: number } | { k: 'trainEnd'; r: 'win' | 'loss' | 'draw'; stars: number; from: number; to: number; coins: number }
  | { k: 'daily'; run: number } | { k: 'dailyDone'; stars: number; coins: number }
  | { k: 'mentorPick' } | { k: 'mentor' } | { k: 'path' } | { k: 'pathStep'; i: number; run: number } | { k: 'pathDone'; i: number; stars: number; note?: string; evolve?: number } | { k: 'duel'; run: number } | { k: 'duelWin'; stars: number; note?: string; first: boolean };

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

/** Botão grande do mapa (Coleção, Loja). */
/** Fases do mundo: uma bolinha por fase, a da vez maior (sem precisar ler "Fase 1 de 3"). */
function PhaseDots({ n, i, color }: { n: number; i: number; color: string }) {
  return (
    <View accessibilityLabel={`Fase ${i + 1} de ${n}`} style={{ flexDirection: 'row', justifyContent: 'center', gap: 8 }}>
      {Array.from({ length: n }, (_, k) => <View key={k} style={{ width: k === i ? 26 : 16, height: 16, borderRadius: 8, borderWidth: 3, borderColor: K.ink, backgroundColor: k < i ? '#5cb86a' : k === i ? color : '#ffffff' }} />)}
    </View>
  );
}

function BigTile({ title, sub, art, onPress }: { title: string; sub: string; art: React.ReactNode; onPress: () => void }) {
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={title} onPress={() => { sfx('pop'); onPress(); }} style={({ pressed }) => ({ flex: 1, borderRadius: 20, backgroundColor: K.ink, paddingBottom: pressed ? 1 : 5, marginTop: pressed ? 4 : 0 })}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: K.card, borderRadius: 20, borderWidth: 3, borderColor: K.ink, padding: 10 }}>
        <View style={{ width: 50, height: 50, borderRadius: 25, backgroundColor: '#fff7d6', alignItems: 'center', justifyContent: 'center' }}>{art}</View>
        <View style={{ flex: 1 }}><Text style={{ fontFamily: KF.title, fontSize: 18, color: K.ink }}>{title}</Text><Text style={{ fontFamily: KF.semi, fontSize: 14, color: K.mute }} numberOfLines={1}>{sub}</Text></View>
      </View>
    </Pressable>
  );
}

/** Presente do baú do dia: as peças da criança brilham douradas até a meia-noite. */
function GoldPop({ kid, onClose }: { kid: Kid; onClose: () => void }) {
  return (
    <View style={{ position: 'absolute', left: 0, top: 0, right: 0, bottom: 0, backgroundColor: 'rgba(10,30,20,0.6)', alignItems: 'center', justifyContent: 'center', padding: 20, zIndex: 70 }}>
      <Pop><KCard style={{ alignItems: 'center', gap: 12, backgroundColor: '#fff7d6', maxWidth: 420 }}>
        <Text style={{ fontFamily: KF.title, fontSize: 24, color: K.ink, textAlign: 'center' }}>Peças douradas!</Text>
        <SkinRow skin={kidSkin(kid)} size={46} gold />
        <Text style={{ fontFamily: KF.semi, fontSize: 16, lineHeight: 22, color: K.ink, textAlign: 'center' }}>O baú deixou as suas peças brilhando: hoje, em todo jogo, elas soltam estrelinhas. E ainda veio +{COINS.chest} moedas para a Loja!</Text>
        <KBtn title="Oba!" onPress={onClose} style={{ alignSelf: 'stretch' }} />
      </KCard></Pop>
    </View>
  );
}

/** Baú das missões do dia. Balança quando está pronto para abrir. */
function Chest({ ready, open }: { ready: boolean; open: boolean }) {
  const a = useRef(new Animated.Value(0)).current; const calm = useCalm();
  useEffect(() => {
    if (!ready || calm) return;
    const loop = Animated.loop(Animated.sequence([Animated.timing(a, { toValue: 1, duration: 700, easing: Easing.inOut(Easing.quad), useNativeDriver: Platform.OS !== 'web' }), Animated.timing(a, { toValue: 0, duration: 700, easing: Easing.inOut(Easing.quad), useNativeDriver: Platform.OS !== 'web' }), Animated.delay(500)]));
    loop.start(); return () => loop.stop();
  }, [ready, calm]);
  const I = K.ink;
  return (
    <Animated.View style={{ transform: [{ rotate: a.interpolate({ inputRange: [0, 0.25, 0.5, 0.75, 1], outputRange: ['0deg', '-8deg', '0deg', '8deg', '0deg'] }) }, { scale: a.interpolate({ inputRange: [0, 0.5, 1], outputRange: [1, 1.08, 1] }) }] }}>
      <Svg width={58} height={50} viewBox="0 0 48 42">
        {open ? <Path d="M4 16 Q4 2 24 2 Q44 2 44 16" fill="#ffe38a" stroke={I} strokeWidth={2} opacity={0.9} /> : null}
        <Rect x={4} y={18} width={40} height={22} rx={4} fill="#c98a52" stroke={I} strokeWidth={3} />
        {open ? <Path d="M4 18 L8 6 Q24 0 40 6 L44 18 Z" fill="#b5733f" stroke={I} strokeWidth={3} strokeLinejoin="round" transform="translate(0 -6) rotate(-14 4 18)" /> : <Path d="M4 20 Q4 6 24 6 Q44 6 44 20 Z" fill="#b5733f" stroke={I} strokeWidth={3} strokeLinejoin="round" />}
        <Rect x={20} y={16} width={8} height={10} rx={2} fill={K.yellow} stroke={I} strokeWidth={2.5} />
      </Svg>
    </Animated.View>
  );
}

/** As três missões do dia e o baú. */
/** Entrada da Liga dos Robôs no mapa. Abre depois da partida completa. */
function LeagueCard({ kid, onOpen }: { kid: Kid; onOpen: () => void }) {
  const open = firstGameDone(kid);
  const wins = BOTS.filter(b => (kid.arena?.[b.id]?.wins ?? 0) > 0).length;
  return (
    <Pressable accessibilityLabel="Liga dos Robôs" disabled={!open} onPress={() => { sfx('pop'); onOpen(); }}
      style={({ pressed }) => ({ alignSelf: 'stretch', flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: open ? '#e5f3ff' : '#eef3f8', borderRadius: 20, borderWidth: 3, borderColor: open ? K.ink : '#9fb0c4', padding: 10, transform: [{ translateY: pressed ? 2 : 0 }] })}>
      <View style={{ flexDirection: 'row', alignItems: 'flex-end' }}>
        <RobotArt color={BOTS[0].color} size={50} mood="feliz" shadow={!open} />
        <View style={{ marginLeft: -14 }}><RobotArt color={BOTS[4].color} size={62} look={BOTS[4].look} mood={(kid.arena?.bagunca?.wins ?? 0) > 0 ? 'amigo' : 'bravo'} shadow={!open || !(kid.arena?.dragao?.wins)} /></View>
      </View>
      <View style={{ flex: 1 }}>
        <Text style={{ fontFamily: KF.title, fontSize: 19, color: open ? K.ink : K.mute }}>Liga dos Robôs</Text>
        <Text style={{ fontFamily: KF.semi, fontSize: 14, lineHeight: 19, color: open ? K.ink : K.mute }}>{open ? (wins ? `Você já venceu ${wins} de ${BOTS.length}. Lá no alto tem chefões!` : 'Partidas de verdade contra robôs e chefões!') : 'Abre depois da sua primeira partida completa.'}</Text>
      </View>
      {open ? null : <Lock size={20} color="#9fb0c4" />}
    </Pressable>
  );
}

/** Mundos extras (mais xeque-mates e jogadas especiais): fora da trilha, abrem depois da partida completa. */
function ExtrasCard({ kid, onOpen }: { kid: Kid; onOpen: (w: World) => void }) {
  const open = firstGameDone(kid);
  return (
    <View style={{ alignSelf: 'stretch', gap: 8, backgroundColor: open ? K.card : '#eef3f8', borderRadius: 20, borderWidth: 3, borderColor: open ? K.ink : '#9fb0c4', padding: 10 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
        <Text style={{ flex: 1, fontFamily: KF.title, fontSize: 18, color: open ? K.ink : K.mute }}>Mais desafios</Text>
        {open ? null : <Lock size={18} color="#9fb0c4" />}
      </View>
      {!open ? <Text style={{ fontFamily: KF.semi, fontSize: 14, color: K.mute }}>Abre depois da sua primeira partida completa.</Text> : null}
      <View style={{ flexDirection: 'row', gap: 8 }}>
        {EXTRAS.map(w => {
          const done = worldDone(kid, w.id); const st = worldStars(kid, w.id);
          return (
            <Pressable key={w.id} accessibilityLabel={w.name} disabled={!open} onPress={() => { sfx('pop'); onOpen(w); }}
              style={({ pressed }) => ({ flex: 1, flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: open ? w.color : '#dbe5ef', borderRadius: 16, borderWidth: 3, borderColor: open ? K.ink : '#9fb0c4', padding: 6, transform: [{ translateY: pressed ? 2 : 0 }] })}>
              <KidPiece kind={w.hero} size={36} still />
              <View style={{ flex: 1 }}>
                <Text numberOfLines={2} style={{ fontFamily: KF.title, fontSize: 14, lineHeight: 18, color: open ? K.ink : K.mute }}>{w.name}</Text>
                {open ? <View style={{ flexDirection: 'row', alignItems: 'center', gap: 3 }}><Star size={12} on={done || st > 0} /><Text style={{ fontFamily: KF.semi, fontSize: 14, color: K.ink }}>{st}</Text></View> : null}
              </View>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

/** Missões do dia numa faixa fina: ícone, quanto falta e o baú (antes era um cartão de meia tela). */
/** Escola de Táticas: lista de mundos (garfo, cravada, ataque duplo...), um abre o outro, depois da partida completa. */
function TacticsCard({ kid, onOpen }: { kid: Kid; onOpen: (w: World) => void }) {
  return (
    <View style={{ alignSelf: 'stretch', gap: 8, backgroundColor: K.card, borderRadius: 20, borderWidth: 3, borderColor: K.ink, padding: 10 }}>
      <Text style={{ fontFamily: KF.title, fontSize: 18, color: K.ink }}>Escola de Táticas</Text>
      {TACTICS.map((w, i) => {
        const open = i === 0 || worldDone(kid, TACTICS[i - 1].id); const done = worldDone(kid, w.id); const st = worldStars(kid, w.id); const max = w.levels.length * 3;
        return (
          <Pressable key={w.id} accessibilityLabel={w.name} disabled={!open} onPress={() => { sfx('pop'); onOpen(w); }}
            style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: open ? soft(w.color, 0.75) : '#eef3f8', borderRadius: 16, borderWidth: 3, borderColor: open ? K.ink : '#9fb0c4', padding: 8, transform: [{ translateY: pressed ? 2 : 0 }] })}>
            <View style={{ width: 46, height: 46, borderRadius: 23, backgroundColor: open ? w.color : '#dbe5ef', borderWidth: 3, borderColor: open ? K.ink : '#9fb0c4', alignItems: 'center', justifyContent: 'center' }}>{open ? <KidPiece kind={w.hero} size={38} still /> : <Lock size={20} color="#9fb0c4" />}</View>
            <View style={{ flex: 1 }}>
              <Text style={{ fontFamily: KF.title, fontSize: 17, color: open ? K.ink : K.mute }}>{w.name}</Text>
              <Text style={{ fontFamily: KF.semi, fontSize: 14, color: open ? K.ink : K.mute }}>{open ? `${st}/${max} estrelas` : 'Termine o truque anterior'}</Text>
            </View>
            {done ? <Star size={24} /> : null}
          </Pressable>
        );
      })}
    </View>
  );
}

/** Evento da época (Natal, Páscoa...): chefão temático por algumas semanas; vencer dá as peças do evento. */
function SeasonCard({ kid, onPlay }: { kid: Kid; onPlay: () => void }) {
  const s = activeSeason(); if (!s) return null;
  const open = firstGameDone(kid); const won = (kid.arena?.[s.id]?.wins ?? 0) > 0;
  return (
    <Pressable accessibilityLabel={`Evento: ${s.name}`} disabled={!open} onPress={() => { sfx('pop'); onPlay(); }}
      style={({ pressed }) => ({ alignSelf: 'stretch', borderRadius: 22, backgroundColor: K.ink, paddingBottom: pressed ? 1 : 5, marginTop: pressed ? 4 : 0 })}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: open ? s.bg : '#eef3f8', borderRadius: 20, borderWidth: 3, borderColor: open ? s.color : '#9fb0c4', padding: 10 }}>
        <View style={{ width: 64, height: 64, borderRadius: 32, backgroundColor: s.color, borderWidth: 3, borderColor: K.ink, alignItems: 'center', justifyContent: 'center' }}><RobotArt color={s.color} look={s.id} size={56} mood={won ? 'amigo' : 'feliz'} shadow={!open} /></View>
        <View style={{ flex: 1, gap: 2 }}>
          <View style={{ alignSelf: 'flex-start', backgroundColor: s.color, borderRadius: 10, borderWidth: 2, borderColor: K.ink, paddingHorizontal: 8 }}><Text style={{ fontFamily: KF.title, fontSize: 13, color: '#ffffff' }}>Evento até {dayMonth(s.until)}</Text></View>
          <Text style={{ fontFamily: KF.title, fontSize: 18, color: K.ink }}>{s.name}</Text>
          <Text style={{ fontFamily: KF.semi, fontSize: 14, lineHeight: 19, color: K.ink }}>{!open ? 'Abre depois da sua primeira partida completa.' : won ? 'Você já ganhou as peças do evento! Jogue de novo quando quiser.' : s.about}</Text>
        </View>
        {open ? null : <Lock size={20} color="#9fb0c4" />}
      </View>
    </Pressable>
  );
}

/** Botão quadradinho do mapa (desafio do dia, jogar em casa). */
function MapTile({ label, art, bg, onPress }: { label: string; art: React.ReactNode; bg: string; onPress: () => void }) {
  return (
    <Pressable accessibilityLabel={label} onPress={() => { sfx('pop'); onPress(); }} style={({ pressed }) => ({ flex: 1, borderRadius: 20, backgroundColor: K.ink, paddingBottom: pressed ? 1 : 5, marginTop: pressed ? 4 : 0 })}>
      <View style={{ flex: 1, alignItems: 'center', gap: 4, backgroundColor: bg, borderRadius: 18, borderWidth: 3, borderColor: K.ink, paddingVertical: 8, paddingHorizontal: 6 }}>
        {art}
        <Text style={{ fontFamily: KF.title, fontSize: 16, color: K.ink, textAlign: 'center' }}>{label}</Text>
      </View>
    </Pressable>
  );
}

function Missions({ kid, onChest }: { kid: Kid; onChest: () => void }) {
  const d = dailyOf(kid); const ms = MISSIONS(d); const all = ms.every(m => m.done);
  const icon = (id: string, done: boolean) => (
    <View style={{ width: 38, height: 38, borderRadius: 19, borderWidth: 3, borderColor: K.ink, backgroundColor: done ? '#5cb86a' : '#fff', alignItems: 'center', justifyContent: 'center' }}>
      {done ? <Svg width={18} height={16} viewBox="0 0 16 14"><Path d="M2 7l4 4 8-9" stroke="#fff" strokeWidth={3} fill="none" strokeLinecap="round" strokeLinejoin="round" /></Svg>
        : id === 'stars' ? <Star size={20} /> : id === 'tickle' ? <KidPiece kind={kid.avatar} size={28} still /> : <Svg width={16} height={18} viewBox="0 0 16 18"><Path d="M3 17V2 M3 3h10l-3 4 3 4H3" stroke={K.ink} strokeWidth={2.5} fill={K.yellow} strokeLinejoin="round" /></Svg>}
    </View>
  );
  return (
    <KCard style={{ alignSelf: 'stretch', flexDirection: 'row', alignItems: 'center', gap: 6, paddingVertical: 6, paddingHorizontal: 10 }}>
      <Text style={{ fontFamily: KF.title, fontSize: 16, color: K.ink }}>Hoje</Text>
      {ms.map(m => (
        <View key={m.id} accessibilityLabel={`${m.text}: ${m.done ? 'feito' : `${m.n} de ${m.of}`}`} style={{ flex: 1, alignItems: 'center', gap: 1 }}>
          {icon(m.id, m.done)}
          <Text style={{ fontFamily: KF.title, fontSize: 14, color: K.ink }}>{m.done ? 'feito!' : m.of > 1 ? `${m.n}/${m.of}` : 'cócegas'}</Text>
        </View>
      ))}
      <Pressable accessibilityLabel={d.claimed ? 'Baú já aberto hoje' : all ? 'Abrir o baú' : 'Baú das missões'} disabled={!all || d.claimed} onPress={onChest} style={{ alignItems: 'center', width: 64 }}>
        <View style={{ transform: [{ scale: 0.82 }], marginVertical: -4 }}><Chest ready={all && !d.claimed} open={d.claimed} /></View>
        <Text style={{ fontFamily: KF.title, fontSize: 14, color: K.ink, textAlign: 'center' }}>{d.claimed ? 'amanhã' : all ? 'abrir!' : 'baú'}</Text>
      </Pressable>
    </KCard>
  );
}

function Pop({ children, delay = 0 }: { children: React.ReactNode; delay?: number }) {
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => { Animated.timing(v, { toValue: 1, duration: 420, delay, easing: Easing.out(Easing.back(2)), useNativeDriver: false }).start(); }, []);
  return <Animated.View style={{ opacity: v, transform: [{ scale: v.interpolate({ inputRange: [0, 1], outputRange: [0.4, 1] }) }] }}>{children}</Animated.View>;
}

/** Como o personagem se sente ao contar o que o Vento Bagunça fez (primeira fala do mundo). */
const INTRO_MOOD: Record<string, Mood> = { peao: 'triste', torre: 'triste', bispo: 'triste', cavalo: 'animado', rainha: 'surpreso', rei: 'triste', mate: 'animado', especiais: 'surpreso', amigo: 'animado' };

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
  const { get, update, kids: allKids } = useKids();
  const kid = get(kidId);
  const ins = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const [v, setV] = useState<View_>(() => (!get(kidId)?.seen.includes('historia') ? { k: 'story' } : !get(kidId)?.mentor && get(kidId) && firstGameDone(get(kidId)!) ? { k: 'mentorPick' } : { k: 'map' }));
  const [gate, setGate] = useState<null | 'exit' | 'more'>(null);
  const [tipOpen, setTipOpen] = useState(false);
  const [resStep, setResStep] = useState(0);
  const [goldPop, setGoldPop] = useState(false);
  const session = useRef({ min: 0, rested: false });
  const firstWin = useRef(false);
  const gained = useRef(0);
  // A voz não continua falando depois de sair do Xequinho.
  useEffect(() => () => stopSpeak(), []);
  // Tamanho da tela: no celular pequeno a margem diminui para o tabuleiro crescer; no tablet o conteúdo fica mais largo.
  const wide = width >= 700, tiny = width < 380;
  const pad = tiny ? 8 : 16;
  const W = Math.min(width, wide ? 760 : 560);
  // No celular o tabuleiro vai de um lado ao outro da tela (só a moldura conta), por cima da margem do conteúdo.
  const px = Math.round(Math.max(260, Math.min(W - (wide ? pad * 2 : 0) - FRAME * 2, height - 250, wide ? 620 : 550)));

  // Conta os minutos de uso e sugere descanso depois de 20 minutos seguidos.
  useEffect(() => {
    const id = setInterval(() => {
      session.current.min++;
      update(kidId, k => ({ ...k, minutes: { ...k.minutes, [today()]: (k.minutes[today()] ?? 0) + 1 } }));
      if (session.current.min >= REST_AFTER && !session.current.rested) { session.current.rested = true; setV({ k: 'rest' }); }
    }, 60000);
    return () => clearInterval(id);
  }, [kidId]);

  // Faixas sempre de acordo com os mundos terminados (as faixas mudaram de mundo na versão com faixa preta).
  useEffect(() => { update(kidId, k => { const b = syncBelts(k); return JSON.stringify(b) === JSON.stringify(k.belts) ? k : { ...k, belts: b }; }); }, [kidId]);
  // A Liga ganhou chefões: o progresso dos nomes antigos (zuca, tico, mega) passa para os novos.
  // Mentores bichinhos antigos viram estilos de jogadores (brasa → judit...), sem perder as estrelas.
  useEffect(() => { update(kidId, migrateMentor); }, [kidId]);
  useEffect(() => { update(kidId, k => { const a = k.arena; if (!a || !Object.keys(a).some(x => OLD_IDS[x])) return k; const n: typeof a = {}; Object.entries(a).forEach(([id, r]) => { n[OLD_IDS[id] ?? id] = r; }); return { ...k, arena: n }; }); }, [kidId]);
  // Missão do dia "faça cócegas": basta um toque em qualquer personagem.
  const tickled = useRef('');
  useEffect(() => onKid(e => {
    if (e !== 'tickle' || tickled.current === today()) return;
    tickled.current = today();
    update(kidId, k => { const d = dailyOf(k); return d.tickle ? k : { ...k, daily: { ...d, tickle: true } }; });
  }), [kidId]);
  useEffect(() => { setSfx(kid?.sound !== false); }, [kid?.sound]);
  useEffect(() => { setCalm(!!kid?.calm); return () => setCalm(false); }, [kid?.calm]);
  useEffect(() => { setPrefs({ pieces: pieceStyle(kid), colorblind: !!kid?.colorblind, voice: !!kid?.voice }); return () => setPrefs({ pieces: 'claras', colorblind: false, voice: false }); }, [kid?.pieces, kid?.classic, kid?.colorblind, kid?.voice]);
  const calm = useCalm();
  const [gear, setGear] = useState(false);
  // Como foi cada fase (para os pais): entrou, terminou, saiu sem terminar e o tempo. Só no aparelho.
  const run = useRef<{ l: string; run: number; t0: number; done: boolean } | null>(null);
  const stat = (l: string, f: (x: LevelStat) => LevelStat) => update(kidId, k => ({ ...k, stats: { ...(k.stats ?? {}), [l]: f(k.stats?.[l] ?? { plays: 0, wins: 0, quits: 0, ms: 0 }) } }));
  useEffect(() => {
    const cur = run.current;
    if (cur && !(v.k === 'level' && v.run === cur.run)) {
      if (!cur.done) { const ms = Date.now() - cur.t0; stat(cur.l, x => ({ ...x, quits: x.quits + 1, ms: x.ms + ms })); }
      run.current = null;
    }
    if (v.k === 'level' && !run.current) { run.current = { l: v.l, run: v.run, t0: Date.now(), done: false }; stat(v.l, x => ({ ...x, plays: x.plays + 1 })); countEvent('xequinho/jogou', true); countEvent(`xequinho/fase/${v.l}`); }
  }, [v]);
  useEffect(() => { setTipOpen(false); }, [v.k === 'level' ? v.run : 0]);
  useEffect(() => { setResStep(0); }, [v.k === 'result' ? `${v.l}-${v.now}` : '']);
  if (!kid) return null;
  const say = (t: string) => { if (kid.voice) speak(t); };
  const world = (id: string) => WORLDS.find(w => w.id === id)!;
  const mentor = mentorById(kid.mentor);

  const finish = (w: World, l: Level, stars: number, note?: string) => {
    if (run.current && run.current.l === l.id && !run.current.done) { const ms = Date.now() - run.current.t0; run.current.done = true; stat(l.id, x => ({ ...x, wins: x.wins + 1, ms: x.ms + ms })); countEvent('xequinho/venceu-fase', true); countEvent(`xequinho/venceu/${l.id}`); }
    const before = kid.stars[l.id] ?? 0;
    const best = Math.max(before, stars);
    let earned: string | undefined;
    update(kid.id, k => {
      const nk: Kid = { ...k, stars: { ...k.stars, [l.id]: best } };
      nk.belts = syncBelts(nk);
      const d = dailyOf(k); nk.daily = { ...d, levels: d.levels + 1, stars: d.stars + stars };
      nk.coins = coinsOf(k) + stars * COINS.star;
      return nk;
    });
    // `earned` é calculado de novo aqui para a tela (a gravação acima é assíncrona).
    const after = { ...kid.stars, [l.id]: best };
    if (w.belt && w.levels.every(x => x.bonus || (after[x.id] ?? 0) > 0) && !kid.belts.some(b => b.name === w.belt!.name)) earned = w.belt.name;
    // A faixa nova pode subir o nível da criança no estilo (a cada 3 faixas).
    // Só o primeiro mestre sobe de nível pelos mundos (quem trocou sobe pelos passos do caminho).
    const firstM = !kid.switched;
    const evolve = earned && kid.mentor && firstM && stageOf(kid.belts.length + 1) > stageOf(kid.belts.length) ? stageOf(kid.belts.length + 1) : undefined;
    const prev = totalStars(kid);
    setV({ k: 'result', w: w.id, l: l.id, stars, best, belt: earned, prev, now: prev - before + best, note, evolve });
    sfx('win');
  };

  const top = (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 16, paddingTop: 8, paddingBottom: 6 }}>
      {v.k !== 'map' ? (
        <Pressable accessibilityLabel="Voltar" onPress={() => { sfx('pop'); stopSpeak(); setV(v.k === 'level' ? { k: 'world', w: v.w, step: 99 } : v.k === 'pathStep' || v.k === 'pathDone' || v.k === 'duel' || v.k === 'duelWin' ? { k: 'path' } : v.k === 'path' ? { k: 'mentor' } : v.k === 'leagueGame' || v.k === 'leagueWin' || v.k === 'leaguePrep' || v.k === 'leaguePrepDone' || v.k === 'trainGame' || v.k === 'trainEnd' ? { k: 'league' } : { k: 'map' }); }} style={{ width: 48, height: 48, borderRadius: 24, backgroundColor: K.card, borderWidth: 3, borderColor: K.ink, alignItems: 'center', justifyContent: 'center' }}>
          <Svg width={14} height={22} viewBox="0 0 12 20"><Path d="M10 2L2 10l8 8" stroke={K.ink} strokeWidth={3} fill="none" strokeLinecap="round" strokeLinejoin="round" /></Svg>
        </Pressable>
      ) : (
        <View style={{ width: 50, height: 50, borderRadius: 25, backgroundColor: K.yellow, borderWidth: 3, borderColor: K.ink, alignItems: 'center', justifyContent: 'center' }}><KidPiece kind={kid.avatar} size={40} tickle /></View>
      )}
      <View style={{ flex: 1 }}>
        <Text style={{ fontFamily: KF.title, fontSize: 20, color: K.ink }} numberOfLines={1}>{v.k === 'map' ? kid.name : v.k === 'colecao' ? 'Coleção' : v.k === 'loja' ? 'Loja' : v.k === 'album' ? 'Meu álbum' : v.k === 'mentorPick' ? 'Escolha seu estilo' : v.k === 'mentor' ? 'Meu estilo' : v.k === 'path' ? 'Caminho do Mestre' : v.k === 'daily' || v.k === 'dailyDone' ? 'Desafio do dia' : v.k === 'homeSetup' || v.k === 'homeGame' || v.k === 'homeEnd' ? 'Jogar em casa' : v.k === 'level' ? world(v.w).levels.find(x => x.id === v.l)?.name ?? '' : ''}</Text>
        {/* Topo apertado (estrelas, moedas e Sair): só o nome e o nível no caminho até Mestre. */}
        {v.k === 'map' ? <Text style={{ fontFamily: KF.semi, fontSize: 14, color: K.ink }} numberOfLines={1}>{mentor ? stageName(mentor, kidStage(kid)) : `${TRAIL.filter(w => worldDone(kid, w.id)).length}/${TRAIL.length} mundos`}</Text> : null}
        {/* Bolinhas das fases junto do nome: sobra mais tela para o tabuleiro. */}
        {v.k === 'level' ? (() => { const w = world(v.w); const core = w.levels.filter(x => !x.bonus); const l = w.levels.find(x => x.id === v.l); return l && !l.bonus && core.length > 1 && !['move', 'quiz', 'mate', 'escape'].includes(l.type) ? <View style={{ alignSelf: 'flex-start', marginTop: 3 }}><PhaseDots n={core.length} i={core.indexOf(l)} color={w.color} /></View> : null; })() : null}
      </View>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: K.card, borderRadius: 20, borderWidth: 3, borderColor: K.ink, paddingHorizontal: 11, paddingVertical: 6 }}>
        <Star size={20} /><Text style={{ fontFamily: KF.title, fontSize: 17, color: K.ink }}>{totalStars(kid)}</Text>
      </View>
      {v.k === 'map' || v.k === 'colecao' || v.k === 'loja' || v.k === 'leagueWin' || v.k === 'result' ? (
        <Pressable accessibilityLabel={`${coinsOf(kid)} moedas, abrir a Loja`} onPress={() => { sfx('pop'); setV({ k: 'loja' }); }}><CoinPill big n={coinsOf(kid)} /></Pressable>
      ) : null}
      {v.k === 'map' ? (
        <Pressable accessibilityLabel="Ajustes" onPress={() => { sfx('pop'); setGear(true); }} style={{ width: 44, height: 44, borderRadius: 22, backgroundColor: K.card, borderWidth: 3, borderColor: K.ink, alignItems: 'center', justifyContent: 'center' }}>
          <Gear size={28} />
        </Pressable>
      ) : null}
    </View>
  );

  let body: React.ReactNode = null;
  /** Botões fixos embaixo da tela (tela de vitória): nunca precisa rolar para achar o próximo passo. */
  let footer: React.ReactNode = null;
  if (v.k === 'map') {
    const mw = Math.min(W - 32, 528);
    const nl = nextLevel(kid) as (Level & { world: string }) | null;
    const nw = nl ? world(nl.world) : null;
    const goNext = () => {
      if (!nl || !nw) { setV(firstGameDone(kid) ? { k: 'league' } : { k: 'map' }); return; }
      if (!kid.seen.includes(nw.id)) { setV({ k: 'world', w: nw.id, step: 0 }); say(nw.intro[0]); return; }
      setV({ k: 'level', w: nw.id, l: nl.id, run: Date.now() }); say(nl.say);
    };
    body = (
      <View style={{ gap: 10, alignItems: 'center' }}>
        <XLogo height={Math.min(56, mw / 7)} />
        {/* O caminho óbvio: um botão grande que leva direto para a próxima fase. */}
        {nl && nw ? <PlayButton hero={nw.hero} color={nw.color} sub={nl.name} onPress={goNext} />
          : firstGameDone(kid) ? <PlayButton hero="k" color="#8e9bff" sub="Liga dos Robôs" onPress={() => setV({ k: 'league' })} /> : null}
        {(() => { const nb = newBadges(kid); return nb.length ? <NewBadge b={nb[0]} more={nb.length - 1} onTake={() => update(kid.id, k => ({ ...k, badges: [...(k.badges ?? []), nb[0].id], coins: coinsOf(k) + BADGE_COINS }))} /> : null; })()}
        <SeasonCard kid={kid} onPlay={() => { const s = activeSeason(); if (s) setV({ k: 'leagueGame', bot: s.id, run: Date.now() }); }} />
        {/* Desafio do dia e jogar em casa lado a lado, para a trilha não descer muito. */}
        {firstGameDone(kid) || worldDone(kid, 'peao') ? (
          <View style={{ flexDirection: 'row', gap: 10, alignSelf: 'stretch' }}>
            {firstGameDone(kid) ? <MapTile label={doneToday(kid) ? 'Desafio: feito!' : 'Desafio do dia'} bg={doneToday(kid) ? '#e9f9ee' : '#fff1f1'} art={<CalendarIcon size={40} done={doneToday(kid)} />} onPress={() => setV({ k: 'daily', run: Date.now() })} /> : null}
            {worldDone(kid, 'peao') ? <MapTile label="Jogar em casa" bg="#eef0ff" art={<View style={{ flexDirection: 'row' }}><KidPiece kind="k" color="w" size={36} still /><View style={{ marginLeft: -10 }}><KidPiece kind="q" color="b" size={36} still /></View></View>} onPress={() => setV({ k: 'homeSetup' })} /> : null}
          </View>
        ) : null}
        {totalStars(kid) > 0 ? (
          <Missions kid={kid} onChest={() => {
            update(kid.id, k => ({ ...k, daily: { ...dailyOf(k), claimed: true }, coins: coinsOf(k) + COINS.chest }));
            sfx('open'); setGoldPop(true);
          }} />
        ) : null}
        <TrailMap kid={kid} width={mw} onOpen={(w) => { const seen = kid.seen.includes(w.id); setV({ k: 'world', w: w.id, step: seen ? 99 : 0 }); if (!seen) say(w.intro[0]); }} onFinale={() => setV({ k: 'party' })} />
        {firstGameDone(kid) ? <TacticsCard kid={kid} onOpen={w => { const seen = kid.seen.includes(w.id); setV({ k: 'world', w: w.id, step: seen ? 99 : 0 }); if (!seen) say(w.intro[0]); }} /> : null}
        {firstGameDone(kid) ? <ExtrasCard kid={kid} onOpen={w => { const seen = kid.seen.includes(w.id); setV({ k: 'world', w: w.id, step: seen ? 99 : 0 }); if (!seen) say(w.intro[0]); }} /> : null}
      </View>
    );
  } else if (v.k === 'homeSetup') {
    body = <HomeSetup kidName={kid.name} others={allKids.filter(x => x.id !== kid.id).map(x => x.name)} open={w => !w || worldDone(kid, w)} onStart={(g, w, b) => setV({ k: 'homeGame', g, w, b, run: Date.now() })} />;
  } else if (v.k === 'homeGame') {
    const hg = HOME_GAMES.find(x => x.id === v.g)!;
    const end = (e: { winner: 'w' | 'b' | 'd'; why: string }) => { sfx(e.winner === 'd' ? 'pop' : 'win'); update(kid.id, k => ({ ...k, home: { games: (k.home?.games ?? 0) + 1 } })); setV({ k: 'homeEnd', g: v.g, w: v.w, b: v.b, end: e }); };
    body = hg.back ? <HomeMini key={v.run} back={hg.back} white={v.w} black={v.b} px={px} onEnd={end} /> : <HomeFull key={v.run} white={v.w} black={v.b} px={px} onEnd={end} />;
  } else if (v.k === 'homeEnd') {
    body = <HomeEnd end={v.end} white={v.w} black={v.b} />;
    footer = (
      <View style={{ gap: 8 }}>
        <KBtn title="Revanche (cores trocadas)" onPress={() => setV({ k: 'homeGame', g: v.g, w: v.b, b: v.w, run: Date.now() })} />
        <View style={{ flexDirection: 'row', gap: 8 }}>
          <KBtn small kind="white" title="Outro jogo" onPress={() => setV({ k: 'homeSetup' })} style={{ flex: 1 }} />
          <KBtn small kind="white" title="Mapa" onPress={() => setV({ k: 'map' })} style={{ flex: 1 }} />
        </View>
      </View>
    );
  } else if (v.k === 'daily') {
    // Desafio do dia: 3 problemas (capturar a peça solta, salvar a sua peça, xeque-mate), iguais para todos no dia.
    body = (
      <View style={{ gap: 12 }}>
        <Text style={{ fontFamily: KF.semi, fontSize: 16, color: K.ink, textAlign: 'center', backgroundColor: K.card, borderRadius: 14, borderWidth: 3, borderColor: K.ink, padding: 8 }}>Três problemas novos todo dia. Amanhã tem outros!</Text>
        <MoveGame key={v.run} level={dailyLevel()} px={px} onDone={(stars) => {
          const first = !doneToday(kid); const coins = first ? stars * COINS.star + DAILY_BONUS : 0;
          update(kid.id, k => ({ ...k, challenge: { ...(k.challenge ?? {}), [dayKey()]: Math.max(k.challenge?.[dayKey()] ?? 0, stars) }, coins: coinsOf(k) + coins }));
          sfx('win'); setV({ k: 'dailyDone', stars, coins });
        }} />
      </View>
    );
  } else if (v.k === 'dailyDone') {
    body = <DailyDone kid={kid} stars={v.stars} coins={v.coins} />;
    footer = (
      <View style={{ flexDirection: 'row', gap: 8 }}>
        <KBtn small kind="white" title="Fazer de novo" onPress={() => setV({ k: 'daily', run: Date.now() })} style={{ flex: 1 }} />
        <KBtn small title="Mapa" onPress={() => setV({ k: 'map' })} style={{ flex: 1 }} />
      </View>
    );
  } else if (v.k === 'league') {
    body = <ArenaList kid={kid} onPlay={id => setV({ k: 'leagueGame', bot: id, run: Date.now() })} onPrep={id => setV({ k: 'leaguePrep', bot: id, run: Date.now() })} onTrain={() => setV({ k: 'trainGame', run: Date.now() })} />;
  } else if (v.k === 'leaguePrep') {
    const bot = botById(v.bot); const prep = PREP[v.bot]!;
    body = (
      <View style={{ gap: 12 }}>
        <View style={{ alignItems: 'center', gap: 4 }}>
          <Text style={{ fontFamily: KF.title, fontSize: 24, color: K.ink, textAlign: 'center' }}>{prep.name}</Text>
          <Text style={{ fontFamily: KF.semi, fontSize: 16, lineHeight: 22, color: K.ink, textAlign: 'center' }}>{prep.say}</Text>
        </View>
        {/* O treino já usa o tabuleiro e as peças do adversário. */}
        <SkinCtx.Provider value={{ w: kidSkin(kid).id, b: skinOfBot(bot.id)?.id ?? 'turma', board: skinOfBot(bot.id)?.id ?? kidSkin(kid).id, gold: goldToday(kid) }}>
        <MoveGame key={v.run} level={prep.level} px={px} onDone={(stars, note) => {
          update(kid.id, k => ({ ...k, prep: { ...(k.prep ?? {}), [bot.id]: Math.max(k.prep?.[bot.id] ?? 0, stars) } }));
          sfx('win'); setV({ k: 'leaguePrepDone', bot: bot.id, stars, note });
        }} />
        </SkinCtx.Provider>
      </View>
    );
  } else if (v.k === 'leaguePrepDone') {
    const bot = botById(v.bot);
    body = (
      <View style={{ gap: 14 }}>
        <Victory key={`prep-${v.bot}-${v.stars}`} hero={kid.avatar} avatar={kid.avatar} color={bot.color} stars={v.stars} note={v.note} onSay={say} />
        <KBtn title={`Enfrentar ${o(bot)}`} onPress={() => setV({ k: 'leagueGame', bot: bot.id, run: Date.now() })} />
        <KBtn kind="white" title="Voltar para a Liga" onPress={() => setV({ k: 'league' })} />
      </View>
    );
  } else if (v.k === 'leagueGame') {
    const bot = isSeason(v.bot) ? seasonBot(v.bot, kid.train?.level ?? 8) : botById(v.bot);
    body = <ArenaGame key={v.run} bot={bot} kid={kid} px={px} onSay={say} onPrep={() => setV({ k: 'leaguePrep', bot: bot.id, run: Date.now() })}
      onEnd={(r, stars) => { countEvent(`xequinho/liga/${r}`); update(kid.id, k => {
        const rec = k.arena?.[bot.id] ?? { wins: 0, games: 0, stars: 0 };
        if (r === 'win') firstWin.current = rec.wins === 0;
        const d = dailyOf(k);
        gained.current = leagueCoins(r, stars, bot.boss);
        return { ...k, coins: coinsOf(k) + gained.current, arena: { ...(k.arena ?? {}), [bot.id]: { wins: rec.wins + (r === 'win' ? 1 : 0), games: rec.games + 1, stars: Math.max(rec.stars, stars) } }, daily: r === 'win' ? { ...d, levels: d.levels + 1, stars: d.stars + stars } : k.daily };
      }); }}
      onWin={(stars, note) => setV({ k: 'leagueWin', bot: bot.id, stars, note, first: firstWin.current })}
      onExit={() => setV({ k: 'league' })} />;
  } else if (v.k === 'trainGame') {
    // Torneio sem fim: o robô do nível da criança (sobe ao ganhar, desce ao perder).
    const lv = kid.train?.level ?? TRAIN_START; const bot = trainBot(lv);
    const end = (r: 'win' | 'loss' | 'draw', stars: number) => {
      const to = nextTrainLevel(lv, r, stars); const coins = leagueCoins(r, stars, 0);
      update(kid.id, k => { const t = k.train ?? { level: TRAIN_START, games: 0, wins: 0, best: TRAIN_START }; return { ...k, coins: coinsOf(k) + coins, train: { level: to, games: t.games + 1, wins: t.wins + (r === 'win' ? 1 : 0), best: Math.max(t.best, to) } }; });
      setTimeout(() => setV({ k: 'trainEnd', r, stars, from: lv, to, coins }), r === 'win' ? 1800 : 1200);
    };
    body = <ArenaGame key={v.run} bot={bot} kid={kid} px={px} onSay={say} onEnd={end} onWin={() => {}} onExit={() => setV({ k: 'league' })} exitLabel="Voltar para a Liga" />;
  } else if (v.k === 'trainEnd') {
    const nb = trainBot(v.to);
    body = (
      <View style={{ gap: 14 }}>
        {v.r === 'win' ? <Victory key={`t-${v.from}-${v.stars}`} hero={kid.avatar} avatar={kid.avatar} color={nb.color} stars={v.stars} onSay={say} partner={<Robot color={trainBot(v.from).color} size={92} mood="tonto" />} /> : null}
        <KCard style={{ alignItems: 'center', gap: 10, paddingVertical: 16 }}>
          <Text style={{ fontFamily: KF.title, fontSize: 24, color: K.ink, textAlign: 'center' }}>{v.r === 'win' ? `Você subiu para o nível ${v.to}!` : v.r === 'draw' ? `Empate! Continua no nível ${v.to}.` : `O próximo robô vai ser um pouco mais fácil: nível ${v.to}.`}</Text>
          <RobotArt color={nb.color} size={90} mood={v.r === 'win' ? 'bravo' : 'feliz'} />
          <Text style={{ fontFamily: KF.semi, fontSize: 16, color: K.ink, textAlign: 'center' }}>Próximo adversário: {nb.name}</Text>
          {v.coins ? <Text style={{ fontFamily: KF.title, fontSize: 17, color: K.ink }}>+{v.coins} moedas para a Loja</Text> : null}
          <Text style={{ fontFamily: KF.semi, fontSize: 14, color: K.mute }}>Seu recorde: nível {kid.train?.best ?? v.to}</Text>
        </KCard>
      </View>
    );
    footer = (
      <View style={{ gap: 8 }}>
        <KBtn title="Próxima partida" onPress={() => setV({ k: 'trainGame', run: Date.now() })} />
        <KBtn small kind="white" title="Voltar para a Liga" onPress={() => setV({ k: 'league' })} />
      </View>
    );
  } else if (v.k === 'leagueWin') {
    const bot = isSeason(v.bot) ? seasonBot(v.bot, kid.train?.level ?? 8) : botById(v.bot); const i = BOTS.findIndex(b => b.id === bot.id); const next = i >= 0 ? BOTS[i + 1] : undefined;
    body = (
      <View style={{ gap: 14 }}>
        <Victory key={`${v.bot}-${v.stars}`} hero={kid.avatar} avatar={kid.avatar} color={bot.color} stars={v.stars} note={v.note} onSay={say} partner={<Robot color={bot.color} size={92} look={bot.look} mood={bot.boss ? 'amigo' : 'tonto'} />} />
        {bot.boss ? (
          <KCard style={{ flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: '#efe9ff' }}>
            <RobotArt color={bot.color} size={70} look={bot.look} mood="amigo" />
            <View style={{ flex: 1, gap: 2 }}>
              <Text style={{ fontFamily: KF.title, fontSize: 18, color: K.ink }}>{bot.name} virou seu amigo!</Text>
              <Text style={{ fontFamily: KF.semi, fontSize: 14, lineHeight: 19, color: K.ink }}>"{bot.taunts.defeated}"</Text>
            </View>
          </KCard>
        ) : null}
        <Pop delay={2200}><KCard style={{ flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 8, backgroundColor: '#fffbea' }}><Coin size={34} /><Text style={{ flex: 1, fontFamily: KF.title, fontSize: 18, color: K.ink }}>+{gained.current} moedas para a Loja!</Text></KCard></Pop>
        {/* Primeira vitória: as peças do adversário vão para a criança. */}
        {v.first && skinOfBot(bot.id) ? <SkinPrize skin={skinOfBot(bot.id)!} kid={kid} onUse={() => { update(kid.id, k => ({ ...k, skin: skinOfBot(bot.id)!.id })); sfx('magic'); }} onSee={() => setV({ k: 'colecao' })} /> : null}
        {v.first && next ? (
          <KCard style={{ flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: '#fff7d6' }}>
            <RobotArt color={next.color} size={64} look={next.look} mood={next.boss ? 'bravo' : 'feliz'} />
            <View style={{ flex: 1 }}>
              <Text style={{ fontFamily: KF.title, fontSize: 19, color: K.ink }}>{next.boss ? `Um chefão apareceu: ${next.name}!` : `Novo robô liberado: ${next.name}!`}</Text>
              <Text style={{ fontFamily: KF.semi, fontSize: 14, color: K.ink }}>nível {next.rating}. {next.lesson}</Text>
            </View>
          </KCard>
        ) : v.first && !next ? (
          <KCard style={{ alignItems: 'center', gap: 6, backgroundColor: '#fff7d6' }}>
            <Text style={{ fontFamily: KF.title, fontSize: 21, color: K.ink, textAlign: 'center' }}>Você é campeã(o) da Liga dos Robôs!</Text>
            <Text style={{ fontFamily: KF.semi, fontSize: 15, color: K.ink, textAlign: 'center' }}>Agora dá para jogar com pessoas de verdade, com um adulto ajudando.</Text>
          </KCard>
        ) : null}
        {next ? <KBtn title={`Enfrentar o ${next.name}`} onPress={() => setV({ k: 'leagueGame', bot: next.id, run: Date.now() })} /> : null}
        <KBtn kind="white" title={`Jogar de novo com ${o(bot)}`} onPress={() => setV({ k: 'leagueGame', bot: bot.id, run: Date.now() })} />
        <KBtn kind="white" title="Voltar para a Liga" onPress={() => setV({ k: 'league' })} />
      </View>
    );
  } else if (v.k === 'world') {
    const w = world(v.w);
    if (v.step < w.intro.length) {
      body = (
        <View style={{ gap: 20, paddingTop: 10 }}>
          <Text style={{ fontFamily: KF.title, fontSize: 32, color: K.ink, textAlign: 'center' }}>{w.name}</Text>
          <Pop><View style={{ alignSelf: 'center' }}><WithBoard kind={w.hero} s={62}><View style={{ width: 176, height: 176, borderRadius: 88, backgroundColor: w.color, borderWidth: 5, borderColor: K.ink, alignItems: 'center', justifyContent: 'center' }}><KidPiece kind={w.hero} size={150} mood={v.step === 0 ? INTRO_MOOD[w.id] ?? 'animado' : 'animado'} tickle /></View></WithBoard></View></Pop>
          {w.char.includes(',') ? <View style={{ alignSelf: 'center', marginTop: -8, backgroundColor: 'rgba(255,255,255,0.9)', borderRadius: 14, borderWidth: 2, borderColor: K.ink, paddingHorizontal: 12, paddingVertical: 3 }}><Text style={{ fontFamily: KF.semi, fontSize: 14, color: K.ink }}>Toque {/, a /.test(w.char) ? 'na' : 'no'} {w.char.split(',')[0]} para fazer cócegas!</Text></View> : null}
          {(() => {
            const markSeen = () => update(kid.id, k => ({ ...k, seen: k.seen.includes(w.id) ? k.seen : [...k.seen, w.id] }));
            const next = () => { const n = v.step + 1; if (n >= w.intro.length) markSeen(); else say(w.intro[n]); setV({ k: 'world', w: w.id, step: n }); };
            return (
              <>
                <Bubble faceless kind={w.hero} color={w.color} text={w.intro[v.step]} onSpeak={() => speak(w.intro[v.step])} onPress={next} />
                <DialogBar i={v.step} n={w.intro.length} cta={v.step + 1 < w.intro.length ? 'Próximo' : 'Vamos jogar!'} onNext={next} onSkip={() => { markSeen(); setV({ k: 'world', w: w.id, step: w.intro.length }); }} />
              </>
            );
          })()}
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
            const st = kid.stars[l.id] ?? 0; const prevOk = i === 0 || st > 0 || (kid.stars[w.levels[i - 1].id] ?? 0) > 0;
            return (
              <Pressable key={l.id} disabled={!prevOk} onPress={() => { sfx('pop'); setV({ k: 'level', w: w.id, l: l.id, run: Date.now() }); say(l.say); }}
                style={({ pressed }) => ({ borderRadius: 24, backgroundColor: K.ink, paddingBottom: pressed ? 1 : 6, marginTop: pressed ? 5 : 0 })}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 14, padding: 14, borderRadius: 22, borderWidth: 3, borderColor: K.ink, backgroundColor: prevOk ? K.card : '#e8eef5' }}>
                <View style={{ width: 48, height: 48, borderRadius: 24, backgroundColor: prevOk ? w.color : '#dbe5ef', borderWidth: 3, borderColor: K.ink, alignItems: 'center', justifyContent: 'center' }}>{prevOk ? <Text style={{ fontFamily: KF.title, fontSize: 22, color: K.ink }}>{i + 1}</Text> : <Lock size={20} />}</View>
                <View style={{ flex: 1 }}><Text style={{ fontFamily: KF.title, fontSize: 19, color: prevOk ? K.ink : K.mute }}>{l.name}{l.bonus ? <Text style={{ fontFamily: KF.semi, fontSize: 14, color: K.uva }}>  bônus</Text> : null}</Text><View style={{ flexDirection: 'row', gap: 3, marginTop: 4 }}>{[0, 1, 2].map(k => <Star key={k} size={20} on={k < st} />)}</View></View>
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
    const done = (s: number, note?: string) => finish(w, l, s, note);
    const game = l.type === 'collect' ? <CollectGame level={l} px={px} onDone={done} teach={!(kid.stars[l.id] > 0)} />
      : l.type === 'escape' ? <EscapeGame level={l} px={px} onDone={done} />
      : l.type === 'race' ? <RaceGame level={l} px={px} onDone={done} />
      : l.type === 'battle' ? <BattleGame level={l} px={px} onDone={done} />
      : l.type === 'quiz' ? <QuizGame level={l} px={Math.round(px * 0.9)} onDone={done} />
      : l.type === 'move' ? <MoveGame level={l} px={px} onDone={done} />
      : l.type === 'game' ? <FriendlyGame px={px} onDone={done} />
      : <MateGame level={l} px={px} onDone={done} />;
    body = (
      <View style={{ gap: 10 }}>
        {/* Tudo pequeno em cima e o tabuleiro logo abaixo, sem precisar rolar. A dica fica na lâmpada. */}
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
          <View style={{ width: 52, height: 52, borderRadius: 26, backgroundColor: w.color, borderWidth: 3, borderColor: K.ink, alignItems: 'center', justifyContent: 'center' }}><KidPiece kind={w.hero} size={44} mood="animado" tickle /></View>
          <View style={{ flex: 1, backgroundColor: K.card, borderRadius: 16, borderBottomLeftRadius: 4, borderWidth: 3, borderColor: K.ink, paddingHorizontal: 10, paddingVertical: 6 }}>
            <Text numberOfLines={4} style={{ fontFamily: KF.semi, fontSize: 15, lineHeight: 20, color: K.ink }}>{l.say}</Text>
          </View>
          <View style={{ gap: 6, flexDirection: l.say.length <= 60 ? 'row' : 'column' }}>
            <Pressable accessibilityLabel="Ouvir" onPress={() => speak(l.say)} style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: '#ffffff', borderWidth: 3, borderColor: K.ink, alignItems: 'center', justifyContent: 'center' }}><SpeakerIcon /></Pressable>
            <Pressable accessibilityLabel="Dica" onPress={() => { sfx('pop'); const open = !tipOpen; setTipOpen(open); if (open) say(l.tip); }} style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: tipOpen ? K.yellow : '#ffffff', borderWidth: 3, borderColor: K.ink, alignItems: 'center', justifyContent: 'center' }}><BulbIcon on={tipOpen} /></Pressable>
          </View>
        </View>
        {tipOpen ? (
          <KCard style={{ flexDirection: 'row', alignItems: 'center', gap: 8, paddingVertical: 8, backgroundColor: '#fffbea' }}>
            {mentor ? <MentorArt id={mentor.id} size={40} stage={kidStage(kid)} mood="pensando" /> : <BulbIcon size={30} on />}
            <Text style={{ flex: 1, fontFamily: KF.semi, fontSize: 15, lineHeight: 21, color: K.ink }}>{mentor ? `No estilo ${mentor.name}: ` : ''}{l.tip}</Text>
          </KCard>
        ) : null}
        <View key={v.run}>{game}</View>
      </View>
    );
  } else if (v.k === 'result') {
    const w = world(v.w); const i = w.levels.findIndex(x => x.id === v.l); const next = w.levels[i + 1];
    const ti = TRAIL.findIndex(x => x.id === w.id); const nextWorld = !next && ti >= 0 ? TRAIL[ti + 1] ?? null : null;
    const after = { ...kid, stars: { ...kid.stars, [v.l]: Math.max(kid.stars[v.l] ?? 0, v.stars) } };
    const pickStyle = !next && !nextWorld && !kid.mentor && firstGameDone(after);
    const bt = v.belt ? BELTS.find(b => b.name === v.belt) : null;
    // Uma coisa de cada vez: vitória → mundo completo → cartão da peça → evolução; o botão fica sempre embaixo.
    const pages: React.ReactNode[] = [
      <View key="win" style={{ gap: 14 }}>
        <Victory key={`${v.l}-${v.prev}-${v.stars}`} hero={w.hero} avatar={kid.avatar} color={w.color} stars={v.stars} note={v.note} onSay={say} />
        {v.stars ? <Pop delay={2200}><KCard style={{ flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 8, backgroundColor: '#fffbea' }}><Coin size={30} /><Text style={{ flex: 1, fontFamily: KF.title, fontSize: 17, color: K.ink }}>+{v.stars * COINS.star} {v.stars * COINS.star === 1 ? 'moeda' : 'moedas'} para a Loja</Text></KCard></Pop> : null}
      </View>,
    ];
    if (bt || !next) pages.push(
      <Pop key="world"><View style={{ backgroundColor: K.card, borderRadius: 24, padding: 18, alignItems: 'center', gap: 12, borderWidth: 3, borderColor: K.yellow }}>
        <Text style={{ fontFamily: KF.title, fontSize: 28, color: K.ink, textAlign: 'center' }}>{bt ? 'Mundo completo!' : 'Nova figurinha!'}</Text>
        <View style={{ width: 130, height: 130, borderRadius: 65, backgroundColor: w.color, borderWidth: 4, borderColor: K.ink, alignItems: 'center', justifyContent: 'center' }}><KidPiece kind={w.hero} size={108} mood="vitoria" /></View>
        <Text style={{ fontFamily: KF.semi, fontSize: 19, color: K.ink, textAlign: 'center' }}>Figurinha: {w.sticker}</Text>
        {bt && kid.mentor ? <MasterTrack kid={kid} /> : null}
      </View></Pop>,
    );
    if (!next && !w.extra) pages.push(<Pop key="piece"><PieceCard kind={w.id === 'amigo' ? null : w.hero} /></Pop>);
    if (v.evolve) pages.push(<Pop key="evolve"><EvolveCard kid={kid} stage={v.evolve} /></Pop>);
    const page = Math.min(resStep, pages.length - 1);
    const more = page < pages.length - 1;
    body = <View style={{ gap: 14, paddingTop: 6 }}>{pages[page]}{pages.length > 1 ? <Dots n={pages.length} i={page} label="Parte" /> : null}</View>;
    footer = (
      <View style={{ gap: 8 }}>
        {more ? <KBtn title="Continuar" onPress={() => { sfx('pop'); setResStep(page + 1); }} />
          : next ? <KBtn title={`Próxima: ${next.name}`} onPress={() => { setV({ k: 'level', w: w.id, l: next.id, run: Date.now() }); say(next.say); }} />
          : w.tactic && TACTICS[TACTICS.findIndex(x => x.id === w.id) + 1] ? (() => { const nt = TACTICS[TACTICS.findIndex(x => x.id === w.id) + 1]; return <KBtn title={`Próximo truque: ${nt.name}`} onPress={() => { setV({ k: 'world', w: nt.id, step: kid.seen.includes(nt.id) ? 99 : 0 }); if (!kid.seen.includes(nt.id)) say(nt.intro[0]); }} />; })()
          : nextWorld ? <KBtn title={`Ir para ${nextWorld.name}`} onPress={() => { setV({ k: 'world', w: nextWorld.id, step: kid.seen.includes(nextWorld.id) ? 99 : 0 }); if (!kid.seen.includes(nextWorld.id)) say(nextWorld.intro[0]); }} />
          : pickStyle ? <KBtn title="Escolher meu campeão!" onPress={() => setV({ k: 'mentorPick' })} />
          : trailDone(after) && !kid.seen.includes('coroacao') ? <KBtn title="Ir para a Festa da Coroação!" onPress={() => setV({ k: 'party' })} />
          : <KBtn title="Ver meu álbum" onPress={() => setV({ k: 'album' })} />}
        <View style={{ flexDirection: 'row', gap: 8 }}>
          <KBtn small kind="white" title="Jogar de novo" onPress={() => setV({ k: 'level', w: w.id, l: v.l, run: Date.now() })} style={{ flex: 1 }} />
          <KBtn small kind="white" title="Mapa" onPress={() => setV({ k: 'map' })} style={{ flex: 1 }} />
        </View>
      </View>
    );
  } else if (v.k === 'mentorPick') {
    body = <MentorPick kid={kid} kidName={kid.name} current={kid.mentor} say={say} onBack={kid.mentor ? () => { stopSpeak(); setV({ k: 'mentor' }); } : undefined} onPick={id => { update(kid.id, k => { const n = switchMentor(k, id); return !k.mentor && firstGameDone(k) ? { ...n, switched: true } : n; }); stopSpeak(); setV(kid.mentor ? { k: 'mentor' } : { k: 'map' }); }} />;
  } else if (v.k === 'mentor' && mentor) {
    body = <MentorHome kid={kid} say={say} onPath={() => setV({ k: 'path' })} onChange={() => setV({ k: 'mentorPick' })} />;
  } else if (v.k === 'path' && mentor) {
    body = <PathList kid={kid} onStep={i => { const st = mentor.path[i]; say(st.say); setV(st.kind === 'duel' ? { k: 'duel', run: Date.now() } : { k: 'pathStep', i, run: Date.now() }); }} />;
  } else if (v.k === 'pathStep' && mentor) {
    const st = mentor.path[v.i];
    body = st.kind !== 'move' ? null : (
      <View style={{ gap: 12 }}>
        <View style={{ alignItems: 'center', gap: 4 }}>
          <View style={{ backgroundColor: mentor.color, borderRadius: 12, borderWidth: 2.5, borderColor: K.ink, paddingHorizontal: 10, paddingVertical: 2 }}>
            <Text style={{ fontFamily: KF.title, fontSize: 14, color: K.ink }}>Passo {v.i + 1} de {mentor.path.length}</Text>
          </View>
          <Text style={{ fontFamily: KF.title, fontSize: 24, color: K.ink, textAlign: 'center' }}>{st.name}</Text>
        </View>
        <KCard style={{ flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 8 }}>
          <MentorArt id={mentor.id} size={56} stage={kidStage(kid)} mood="animado" />
          <Text style={{ flex: 1, fontFamily: KF.semi, fontSize: 15, lineHeight: 21, color: K.ink }}>{st.say}</Text>
        </KCard>
        <MoveGame key={v.run} level={st.level} px={px} face={mood => <MentorArt id={mentor.id} size={54} stage={kidStage(kid)} mood={mood} />} onDone={(stars, note) => {
          const before = kidStage(kid);
          const after = stars ? kidStage({ ...kid, path: { ...(kid.path ?? {}), [st.id]: Math.max(kid.path?.[st.id] ?? 0, stars) } }) : before;
          update(kid.id, k => { const d = dailyOf(k); return { ...k, path: { ...(k.path ?? {}), [st.id]: Math.max(k.path?.[st.id] ?? 0, stars) }, daily: { ...d, levels: d.levels + 1, stars: d.stars + stars } }; });
          sfx('win'); setV({ k: 'pathDone', i: v.i, stars, note, evolve: after > before ? after : undefined });
        }} />
      </View>
    );
  } else if (v.k === 'pathDone' && mentor) {
    const nx = mentor.path[v.i + 1];
    body = (
      <View style={{ gap: 14 }}>
        <Victory key={`path-${v.i}-${v.stars}`} hero={kid.avatar} avatar={kid.avatar} color={mentor.color} stars={v.stars} note={v.note} onSay={say} partner={<MentorAnim id={mentor.id} size={92} stage={kidStage(kid)} mood="vitoria" />} />
        {v.evolve ? <Pop delay={2600}><EvolveCard kid={kid} stage={v.evolve} /></Pop> : null}
        {nx ? <KBtn title={nx.kind === 'duel' ? `Desafio: ${mentorBot(mentor).name}!` : `Próximo: ${nx.name}`} onPress={() => { say(nx.say); setV(nx.kind === 'duel' ? { k: 'duel', run: Date.now() } : { k: 'pathStep', i: v.i + 1, run: Date.now() }); }} /> : null}
        <KBtn kind="white" title="Jogar de novo" onPress={() => setV({ k: 'pathStep', i: v.i, run: Date.now() })} />
        <KBtn kind="white" title="Voltar ao caminho" onPress={() => setV({ k: 'path' })} />
      </View>
    );
  } else if (v.k === 'duel' && mentor) {
    const duel = mentor.path[mentor.path.length - 1]; const bot = mentorBot(mentor);
    body = <ArenaGame key={v.run} bot={bot} kid={kid} px={px} onSay={say} exitLabel="Voltar ao caminho"
      onEnd={(r, stars) => update(kid.id, k => {
        if (r !== 'win') return k;
        firstWin.current = !(k.path?.[duel.id]);
        const d = dailyOf(k);
        return { ...k, path: { ...(k.path ?? {}), [duel.id]: Math.max(k.path?.[duel.id] ?? 0, stars) }, daily: { ...d, levels: d.levels + 1, stars: d.stars + stars } };
      })}
      onWin={(stars, note) => setV({ k: 'duelWin', stars, note, first: firstWin.current })}
      onExit={() => setV({ k: 'path' })} />;
  } else if (v.k === 'duelWin' && mentor) {
    body = (
      <View style={{ gap: 14 }}>
        <Victory key={`duel-${v.stars}`} hero={kid.avatar} avatar={kid.avatar} color={mentor.color} stars={v.stars} note={v.note} onSay={say} partner={<MentorAnim id={mentor.id} size={92} stage={kidStage(kid)} mood="vitoria" />} />
        <KCard style={{ alignItems: 'center', gap: 6, backgroundColor: soft(mentor.color, 0.82) }}>
          <Text style={{ fontFamily: KF.title, fontSize: 22, color: K.ink, textAlign: 'center' }}>{mentorBot(mentor).taunts.defeated}</Text>
        </KCard>
        {v.first && masterSkin(mentor.id) ? <SkinPrize skin={masterSkin(mentor.id)!} kid={kid} onUse={() => { update(kid.id, k => ({ ...k, skin: masterSkin(mentor.id)!.id })); sfx('magic'); }} onSee={() => setV({ k: 'colecao' })} /> : null}
        <KBtn title="Jogar de novo" onPress={() => setV({ k: 'duel', run: Date.now() })} />
        <KBtn kind="white" title="Voltar ao caminho" onPress={() => setV({ k: 'path' })} />
      </View>
    );
  } else if (v.k === 'colecao') {
    body = <CollectionScreen kid={kid} onPick={id => update(kid.id, k => ({ ...k, skin: id }))} onShop={() => setV({ k: 'loja' })} onLeague={() => setV(firstGameDone(kid) ? { k: 'league' } : { k: 'map' })} />;
  } else if (v.k === 'loja') {
    body = <ShopScreen kid={kid} onCollection={() => setV({ k: 'colecao' })} onUse={id => update(kid.id, k => ({ ...k, skin: id }))}
      onBuy={sk => update(kid.id, k => coinsOf(k) < (sk.price ?? 0) || (k.owned ?? []).includes(sk.id) ? k : ({ ...k, coins: coinsOf(k) - (sk.price ?? 0), owned: [...(k.owned ?? []), sk.id] }))} />;
  } else if (v.k === 'album') {
    body = (
      <View style={{ gap: 14 }}>
        <BadgeGrid kid={kid} />
        <Text style={{ fontFamily: KF.title, fontSize: 24, color: K.ink, marginTop: 6 }}>Figurinhas</Text>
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
        <Text style={{ fontFamily: KF.title, fontSize: 24, color: K.ink, marginTop: 6 }}>Lendas do xadrez</Text>
        <Text style={{ fontFamily: KF.semi, fontSize: 15, color: K.ink }}>Os grandes jogadores dos estilos, e quem joga parecido.</Text>
        {[...MENTORS].sort((a, b) => (a.id === kid.mentor ? -1 : b.id === kid.mentor ? 1 : 0)).flatMap(m => m.legends.map(l => <LegendCard key={l.name} l={l} color={m.color} />))}
      </View>
    );
  } else if (v.k === 'rest') {
    body = (
      <View style={{ gap: 18, alignItems: 'center', paddingTop: 30 }}>
        <View style={{ width: 170, height: 170, borderRadius: 85, backgroundColor: '#ff9a3d', borderWidth: 5, borderColor: K.ink, alignItems: 'center', justifyContent: 'center' }}><KidPiece kind="n" size={140} mood="dormindo" /></View>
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
    return <Story name={kid.name} voice={!!kid.voice} onDone={() => { update(kid.id, k => ({ ...k, seen: k.seen.includes('historia') ? k.seen : [...k.seen, 'historia'] })); setV(kid.mentor || !firstGameDone(kid) ? { k: 'map' } : { k: 'mentorPick' }); }} />;
  }

  return (
    <SkinCtx.Provider value={{ w: kidSkin(kid).id, b: 'turma', gold: goldToday(kid) }}>
    <View style={{ flex: 1, backgroundColor: K.bg }}>
      <Scene tint={v.k === 'world' || v.k === 'level' || v.k === 'result' ? world(v.w).color : '#9fd4a6'}  />
      <View style={{ height: ins.top }} />
      {top}
      {/* Cada tela começa do topo (sem herdar a rolagem da tela anterior). */}
      <ScrollView key={v.k === 'level' || v.k === 'world' ? `${v.k}-${v.w}` : v.k} contentContainerStyle={{ padding: pad, paddingBottom: ins.bottom + (v.k === 'map' ? 110 : v.k === 'result' || v.k === 'dailyDone' || v.k === 'homeEnd' || v.k === 'trainEnd' ? 150 : 32), width: '100%', maxWidth: W, alignSelf: 'center' }}>{body}</ScrollView>
      {footer ? <View style={{ position: 'absolute', left: 0, right: 0, bottom: 0, paddingHorizontal: 16, paddingTop: 10, paddingBottom: ins.bottom + 10, backgroundColor: '#ffffff', borderTopWidth: 3, borderColor: K.ink }}><View style={{ maxWidth: 528, width: '100%', alignSelf: 'center' }}>{footer}</View></View> : null}
      {v.k === 'map' ? <BottomBar bottom={ins.bottom} items={[
        { id: 'estilo', label: 'Estilo', icon: mentor ? <MentorArt id={mentor.id} size={36} stage={kidStage(kid)} /> : <MentorArt id={MENTORS[0].id} size={36} />, locked: !kid.mentor && !firstGameDone(kid) ? 'Escolha seu campeão depois da primeira partida completa.' : undefined, onPress: () => setV(kid.mentor ? { k: 'mentor' } : { k: 'mentorPick' }) },
        { id: 'liga', label: 'Liga', icon: <RobotArt color={BOTS[0].color} size={34} mood="feliz" />, locked: firstGameDone(kid) ? undefined : 'A Liga dos Robôs abre depois da primeira partida completa.', onPress: () => setV({ k: 'league' }) },
        { id: 'colecao', label: 'Peças', icon: <KidPiece kind="n" size={34} still />, onPress: () => setV({ k: 'colecao' }) },
        { id: 'loja', label: 'Loja', icon: Icons.coin, onPress: () => setV({ k: 'loja' }) },
        { id: 'album', label: 'Álbum', icon: Icons.book, onPress: () => setV({ k: 'album' }) },
      ]} /> : null}
      {gear ? <SettingsSheet onClose={() => setGear(false)} onStory={() => { setGear(false); setV({ k: 'story' }); }} onExit={() => { setGear(false); onExit(); }} opts={[
        { id: 'voice', label: 'Voz', sub: 'Os personagens falam as frases em voz alta.', on: !!kid.voice, set: x => update(kid.id, k => ({ ...k, voice: x })) },
        { id: 'sound', label: 'Sons', sub: 'Musiquinhas e barulhos das jogadas.', on: kid.sound !== false, set: x => update(kid.id, k => ({ ...k, sound: x })) },
        { id: 'colorblind', label: 'Modo daltônico', sub: 'Azul e laranja no lugar de verde e vermelho, com ✕ nas casas perigosas.', on: !!kid.colorblind, set: x => update(kid.id, k => ({ ...k, colorblind: x })) },
        { id: 'calm', label: 'Sem animações', sub: 'As peças ficam paradas: mais leve e mais calmo.', on: !!kid.calm, set: x => update(kid.id, k => ({ ...k, calm: x })) },
      ]} pieces={pieceStyle(kid)} onPieces={x => update(kid.id, k => ({ ...k, pieces: x }))} /> : null}
      {goldPop ? <GoldPop kid={kid} onClose={() => setGoldPop(false)} /> : null}
      {v.k === 'result' && !calm ? <Confetti key={v.l + v.stars} /> : null}
      {gate ? <ParentGate onCancel={() => setGate(null)} onPass={() => { const g = gate; setGate(null); if (g === 'exit') onExit(); else setV({ k: 'map' }); }} /> : null}
    </View>
    </SkinCtx.Provider>
  );
}
