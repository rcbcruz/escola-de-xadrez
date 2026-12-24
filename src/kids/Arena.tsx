// Liga dos Robôs: partidas de verdade contra robôs e chefões que ficam mais fortes aos poucos, com a Faísca
// comentando cada jogada (peça sem proteção, xeque-mate escondido, captura boa) e o valor das peças.
import type { Played } from './replay';
import { Chess, Move } from 'chess.js';
import React, { useEffect, useRef, useState } from 'react';
import { Animated, Platform, Pressable, Text, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import Board from '../components/Board';
import { mentorComment } from './mentorTalk';
import { MentorArt } from './Mentor';
import { daDo, mentorById, type MentorId } from './mentors';
import { afterBotMove, afterKidMove, bestMove, Bot, botMove, BotId, BOTS, Comment, de, Draw, DRAW_TIP, drawReason, drawSlip, drawText, O, o, pieceName, points, PREP, TRAIN_START, trainBot, VALUE } from './arena';
import { Faisca } from './Faisca';
import { Frame, KidChess } from './Levels';
import { capturePause } from './Captures';
import type { Kid } from './profiles';
import { TryAgain } from './Result';
import { Robot, RobotArt, RobotMood } from './Robot';
import { useCalm } from './motion';
import { sfx } from './sfx';
import { K, KBtn, KCard, KF, KidPiece, Lock, Star, stopSpeak, useFala } from './ui';
import { goldToday, kidBoard, kidSkin, SkinCtx, skinOfBot, type SkinId } from './skins';
import { useLater } from './later';
import { type Keep, openGame, playedOf, timesHere } from './saved';
import { PrizeTag } from './Pieces';

const ND = Platform.OS !== 'web';
export type ArenaRec = { wins: number; games: number; stars: number };
/** O robô está aberto se for o primeiro ou se a criança já ganhou do anterior. */
export const botOpen = (kid: Kid, i: number) => i === 0 || (kid.arena?.[BOTS[i - 1].id]?.wins ?? 0) > 0;

/** Cartãozinho com o valor de cada peça. */
export function PieceValues() {
  const row: [string, string][] = [['p', '1'], ['n', '3'], ['b', '3'], ['r', '5'], ['q', '9'], ['k', '∞']];
  return (
    <KCard style={{ gap: 8, paddingVertical: 12 }}>
      <Text style={{ fontFamily: KF.title, fontSize: 18, color: K.ink }}>Quanto vale cada peça?</Text>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
        {row.map(([t, v]) => (
          <View key={t} style={{ alignItems: 'center', gap: 2 }}>
            <KidPiece kind={t as any} size={40} still />
            <Text style={{ fontFamily: KF.title, fontSize: 18, color: K.ink }}>{v}</Text>
          </View>
        ))}
      </View>
      <Text style={{ fontFamily: KF.med, fontSize: 14, lineHeight: 19, color: K.mute }}>O rei não pode ser capturado: quem fizer xeque-mate ganha o jogo. Troque peças só quando ganhar pontos.</Text>
    </KCard>
  );
}

const won = (kid: Kid, id: BotId) => (kid.arena?.[id]?.wins ?? 0) > 0;

/** Lista da Liga: começa com robozinhos e sobe até os chefões. Chefão vencido aparece como amigo. */
export function ArenaList({ kid, onPlay, onPrep, onTrain }: { kid: Kid; onPlay: (id: BotId) => void; onPrep: (id: BotId) => void; onTrain?: () => void }) {
  const final = BOTS[BOTS.length - 1];
  return (
    <View style={{ gap: 12 }}>
      <View style={{ alignItems: 'center', gap: 4 }}>
        <View style={{ flexDirection: 'row', alignItems: 'flex-end' }}>
          <RobotArt color={BOTS[0].color} size={58} mood="feliz" />
          <RobotArt color={BOTS[1].color} size={58} mood="feliz" />
          <RobotArt color={final.color} size={76} look={final.look} mood={won(kid, final.id) ? 'amigo' : 'bravo'} shadow={!botOpen(kid, BOTS.length - 1)} />
        </View>
        <Text style={{ fontFamily: KF.title, fontSize: 28, color: K.ink }}>Liga dos Robôs</Text>
        <Text style={{ fontFamily: KF.semi, fontSize: 16, lineHeight: 22, color: K.ink, textAlign: 'center' }}>Partidas de verdade! Comece pelo Bip e suba até os chefões. Chefão vencido vira amigo.</Text>
      </View>
      {BOTS.map((b, i) => {
        const open = botOpen(kid, i); const rec = kid.arena?.[b.id]; const beat = won(kid, b.id);
        const dark = b.boss > 0 && open && !beat;
        const ink = dark ? '#ffffff' : open ? K.ink : K.mute;
        const prep = PREP[b.id]; const prepStars = kid.prep?.[b.id] ?? 0;
        return (
          <View key={b.id} style={{ gap: 6 }}>
          <Pressable accessibilityLabel={`${b.name}, nível ${b.rating}`} disabled={!open} onPress={() => { sfx('pop'); onPlay(b.id); }}
            style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: dark ? '#2b2547' : open ? K.card : '#eef3f8', borderRadius: 20, borderWidth: b.boss === 2 && open ? 4 : 3, borderColor: b.boss === 2 && open ? '#ffc93c' : open ? K.ink : '#9fb0c4', padding: 10, transform: [{ translateY: pressed ? 2 : 0 }] })}>
            <View style={{ width: 80, height: 80, borderRadius: 40, backgroundColor: dark ? '#40366a' : open ? b.color + '33' : '#dbe5ef', alignItems: 'center', justifyContent: 'center' }}>
              <RobotArt color={b.color} size={74} look={b.look} shadow={!open} mood={beat ? (b.boss ? 'amigo' : 'tonto') : b.boss ? 'bravo' : 'feliz'} />
              {open ? null : <View style={{ position: 'absolute', right: -2, bottom: -2, backgroundColor: '#eef3f8', borderRadius: 14, padding: 3 }}><Lock size={18} color="#9fb0c4" /></View>}
            </View>
            <View style={{ flex: 1, gap: 3 }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                <Text style={{ fontFamily: KF.title, fontSize: 19, color: ink }}>{open || !b.boss ? b.name : '???'}</Text>
                {b.boss ? <View style={{ backgroundColor: b.boss === 2 ? '#ffc93c' : '#ff5a5a', borderRadius: 10, borderWidth: 2, borderColor: K.ink, paddingHorizontal: 7, paddingVertical: 1 }}><Text style={{ fontFamily: KF.title, fontSize: 14, color: b.boss === 2 ? K.ink : '#fff' }}>{b.boss === 2 ? 'Chefão final' : 'Chefão'}</Text></View> : null}
                <View style={{ backgroundColor: open ? b.color : '#c9d6e3', borderRadius: 10, borderWidth: 2, borderColor: K.ink, paddingHorizontal: 7, paddingVertical: 1 }}><Text style={{ fontFamily: KF.semi, fontSize: 14, color: K.ink }}>nível {b.rating}</Text></View>
              </View>
              <Text style={{ fontFamily: KF.med, fontSize: 14, lineHeight: 19, color: ink }}>
                {!open ? (b.boss ? `Um chefão escondido... ganhe do ${BOTS[i - 1].name} para descobrir quem é!` : `Ganhe do ${BOTS[i - 1].name} para abrir.`) : beat && b.boss ? 'Virou seu amigo! Quer jogar de novo?' : b.style}
              </Text>
              {open && skinOfBot(b.id) ? <PrizeTag skin={skinOfBot(b.id)!} won={beat} dark={dark} /> : null}
              {rec?.wins ? <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}><View style={{ flexDirection: 'row' }}>{[0, 1, 2].map(x => <Star key={x} size={16} on={x < rec.stars} />)}</View><Text style={{ fontFamily: KF.semi, fontSize: 14, color: K.mute }}>{rec.wins} {rec.wins === 1 ? 'vitória' : 'vitórias'}</Text></View> : null}
            </View>
          </Pressable>
          {prep && open ? (
            <Pressable accessibilityRole="button" accessibilityLabel={prep.name} onPress={() => { sfx('pop'); onPrep(b.id); }}
              style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'center', gap: 10, marginLeft: 26, backgroundColor: '#fffbea', borderRadius: 16, borderWidth: 2.5, borderColor: K.ink, paddingVertical: 8, paddingHorizontal: 12, transform: [{ translateY: pressed ? 2 : 0 }] })}>
              <Faisca size={30} />
              <Text style={{ flex: 1, fontFamily: KF.semi, fontSize: 14, color: K.ink }}>{prep.name}</Text>
              {prepStars ? <View style={{ flexDirection: 'row' }}>{[0, 1, 2].map(x => <Star key={x} size={14} on={x < prepStars} />)}</View> : <Text style={{ fontFamily: KF.title, fontSize: 14, color: K.ink }}>Treinar</Text>}
            </Pressable>
          ) : null}
          </View>
        );
      })}
      {onTrain ? <TrainCard kid={kid} onPlay={onTrain} /> : null}
      <PieceValues />
    </View>
  );
}

