// Liga dos Robôs: lista, treino antes do chefão, partida, vitória e o Torneio sem fim.
import React, { useRef, useState } from 'react';
import { Text, View } from 'react-native';
import { countEvent } from '../../analytics';
import { botById, BotId, isChampion, nextFoe, nextTrainLevel, o, PREP, seasonBot, TRAIN_START, trainBot } from '../arena';
import { ArenaGame, ArenaList } from '../Arena';
import { AURA } from '../BoardFx';
import { MoveGame } from '../Levels';
import { countToday, Kid } from '../profiles';
import type { Played } from '../replay';
import { Victory } from '../Result';
import { Robot, RobotArt } from '../Robot';
import { isSeason } from '../season';
import { sfx } from '../sfx';
import { coinsOf, goldToday, kidSkin, leagueCoins, SkinCtx, skinOfBot } from '../skins';
import { SkinPrize } from '../Pieces';
import { K, KCard, KF } from '../ui';
import { Page, useKidApp } from './ctx';
import { EndButtons, EndPage } from './EndPage';
import { ReplayCard } from './ReplayScreen';
import { ContinueCard } from './ContinueCard';
import { findGame, useSaved } from '../saved';
import type { KView } from './views';

/** O chefão do evento joga no nível do Torneio sem fim da criança. */
const botFor = (kid: Kid, id: BotId) => (isSeason(id) ? seasonBot(id, kid.train?.level ?? 8) : botById(id));

/** A festa com as cores e o desenho do conjunto de peças do adversário. */
const partyOf = (bot: { id: string; color: string }, level: 2 | 3) => { const s = skinOfBot(bot.id); return { level, colors: s?.burst ?? [bot.color], motif: s ? AURA[s.id].m : undefined }; };

/** Rever uma partida da Liga ou do torneio, com as peças do adversário. */
const replayView = (game: Played[], bot: { id: string }): KView => ({ k: 'replay', game, foe: skinOfBot(bot.id)?.id ?? 'turma', back: { k: 'league' } });

export function LeagueScreen() {
  const { kid, go } = useKidApp();
  return <Page><View style={{ gap: 12 }}><ContinueCard kinds={['liga', 'torneio']} /><ArenaList kid={kid} onPlay={bot => go({ k: 'leagueGame', bot, run: Date.now() })} onPrep={bot => go({ k: 'leaguePrep', bot, run: Date.now() })} onTrain={() => go({ k: 'trainGame', run: Date.now() })} /></View></Page>;
}

export function PrepScreen({ v }: { v: Extract<KView, { k: 'leaguePrep' }> }) {
  const { kid, save, go, px } = useKidApp(); const bot = botById(v.bot); const prep = PREP[v.bot]!; const theirs = skinOfBot(bot.id)?.id; const mine = kidSkin(kid).id;
  return (
    <Page>
      <View style={{ gap: 12 }}>
        <View style={{ alignItems: 'center', gap: 4 }}>
          <Text style={{ fontFamily: KF.title, fontSize: 24, color: K.ink, textAlign: 'center' }}>{prep.name}</Text>
          <Text style={{ fontFamily: KF.semi, fontSize: 16, lineHeight: 22, color: K.ink, textAlign: 'center' }}>{prep.say}</Text>
        </View>
        {/* O treino já usa o tabuleiro e as peças do adversário. */}
        <SkinCtx.Provider value={{ w: mine, b: theirs ?? 'turma', board: theirs ?? mine, gold: goldToday(kid) }}>
          <MoveGame level={prep.level} px={px} onDone={(stars, note) => {
            save(k => ({ ...k, prep: { ...(k.prep ?? {}), [bot.id]: Math.max(k.prep?.[bot.id] ?? 0, stars) } }));
            sfx('win'); go({ k: 'leaguePrepDone', bot: bot.id, stars, note });
          }} />
        </SkinCtx.Provider>
      </View>
    </Page>
  );
}

export function PrepDoneScreen({ v }: { v: Extract<KView, { k: 'leaguePrepDone' }> }) {
  const { kid, go, say } = useKidApp(); const bot = botById(v.bot);
  return (
    <EndPage party={{ level: 1 }} footer={<EndButtons main={[`Enfrentar ${o(bot)}`, () => go({ k: 'leagueGame', bot: bot.id, run: Date.now() })]} others={[['Treinar de novo', () => go({ k: 'leaguePrep', bot: bot.id, run: Date.now() })], ['Liga', () => go({ k: 'league' })]]} />}>
      {() => <Victory hero={kid.avatar} avatar={kid.avatar} color={bot.color} stars={v.stars} note={v.note} onSay={say} />}
    </EndPage>
  );
}

