// Liga dos Robôs: lista, treino antes do chefão, partida, vitória e o Torneio sem fim.
import React, { useRef, useState } from 'react';
import { Text, View } from 'react-native';
import { countEvent } from '../../analytics';
import { botById, BotId, BOTS, nextTrainLevel, o, PREP, seasonBot, TRAIN_START, trainBot } from '../arena';
import { ArenaGame, ArenaList } from '../Arena';
import { MoveGame } from '../Levels';
import { dailyOf, Kid } from '../profiles';
import type { Played } from '../replay';
import { Victory } from '../Result';
import { Robot, RobotArt } from '../Robot';
import { isSeason } from '../season';
import { sfx } from '../sfx';
import { coinsOf, goldToday, kidSkin, leagueCoins, SkinCtx, skinOfBot } from '../skins';
import { SkinPrize } from '../Pieces';
import { Coin, K, KBtn, KCard, KF } from '../ui';
import { Pop } from './bits';
import { Page, useKidApp } from './ctx';
import { ReplayCard } from './ReplayScreen';
import { ContinueCard } from './ContinueCard';
import { findGame, useSaved } from '../saved';
import type { KView } from './views';

/** O chefão do evento joga no nível do Torneio sem fim da criança. */
const botFor = (kid: Kid, id: BotId) => (isSeason(id) ? seasonBot(id, kid.train?.level ?? 8) : botById(id));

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
    <Page>
      <View style={{ gap: 14 }}>
        <Victory hero={kid.avatar} avatar={kid.avatar} color={bot.color} stars={v.stars} note={v.note} onSay={say} />
        <KBtn title={`Enfrentar ${o(bot)}`} onPress={() => go({ k: 'leagueGame', bot: bot.id, run: Date.now() })} />
        <KBtn kind="white" title="Voltar para a Liga" onPress={() => go({ k: 'league' })} />
      </View>
    </Page>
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
            const rec = k.arena?.[bot.id] ?? { wins: 0, games: 0, stars: 0 }; const d = dailyOf(k); const won = r === 'win';
            return { ...k, coins: coinsOf(k) + coins, arena: { ...(k.arena ?? {}), [bot.id]: { wins: rec.wins + (won ? 1 : 0), games: rec.games + 1, stars: Math.max(rec.stars, stars) } }, daily: won ? { ...d, levels: d.levels + 1, stars: d.stars + stars } : k.daily };
          });
        }}
        onWin={(stars, note, game) => go({ k: 'leagueWin', bot: bot.id, stars, note, game, ...got.current })} />
    </Page>
  );
}