/** Entrada do chefão: palco escuro, raios, ele cresce e treme, e solta a provocação. */
export function BossIntro({ bot, onAccept, onLeave, onSay, onPrep }: { bot: Bot; onAccept: () => void; onLeave: () => void; onSay: (t: string) => void; onPrep?: () => void }) {
  const calm = useCalm();
  const grow = useRef(new Animated.Value(calm ? 1 : 0)).current;
  const flash = useRef(new Animated.Value(0)).current;
  const shake = useRef(new Animated.Value(0)).current;
  const talk = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    sfx('thunder');
    const t1 = setTimeout(() => sfx('boss'), 650);
    const t2 = setTimeout(() => { onSay(bot.taunts.start); }, 1300);
    if (!calm) {
      Animated.sequence([Animated.timing(flash, { toValue: 1, duration: 80, useNativeDriver: ND }), Animated.timing(flash, { toValue: 0, duration: 300, useNativeDriver: ND }), Animated.delay(250), Animated.timing(flash, { toValue: 0.7, duration: 60, useNativeDriver: ND }), Animated.timing(flash, { toValue: 0, duration: 400, useNativeDriver: ND })]).start();
      Animated.sequence([Animated.delay(450), Animated.spring(grow, { toValue: 1, speed: 6, bounciness: 12, useNativeDriver: ND })]).start();
      Animated.sequence([Animated.delay(1100), ...[1, -1, 1, -1, 0].map(v => Animated.timing(shake, { toValue: v, duration: 70, useNativeDriver: ND }))]).start();
    }
    Animated.sequence([Animated.delay(calm ? 200 : 1300), Animated.spring(talk, { toValue: 1, speed: 10, bounciness: 8, useNativeDriver: ND })]).start();
    return () => { clearTimeout(t1); clearTimeout(t2); };
  }, []);
  return (
    <View style={{ backgroundColor: '#1d1833', borderRadius: 26, borderWidth: 3, borderColor: K.ink, padding: 18, gap: 14, overflow: 'hidden', alignItems: 'center' }}>
      {/* chuva e nuvens */}
      <Svg width="100%" height="100%" style={{ position: 'absolute', left: 0, top: 0 }} viewBox="0 0 100 160" preserveAspectRatio="none">
        {Array.from({ length: 18 }, (_, i) => <Path key={i} d={`M${(i * 37) % 100} ${(i * 23) % 150} l-3 8`} stroke="#8fa3d6" strokeOpacity={0.35} strokeWidth={0.8} strokeLinecap="round" />)}
        <Path d="M0 8 Q12 0 24 6 Q36 -2 50 6 Q64 -2 78 6 Q90 0 100 8 V0 H0 Z" fill="#2e2750" />
      </Svg>
      <View style={{ flexDirection: 'row', gap: 8, marginTop: 4 }}>
        <View style={{ backgroundColor: bot.boss === 2 ? '#ffc93c' : '#ff5a5a', borderRadius: 14, borderWidth: 3, borderColor: K.ink, paddingHorizontal: 12, paddingVertical: 3 }}>
          <Text style={{ fontFamily: KF.title, fontSize: 16, color: bot.boss === 2 ? K.ink : '#fff' }}>{bot.boss === 2 ? 'Chefão final!' : 'Chefão!'}</Text>
        </View>
        <View style={{ backgroundColor: bot.color, borderRadius: 14, borderWidth: 3, borderColor: K.ink, paddingHorizontal: 10, paddingVertical: 3 }}><Text style={{ fontFamily: KF.semi, fontSize: 14, color: K.ink }}>nível {bot.rating}</Text></View>
      </View>
      <Animated.View style={{ transform: [{ scale: grow.interpolate({ inputRange: [0, 1], outputRange: [0.25, 1] }) }, { translateX: shake.interpolate({ inputRange: [-1, 1], outputRange: [-8, 8] }) }] }}>
        <Robot color={bot.color} size={190} look={bot.look} mood="bravo" />
      </Animated.View>
      <Text style={{ fontFamily: KF.title, fontSize: 30, color: '#fff', textAlign: 'center' }}>{bot.name}</Text>
      <Animated.View style={{ alignSelf: 'stretch', opacity: talk, transform: [{ scale: talk.interpolate({ inputRange: [0, 1], outputRange: [0.7, 1] }) }] }}>
        <View style={{ alignSelf: 'center', width: 0, height: 0, borderLeftWidth: 12, borderRightWidth: 12, borderBottomWidth: 14, borderLeftColor: 'transparent', borderRightColor: 'transparent', borderBottomColor: '#fff' }} />
        <View style={{ backgroundColor: '#fff', borderRadius: 18, borderWidth: 3, borderColor: K.ink, padding: 12 }}>
          <Text style={{ fontFamily: KF.title, fontSize: 18, lineHeight: 24, color: K.ink, textAlign: 'center' }}>{bot.taunts.start}</Text>
        </View>
      </Animated.View>
      <View style={{ alignSelf: 'stretch', flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: '#2e2750', borderRadius: 16, padding: 10 }}>
        <Faisca size={40} />
        <Text style={{ flex: 1, fontFamily: KF.semi, fontSize: 14, lineHeight: 19, color: '#e6dcff' }}>Não tenha medo! {bot.lesson}</Text>
      </View>
      {skinOfBot(bot.id) ? <PrizeTag skin={skinOfBot(bot.id)!} won={false} dark /> : null}
      <KBtn title="Aceitar o desafio!" onPress={onAccept} style={{ alignSelf: 'stretch' }} />
      {onPrep ? <KBtn small kind="white" title="Treinar antes com a Faísca" onPress={onPrep} style={{ alignSelf: 'stretch' }} /> : null}
      <KBtn small kind="white" title="Agora não" onPress={onLeave} style={{ alignSelf: 'stretch' }} />
      <Animated.View pointerEvents="none" style={{ position: 'absolute', left: 0, right: 0, top: 0, bottom: 0, backgroundColor: '#ffffff', opacity: flash }} />
    </View>
  );
}