export function LeagueGameScreen({ v }: { v: Extract<KView, { k: 'leagueGame' }> }) {
  const { kid, save, go, say, px } = useKidApp(); const saved = useSaved(kid.id);
  // Partida guardada contra o chefão do evento: continua no nível em que começou.
  const [lv] = useState(() => findGame(saved.list, { kind: 'liga', foe: v.bot })?.level); const bot = isSeason(v.bot) && lv ? seasonBot(v.bot, lv) : botFor(kid, v.bot);
  /** O que a partida deu, para a tela da vitória. */ const got = useRef({ first: false, coins: 0 });
  return (
    <Page>
      <ArenaGame bot={bot} kid={kid} px={px} onSay={say} keep={saved.keep({ kind: 'liga', foe: bot.id, level: bot.level })} onPrep={() => go({ k: 'leaguePrep', bot: bot.id, run: Date.now() })} onExit={() => go({ k: 'league' })}
        onReplay={game => go(replayView(game, bot))}
        onEnd={(r, stars) => {
          countEvent(`xequinho/liga/${r}`); const coins = leagueCoins(r, stars, bot.boss);
          got.current = { first: r === 'win' && !(kid.arena?.[bot.id]?.wins), coins };
          save(k => {
            const rec = k.arena?.[bot.id] ?? { wins: 0, games: 0, stars: 0 }; const won = r === 'win';
            return countToday({ ...k, coins: coinsOf(k) + coins, arena: { ...(k.arena ?? {}), [bot.id]: { wins: rec.wins + (won ? 1 : 0), games: rec.games + 1, stars: Math.max(rec.stars, stars) } } }, stars);
          });
        }}
        onWin={(stars, note, game) => go({ k: 'leagueWin', bot: bot.id, stars, note, game, ...got.current })} />
    </Page>
  );
}

export function LeagueWinScreen({ v }: { v: Extract<KView, { k: 'leagueWin' }> }) {
  const { kid, save, go, say } = useKidApp(); const bot = botFor(kid, v.bot); const prize = skinOfBot(bot.id);
  const next = nextFoe(bot.id, kid.arena); const fresh = v.first && !isSeason(bot.id) ? next : null;
  // Venceu o Lorde e ainda não viu o final da história: ele vem primeiro, e o torneio continua ao lado.
  const finale = isChampion(bot.id) && !kid.seen.includes('final');
  return (
    <EndPage party={partyOf(bot, v.first && bot.boss ? 3 : 2)} coins={v.coins}
      footer={finale ? <EndButtons main={['Ver o final da história!', () => go({ k: 'finale' })]} others={[['Torneio sem fim', () => go({ k: 'trainGame', run: Date.now() })], ['Liga', () => go({ k: 'league' })]]} />
        : <EndButtons main={next ? [`Enfrentar ${o(next)}`, () => go({ k: 'leagueGame', bot: next.id, run: Date.now() })] : ['Torneio sem fim', () => go({ k: 'trainGame', run: Date.now() })]}
        others={[['Jogar de novo', () => go({ k: 'leagueGame', bot: bot.id, run: Date.now() })], ['Liga', () => go({ k: 'league' })]]} />}>
      {gain => (
        <View style={{ gap: 14 }}>
          <Victory hero={kid.avatar} avatar={kid.avatar} color={bot.color} stars={v.stars} note={v.note} onSay={say} under={gain} partner={<Robot color={bot.color} size={92} look={bot.look} mood={bot.boss ? 'amigo' : 'tonto'} />} />
          {v.first && isChampion(bot.id) ? (
            <KCard style={{ alignItems: 'center', gap: 6, backgroundColor: '#fff7d6' }}>
              <Text style={{ fontFamily: KF.title, fontSize: 21, color: K.ink, textAlign: 'center' }}>Você é campeã(o) da Liga dos Robôs!</Text>
              <Text style={{ fontFamily: KF.semi, fontSize: 15, color: K.ink, textAlign: 'center' }}>Agora dá para jogar com pessoas de verdade, com um adulto ajudando.</Text>
            </KCard>
          ) : null}
          {/* Primeira vitória: as peças do adversário vão para a criança. */}
          {v.first && prize ? <SkinPrize skin={prize} kid={kid} onUse={() => { save(k => ({ ...k, skin: prize.id })); sfx('magic'); }} onSee={() => go({ k: 'colecao' })} /> : null}
          {bot.boss ? (
            <KCard style={{ flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: '#efe9ff' }}>
              <RobotArt color={bot.color} size={70} look={bot.look} mood="amigo" />
              <View style={{ flex: 1, gap: 2 }}>
                <Text style={{ fontFamily: KF.title, fontSize: 18, color: K.ink }}>{bot.name} virou seu amigo!</Text>
                <Text style={{ fontFamily: KF.semi, fontSize: 14, lineHeight: 19, color: K.ink }}>"{bot.taunts.defeated}"</Text>
              </View>
            </KCard>
          ) : null}
          {fresh ? (
            <KCard style={{ flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: '#fff7d6' }}>
              <RobotArt color={fresh.color} size={64} look={fresh.look} mood={fresh.boss ? 'bravo' : 'feliz'} />
              <View style={{ flex: 1 }}>
                <Text style={{ fontFamily: KF.title, fontSize: 19, color: K.ink }}>{fresh.boss ? `Um chefão apareceu: ${fresh.name}!` : `Novo robô liberado: ${fresh.name}!`}</Text>
                <Text style={{ fontFamily: KF.semi, fontSize: 14, color: K.ink }}>nível {fresh.rating}. {fresh.lesson}</Text>
              </View>
            </KCard>
          ) : null}
          {v.game.length > 3 ? <ReplayCard onPress={() => go(replayView(v.game, bot))} /> : null}
        </View>
      )}
    </EndPage>
  );
}

