// Estilo do mestre: escolha, "Meu estilo" e o Caminho do Mestre (aulas e desafio final).
import React, { useRef } from 'react';
import { Text, View } from 'react-native';
import { ArenaGame } from '../Arena';
import { AURA } from '../BoardFx';
import { MoveGame } from '../Levels';
import { Mentor as MentorAnim, MentorArt } from '../Mentor';
import { mentorBot, Mentor, switchMentor } from '../mentors';
import { EvolveCard, kidStage, MentorHome, MentorPick, PathList, soft } from '../MentorScreens';
import { SkinPrize } from '../Pieces';
import { countToday, firstGameDone, Kid } from '../profiles';
import type { Played } from '../replay';
import { useSaved } from '../saved';
import { Victory } from '../Result';
import { sfx } from '../sfx';
import { coinsOf, masterSkin, masterWon, pathCoins } from '../skins';
import { K, KCard, KF, stopSpeak } from '../ui';
import { Pop } from './bits';
import { Page, useKidApp } from './ctx';
import { EndButtons, EndPage } from './EndPage';
import { ReplayCard } from './ReplayScreen';
import type { KView } from './views';

/** Guarda as estrelas e as moedas de um passo do caminho (o passo também conta nas missões do dia). */
const withStep = (k: Kid, id: string, stars: number): Kid => countToday({ ...k, coins: coinsOf(k) + pathCoins(k, id, stars), path: { ...(k.path ?? {}), [id]: Math.max(k.path?.[id] ?? 0, stars) } }, stars);
const stepView = (m: Mentor, i: number): KView => (m.path[i].kind === 'duel' ? { k: 'duel', run: Date.now() } : { k: 'pathStep', i, run: Date.now() });

const replayView = (m: Mentor, game: Played[]): KView => ({ k: 'replay', game, foe: masterSkin(m.id)?.id ?? 'turma', back: { k: 'path' } });

export function PickScreen() {
  const { kid, save, go, say } = useKidApp();
  return (
    <Page>
      <MentorPick kid={kid} kidName={kid.name} current={kid.mentor} say={say} onBack={kid.mentor ? () => { stopSpeak(); go({ k: 'mentor' }); } : undefined}
        onPick={id => {
          // Quem escolhe o primeiro mestre depois da partida completa começa como Iniciante (`switched`).
          save(k => { const n = switchMentor(k, id); return !k.mentor && firstGameDone(k) ? { ...n, switched: true } : n; });
          stopSpeak(); go(kid.mentor ? { k: 'mentor' } : { k: 'map' });
        }} />
    </Page>
  );
}

export function StyleScreen() {
  const { kid, go, say } = useKidApp();
  return <Page><MentorHome kid={kid} say={say} onPath={() => go({ k: 'path' })} onChange={() => go({ k: 'mentorPick' })} /></Page>;
}

export function PathScreen({ m }: { m: Mentor }) {
  const { kid, go, say } = useKidApp();
  return <Page><PathList kid={kid} onStep={i => { say(m.path[i].say); go(stepView(m, i)); }} /></Page>;
}

export function StepScreen({ m, v }: { m: Mentor; v: Extract<KView, { k: 'pathStep' }> }) {
  const { kid, save, go, px } = useKidApp(); const st = m.path[v.i]; const stage = kidStage(kid);
  if (st?.kind !== 'move') return null;
  return (
    <Page>
      <View style={{ gap: 12 }}>
        <View style={{ alignItems: 'center', gap: 4 }}>
          <View style={{ backgroundColor: m.color, borderRadius: 12, borderWidth: 2.5, borderColor: K.ink, paddingHorizontal: 10, paddingVertical: 2 }}>
            <Text style={{ fontFamily: KF.title, fontSize: 14, color: K.ink }}>Passo {v.i + 1} de {m.path.length}</Text>
          </View>
          <Text style={{ fontFamily: KF.title, fontSize: 24, color: K.ink, textAlign: 'center' }}>{st.name}</Text>
        </View>
        <KCard style={{ flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 8 }}>
          <MentorArt id={m.id} size={56} stage={stage} mood="animado" />
          <Text style={{ flex: 1, fontFamily: KF.semi, fontSize: 15, lineHeight: 21, color: K.ink }}>{st.say}</Text>
        </KCard>
        <MoveGame level={st.level} px={px} face={mood => <MentorArt id={m.id} size={54} stage={stage} mood={mood} />} onDone={(stars, note) => {
          const after = stars ? kidStage(withStep(kid, st.id, stars)) : stage;
          save(k => withStep(k, st.id, stars));
          sfx('win'); go({ k: 'pathDone', i: v.i, stars, coins: pathCoins(kid, st.id, stars), note, evolve: after > stage ? after : undefined });
        }} />
      </View>
    </Page>
  );
}

