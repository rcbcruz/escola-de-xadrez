// Modo livre: escolher quem enfrentar, o rating e as peças, jogar e, se quiser, ver a análise. Sem moedas, prêmio nem nível.
import React, { useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { Chess } from 'chess.js';
import { countEvent } from '../../analytics';
import { evaluate, within } from '../../chess/engine';
import { bestMove, Bot, O, o } from '../arena';
import { ArenaGame } from '../Arena';
import { chooseLine, ENGINE, FOES, FREE_LINES, freeBot, FreePick, jsMove, lastPick, Rating, ratingName, RATINGS } from '../free';
import { Faisca } from '../Faisca';
import { MentorArt, MentorMood } from '../Mentor';
import { mentorById } from '../mentors';
import { Party } from '../Party';
import { SkinRow } from '../Pieces';
import { Victory } from '../Result';
import { RobotArt, RobotMood } from '../Robot';
import { sfx } from '../sfx';
import { boardLook, hasSkin, kidBoard, skinById, SKINS } from '../skins';
import { K, KBtn, KCard, KF, KidPiece } from '../ui';
import { useSaved } from '../saved';
import { ContinueCard } from './ContinueCard';
import { Page, useKidApp } from './ctx';
import type { KView } from './views';

const MOOD: Record<RobotMood, MentorMood> = { feliz: 'feliz', bravo: 'feliz', pensando: 'pensando', triste: 'triste', tonto: 'tonto', vitoria: 'vitoria', perigo: 'triste', amigo: 'animado' };
/** A cara do adversário: a caricatura do mestre ou o robô. */
export function FoeArt({ bot, size, mood = 'feliz' }: { bot: Bot; size: number; mood?: RobotMood }) {
  const m = mentorById(bot.id);
  return m ? <MentorArt id={m.id} size={size} mood={MOOD[mood]} /> : <RobotArt color={bot.color} size={size} look={bot.look} mood={mood} />;
}

export function FreeScreen() {
  const { kid, save, go, W } = useKidApp(); const [p, setP] = useState<FreePick>(() => lastPick(kid));
  const bot = freeBot(p); const skin = skinById(p.skin); const i = RATINGS.indexOf(p.rating as Rating); const w = Math.min(W, 520) - 32;
  const set = (x: Partial<FreePick>) => { sfx('pop'); setP(q => ({ ...q, ...x })); };
  const title = (t: string, note?: string) => (
    <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 8 }}>
      <Text style={{ fontFamily: KF.title, fontSize: 18, color: K.ink }}>{t}</Text>
      {note ? <Text numberOfLines={1} style={{ flex: 1, fontFamily: KF.semi, fontSize: 15, color: K.mute, textAlign: 'right' }}>{note}</Text> : null}
    </View>
  );
  const step = (d: 1 | -1) => {
    const r = RATINGS[i + d];
    return (
      <Pressable accessibilityLabel={d > 0 ? 'Rating maior' : 'Rating menor'} disabled={r === undefined} onPress={() => set({ rating: r })}
        style={{ width: 48, height: 48, borderRadius: 24, borderWidth: 3, borderColor: r === undefined ? '#9fb0c4' : K.ink, backgroundColor: '#ffffff', alignItems: 'center', justifyContent: 'center' }}>
        <Text style={{ fontFamily: KF.title, fontSize: 28, lineHeight: 32, color: r === undefined ? '#9fb0c4' : K.ink }}>{d > 0 ? '+' : '–'}</Text>
      </Pressable>
    );
  };
  return (
    <Page footer={<KBtn title={`Jogar contra ${bot.short}!`} onPress={() => { save(k => ({ ...k, free: { ...(k.free ?? {}), ...p } })); go({ k: 'freeGame', pick: p, run: Date.now() }); }} />}>
      <View style={{ gap: 12, alignSelf: 'center', width: '100%', maxWidth: 520 }}>
        <ContinueCard kinds={['livre']} />
        <KCard style={{ gap: 8, paddingVertical: 12 }}>
          {title('Contra quem?', mentorById(p.foe)?.motto)}
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', rowGap: 8 }}>
            {FOES.map(id => {
              const b = freeBot({ ...p, foe: id }); const on = id === p.foe; const beat = kid.free?.beat?.[id];
              return (
                <Pressable key={id} accessibilityLabel={`Jogar contra ${b.short}`} accessibilityState={{ selected: on }} onPress={() => set({ foe: id })} style={{ width: '20%', alignItems: 'center', gap: 2 }}>
                  <View style={{ width: 58, height: 58, borderRadius: 29, borderWidth: on ? 5 : 3, borderColor: on ? K.yellow : K.ink, backgroundColor: on ? '#fff4c2' : '#ffffff', alignItems: 'center', justifyContent: 'center' }}><FoeArt bot={b} size={46} mood={on ? 'amigo' : 'feliz'} /></View>
                  <Text numberOfLines={1} style={{ fontFamily: on ? KF.title : KF.semi, fontSize: w < 340 ? 13 : 14, color: K.ink }}>{b.short}</Text>
                  {beat ? <Text accessibilityLabel={`Você já venceu no rating ${beat}`} style={{ fontFamily: KF.semi, fontSize: 13, color: '#1d7a49' }}>✓ {beat}</Text> : null}
                </Pressable>
              );
            })}
          </View>
        </KCard>
        <KCard style={{ gap: 8, paddingVertical: 12 }}>
          {title('Rating', ratingName(p.rating))}
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
            {step(-1)}
            <View style={{ flex: 1, alignItems: 'center', gap: 4 }}>
              <Text style={{ fontFamily: KF.title, fontSize: 32, lineHeight: 36, color: K.ink }}>{p.rating}</Text>
              <View style={{ flexDirection: 'row', alignItems: 'flex-end', alignSelf: 'stretch', height: 30 }}>
                {RATINGS.map((r, n) => (
                  <Pressable key={r} accessibilityLabel={`Rating ${r}`} onPress={() => set({ rating: r })} style={{ flex: 1, height: 30, paddingHorizontal: 2, justifyContent: 'flex-end' }}>
                    <View style={{ height: 8 + n * 2.4, borderRadius: 5, borderWidth: 2, borderColor: K.ink, backgroundColor: n <= i ? K.yellow : '#ffffff' }} />
                  </Pressable>
                ))}
              </View>
            </View>
            {step(1)}
          </View>
        </KCard>
        <KCard style={{ gap: 8, paddingVertical: 12 }}>
          {title('Suas peças', skin.name)}
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentOffset={{ x: Math.max(0, SKINS.indexOf(skin) * 72 - w / 2 + 50), y: 0 }} contentContainerStyle={{ gap: 8, paddingBottom: 2 }}>
            {SKINS.map(s => {
              const on = s.id === p.skin;
              return (
                <Pressable key={s.id} accessibilityLabel={`Peças ${s.name}`} accessibilityState={{ selected: on }} onPress={() => set({ skin: s.id })}
                  style={{ width: 64, height: 64, borderRadius: 16, borderWidth: on ? 5 : 3, borderColor: on ? K.yellow : K.ink, backgroundColor: on ? s.board.light : '#ffffff', alignItems: 'center', justifyContent: 'center' }}>
                  <KidPiece kind="n" size={48} skin={s.id} still />
                </Pressable>
              );
            })}
          </ScrollView>
          <SkinRow skin={skin} look={boardLook(kidBoard(kid, skin.id))} size={Math.min(52, Math.floor((w - 40) / 6))} still board />
          {hasSkin(kid, skin.id) ? null : <Text style={{ fontFamily: KF.semi, fontSize: 14, lineHeight: 19, color: K.mute, textAlign: 'center' }}>Emprestadas para o Modo livre. Para usar em todo lugar, ganhe ou compre este conjunto.</Text>}
        </KCard>
        <Pressable accessibilityRole="switch" accessibilityState={{ checked: p.help }} accessibilityLabel="Ajuda da Faísca" onPress={() => set({ help: !p.help })}>
          <KCard style={{ flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 10, backgroundColor: p.help ? '#effbf1' : K.card }}>
            <Faisca size={40} />
            <View style={{ flex: 1 }}>
              <Text style={{ fontFamily: KF.title, fontSize: 17, color: K.ink }}>Ajuda da Faísca: {p.help ? 'ligada' : 'desligada'}</Text>
              <Text style={{ fontFamily: KF.semi, fontSize: 14, lineHeight: 18, color: K.mute }}>{p.help ? 'Dica, aviso de perigo e voltar jogada.' : 'Só você e o tabuleiro.'}</Text>
            </View>
            <View style={{ width: 52, height: 30, borderRadius: 15, borderWidth: 3, borderColor: K.ink, backgroundColor: p.help ? K.ok : '#dfe7f0', padding: 2, alignItems: p.help ? 'flex-end' : 'flex-start' }}><View style={{ width: 20, height: 20, borderRadius: 10, backgroundColor: '#ffffff', borderWidth: 2, borderColor: K.ink }} /></View>
          </KCard>
        </Pressable>
      </View>
    </Page>
  );
}

