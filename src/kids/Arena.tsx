// Liga dos Robôs: partidas de verdade contra robôs que ficam mais fortes aos poucos, com a Faísca
// comentando cada lance (peça sem proteção, xeque-mate escondido, captura boa) e o valor das peças.
import { Chess, Move } from 'chess.js';
import React, { useEffect, useRef, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import Board from '../components/Board';
import { ThemeCtx } from '../theme';
import { afterBotMove, afterKidMove, bestMove, Bot, botMove, BotId, BOTS, Comment, pieceName, points, VALUE } from './arena';
import { Faisca } from './Faisca';
import { kidTheme } from './Levels';
import type { Kid } from './profiles';
import { TryAgain } from './Result';
import { Robot, RobotArt, RobotMood } from './Robot';
import { sfx } from './sfx';
import { K, KBtn, KCard, KF, KidPiece, Lock, Star } from './ui';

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

/** Lista dos robôs da Liga. */
export function ArenaList({ kid, onPlay }: { kid: Kid; onPlay: (id: BotId) => void }) {
  return (
    <View style={{ gap: 12 }}>
      <View style={{ alignItems: 'center', gap: 4 }}>
        <View style={{ flexDirection: 'row', gap: 4 }}>{BOTS.slice(0, 3).map(b => <RobotArt key={b.id} color={b.color} size={58} mood="feliz" />)}</View>
        <Text style={{ fontFamily: KF.title, fontSize: 28, color: K.ink }}>Liga dos Robôs</Text>
        <Text style={{ fontFamily: KF.semi, fontSize: 16, lineHeight: 22, color: K.ink, textAlign: 'center' }}>Partidas de verdade! Cada robô é um pouco mais forte. Ganhe de um para enfrentar o próximo.</Text>
      </View>
      {BOTS.map((b, i) => {
        const open = botOpen(kid, i); const rec = kid.arena?.[b.id];
        return (
          <Pressable key={b.id} accessibilityLabel={`${b.name}, nível ${b.rating}`} disabled={!open} onPress={() => { sfx('pop'); onPlay(b.id); }}
            style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: open ? K.card : '#eef3f8', borderRadius: 20, borderWidth: 3, borderColor: open ? K.ink : '#9fb0c4', padding: 10, transform: [{ translateY: pressed ? 2 : 0 }] })}>
            <View style={{ width: 74, height: 74, borderRadius: 37, backgroundColor: open ? b.color + '33' : '#dbe5ef', alignItems: 'center', justifyContent: 'center' }}>
              {open ? <RobotArt color={b.color} size={66} mood={rec?.wins ? 'tonto' : 'feliz'} /> : <Lock size={26} color="#9fb0c4" />}
            </View>
            <View style={{ flex: 1, gap: 2 }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                <Text style={{ fontFamily: KF.title, fontSize: 20, color: open ? K.ink : K.mute }}>{b.name}</Text>
                <View style={{ backgroundColor: open ? b.color : '#c9d6e3', borderRadius: 10, borderWidth: 2, borderColor: K.ink, paddingHorizontal: 7, paddingVertical: 1 }}><Text style={{ fontFamily: KF.semi, fontSize: 12, color: K.ink }}>nível {b.rating}</Text></View>
              </View>
              <Text style={{ fontFamily: KF.med, fontSize: 14, lineHeight: 19, color: open ? K.ink : K.mute }}>{open ? b.style : `Ganhe do ${BOTS[i - 1].name} para abrir.`}</Text>
              {rec?.wins ? <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}><View style={{ flexDirection: 'row' }}>{[0, 1, 2].map(s => <Star key={s} size={16} on={s < rec.stars} />)}</View><Text style={{ fontFamily: KF.semi, fontSize: 13, color: K.mute }}>{rec.wins} {rec.wins === 1 ? 'vitória' : 'vitórias'}</Text></View> : null}
            </View>
          </Pressable>
        );
      })}
      <PieceValues />
    </View>
  );
}

