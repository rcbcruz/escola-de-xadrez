// Desafio do dia, jogar em casa, Coleção, Loja, álbum e a hora do descanso.
import React from 'react';
import { Text, View } from 'react-native';
import { BadgeGrid } from '../Badges';
import { dailyLevel, dayKey } from '../daily';
import { DAILY_BONUS, DailyDone, doneToday } from '../DailyScreens';
import { MAX_STARS, WORLDS } from '../data';
import { HOME_GAMES, HomeEnd, HomeFull, HomeMini, HomeSetup } from '../HomeGame';
import { MoveGame } from '../Levels';
import { LegendCard } from '../MentorScreens';
import { MENTORS } from '../mentors';
import { CollectionScreen, ShopScreen } from '../Pieces';
import { firstGameDone, totalStars, worldDone } from '../profiles';
import { sfx } from '../sfx';
import { COINS, coinsOf } from '../skins';
import { K, KBtn, KCard, KF, KidPiece } from '../ui';
import { Page, useKidApp } from './ctx';
import { PAUSE_AFTER } from './session';
import type { KView } from './views';

/** Desafio do dia: 3 problemas (capturar a peça solta, salvar a sua peça, xeque-mate), iguais para todos no dia. */
export function DailyScreen() {
  const { kid, save, go, px } = useKidApp();
  return (
    <Page>
      <View style={{ gap: 12 }}>
        <Text style={{ fontFamily: KF.semi, fontSize: 16, color: K.ink, textAlign: 'center', backgroundColor: K.card, borderRadius: 14, borderWidth: 3, borderColor: K.ink, padding: 8 }}>Três problemas novos todo dia. Amanhã tem outros!</Text>
        <MoveGame level={dailyLevel()} px={px} onDone={stars => {
          const coins = doneToday(kid) ? 0 : stars * COINS.star + DAILY_BONUS; const day = dayKey();
          save(k => ({ ...k, challenge: { ...(k.challenge ?? {}), [day]: Math.max(k.challenge?.[day] ?? 0, stars) }, coins: coinsOf(k) + coins }));
          sfx('win'); go({ k: 'dailyDone', stars, coins });
        }} />
      </View>
    </Page>
  );
}

export function DailyDoneScreen({ v }: { v: Extract<KView, { k: 'dailyDone' }> }) {
  const { kid, go } = useKidApp();
  return (
    <Page footer={
      <View style={{ flexDirection: 'row', gap: 8 }}>
        <KBtn small kind="white" title="Fazer de novo" onPress={() => go({ k: 'daily', run: Date.now() })} style={{ flex: 1 }} />
        <KBtn small title="Mapa" onPress={() => go({ k: 'map' })} style={{ flex: 1 }} />
      </View>
    }><DailyDone kid={kid} stars={v.stars} coins={v.coins} /></Page>
  );
}

export function HomeSetupScreen() {
  const { kid, others, go } = useKidApp();
  return <Page><HomeSetup kidName={kid.name} others={others} open={w => !w || worldDone(kid, w)} onStart={(g, w, b) => go({ k: 'homeGame', g, w, b, run: Date.now() })} /></Page>;
}

export function HomeGameScreen({ v }: { v: Extract<KView, { k: 'homeGame' }> }) {
  const { save, go, px } = useKidApp(); const back = HOME_GAMES.find(x => x.id === v.g)!.back;
  const end = (e: { winner: 'w' | 'b' | 'd'; why: string }) => { sfx(e.winner === 'd' ? 'pop' : 'win'); save(k => ({ ...k, home: { games: (k.home?.games ?? 0) + 1 } })); go({ k: 'homeEnd', g: v.g, w: v.w, b: v.b, end: e }); };
  return <Page>{back ? <HomeMini back={back} white={v.w} black={v.b} px={px} onEnd={end} /> : <HomeFull white={v.w} black={v.b} px={px} onEnd={end} />}</Page>;
}