/** Torneio sem fim: o robô do nível da criança (sobe ao ganhar, desce ao perder). */
export function TrainGameScreen() {
  const { kid, save, go, say, px } = useKidApp();
  const saved = useSaved(kid.id); // o nível muda ao salvar, mas o robô desta partida não
  const [from] = useState(() => findGame(saved.list, { kind: 'torneio', foe: 'treino' })?.level ?? kid.train?.level ?? TRAIN_START); const got = useRef({ to: from, coins: 0 });
  return (
    <Page>
      <ArenaGame bot={trainBot(from)} kid={kid} px={px} onSay={say} onWin={() => {}} onExit={() => go({ k: 'league' })} exitLabel="Voltar para a Liga" keep={saved.keep({ kind: 'torneio', foe: 'treino', level: from })}
        onOver={(r, stars, game, why) => go({ k: 'trainEnd', r, stars, from, ...got.current, game, why })}
        onEnd={(r, stars) => {
          const to = nextTrainLevel(from, r, stars); const coins = leagueCoins(r, stars, 0); got.current = { to, coins };
          save(k => { const t = k.train ?? { level: TRAIN_START, games: 0, wins: 0, best: TRAIN_START }; return countToday({ ...k, coins: coinsOf(k) + coins, train: { level: to, games: t.games + 1, wins: t.wins + (r === 'win' ? 1 : 0), best: Math.max(t.best, to) } }, stars); });
        }} />
    </Page>
  );
}

export function TrainEndScreen({ v }: { v: Extract<KView, { k: 'trainEnd' }> }) {
  const { kid, go, say } = useKidApp(); const nb = trainBot(v.to); const won = v.r === 'win'; const from = trainBot(v.from);
  return (
    <EndPage party={won ? partyOf(from, 2) : null} coins={v.coins} at={won ? undefined : 500}
      footer={<EndButtons main={['Próxima partida', () => go({ k: 'trainGame', run: Date.now() })]} others={[['Voltar para a Liga', () => go({ k: 'league' })]]} />}>
      {gain => (
        <View style={{ gap: 14 }}>
          {won ? <Victory hero={kid.avatar} avatar={kid.avatar} color={nb.color} stars={v.stars} onSay={say} under={gain} partner={<Robot color={from.color} size={92} mood="tonto" />} /> : null}
          <KCard style={{ alignItems: 'center', gap: 10, paddingVertical: 16 }}>
            <Text style={{ fontFamily: KF.title, fontSize: 24, color: K.ink, textAlign: 'center' }}>{won ? `Você subiu para o nível ${v.to}!` : v.r === 'draw' ? `Empate! Continua no nível ${v.to}.` : `O próximo robô vai ser um pouco mais fácil: nível ${v.to}.`}</Text>
            <RobotArt color={nb.color} size={90} mood={won ? 'bravo' : 'feliz'} />
            <Text style={{ fontFamily: KF.semi, fontSize: 16, color: K.ink, textAlign: 'center' }}>Próximo adversário: {nb.name}</Text>
            <Text style={{ fontFamily: KF.semi, fontSize: 14, color: K.mute }}>Seu recorde: nível {kid.train?.best ?? v.to}</Text>
          </KCard>
          {won ? null : gain}
          {v.game.length > 3 ? <ReplayCard onPress={() => go(replayView(v.game, from))} /> : null}
        </View>
      )}
    </EndPage>
  );
}