export function StepDoneScreen({ m, v }: { m: Mentor; v: Extract<KView, { k: 'pathDone' }> }) {
  const { kid, go, say } = useKidApp(); const next = m.path[v.i + 1]; const again = () => go({ k: 'pathStep', i: v.i, run: Date.now() }); const back = () => go({ k: 'path' });
  return (
    <EndPage party={{ level: 1 }} coins={v.coins} footer={next
      ? <EndButtons main={[next.kind === 'duel' ? `Desafio: ${mentorBot(m).name}!` : `Próximo: ${next.name}`, () => { say(next.say); go(stepView(m, v.i + 1)); }]} others={[['Jogar de novo', again], ['Caminho', back]]} />
      : <EndButtons main={['Voltar ao caminho', back]} others={[['Jogar de novo', again]]} />}>
      {gain => (
        <View style={{ gap: 14 }}>
          <Victory hero={kid.avatar} avatar={kid.avatar} color={m.color} stars={v.stars} note={v.note} onSay={say} under={gain} partner={<MentorAnim id={m.id} size={92} stage={kidStage(kid)} mood="vitoria" />} />
          {v.evolve ? <Pop delay={2600}><EvolveCard kid={kid} stage={v.evolve} /></Pop> : null}
        </View>
      )}
    </EndPage>
  );
}

export function DuelScreen({ m }: { m: Mentor }) {
  const { kid, save, go, say, px } = useKidApp(); const duel = m.path[m.path.length - 1]; const got = useRef({ first: false, coins: 0 }); const saved = useSaved(kid.id);
  return (
    <Page>
      <ArenaGame bot={mentorBot(m)} kid={kid} px={px} onSay={say} exitLabel="Voltar ao caminho" keep={saved.keep({ kind: 'mestre', foe: m.id })} onExit={() => go({ k: 'path' })}
        onReplay={game => go(replayView(m, game))}
        onEnd={(r, stars) => {
          if (r !== 'win') { save(k => countToday(k)); return; }
          got.current = { first: !masterWon(kid, m.id), coins: pathCoins(kid, duel.id, stars) }; save(k => withStep(k, duel.id, stars));
        }}
        onWin={(stars, note, game) => go({ k: 'duelWin', stars, note, game, ...got.current })} />
    </Page>
  );
}

export function DuelWinScreen({ m, v }: { m: Mentor; v: Extract<KView, { k: 'duelWin' }> }) {
  const { kid, save, go, say } = useKidApp(); const prize = masterSkin(m.id);
  return (
    <EndPage party={{ level: v.first ? 3 : 2, colors: prize?.burst ?? [m.color], motif: prize ? AURA[prize.id].m : undefined }} coins={v.coins}
      footer={<EndButtons main={['Voltar ao caminho', () => go({ k: 'path' })]} others={[['Jogar de novo', () => go({ k: 'duel', run: Date.now() })], ['Mapa', () => go({ k: 'map' })]]} />}>
      {gain => (
        <View style={{ gap: 14 }}>
          <Victory hero={kid.avatar} avatar={kid.avatar} color={m.color} stars={v.stars} note={v.note} onSay={say} under={gain} partner={<MentorAnim id={m.id} size={92} stage={kidStage(kid)} mood="vitoria" />} />
          <KCard style={{ alignItems: 'center', gap: 6, backgroundColor: soft(m.color, 0.82) }}>
            <Text style={{ fontFamily: KF.title, fontSize: 22, color: K.ink, textAlign: 'center' }}>{mentorBot(m).taunts.defeated}</Text>
          </KCard>
          {v.first && prize ? <SkinPrize skin={prize} kid={kid} onUse={() => { save(k => ({ ...k, skin: prize.id })); sfx('magic'); }} onSee={() => go({ k: 'colecao' })} /> : null}
          {v.game.length > 3 ? <ReplayCard onPress={() => go(replayView(m, v.game))} /> : null}
        </View>
      )}
    </EndPage>
  );
}
