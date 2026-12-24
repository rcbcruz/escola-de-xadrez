// O mapa: botão JOGAR, novidades do dia e a trilha dos mundos.
import React, { useEffect, useRef, useState } from 'react';
import { ScrollView, useWindowDimensions, View } from 'react-native';
import { Badge, newBadges, takeBadges } from '../badges';
import { MedalDrop, NewBadge } from '../Badges';
import { BottomBar, Icons, PlayButton } from '../Chrome';
import { CalendarIcon, doneToday } from '../DailyScreens';
import { TRAIL } from '../data';
import { islandMark, newIsland, nextGoal } from '../goal';
import { XLogo } from '../Logo';
import { islandY, OPEN_MS, TrailMap } from '../Map';
import { MentorArt } from '../Mentor';
import { kidStage } from '../MentorScreens';
import { MENTORS } from '../mentors';
import { isCalm } from '../motion';
import { dailyOf, firstGameDone, minutesLeft, totalStars, worldDone } from '../profiles';
import { RobotArt } from '../Robot';
import { BOTS, o } from '../arena';
import { activeSeason } from '../season';
import { sfx } from '../sfx';
import { COINS, coinsOf } from '../skins';
import { KidPiece } from '../ui';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ContinueCard } from './ContinueCard';
import { Page, useKidApp } from './ctx';
import { ExtrasCard, GoldPop, MapTile, Missions, SeasonCard, TacticsCard, TimeLeft } from './MapCards';

/** O botão JOGAR: a cara e o nome do que vem agora (ver `nextGoal`), aberto direto. */
function Play() {
  const { kid, go, enter, play } = useKidApp(); const g = nextGoal(kid);
  switch (g.k) {
    case 'level': return <PlayButton hero={g.w.hero} color={g.w.color} sub={g.l.name} onPress={() => (kid.seen.includes(g.w.id) ? play(g.w, g.l) : enter(g.w))} />;
    case 'party': return <PlayButton hero="p" color="#ffb3c7" sub="Festa da Coroação" onPress={() => go({ k: 'party' })} />;
    case 'pick': return <PlayButton art={<MentorArt id={MENTORS[0].id} size={58} />} color="#ffffff" sub="Escolha seu campeão" onPress={() => go({ k: 'mentorPick' })} />;
    // Chefão abre pela entrada dele (a própria partida começa pelo palco escuro).
    case 'bot': return <PlayButton art={<RobotArt color={g.bot.color} size={58} look={g.bot.look} mood={g.bot.boss ? 'bravo' : 'feliz'} />} color={g.bot.boss ? '#2b2547' : '#ffffff'} sub={`contra ${o(g.bot)}`} onPress={() => go({ k: 'leagueGame', bot: g.bot.id, run: Date.now() })} />;
    case 'train': return <PlayButton art={<RobotArt color={g.bot.color} size={58} mood="bravo" />} color="#ffffff" sub={`Torneio sem fim, nível ${g.bot.level}`} onPress={() => go({ k: 'trainGame', run: Date.now() })} />;
  }
}

/** Uma ilha nova: o mapa rola até ela, o cadeado quebra e o mapa volta ao topo. Uma vez por ilha; um toque pula. */
function useNewIsland() {
  const { kid, save } = useKidApp(); const { height } = useWindowDimensions();
  const [fresh] = useState(() => newIsland(kid)); const [opening, setOpening] = useState(() => (isCalm() ? null : fresh)); // sem animações: a ilha já aparece aberta
  const list = useRef<React.ComponentRef<typeof ScrollView>>(null); const top = useRef(0); const back = useRef<ReturnType<typeof setTimeout>>(undefined);
  const end = (wait: number) => { setOpening(null); clearTimeout(back.current); back.current = setTimeout(() => list.current?.scrollTo({ y: 0, animated: true }), wait); };
  useEffect(() => {
    if (!fresh) return;
    save(k => ({ ...k, seen: k.seen.includes(islandMark(fresh)) ? k.seen : [...k.seen, islandMark(fresh)] }));
    if (!opening) return;
    const go = setTimeout(() => list.current?.scrollTo({ y: Math.max(0, top.current + islandY(TRAIL.findIndex(w => w.id === fresh)) - height * 0.42), animated: true }), 60);
    const t = setTimeout(() => end(250), OPEN_MS);
    return () => { clearTimeout(go); clearTimeout(t); clearTimeout(back.current); };
  }, []);
  // O toque que pula também vale onde caiu: o mapa espera um pouco para não fugir do dedo.
  return { list, top, opening, skip: () => { if (opening) end(500); } };
}