/** Torneio sem fim: o robô que acompanha o nível da criança. */
export function TrainCard({ kid, onPlay }: { kid: Kid; onPlay: () => void }) {
  const t = kid.train ?? { level: TRAIN_START, games: 0, wins: 0, best: TRAIN_START };
  const bot = trainBot(t.level);
  return (
    <Pressable accessibilityLabel={`Torneio sem fim, nível ${t.level}`} onPress={() => { sfx('pop'); onPlay(); }}
      style={({ pressed }) => ({ borderRadius: 22, backgroundColor: K.ink, paddingBottom: pressed ? 1 : 6, marginTop: pressed ? 5 : 0 })}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: '#fff7d6', borderRadius: 20, borderWidth: 4, borderColor: '#ffc93c', padding: 10 }}>
        <View style={{ width: 80, height: 80, borderRadius: 40, backgroundColor: bot.color + '33', alignItems: 'center', justifyContent: 'center' }}><RobotArt color={bot.color} size={74} mood="feliz" /></View>
        <View style={{ flex: 1, gap: 2 }}>
          <Text style={{ fontFamily: KF.title, fontSize: 20, color: K.ink }}>Torneio sem fim</Text>
          <Text style={{ fontFamily: KF.semi, fontSize: 15, lineHeight: 20, color: K.ink }}>Sempre tem um robô do seu tamanho. Ganhou, vem um mais forte!</Text>
          <View style={{ flexDirection: 'row', gap: 6, marginTop: 2 }}>
            <View style={{ backgroundColor: K.yellow, borderRadius: 12, borderWidth: 2.5, borderColor: K.ink, paddingHorizontal: 8, paddingVertical: 2 }}><Text style={{ fontFamily: KF.title, fontSize: 14, color: K.ink }}>Nível {t.level}</Text></View>
            {t.games ? <View style={{ backgroundColor: '#ffffff', borderRadius: 12, borderWidth: 2.5, borderColor: K.ink, paddingHorizontal: 8, paddingVertical: 2 }}><Text style={{ fontFamily: KF.semi, fontSize: 14, color: K.ink }}>Recorde: {t.best}</Text></View> : null}
          </View>
        </View>
      </View>
    </Pressable>
  );
}