/** A jogada do adversário: motor nos ratings altos, robô em JS nos baixos (e de reserva). */
async function foeMove(fen: string, p: FreePick) {
  const cfg = ENGINE[p.rating as Rating];
  if (cfg) { const r = await within(evaluate(fen, cfg.depth, FREE_LINES, 20, true), 7000); const m = r?.lines.length ? chooseLine(fen, p.foe, r.lines, cfg) : null; if (m) return m; }
  return jsMove(fen, p.foe, p.rating);
}
async function hintMove(fen: string) {
  const r = await within(evaluate(fen, 12, 1, 20, true), 6000);
  if (r?.best) { try { return new Chess(fen).move({ from: r.best.slice(0, 2), to: r.best.slice(2, 4), promotion: r.best[4] }); } catch {} }
  return bestMove(fen);
}

export function FreeGameScreen({ v }: { v: Extract<KView, { k: 'freeGame' }> }) {
  const { kid, save, go, say, px } = useKidApp(); const p = v.pick; const bot = freeBot(p); const saved = useSaved(kid.id);
  return (
    <Page>
      <ArenaGame bot={bot} kid={kid} px={px} onSay={say} onWin={() => {}} onExit={() => go({ k: 'free' })} exitLabel="Mudar a partida" keep={saved.keep({ kind: 'livre', foe: p.foe, pick: p }, !v.resume)}
        avatar={mentorById(p.foe) ? (mood, size) => <FoeArt bot={bot} size={size} mood={mood} /> : undefined}
        free={{ move: fen => foeMove(fen, p), hint: hintMove, skin: p.skin, help: p.help }}
        onOver={(r, stars, game, why) => go({ k: 'freeEnd', pick: p, r, stars, game: [...game], why })}
        onEnd={r => {
          countEvent(`xequinho/livre/${r}`);
          save(k => { const f = k.free ?? {}; const beat = f.beat ?? {}; return { ...k, free: { ...f, ...p, games: (f.games ?? 0) + 1, beat: r === 'win' ? { ...beat, [p.foe]: Math.max(beat[p.foe] ?? 0, p.rating) } : beat } }; });
        }} />
    </Page>
  );
}