/** Uma partida contra um robô. A criança joga com as brancas. */
export function ArenaGame({ bot, kid, px, onWin, onEnd, onExit }: { bot: Bot; kid: Kid; px: number; onWin: (stars: number, note?: string) => void; onEnd: (r: 'win' | 'loss' | 'draw', stars: number) => void; onExit: () => void }) {
  const [fen, setFen] = useState(new Chess().fen());
  const [last, setLast] = useState<{ from: string; to: string } | null>(null);
  const [think, setThink] = useState(false);
  const [say, setSay] = useState<Comment>({ text: `${bot.lesson} Você joga com as brancas: faça o primeiro lance!` });
  const [ask, setAsk] = useState<{ pre: string; post: string } | null>(null);
  const [arrow, setArrow] = useState<{ from: string; to: string } | null>(null);
  const [over, setOver] = useState<'win' | 'loss' | 'draw' | null>(null);
  const [oops, setOops] = useState(false);
  const [mood, setMood] = useState<RobotMood>('feliz');
  const helps = useRef({ hints: 0, undos: 0 });
  const turns = useRef<string[]>([]); // posições na vez da criança, para voltar lance
  const alive = useRef(true);
  useEffect(() => () => { alive.current = false; }, []);

  const endOf = (c: Chess) => (c.isCheckmate() ? (c.turn() === 'b' ? 'win' : 'loss') : c.isGameOver() ? 'draw' : null);
  const finish = (r: 'win' | 'loss' | 'draw') => {
    setOver(r); setThink(false);
    const h = helps.current.hints + helps.current.undos; const stars = h === 0 ? 3 : h <= 3 ? 2 : 1;
    onEnd(r, r === 'win' ? stars : 0);
    if (r === 'win') {
      setMood('tonto'); setSay({ text: `XEQUE-MATE! Você ganhou do ${bot.name}!`, tone: 'ok' }); sfx('win');
      setTimeout(() => alive.current && onWin(stars, h ? 'ganhar sem dicas e sem voltar lances.' : undefined), 1800);
    } else {
      setMood(r === 'loss' ? 'vitoria' : 'pensando');
      setSay({ text: r === 'loss' ? `O ${bot.name} deu xeque-mate.` : 'Empate! Ninguém ganhou.', tone: 'bad' });
      setTimeout(() => alive.current && setOops(true), 900);
    }
  };

  const robotTurn = (posFen: string) => {
    setThink(true); setMood('pensando');
    // Espera um pouco para a criança ver o lance dela e o robô "pensar".
    setTimeout(() => {
      if (!alive.current) return;
      const c = new Chess(posFen);
      const m = botMove(posFen, bot.id); if (!m) return;
      const mv = c.move(m);
      sfx(mv.captured ? 'capture' : 'move');
      setFen(c.fen()); setLast({ from: mv.from, to: mv.to }); setArrow(null);
      const r = endOf(c); if (r) { finish(r); return; }
      setSay(afterBotMove(c, mv, bot)); setMood('feliz'); setThink(false);
    }, 650);
  };

  const onMove = (m: { from: string; to: string; promotion?: string }) => {
    if (think || over || ask) return;
    const c = new Chess(fen); let mv: Move;
    try { mv = c.move(m); } catch { return; }
    const pre = fen; const post = c.fen();
    turns.current.push(pre);
    sfx(mv.captured ? 'capture' : 'move'); setFen(post); setLast({ from: mv.from, to: mv.to }); setArrow(null);
    const r = endOf(c); if (r) { finish(r); return; }
    const cm = afterKidMove(pre, mv, bot);
    setSay(cm); if (cm.arrow) setArrow(cm.arrow);
    setMood(c.inCheck() ? 'perigo' : mv.captured ? 'triste' : 'feliz');
    if (cm.undo) { setAsk({ pre, post }); setMood('feliz'); return; }
    robotTurn(post);
  };

  const undo = () => {
    // Volta para a posição antes do último lance da criança.
    if (think || over) return;
    const prev = turns.current.pop(); if (!prev) return;
    setFen(prev); setAsk(null);
    helps.current.undos++; setLast(null); setArrow(null); setMood('feliz'); sfx('whoosh');
    setSay({ text: 'Lance desfeito. Olhe com calma: o que o robô pode capturar?' });
  };
  const goOn = () => { if (!ask) return; const p = ask.post; setAsk(null); setArrow(null); setSay({ text: `O ${bot.name} está pensando…` }); robotTurn(p); };

  const hint = () => {
    if (think || over || ask) return;
    helps.current.hints++; sfx('magic');
    setSay({ text: 'A Faísca está olhando o tabuleiro…' });
    setTimeout(() => {
      if (!alive.current) return;
      const m = bestMove(fen); if (!m) return;
      setArrow({ from: m.from, to: m.to });
      const c = new Chess(fen); c.move(m);
      const why = c.isCheckmate() ? ' É xeque-mate!' : m.captured ? ` Você captura ${pieceName(m.captured)} (${VALUE[m.captured]}).` : c.inCheck() ? ' É xeque!' : '';
      setSay({ text: `Que tal ${pieceName(m.piece)} para ${m.to}?${why}`, tone: 'ok' });
    }, 60);
  };

  const restart = () => {
    setFen(new Chess().fen()); setLast(null); setArrow(null); setOver(null); setOops(false); setAsk(null); setThink(false); setMood('feliz');
    helps.current = { hints: 0, undos: 0 }; turns.current = [];
    setSay({ text: 'Nova partida! Você começa.' });
  };

  const pts = points(fen);
  return (
    <View style={{ gap: 12 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
        <Robot color={bot.color} size={68} mood={mood} />
        <View style={{ flex: 1 }}>
          <Text style={{ fontFamily: KF.title, fontSize: 20, color: K.ink }}>{bot.name} <Text style={{ fontFamily: KF.semi, fontSize: 14, color: K.mute }}>nível {bot.rating}</Text></Text>
          <Text style={{ fontFamily: KF.semi, fontSize: 14, color: K.ink }}>{think ? 'Pensando…' : over ? (over === 'win' ? 'Ops, perdi!' : over === 'loss' ? 'Ganhei! Bip-bop!' : 'Empatamos.') : 'Sua vez!'}</Text>
        </View>
        <View style={{ alignItems: 'flex-end', gap: 4 }}>
          <Score label="Você" n={pts.kid} />
          <Score label={bot.name} n={pts.bot} />
        </View>
      </View>
      <ThemeCtx.Provider value={kidTheme}>
        <View style={{ alignSelf: 'center', borderRadius: 14, overflow: 'hidden', borderWidth: 6, borderColor: over === 'win' ? K.ok : bot.color }}>
          <Board fx fen={fen} size={px} coords last={last} movable={think || over || ask ? null : 'w'} onMove={onMove} arrows={arrow ? [{ ...arrow, color: say.tone === 'bad' ? 'rgba(255,90,90,0.85)' : 'rgba(47,174,108,0.9)' }] : []} />
        </View>
      </ThemeCtx.Provider>
      <KCard style={{ flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 10, backgroundColor: say.tone === 'bad' ? '#fff1ef' : say.tone === 'ok' ? '#effbf1' : K.card }}>
        <Faisca size={44} />
        <Text style={{ flex: 1, fontFamily: KF.semi, fontSize: 16, lineHeight: 22, color: K.ink }}>{say.text}</Text>
      </KCard>
      {ask ? (
        <View style={{ flexDirection: 'row', gap: 10 }}>
          <KBtn small title="Voltar lance" onPress={undo} style={{ flex: 1 }} />
          <KBtn small kind="white" title="Seguir assim" onPress={goOn} style={{ flex: 1 }} />
        </View>
      ) : (
        <View style={{ flexDirection: 'row', gap: 8 }}>
          {!over ? <KBtn small kind="white" title="Dica" onPress={hint} style={{ flex: 1 }} /> : null}
          {!over && bot.coach ? <KBtn small kind="white" title="Voltar lance" onPress={undo} style={{ flex: 1 }} /> : null}
          <KBtn small kind={over ? 'yellow' : 'white'} title={over ? 'Jogar de novo' : 'Recomeçar'} onPress={restart} style={{ flex: 1 }} />
        </View>
      )}
      {over && over !== 'win' ? <KBtn small kind="white" title="Voltar para a Liga" onPress={onExit} /> : null}
      {oops ? <TryAgain who={kid.avatar} draw={over === 'draw'} title={over === 'draw' ? 'Empatou: ninguém ganhou.' : `O ${bot.name} ganhou dessa vez.`} tip={over === 'draw' ? 'quando estiver ganhando, procure o xeque-mate e não deixe o rei do robô sem lances.' : bot.tip} onRetry={restart} onLook={() => setOops(false)} /> : null}
    </View>
  );
}

const Score = ({ label, n }: { label: string; n: number }) => (
  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: K.card, borderRadius: 12, borderWidth: 2, borderColor: K.ink, paddingHorizontal: 8, paddingVertical: 2 }}>
    <Text style={{ fontFamily: KF.semi, fontSize: 12, color: K.mute }}>{label}</Text>
    <Text style={{ fontFamily: KF.title, fontSize: 15, color: K.ink }}>{n}</Text>
  </View>
);
