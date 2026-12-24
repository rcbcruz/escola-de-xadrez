// O app das crianças: guarda qual tela está aberta, liga os ajustes do perfil e desenha o topo. As telas ficam em `app/`.
import React, { useEffect, useState } from 'react';
import { Pressable, Text, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Path } from 'react-native-svg';
import { ParentGate, PhaseDots } from './app/bits';
import { useBack } from './app/back';
import { o } from './arena';
import { allowMore } from './breaks';
import { KidApp, KidAppCtx } from './app/ctx';
import { DockRoom, SlotOut } from './app/dock';
import { LeagueGameScreen, LeagueScreen, LeagueWinScreen, PrepDoneScreen, PrepScreen, TrainEndScreen, TrainGameScreen } from './app/LeagueScreens';
import AnalysisScreen from './app/AnalysisScreen';
import { FreeEndScreen, FreeGameScreen, FreeScreen } from './app/FreeScreens';
import MapScreen from './app/MapScreen';
import ReplayScreen from './app/ReplayScreen';
import { AlbumScreen, DailyDoneScreen, DailyScreen, EXTRA_MINUTES, HomeEndScreen, HomeGameScreen, HomeSetupScreen, RestScreen } from './app/MoreScreens';
import { ItemScreen, PiecesScreen, StoreScreen } from './app/ShopScreens';
import { DuelScreen, DuelWinScreen, PathScreen, PickScreen, StepDoneScreen, StepScreen, StyleScreen } from './app/PathScreens';
import { LevelScreen, ResultScreen, WorldScreen } from './app/TrailScreens';
import { seasonSongs, useKidSettings, useLevelStats, useMusic, usePlayTime } from './app/session';
import { backOf, depthOf, KView, openWorld, titleOf, viewKey, worldById } from './app/views';
import { Gear, SettingsSheet } from './Chrome';
import { CoinBadge, CoinSky, useGaining } from './CoinFly';
import Coronation from './Coronation';
import { Level, TRAIL, World } from './data';
import Finale from './Finale';
import { nextGoal } from './goal';
import { kidStage } from './MentorScreens';
import { mentorById, stageName, stageOf } from './mentors';
import { pieceStyle } from './prefs';
import { countToday, Kid, syncBelts, today, totalStars, useKids, worldDone } from './profiles';
import { Scene } from './Scene';
import { sfx } from './sfx';
import { coinsOf, goldToday, kidBoard, kidSkin, SkinCtx } from './skins';
import { phaseCoins } from './shop';
import Story from './Story';
import { FRAME, K, KF, KidPiece, novaTela, speak, Star, stopSpeak } from './ui';

/** Depois da história: a escolha do campeão, quando é a vez dela (nunca antes da Festa da Coroação), ou o mapa. */
const afterStory = (k: Kid): KView => (nextGoal(k).k === 'pick' ? { k: 'mentorPick' } : { k: 'map' });
/** Primeira tela: a história, a escolha do campeão ou o mapa. */
const firstView = (k: Kid | null): KView => (!k?.seen.includes('historia') ? { k: 'story' } : afterStory(k));