export function FreeEndScreen({ v }: { v: Extract<KView, { k: 'freeEnd' }> }) {
  const { kid, go, say } = useKidApp(); const p = v.pick; const bot = freeBot(p); const up = RATINGS[RATINGS.indexOf(p.rating as Rating) + 1];
  return (<>
    <Page footer={
      <View style={{ gap: 8 }}>
        <KBtn title="Revanche" onPress={() => go({ k: 'freeGame', pick: p, run: Date.now() })} />
        <View style={{ flexDirection: 'row', gap: 8 }}>
          {v.game.length > 1 ? <KBtn small tight kind="white" title="Ver a análise" onPress={() => go({ k: 'analysis', game: v.game, pick: p, back: v })} style={{ flex: 1 }} /> : null}
          <KBtn small tight kind="white" title="Mudar a partida" onPress={() => go({ k: 'free' })} style={{ flex: 1.15 }} />
        </View>
      </View>
    }>
      <View style={{ gap: 14 }}>
        {v.r === 'win' ? <Victory hero={kid.avatar} avatar={kid.avatar} color={bot.color} stars={v.stars} onSay={say} partner={<FoeArt bot={bot} size={92} mood="tonto" />} /> : (
          <KCard style={{ alignItems: 'center', gap: 10, paddingVertical: 20, marginTop: 10 }}>
            <View style={{ flexDirection: 'row', alignItems: 'flex-end', gap: 6 }}><KidPiece kind={kid.avatar} size={104} mood="animado" skin={p.skin} /><FoeArt bot={bot} size={92} mood={v.r === 'loss' ? 'vitoria' : 'feliz'} /></View>
            <Text style={{ fontFamily: KF.title, fontSize: 24, color: K.ink, textAlign: 'center' }}>{v.r === 'draw' ? 'Empate!' : `${O(bot)} venceu esta.`}</Text>
            <Text style={{ fontFamily: KF.semi, fontSize: 17, lineHeight: 23, color: K.ink, textAlign: 'center' }}>{v.r === 'draw' ? v.why ?? 'Partida equilibrada até o fim.' : 'Valeu a partida! Aqui perder não tira nada.'}</Text>
          </KCard>
        )}
        <KCard style={{ alignItems: 'center', gap: 4, paddingVertical: 12 }}>
          <Text style={{ fontFamily: KF.title, fontSize: 18, color: K.ink, textAlign: 'center' }}>{v.r === 'win' ? `Você venceu ${o(bot)} no rating ${p.rating}!` : `Rating ${p.rating}: ${ratingName(p.rating)}`}</Text>
          {v.r === 'win' && up ? <Text style={{ fontFamily: KF.semi, fontSize: 15, color: K.mute, textAlign: 'center' }}>Quer mais difícil? O próximo é {up}.</Text> : null}
        </KCard>
      </View>
    </Page>
    {v.r === 'win' ? <Party level={2} colors={[bot.color, ...skinById(p.skin).burst.slice(0, 3)]} /> : null}
  </>);
}