/** Uma partida contra um robô. A criança joga com as brancas. */
export function ArenaGame({ bot, kid, px, onWin, onEnd, onExit, onSay, onPrep, onReplay, avatar, exitLabel = 'Voltar para a Liga', free, keep, onOver }: { bot: Bot; kid: Kid; px: number; onWin: (stars: number, note: string | undefined, game: Played[]) => void; onEnd: (r: 'win' | 'loss' | 'draw', stars: number, game: Played[]) => void; /** Rever a partida que não ganhou. */ onReplay?: (game: Played[]) => void; onExit: () => void; onSay: (t: string) => void; onPrep?: () => void;
  /** Desenho no lugar do robô (o mentor, no duelo do Caminho do Mestre). */ avatar?: (mood: RobotMood, size: number) => React.ReactNode; exitLabel?: string;
  /** Modo livre: quem escolhe a jogada e a dica, as peças da criança e se a Faísca ajuda. */ free?: { move: (fen: string) => Promise<Move | null>; hint: (fen: string) => Promise<Move | null>; skin: SkinId; help: boolean };
  /** Continua a partida guardada e guarda a cada jogada (ver `saved.ts`). */ keep?: Keep;
  /** Torneio e Modo livre têm tela de fim própria: abre depois da comemoração, no lugar do `onWin` e do "Tentar de novo". */ onOver?: (r: 'win' | 'loss' | 'draw', stars: number, game: Played[], /** Motivo do empate. */ why?: string) => void }) {
  const base: RobotMood = bot.look === 'robo' ? 'feliz' : 'bravo';
  // A partida inteira, com o histórico (a repetição precisa dele). Volta de onde parou, se houver uma guardada.
  const [back] = useState(() => { const g = keep?.game; const c = g && openGame(g); return c ? { c, last: c.history({ verbose: true }).pop()!, hints: g.hints, undos: g.undos } : null; });
  const [c0] = useState(() => back?.c ?? new Chess()); const game = useRef(c0);
  const [intro, setIntro] = useState(bot.boss > 0 && !back);
  const [taunt, setTaunt] = useState(bot.taunts.start);
  const [fen, setFen] = useState(() => c0.fen());
  const [last, setLast] = useState<{ from: string; to: string } | null>(() => (back ? { from: back.last.from, to: back.last.to } : null));
  const [think, setThink] = useState(false);
  const [say, setSay] = useState<Comment>(() => {
    if (back) return { text: c0.inCheck() ? 'Seu rei está em xeque! Sua partida continua daqui.' : 'Sua partida continua daqui. É a sua vez!' };
    if (free) return { text: free.help ? 'Você joga com as brancas: faça a primeira jogada! Eu aviso se uma peça ficar em perigo.' : 'Você joga com as brancas: faça a primeira jogada!' };
    const first = kid.mentor ? mentorComment(new Chess(), kid.mentor as MentorId, bot.coach) : null;
    return first ? { ...first, text: `${bot.lesson} ${first.text}` } : { text: `${bot.lesson} Você joga com as brancas: faça a primeira jogada!` };
  });
  const [ask, setAsk] = useState(false); // a Faísca perguntou se quer voltar a jogada: o robô espera
  const [sure, setSure] = useState(false); // pediu para recomeçar: falta confirmar
  const [arrow, setArrow] = useState<{ from: string; to: string } | null>(null);
  const [over, setOver] = useState<'win' | 'loss' | 'draw' | null>(null);
  const [oops, setOops] = useState(false); const [drew, setDrew] = useState<Draw>('preso');
  const [mood, setMood] = useState<RobotMood>(base);
  const helps = useRef({ hints: back?.hints ?? 0, undos: back?.undos ?? 0 });
  const [p0] = useState(() => (back ? playedOf(c0) : [])); const played = useRef<Played[]>(p0); // jogadas da criança (com a posição antes), para voltar jogada e rever a partida
  const alive = useRef(true);
  const turn = useRef(0); // muda ao recomeçar: a jogada que o robô estava pensando não cai na partida nova
  const { later, cancel } = useLater();
  useEffect(() => () => { alive.current = false; }, []);
  const store = () => keep?.put(game.current, helps.current.hints, helps.current.undos);
  // Saiu na vez do robô (ou com a pergunta da Faísca aberta): segue daí.
  useEffect(() => { if (back && c0.turn() === 'b') judge(back.last); }, []);

  const endOf = (c: Chess) => (c.isCheckmate() ? (c.turn() === 'b' ? 'win' : 'loss') : c.isGameOver() ? 'draw' : null);
  /** De quem é o rei que ficou sem jogada. */
  const kingOf = () => (game.current.turn() === 'w' ? 'O seu rei' : `O rei ${de(bot)}`);
  const finish = (r: 'win' | 'loss' | 'draw', took = false) => {
    keep?.drop(); // some antes de pagar: a mesma partida nunca vale duas vezes
    setOver(r); setThink(false); setSure(false);
    const d = r === 'draw' ? drawReason(game.current) : null; const why = d ? drawText(d, kingOf()) : undefined; if (d) setDrew(d);
    const h = helps.current.hints + helps.current.undos; const stars = h === 0 ? 3 : h <= 3 ? 2 : 1;
    onEnd(r, r === 'win' ? stars : 0, played.current);
    if (r === 'win') {
      setMood('tonto'); setTaunt(bot.taunts.defeated); setSay({ text: `XEQUE-MATE! Você ganhou ${de(bot)}!`, tone: 'ok' }); sfx('win');
      later(() => (onOver ? onOver(r, stars, played.current) : onWin(stars, h ? 'ganhar sem dicas e sem voltar jogadas.' : undefined, played.current)), 2600 + capturePause(took));
    } else {
      setMood(r === 'loss' ? 'vitoria' : 'pensando'); setTaunt(r === 'loss' ? bot.taunts.win : 'Empatamos! Quero revanche!'); if (r === 'loss') onSay(bot.taunts.win);
      setSay({ text: r === 'loss' ? `${O(bot)} deu xeque-mate.` : `Empate! ${why ?? 'Ninguém ganhou.'}`, tone: r === 'loss' ? 'bad' : undefined });
      later(() => (onOver ? onOver(r, 0, played.current, why) : setOops(true)), 2000 + capturePause(took));
    }
  };

  const robotTurn = (took = false) => {
    setThink(true); setMood('pensando'); const mine = ++turn.current;
    // Espera um pouco para a criança ver o lance dela e o robô "pensar".
    setTimeout(async () => {
      if (!alive.current || mine !== turn.current) return;
      const c = game.current; const posFen = c.fen();
      const m = free ? await free.move(posFen) : botMove(posFen, bot.id, Math.random, bot.level ?? 1); if (!m || !alive.current || mine !== turn.current) return;
      const mv = c.move(m); store();
      sfx(mv.captured ? 'capture' : 'rival');
      setFen(c.fen()); setLast({ from: mv.from, to: mv.to }); setArrow(null);
      const r = endOf(c); if (r) { finish(r, !!mv.captured); return; }
      // A Faísca avisa o que é urgente (xeque, captura, mate); no resto, quem fala é o mestre da criança, do jeito dele.
      const fa = afterBotMove(c, mv, bot);
      const mc = kid.mentor && !fa.tone ? mentorComment(c, kid.mentor as MentorId, bot.coach) : null;
      setSay(mc ?? fa); if (mc?.arrow) setArrow(mc.arrow); setMood(mv.captured ? 'vitoria' : base); if (mv.captured) setTaunt(bot.taunts.capture); setThink(false);
      // Robô de mestre jogando a abertura de verdade do mestre: ele conta qual é.
      const bk = (m as Move & { book?: string }).book; const who = mentorById(bot.id);
      if (bk && who) setTaunt(`${free ? '' : 'Bip! '}${bk[0].toUpperCase() + bk.slice(1)}: abertura ${daDo(who)}!`);
      else if (free && !mv.captured) setTaunt(bot.taunts.start);
      if (bot.coach && !c.inCheck() && timesHere(c) === 2) setSay({ text: 'As peças já estiveram assim antes! Se acontecer três vezes, dá empate. Que tal uma jogada nova?' });
    }, 650 + capturePause(took));
  };

  const onMove = (m: { from: string; to: string; promotion?: string }) => {
    if (think || over || ask) return;
    const c = game.current; let mv: Move;
    try { mv = c.move(m); } catch { return; }
    played.current.push({ pre: mv.before, san: mv.san }); store();
    sfx(mv.captured ? 'capture' : 'move'); setFen(c.fen()); setLast({ from: mv.from, to: mv.to }); setArrow(null); setSure(false);
    judge(mv);
  };
  /** Depois da jogada da criança: a Faísca comenta (e às vezes pergunta), a partida acaba ou o robô joga. */
  const judge = (mv: Move) => {
    const c = game.current;
    const r = endOf(c); const slip = r === 'draw' && bot.coach ? drawSlip(c) : null;
    // Empate sem querer: com a ajuda da Faísca, dá para voltar antes de a partida acabar.
    if (slip) { setSay({ text: `Assim dá empate! ${drawText(slip, kingOf()).replace(' Dá empate.', '')} Quer voltar a jogada?`, tone: 'bad' }); setAsk(true); setMood('pensando'); return; }
    if (r) { finish(r, !!mv.captured); return; }
    const cm: Comment = free && !free.help ? { text: '' } : afterKidMove(mv.before, mv, bot);
    setSay(cm); if (cm.arrow) setArrow(cm.arrow);
    setMood(c.inCheck() ? 'perigo' : mv.captured ? 'triste' : base);
    if (c.inCheck()) setTaunt(bot.taunts.check); else if (mv.captured) setTaunt(bot.taunts.lost);
    if (cm.undo) { setAsk(true); setMood(base); return; }
    robotTurn(!!mv.captured);
  };

  const undo = () => {
    // Volta para a posição antes do último lance da criança.
    if (think || over) return;
    if (!played.current.pop()) return;
    stopSpeak();
    const c = game.current; do c.undo(); while (c.turn() !== 'w');
    setFen(c.fen()); setAsk(false); setSure(false);
    helps.current.undos++; store(); setLast(null); setArrow(null); setMood(base); sfx('whoosh');
    setSay({ text: 'Jogada desfeita. Olhe com calma: o que o adversário pode capturar?' });
  };
  const goOn = () => { if (!ask) return; stopSpeak(); setAsk(false); setArrow(null); if (game.current.isGameOver()) { finish('draw'); return; } setSay({ text: `${O(bot)} está pensando…` }); robotTurn(); };

  const hint = () => {
    if (think || over || ask) return;
    helps.current.hints++; store(); stopSpeak(); sfx('magic');
    setSay({ text: 'A Faísca está olhando o tabuleiro…' });
    const mine = turn.current;
    setTimeout(async () => {
      if (!alive.current) return;
      const m = free ? await free.hint(fen) : bestMove(fen); if (!m || !alive.current || mine !== turn.current) return;
      setArrow({ from: m.from, to: m.to });
      const c = new Chess(fen); c.move(m);
      const why = c.isCheckmate() ? ' É xeque-mate!' : m.captured ? ` Você captura ${pieceName(m.captured)} (${VALUE[m.captured]}).` : c.inCheck() ? ' É xeque!' : '';
      setSay({ text: `Que tal ${pieceName(m.piece)} para ${m.to}?${why}`, tone: 'ok' });
    }, 60);
  };

  const restart = () => {
    // Depois da 2ª jogada, um toque só não apaga a partida: os botões viram a pergunta.
    if (!over && !sure && played.current.length >= 2) { setSure(true); setSay({ text: 'Quer começar de novo? Esta partida vai sumir.' }); return; }
    turn.current++; stopSpeak(); cancel(); keep?.drop(); game.current = new Chess(); setSure(false);
    setFen(game.current.fen()); setLast(null); setArrow(null); setOver(null); setOops(false); setAsk(false); setThink(false); setMood(base); setTaunt(bot.taunts.start);
    helps.current = { hints: 0, undos: 0 }; played.current = [];
    setSay({ text: 'Nova partida! Você começa.' });
  };

  // Quem não lê ouve o cartão da Faísca ou do mestre (não a provocação do robô); o aviso com pergunta fura a fila.
  const quiet = !ask && !sure && free?.help === false && !over && !/^(Seu rei|Sua partida)/.test(say.text) && played.current.length > 0;
  useFala(intro || quiet || say.text.endsWith('…') ? '' : say.text, ask || sure);
  const pts = points(fen);
  if (intro) return <BossIntro bot={bot} onSay={onSay} onLeave={onExit} onPrep={PREP[bot.id] && !(kid.prep?.[bot.id]) ? onPrep : undefined} onAccept={() => { sfx('pop'); setIntro(false); }} />;
  const sayCard = (
    <KCard style={{ flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 10, backgroundColor: say.tone === 'bad' ? '#fff1ef' : say.tone === 'ok' ? '#effbf1' : K.card }}>
      {say.by ? <MentorArt id={say.by as MentorId} size={48} mood={say.tone === 'bad' ? 'pensando' : 'animado'} /> : <Faisca size={44} />}
      <Text style={{ flex: 1, fontFamily: KF.semi, fontSize: 16, lineHeight: 22, color: K.ink }}>{say.text}</Text>
    </KCard>
  );
  return (
    <View style={{ gap: 10 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
        <View style={{ width: 60, height: 60, borderRadius: 30, backgroundColor: bot.boss ? '#2b2547' : bot.color + '33', alignItems: 'center', justifyContent: 'center' }}>{avatar ? avatar(mood, 56) : <Robot color={bot.color} size={56} look={bot.look} mood={mood} />}</View>
        <View style={{ flex: 1, gap: 3 }}>
          <Text style={{ fontFamily: KF.title, fontSize: 17, color: K.ink }} numberOfLines={1}>{free ? `${bot.name} · ${bot.rating}` : bot.name}</Text>
          <View style={{ alignSelf: 'flex-start', backgroundColor: K.card, borderRadius: 12, borderWidth: 2, borderColor: K.ink, paddingHorizontal: 8, paddingVertical: 3 }}>
            <Text style={{ fontFamily: KF.semi, fontSize: 14, lineHeight: 18, color: K.ink }}>{think ? (free ? 'Pensando…' : 'Hmm… deixa eu pensar…') : taunt}</Text>
          </View>
        </View>
        <View style={{ alignItems: 'flex-end', gap: 4 }}>
          <Score label="Você" n={pts.kid} />
          <Score label={bot.short} n={pts.bot} />
        </View>
      </View>
      {/* O adversário joga com o tabuleiro e as peças dele; a criança, com as que escolheu. */}
      <SkinCtx.Provider value={{ w: free?.skin ?? kidSkin(kid).id, b: skinOfBot(bot.id)?.id ?? 'turma', board: (free ? null : skinOfBot(bot.id)?.id) ?? kidBoard(kid, free?.skin), gold: goldToday(kid) }}>
      <KidChess rival="b">
        <Frame color={over === 'win' ? K.ok : bot.color} own={over !== 'win'}>
          <Board fx fen={fen} size={px} coords last={last} movable={think || over || ask ? null : 'w'} onMove={onMove} arrows={arrow ? [{ ...arrow, color: say.tone === 'bad' ? 'rgba(255,90,90,0.85)' : 'rgba(47,174,108,0.9)', kind: say.undo ? 'perigo' : 'dica' }] : []} />
        </Frame>
      </KidChess>
      </SkinCtx.Provider>
      {/* Os botões ficam colados no tabuleiro, sempre à vista; na pergunta da Faísca, a fala vem antes. */}
      {ask || sure ? sayCard : null}
      {ask ? (
        <View style={{ flexDirection: 'row', gap: 10 }}>
          <KBtn small title="Voltar jogada" onPress={undo} style={{ flex: 1 }} />
          <KBtn small kind="white" title="Seguir assim" onPress={goOn} style={{ flex: 1 }} />
        </View>
      ) : sure ? (
        // "Continuar" fica onde estava o "Recomeçar": dois toques sem querer não apagam nada.
        <View style={{ flexDirection: 'row', gap: 10 }}>
          <KBtn small tight kind="white" title="Começar de novo" onPress={restart} style={{ flex: 1 }} />
          <KBtn small tight title="Continuar jogando" onPress={() => { setSure(false); setSay({ text: 'Sua partida continua!' }); }} style={{ flex: 1.1 }} />
        </View>
      ) : (
        <View style={{ flexDirection: 'row', gap: 8 }}>
          {!over && free?.help !== false ? <KBtn small tight kind="white" title="Dica" onPress={hint} style={{ flex: 0.8 }} /> : null}
          {!over && bot.coach ? <KBtn small tight kind="white" title="Voltar jogada" onPress={undo} style={{ flex: 1.4 }} /> : null}
          <KBtn small tight kind={over ? 'yellow' : 'white'} title={over ? 'Jogar de novo' : 'Recomeçar'} onPress={restart} style={{ flex: 1.1 }} />
        </View>
      )}
      {/* Sem ajuda, a Faísca só fala do xeque e do fim da partida. */}
      {ask || sure || (free?.help === false && !over && !/^(Seu rei|Sua partida)/.test(say.text) && played.current.length) ? null : sayCard}
      {over && over !== 'win' ? <KBtn small kind="white" title={exitLabel} onPress={onExit} /> : null}
      {oops ? <TryAgain who={kid.avatar} draw={over === 'draw'} title={over === 'draw' ? 'Empatou: ninguém ganhou.' : `${O(bot)} ganhou dessa vez.`} tip={over === 'draw' ? `${drawText(drew, kingOf())} ${DRAW_TIP[drew]}` : bot.tip} onRetry={restart} onLook={() => setOops(false)} onReplay={onReplay && played.current.length > 3 ? () => onReplay(played.current) : undefined} /> : null}
    </View>
  );
}

const Score = ({ label, n }: { label: string; n: number }) => (
  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: K.card, borderRadius: 12, borderWidth: 2, borderColor: K.ink, paddingHorizontal: 8, paddingVertical: 2 }}>
    <Text style={{ fontFamily: KF.semi, fontSize: 14, color: K.mute }}>{label}</Text>
    <Text style={{ fontFamily: KF.title, fontSize: 15, color: K.ink }}>{n}</Text>
  </View>
);