export function LeagueWinScreen({ v }: { v: Extract<KView, { k: 'leagueWin' }> }) {
  const { kid, save, go, say } = useKidApp(); const bot = botFor(kid, v.bot);
  const i = BOTS.findIndex(b => b.id === bot.id); const next = i >= 0 ? BOTS[i + 1] : undefined; const prize = skinOfBot(bot.id);
  return (
    <Page>
      <View style={{ gap: 14 }}>
        <Victory hero={kid.avatar} avatar={kid.avatar} color={bot.color} stars={v.stars} note={v.note} onSay={say} partner={<Robot color={bot.color} size={92} look={bot.look} mood={bot.boss ? 'amigo' : 'tonto'} />} />
        {bot.boss ? (
          <KCard style={{ flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: '#efe9ff' }}>
            <RobotArt color={bot.color} size={70} look={bot.look} mood="amigo" />
            <View style={{ flex: 1, gap: 2 }}>
              <Text style={{ fontFamily: KF.title, fontSize: 18, color: K.ink }}>{bot.name} virou seu amigo!</Text>
              <Text style={{ fontFamily: KF.semi, fontSize: 14, lineHeight: 19, color: K.ink }}>"{bot.taunts.defeated}"</Text>
            </View>
          </KCard>
        ) : null}
        <Pop delay={2200}><KCard style={{ flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 8, backgroundColor: '#fffbea' }}><Coin size={34} /><Text style={{ flex: 1, fontFamily: KF.title, fontSize: 18, color: K.ink }}>+{v.coins} moedas para a Loja!</Text></KCard></Pop>
        {v.game.length > 3 ? <ReplayCard onPress={() => go(replayView(v.game, bot))} /> : null}
        {/* Primeira vitória: as peças do adversário vão para a criança. */}
        {v.first && prize ? <SkinPrize skin={prize} kid={kid} onUse={() => { save(k => ({ ...k, skin: prize.id })); sfx('magic'); }} onSee={() => go({ k: 'colecao' })} /> : null}
        {v.first && next ? (
          <KCard style={{ flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: '#fff7d6' }}>
            <RobotArt color={next.color} size={64} look={next.look} mood={next.boss ? 'bravo' : 'feliz'} />
            <View style={{ flex: 1 }}>
              <Text style={{ fontFamily: KF.title, fontSize: 19, color: K.ink }}>{next.boss ? `Um chefão apareceu: ${next.name}!` : `Novo robô liberado: ${next.name}!`}</Text>
              <Text style={{ fontFamily: KF.semi, fontSize: 14, color: K.ink }}>nível {next.rating}. {next.lesson}</Text>
            </View>
          </KCard>
        ) : v.first ? (
          <KCard style={{ alignItems: 'center', gap: 6, backgroundColor: '#fff7d6' }}>
            <Text style={{ fontFamily: KF.title, fontSize: 21, color: K.ink, textAlign: 'center' }}>Você é campeã(o) da Liga dos Robôs!</Text>
            <Text style={{ fontFamily: KF.semi, fontSize: 15, color: K.ink, textAlign: 'center' }}>Agora dá para jogar com pessoas de verdade, com um adulto ajudando.</Text>
          </KCard>
        ) : null}
        {next ? <KBtn title={`Enfrentar o ${next.name}`} onPress={() => go({ k: 'leagueGame', bot: next.id, run: Date.now() })} /> : null}
        <KBtn kind="white" title={`Jogar de novo com ${o(bot)}`} onPress={() => go({ k: 'leagueGame', bot: bot.id, run: Date.now() })} />
        <KBtn kind="white" title="Voltar para a Liga" onPress={() => go({ k: 'league' })} />
      </View>
    </Page>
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
          save(k => { const t = k.train ?? { level: TRAIN_START, games: 0, wins: 0, best: TRAIN_START }; return { ...k, coins: coinsOf(k) + coins, train: { level: to, games: t.games + 1, wins: t.wins + (r === 'win' ? 1 : 0), best: Math.max(t.best, to) } }; });
        }} />
    </Page>
  );
}

export function TrainEndScreen({ v }: { v: Extract<KView, { k: 'trainEnd' }> }) {
  const { kid, go, say } = useKidApp(); const nb = trainBot(v.to);
  return (
    <Page footer={
      <View style={{ gap: 8 }}>
        <KBtn title="Próxima partida" onPress={() => go({ k: 'trainGame', run: Date.now() })} />
        <KBtn small kind="white" title="Voltar para a Liga" onPress={() => go({ k: 'league' })} />
      </View>
    }>
      <View style={{ gap: 14 }}>
        {v.r === 'win' ? <Victory hero={kid.avatar} avatar={kid.avatar} color={nb.color} stars={v.stars} onSay={say} partner={<Robot color={trainBot(v.from).color} size={92} mood="tonto" />} /> : null}
        <KCard style={{ alignItems: 'center', gap: 10, paddingVertical: 16 }}>
          <Text style={{ fontFamily: KF.title, fontSize: 24, color: K.ink, textAlign: 'center' }}>{v.r === 'win' ? `Você subiu para o nível ${v.to}!` : v.r === 'draw' ? `Empate! Continua no nível ${v.to}.` : `O próximo robô vai ser um pouco mais fácil: nível ${v.to}.`}</Text>
          <RobotArt color={nb.color} size={90} mood={v.r === 'win' ? 'bravo' : 'feliz'} />
          <Text style={{ fontFamily: KF.semi, fontSize: 16, color: K.ink, textAlign: 'center' }}>Próximo adversário: {nb.name}</Text>
          {v.coins ? <Text style={{ fontFamily: KF.title, fontSize: 17, color: K.ink }}>+{v.coins} moedas para a Loja</Text> : null}
          <Text style={{ fontFamily: KF.semi, fontSize: 14, color: K.mute }}>Seu recorde: nível {kid.train?.best ?? v.to}</Text>
        </KCard>
        {v.game.length > 3 ? <ReplayCard onPress={() => go(replayView(v.game, trainBot(v.from)))} /> : null}
      </View>
    </Page>
  );
}