export function HomeEndScreen({ v }: { v: Extract<KView, { k: 'homeEnd' }> }) {
  const { go } = useKidApp();
  return (
    <Page footer={
      <View style={{ gap: 8 }}>
        <KBtn title="Revanche (cores trocadas)" onPress={() => go({ k: 'homeGame', g: v.g, w: v.b, b: v.w, run: Date.now() })} />
        <View style={{ flexDirection: 'row', gap: 8 }}>
          <KBtn small kind="white" title="Outro jogo" onPress={() => go({ k: 'homeSetup' })} style={{ flex: 1 }} />
          <KBtn small kind="white" title="Mapa" onPress={() => go({ k: 'map' })} style={{ flex: 1 }} />
        </View>
      </View>
    }><HomeEnd end={v.end} white={v.w} black={v.b} /></Page>
  );
}

export function PiecesScreen() {
  const { kid, save, go } = useKidApp();
  return <Page><CollectionScreen kid={kid} onPick={id => save(k => ({ ...k, skin: id }))} onShop={() => go({ k: 'loja' })} onLeague={() => go(firstGameDone(kid) ? { k: 'league' } : { k: 'map' })} /></Page>;
}

export function StoreScreen() {
  const { kid, save, go } = useKidApp();
  return (
    <Page>
      <ShopScreen kid={kid} onCollection={() => go({ k: 'colecao' })} onUse={id => save(k => ({ ...k, skin: id }))}
        onBuy={sk => save(k => { const price = sk.price ?? 0; return coinsOf(k) < price || k.owned?.includes(sk.id) ? k : { ...k, coins: coinsOf(k) - price, owned: [...(k.owned ?? []), sk.id] }; })} />
    </Page>
  );
}

export function AlbumScreen() {
  const { kid } = useKidApp(); const h = { fontFamily: KF.title, fontSize: 24, color: K.ink, marginTop: 6 } as const;
  return (
    <Page>
      <View style={{ gap: 14 }}>
        <BadgeGrid kid={kid} />
        <Text style={h}>Figurinhas</Text>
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
        <Text style={h}>Lendas do xadrez</Text>
        <Text style={{ fontFamily: KF.semi, fontSize: 15, color: K.ink }}>Os grandes jogadores dos estilos, e quem joga parecido.</Text>
        {[...MENTORS].sort((a, b) => (a.id === kid.mentor ? -1 : b.id === kid.mentor ? 1 : 0)).flatMap(m => m.legends.map(l => <LegendCard key={l.name} l={l} color={m.color} />))}
      </View>
    </Page>
  );
}

/** Minutos a mais que um adulto libera quando o tempo combinado acaba. */
export const EXTRA_MINUTES = 10;
export function RestScreen({ why, onMore }: { why: 'pausa' | 'limite'; onMore: () => void }) {
  const { onExit } = useKidApp(); const limit = why === 'limite';
  return (
    <Page>
      <View style={{ gap: 18, alignItems: 'center', paddingTop: 30 }}>
        <View style={{ width: 170, height: 170, borderRadius: 85, backgroundColor: '#ff9a3d', borderWidth: 5, borderColor: K.ink, alignItems: 'center', justifyContent: 'center' }}><KidPiece kind="n" size={140} mood="dormindo" /></View>
        <KCard style={{ gap: 8, alignSelf: 'stretch' }}>
          <Text style={{ fontFamily: KF.title, fontSize: 28, color: K.ink, textAlign: 'center' }}>{limit ? 'Por hoje chega!' : 'O Caco cansou!'}</Text>
          <Text style={{ fontFamily: KF.semi, fontSize: 18, color: K.ink, textAlign: 'center' }}>{limit ? 'O tempo combinado de hoje acabou. O Caco já foi dormir, e amanhã vocês jogam mais!' : `Vocês jogaram ${PAUSE_AFTER} minutos. Hora de descansar os olhos e brincar um pouco longe da tela. Volte daqui a pouco!`}</Text>
        </KCard>
        <KBtn title="Tchau por hoje!" onPress={onExit} style={{ alignSelf: 'stretch' }} />
        <KBtn kind="white" title={limit ? `Um adulto deixou mais ${EXTRA_MINUTES} minutos` : 'Um adulto deixou continuar'} onPress={onMore} style={{ alignSelf: 'stretch' }} />
      </View>
    </Page>
  );
}
