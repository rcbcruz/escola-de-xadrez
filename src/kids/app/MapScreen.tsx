// O mapa: botão JOGAR, novidades do dia e a trilha dos mundos.
import React, { useState } from 'react';
import { View } from 'react-native';
import { Badge, newBadges, takeBadges } from '../badges';
import { MedalDrop, NewBadge } from '../Badges';
import { BottomBar, Icons, PlayButton } from '../Chrome';
import { CalendarIcon, doneToday } from '../DailyScreens';
import type { Level } from '../data';
import { XLogo } from '../Logo';
import { TrailMap } from '../Map';
import { MentorArt } from '../Mentor';
import { kidStage } from '../MentorScreens';
import { MENTORS } from '../mentors';
import { dailyOf, firstGameDone, minutesLeft, nextLevel, totalStars, worldDone } from '../profiles';
import { RobotArt } from '../Robot';
import { BOTS } from '../arena';
import { activeSeason } from '../season';
import { sfx } from '../sfx';
import { COINS, coinsOf } from '../skins';
import { KidPiece } from '../ui';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ContinueCard } from './ContinueCard';
import { Page, useKidApp } from './ctx';
import { ExtrasCard, GoldPop, MapTile, Missions, SeasonCard, TacticsCard, TimeLeft } from './MapCards';
import { worldById } from './views';

export default function MapScreen() {
  const { kid, save, go, enter, play, mentor, W } = useKidApp(); const ins = useSafeAreaInsets();
  const [gold, setGold] = useState(false); const [medals, setMedals] = useState<Badge[]>([]);
  const mw = Math.min(W - 32, 528); const played = firstGameDone(kid); const pawns = worldDone(kid, 'peao');
  const nl = nextLevel(kid) as (Level & { world: string }) | null; const nw = nl ? worldById(nl.world) : null;
  const left = minutesLeft(kid); const badges = newBadges(kid); const season = activeSeason();
  return (
    <>
      <Page bottom={110}>
        <View style={{ gap: 10, alignItems: 'center' }}>
          <XLogo height={Math.min(56, mw / 7)} />
          {/* O caminho óbvio: um botão grande que leva direto para a próxima fase. */}
          {nl && nw ? <PlayButton hero={nw.hero} color={nw.color} sub={nl.name} onPress={() => (kid.seen.includes(nw.id) ? play(nw, nl) : enter(nw))} />
            : played ? <PlayButton hero="k" color="#8e9bff" sub="Liga dos Robôs" onPress={() => go({ k: 'league' })} /> : null}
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
          <TrailMap kid={kid} width={mw} onOpen={enter} onFinale={() => go({ k: 'party' })} />
          {played ? <TacticsCard kid={kid} onOpen={enter} /> : null}
          {played ? <ExtrasCard kid={kid} onOpen={enter} /> : null}
        </View>
      </Page>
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