export default function KidsApp({ kidId, onExit }: { kidId: string; onExit: () => void }) {
  const { get, update, kids } = useKids(); const kid = get(kidId);
  const ins = useSafeAreaInsets(); const { width, height } = useWindowDimensions();
  const [v, setView] = useState<KView>(() => firstView(kid));
  // Trocar de tela cala a fala da tela anterior (a pedida no mesmo toque, como o enunciado, continua).
  const go = (n: KView) => { novaTela(); setView(n); };
  const [gate, setGate] = useState(false); const [gear, setGear] = useState(false);
  const save = (fn: (k: Kid) => Kid) => update(kidId, fn);
  useKidSettings(kid, save);
  usePlayTime(kid, v, save, why => go({ k: 'rest', why }));
  useMusic(kid, v);
  const levelDone = useLevelStats(v, save);
  // Voltar do aparelho: fecha primeiro a janela aberta; depois faz o mesmo que a seta (na história, o mesmo que "Pular").
  useBack(depthOf(v) + (gear || gate ? 1 : 0), () => {
    sfx('pop'); stopSpeak();
    if (gate) setGate(false);
    else if (gear) setGear(false);
    else if (v.k === 'story') storyDone();
    else go(backOf(v));
  });
  if (!kid) return null;

  // Tamanho da tela: no celular pequeno a margem diminui; no tablet o conteúdo fica mais largo. No celular o tabuleiro vai de
  // um lado ao outro da tela (só a moldura conta), por cima da margem do conteúdo.
  const wide = width >= 700; const pad = width < 380 ? 8 : 16; const W = Math.min(width, wide ? 760 : 560);
  const px = Math.round(Math.max(260, Math.min(W - (wide ? pad * 2 : 0) - FRAME * 2, height - 250, wide ? 620 : 550)));
  const say = (t: string) => { if (kid.voice) speak(t); };
  const mentor = mentorById(kid.mentor) ?? undefined;

  const finish = (w: World, l: Level, stars: number, note?: string) => {
    levelDone(l.id);
    const before = kid.stars[l.id] ?? 0;
    const best = Math.max(before, stars);
    let earned: string | undefined;
    const { coins } = phaseCoins(kid, l.id, stars);
    save(k => {
      const nk: Kid = countToday({ ...k, stars: { ...k.stars, [l.id]: best } }, stars);
      nk.belts = syncBelts(nk);
      const pay = phaseCoins(k, l.id, stars); nk.daily = { ...nk.daily!, again: pay.again };
      nk.coins = coinsOf(k) + pay.coins;
      return nk;
    });
    // `earned` é calculado de novo aqui para a tela (a gravação acima é assíncrona).
    const after = { ...kid.stars, [l.id]: best };
    if (w.belt && w.levels.every(x => x.bonus || (after[x.id] ?? 0) > 0) && !kid.belts.some(b => b.name === w.belt!.name)) earned = w.belt.name;
    // O mundo novo pode subir o nível da criança no estilo (a cada 3 mundos).
    // Só o primeiro mestre sobe de nível pelos mundos (quem trocou sobe pelos passos do caminho).
    const firstM = !kid.switched;
    const evolve = earned && kid.mentor && firstM && stageOf(kid.belts.length + 1) > stageOf(kid.belts.length) ? stageOf(kid.belts.length + 1) : undefined;
    const prev = totalStars(kid);
    go({ k: 'result', w: w.id, l: l.id, stars, best, belt: earned, prev, now: prev - before + best, note, evolve, coins });
    sfx('win');
  };

  const app: KidApp = {
    kid, others: kids.filter(x => x.id !== kid.id).map(x => x.name), save, go, say, finish, mentor, px, W, pad, onExit,
    enter: w => { const n = openWorld(kid, w); go(n); if (n.k === 'world' && n.step === 0) say(w.intro[0]); },
    play: (w, l) => { go({ k: 'level', w: w.id, l: l.id, run: Date.now() }); say(l.say); },
  };
  const seen = (what: string) => save(k => ({ ...k, seen: k.seen.includes(what) ? k.seen : [...k.seen, what] }));
  const storyDone = () => { seen('historia'); go(afterStory(kid)); };
  // Filmes: ocupam a tela toda, sem o topo.
  if (v.k === 'party') {
    // Enquanto o Lorde Bagunça não perder, a Festa acaba com o desafio dele, e o botão leva ao próximo capítulo.
    const g = nextGoal({ ...kid, seen: [...kid.seen, 'coroacao'] });
    const [next, to]: [string | undefined, KView] = kid.arena?.bagunca?.wins ? [undefined, { k: 'map' }] : g.k === 'pick' ? ['Escolher meu campeão!', { k: 'mentorPick' }] : g.k === 'bot' ? [`Enfrentar ${o(g.bot)}!`, { k: 'leagueGame', bot: g.bot.id, run: Date.now() }] : ['Vamos lá!', { k: 'map' }];
    return <Coronation name={kid.name} voice={!!kid.voice} next={next} onDone={on => { seen('coroacao'); go(on ? to : { k: 'map' }); }} />;
  }
  if (v.k === 'finale') return <Finale kid={kid} onDone={() => { seen('final'); go({ k: 'map' }); }} />;
  if (v.k === 'story') return <Story name={kid.name} voice={!!kid.voice} onDone={storyDone} />;

  const screen = () => {
    switch (v.k) {
      case 'map': return <MapScreen />;
      case 'world': return <WorldScreen v={v} />;
      case 'level': return <LevelScreen v={v} />;
      case 'result': return <ResultScreen v={v} />;
      case 'league': return <LeagueScreen />;
      case 'leaguePrep': return <PrepScreen v={v} />;
      case 'leaguePrepDone': return <PrepDoneScreen v={v} />;
      case 'leagueGame': return <LeagueGameScreen v={v} />;
      case 'leagueWin': return <LeagueWinScreen v={v} />;
      case 'free': return <FreeScreen />;
      case 'freeGame': return <FreeGameScreen v={v} />;
      case 'freeEnd': return <FreeEndScreen v={v} />;
      case 'analysis': return <AnalysisScreen v={v} />;
      case 'replay': return <ReplayScreen v={v} />;
      case 'trainGame': return <TrainGameScreen />;
      case 'trainEnd': return <TrainEndScreen v={v} />;
      case 'daily': return <DailyScreen />;
      case 'dailyDone': return <DailyDoneScreen v={v} />;
      case 'homeSetup': return <HomeSetupScreen />;
      case 'homeGame': return <HomeGameScreen v={v} />;
      case 'homeEnd': return <HomeEndScreen v={v} />;
      case 'colecao': return <PiecesScreen v={v} />;
      case 'loja': return <StoreScreen v={v} />;
      case 'item': return <ItemScreen key={v.id} v={v} />;
      case 'album': return <AlbumScreen />;
      case 'rest': return <RestScreen why={v.why} onMore={() => setGate(true)} />;
      case 'mentorPick': return <PickScreen />;
      case 'mentor': return mentor ? <StyleScreen /> : <PickScreen />;
      case 'path': return mentor ? <PathScreen m={mentor} /> : null;
      case 'pathStep': return mentor ? <StepScreen m={mentor} v={v} /> : null;
      case 'pathDone': return mentor ? <StepDoneScreen m={mentor} v={v} /> : null;
      case 'duel': return mentor ? <DuelScreen m={mentor} /> : null;
      case 'duelWin': return mentor ? <DuelWinScreen m={mentor} v={v} /> : null;
    }
  };
  return (
    <KidAppCtx.Provider value={app}>
      <SkinCtx.Provider value={{ w: kidSkin(kid).id, b: 'turma', board: kidBoard(kid), gold: goldToday(kid) }}>
        <View style={{ flex: 1, backgroundColor: K.bg }}>
          <Scene tint={v.k === 'world' || v.k === 'level' || v.k === 'result' ? worldById(v.w).color : '#9fd4a6'} />
          <View style={{ height: ins.top }} />
          <DockRoom slot="top">
            <TopBar v={v} app={app} tight={width < 390} onGear={() => setGear(true)} />
            <React.Fragment key={viewKey(v)}>{screen()}</React.Fragment>
          </DockRoom>
          <CoinSky />
          {gear ? <SettingsSheet onClose={() => setGear(false)} onStory={() => { setGear(false); go({ k: 'story' }); }} onFinale={kid.arena?.bagunca?.wins ? () => { setGear(false); go({ k: 'finale' }); } : undefined} onExit={onExit} opts={[
            { id: 'voice', label: 'Voz', sub: 'Os personagens falam as frases em voz alta.', on: !!kid.voice, set: x => save(k => ({ ...k, voice: x })) },
            { id: 'sound', label: 'Sons', sub: 'Musiquinhas e barulhos das jogadas.', on: kid.sound !== false, set: x => save(k => ({ ...k, sound: x })) },
            ...(seasonSongs() ? [{ id: 'music', label: 'Música da festa', sub: 'Toca no mapa e nos menus. Fica quieta nas partidas.', on: kid.music !== false, set: (x: boolean) => save(k => ({ ...k, music: x })) }] : []),
            { id: 'colorblind', label: 'Modo daltônico', sub: 'Azul e laranja no lugar de verde e vermelho, com ✕ nas casas perigosas.', on: !!kid.colorblind, set: x => save(k => ({ ...k, colorblind: x })) },
            { id: 'calm', label: 'Sem animações', sub: 'As peças ficam paradas: mais leve e mais calmo.', on: !!kid.calm, set: x => save(k => ({ ...k, calm: x })) },
          ]} pieces={pieceStyle(kid)} onPieces={x => save(k => ({ ...k, pieces: x }))} /> : null}
          {gate ? <ParentGate onCancel={() => setGate(false)} onPass={() => {
            // Fim do tempo combinado: o adulto libera mais um pouco, só hoje.
            if (v.k === 'rest' && v.why === 'limite') save(k => ({ ...k, extra: { [today()]: Math.max(0, (k.minutes[today()] ?? 0) - (k.limit ?? 0)) + EXTRA_MINUTES } }));
            allowMore(kid.id); setGate(false); go({ k: 'map' });
          }} /> : null}
        </View>
      </SkinCtx.Provider>
    </KidAppCtx.Provider>
  );
}

