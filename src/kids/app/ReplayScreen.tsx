// Rever a partida: a melhor jogada da criança acontece de novo no tabuleiro e, depois, uma ou duas posições da própria partida
// para tentar outra vez. Quem fala é o mestre dela (ou a Faísca).
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Text, View } from 'react-native';
import { Chess } from 'chess.js';
import Board from '../../components/Board';
import { Faisca } from '../Faisca';
import { Frame, KidChess, MoveGame } from '../Levels';
import { MentorArt } from '../Mentor';
import { kidStage } from '../MentorScreens';
import { countToday } from '../profiles';
import { Best, Played, Replay, replaySteps } from '../replay';
import { sfx } from '../sfx';
import { coinsOf, goldToday, kidBoard, kidSkin, SkinCtx, SkinId } from '../skins';
import { K, KBtn, KCard, KF } from '../ui';
import { Pop } from './bits';
import { Page, useKidApp } from './ctx';
import { EndButtons, EndPage } from './EndPage';
import type { KView } from './views';

/** Moedas por rever uma partida até o fim. */
export const REPLAY_COINS = 5;

/** Convite para rever, nas telas de fim de partida. */
export function ReplayCard({ onPress }: { onPress: () => void }) {
  return (
    <KCard style={{ gap: 10, backgroundColor: '#eef7ff' }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
        <Faisca size={44} />
        <Text style={{ flex: 1, fontFamily: KF.semi, fontSize: 16, lineHeight: 21, color: K.ink }}>Quer ver a sua melhor jogada de novo? Vale {REPLAY_COINS} moedas!</Text>
      </View>
      <KBtn small kind="white" title="Rever a partida" onPress={onPress} />
    </KCard>
  );
}

/** Analisa a partida aos pouquinhos, para o celular não travar. */
function useReplay(game: Played[]) {
  const [state, setState] = useState<{ done: number; r: Replay | null }>({ done: 0, r: null });
  useEffect(() => {
    const steps = replaySteps(game); let id: ReturnType<typeof setTimeout>;
    const work = () => {
      const t0 = Date.now(); let s = steps.next();
      while (!s.done && Date.now() - t0 < 24) s = steps.next();
      if (s.done) setState({ done: 1, r: s.value }); else { setState({ done: s.value, r: null }); id = setTimeout(work, 0); }
    };
    id = setTimeout(work, 60); return () => clearTimeout(id);
  }, [game]);
  return state;
}

export default function ReplayScreen({ v }: { v: Extract<KView, { k: 'replay' }> }) {
  const { kid, save, go, say, px, mentor } = useKidApp(); const { done, r } = useReplay(v.game);
  const [step, setStep] = useState<'best' | 'try' | 'end'>('best'); const [again, setAgain] = useState(0);
  const face = (size: number, mood: 'animado' | 'pensando') => (mentor ? <MentorArt id={mentor.id} size={size} stage={kidStage(kid)} mood={mood} /> : <Faisca size={size} />);
  const text = !r ? '' : r.best ? r.best.text : `Você fez ${r.moves} ${r.moves === 1 ? 'jogada' : 'jogadas'}. Na próxima partida, procure as capturas e os xeques!`;
  useEffect(() => { if (text) say(text); }, [text]);
  const free = v.back.k === 'freeEnd'; // Modo livre: só diversão, sem moeda nem missão
  const finish = () => {
    sfx('win'); setStep('end'); if (free) return;
    save(k => countToday({ ...k, coins: coinsOf(k) + REPLAY_COINS, reviews: (k.reviews ?? 0) + 1 }));
  };
  const next = () => { sfx('pop'); if (r?.retry.length) { say('Agora é com você!'); setStep('try'); } else finish(); };
  const title = (t: string) => <Text style={{ fontFamily: KF.title, fontSize: 24, color: K.ink, textAlign: 'center' }}>{t}</Text>;
  const card = (t: string, mood: 'animado' | 'pensando') => (
    <KCard style={{ flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 10 }}>
      {face(52, mood)}<Text style={{ flex: 1, fontFamily: KF.semi, fontSize: 17, lineHeight: 23, color: K.ink }}>{t}</Text>
    </KCard>
  );
  if (!r) return (
    <Page>
      <KCard style={{ alignItems: 'center', gap: 14, paddingVertical: 26, marginTop: 20 }}>
        {face(90, 'pensando')}{title('Olhando a sua partida…')}
        <View accessibilityLabel={`${Math.round(done * 100)}%`} style={{ alignSelf: 'stretch', height: 16, borderRadius: 8, borderWidth: 2.5, borderColor: K.ink, backgroundColor: '#e8eef5', overflow: 'hidden' }}><View style={{ height: '100%', width: `${done * 100}%`, backgroundColor: K.yellow }} /></View>
      </KCard>
    </Page>
  );
  if (step === 'end') return (
    <EndPage coins={free ? 0 : REPLAY_COINS} at={700} footer={<EndButtons main={[free ? 'Voltar' : v.back.k === 'path' ? 'Voltar ao caminho' : 'Voltar para a Liga', () => go(v.back)]} others={[['Mapa', () => go({ k: 'map' })]]} />}>
      {gain => (
        <View style={{ gap: 14, marginTop: 10 }}>
          <Pop><KCard style={{ alignItems: 'center', gap: 12, paddingVertical: 24 }}>
            {face(110, 'animado')}{title(r.retry.length ? 'Agora você já sabe!' : 'Partida caprichada!')}
            <Text style={{ fontFamily: KF.semi, fontSize: 17, lineHeight: 23, color: K.ink, textAlign: 'center' }}>{r.retry.length ? 'Quem revê as próprias partidas joga melhor na próxima.' : 'Não achei nenhuma peça esquecida. Que cuidado!'}</Text>
          </KCard></Pop>
          {gain}
        </View>
      )}
    </EndPage>
  );
  const skins = { w: kidSkin(kid).id, b: v.foe as SkinId, board: v.foe === 'turma' ? kidBoard(kid) : v.foe as SkinId, gold: goldToday(kid) };
  if (step === 'try') return (
    <Page>
      <View style={{ gap: 10 }}>
        {title('Tente de novo!')}
        <SkinCtx.Provider value={skins}>
          <MoveGame level={{ type: 'move', items: r.retry }} px={px} face={mentor ? mood => <MentorArt id={mentor.id} size={54} stage={kidStage(kid)} mood={mood} /> : undefined} onDone={finish} />
        </SkinCtx.Provider>
      </View>
    </Page>
  );
  return (
    <Page footer={
      <View style={{ flexDirection: 'row', gap: 8 }}>
        {r.best ? <KBtn small kind="white" title="Ver de novo" onPress={() => setAgain(n => n + 1)} style={{ flex: 1 }} /> : null}
        <KBtn small title={r.retry.length ? 'Agora é com você!' : 'Terminar'} onPress={next} style={{ flex: 1.4 }} />
      </View>
    }>
      <View style={{ gap: 10 }}>
        {title(r.best ? 'Sua melhor jogada' : 'Sua partida')}
        {r.best ? <SkinCtx.Provider value={skins}><BestMove key={again} best={r.best} px={px} color={mentor?.color ?? '#5aa874'} /></SkinCtx.Provider> : null}
        {card(text, 'animado')}
      </View>
    </Page>
  );
}

/** A jogada acontece no tabuleiro, com a captura e a festa de sempre. */
function BestMove({ best, px, color }: { best: Best; px: number; color: string }) {
  const [on, setOn] = useState(false); const alive = useRef(true);
  const move = useMemo(() => { const c = new Chess(best.pre); const m = c.move(best.san); return { from: m.from as string, to: m.to as string, fen: c.fen(), took: !!m.captured }; }, [best]);
  useEffect(() => { alive.current = true; const t = setTimeout(() => { if (alive.current) { sfx(move.took ? 'capture' : 'move'); setOn(true); } }, 1100); return () => { alive.current = false; clearTimeout(t); }; }, []);
  return (
    <KidChess>
      <Frame color={color}>
        <Board fx fen={on ? move.fen : best.pre} size={px} coords last={on ? { from: move.from, to: move.to } : null} arrows={on ? [] : [{ from: move.from, to: move.to, color: 'rgba(47,174,108,0.9)' }]} />
      </Frame>
    </KidChess>
  );
}