export default function MapScreen() {
  const { kid, save, go, enter, mentor, W } = useKidApp(); const ins = useSafeAreaInsets();
  const [gold, setGold] = useState(false); const [medals, setMedals] = useState<Badge[]>([]);
  const mw = Math.min(W - 32, 528); const played = firstGameDone(kid); const pawns = worldDone(kid, 'peao');
  const isle = useNewIsland();
  const left = minutesLeft(kid); const badges = newBadges(kid); const season = activeSeason();
  return (
    <>
      <View style={{ flex: 1 }} onStartShouldSetResponderCapture={() => { isle.skip(); return false; }}>
      <Page bottom={110} scroll={isle.list}>
        <View style={{ gap: 10, alignItems: 'center' }}>
          <XLogo height={Math.min(56, mw / 7)} />
          {/* O caminho óbvio: um botão grande que leva direto para o próximo passo da aventura. */}
          <Play />
          <ContinueCard />
          {badges.length ? <NewBadge list={badges} onTake={() => { setMedals(badges); save(takeBadges); }} /> : null}
          {/* O tempo combinado com os pais fica à vista, sem susto quando acaba. */}
          {left !== null ? <TimeLeft min={left} /> : null}
          {/* O evento só aparece quando já dá para jogar: antes disso era um cartão trancado na frente da trilha. */}
          {played ? <SeasonCard kid={kid} onPlay={() => { if (season) go({ k: 'leagueGame', bot: season.id, run: Date.now() }); }} /> : null}
          {/* Desafio do dia, Modo livre e jogar em casa lado a lado, para a trilha não descer muito. */}
          {played || pawns ? (
            <View style={{ flexDirection: 'row', gap: 10, alignSelf: 'stretch' }}>
              {played ? <MapTile label={doneToday(kid) ? 'Desafio: feito!' : 'Desafio do dia'} bg={doneToday(kid) ? '#e9f9ee' : '#fff1f1'} art={<CalendarIcon size={40} done={doneToday(kid)} />} onPress={() => go({ k: 'daily', run: Date.now() })} /> : null}
              {played ? <MapTile label="Modo livre" bg="#fff6d8" art={<RobotArt color={BOTS[1].color} size={40} mood="amigo" />} onPress={() => go({ k: 'free' })} /> : null}
              {pawns ? <MapTile label="Jogar em casa" bg="#eef0ff" art={<View style={{ flexDirection: 'row' }}><KidPiece kind="k" color="w" size={36} still /><View style={{ marginLeft: -10 }}><KidPiece kind="q" color="b" size={36} still /></View></View>} onPress={() => go({ k: 'homeSetup' })} /> : null}
            </View>
          ) : null}
          {totalStars(kid) > 0 ? (
            <Missions kid={kid} onChest={() => {
              save(k => ({ ...k, daily: { ...dailyOf(k), claimed: true }, coins: coinsOf(k) + COINS.chest }));
              sfx('open'); setGold(true);
            }} />
          ) : null}
          <View onLayout={e => { isle.top.current = e.nativeEvent.layout.y; }}><TrailMap kid={kid} width={mw} onOpen={enter} onFinale={() => go({ k: 'party' })} opening={isle.opening} /></View>
          {played ? <TacticsCard kid={kid} onOpen={enter} /> : null}
          {played ? <ExtrasCard kid={kid} onOpen={enter} /> : null}
        </View>
      </Page>
      </View>
      <BottomBar bottom={ins.bottom} items={[
        { id: 'estilo', label: 'Estilo', icon: mentor ? <MentorArt id={mentor.id} size={36} stage={kidStage(kid)} /> : <MentorArt id={MENTORS[0].id} size={36} />, locked: !kid.mentor && !played ? 'Escolha seu campeão depois da primeira partida completa.' : undefined, onPress: () => go(kid.mentor ? { k: 'mentor' } : { k: 'mentorPick' }) },
        { id: 'liga', label: 'Liga', icon: <RobotArt color={BOTS[0].color} size={34} mood="feliz" />, locked: played ? undefined : 'A Liga dos Robôs abre depois da primeira partida completa.', onPress: () => go({ k: 'league' }) },
        { id: 'colecao', label: 'Peças', icon: <KidPiece kind="n" size={34} still />, onPress: () => go({ k: 'colecao' }) },
        { id: 'loja', label: 'Loja', icon: Icons.coin, onPress: () => go({ k: 'loja' }) },
        { id: 'album', label: 'Álbum', icon: Icons.book, onPress: () => go({ k: 'album' }) },
      ]} />
      {gold ? <GoldPop kid={kid} onClose={() => setGold(false)} /> : null}
      {medals.length ? <MedalDrop list={medals} top={ins.top + 64} onClose={() => setMedals([])} /> : null}
    </>
  );
}