/** Topo: voltar (ou o avatar, no mapa), nome da tela, estrelas e, onde faz sentido, moedas e ajustes. */
function TopBar({ v, app, tight, onGear }: { v: KView; app: KidApp; /** Celular estreito: tudo mais junto, para o nome caber. */ tight: boolean; onGear: () => void }) {
  const { kid, go, mentor } = app; const gaining = useGaining(); const map = v.k === 'map'; const home = map || v.k === 'rest'; const small = tight && map;
  const round = { alignItems: 'center', justifyContent: 'center', borderWidth: 3, borderColor: K.ink } as const;
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: small ? 6 : 10, paddingHorizontal: small ? 10 : 16, paddingTop: 8, paddingBottom: 6 }}>
      {home ? <View style={{ ...round, width: 50, height: 50, borderRadius: 25, backgroundColor: K.yellow }}><KidPiece kind={kid.avatar} size={40} tickle /></View> : (
        <Pressable accessibilityLabel="Voltar" onPress={() => { sfx('pop'); stopSpeak(); go(backOf(v)); }} style={{ ...round, width: 48, height: 48, borderRadius: 24, backgroundColor: K.card }}>
          <Svg width={14} height={22} viewBox="0 0 12 20"><Path d="M10 2L2 10l8 8" stroke={K.ink} strokeWidth={3} fill="none" strokeLinecap="round" strokeLinejoin="round" /></Svg>
        </Pressable>
      )}
      <View style={{ flex: 1 }}>
        <Text style={{ fontFamily: KF.title, fontSize: 20, color: K.ink }} numberOfLines={1}>{titleOf(v, kid)}</Text>
        {map ? <Text style={{ fontFamily: KF.semi, fontSize: 14, color: K.ink }} numberOfLines={1}>{mentor ? stageName(mentor, kidStage(kid)) : `${TRAIL.filter(w => worldDone(kid, w.id)).length}/${TRAIL.length} mundos`}</Text> : null}
        {/* Embaixo do nome: as bolinhas das fases e o que o minijogo manda para cima (jogadas, meta, rodadas). */}
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>{v.k === 'level' ? <LevelDots v={v} /> : null}<SlotOut slot="top" /></View>
      </View>
      {/* Na fase em celular estreito o total de estrelas dá lugar às jogadas. */}
      {tight && v.k === 'level' ? null : <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: K.card, borderRadius: 20, borderWidth: 3, borderColor: K.ink, paddingHorizontal: small ? 7 : 11, paddingVertical: 6 }}>
        <Star size={small ? 17 : 20} /><Text style={{ fontFamily: KF.title, fontSize: 17, color: K.ink }}>{totalStars(kid)}</Text>
      </View>}
      {map || gaining || v.k === 'colecao' || v.k === 'loja' || v.k === 'item' || v.k === 'leagueWin' || v.k === 'result' ? (
        <Pressable accessibilityLabel={`${coinsOf(kid)} moedas, abrir a Loja`} onPress={() => { sfx('pop'); go({ k: 'loja' }); }}><CoinBadge big={!small} n={coinsOf(kid)} /></Pressable>
      ) : null}
      {map ? <Pressable accessibilityLabel="Ajustes" onPress={() => { sfx('pop'); onGear(); }} style={{ ...round, width: 44, height: 44, borderRadius: 22, backgroundColor: K.card }}><Gear size={28} /></Pressable> : null}
    </View>
  );
}

/** Bolinhas das fases embaixo do nome (sobra mais tela para o tabuleiro). Fases com bolinhas próprias não têm. */
function LevelDots({ v }: { v: Extract<KView, { k: 'level' }> }) {
  const w = worldById(v.w); const core = w.levels.filter(x => !x.bonus); const l = w.levels.find(x => x.id === v.l);
  if (!l || l.bonus || core.length < 2 || ['move', 'quiz', 'mate', 'escape'].includes(l.type)) return null;
  return <View style={{ alignSelf: 'flex-start', marginTop: 3 }}><PhaseDots n={core.length} i={core.indexOf(l)} color={w.color} /></View>;
}
