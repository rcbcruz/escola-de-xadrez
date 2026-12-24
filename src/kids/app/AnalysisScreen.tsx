// Análise da partida: só abre se a criança quiser. Um gráfico de quem estava ganhando e, jogada por jogada, a nota e a melhor opção.
import React, { useEffect, useRef, useState } from 'react';
import { Pressable, Text, useWindowDimensions, View } from 'react-native';
import Svg, { Circle, Line as SvgLine, Path } from 'react-native-svg';
import Board from '../../components/Board';
import { evaluate } from '../../chess/engine';
import { Analysis, analyse, Grade, GRADES, Step } from '../analysis';
import { Faisca } from '../Faisca';
import { Frame, KidChess } from '../Levels';
import { MentorArt } from '../Mentor';
import { kidStage } from '../MentorScreens';
import { sfx } from '../sfx';
import { kidBoard, SkinCtx, skinOfBot } from '../skins';
import { K, KBtn, KCard, KF } from '../ui';
import { Page, useKidApp } from './ctx';
import type { KView } from './views';

/** Sinal de cada nota: nunca só a cor. */
const MARK: Record<Grade, string> = { otima: 'M-4 0L-1 3.5L4.5 -3.5', boa: 'M-3.5 0H3.5M0 -3.5V3.5', melhorar: 'M0 -4V1M0 4V4.2', escorregao: 'M-3 -3L3 3M3 -3L-3 3' };
const GradeDot = ({ g, size = 26 }: { g: Grade; size?: number }) => (
  <Svg width={size} height={size} viewBox="-10 -10 20 20"><Circle r={8.6} fill={GRADES[g].color} stroke={K.ink} strokeWidth={1.8} /><Path d={MARK[g]} stroke="#ffffff" strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round" fill="none" /></Svg>
);

export default function AnalysisScreen({ v }: { v: Extract<KView, { k: 'analysis' }> }) {
  const { kid, go, say, px, mentor, W } = useKidApp();
  const [done, setDone] = useState(0); const [a, setA] = useState<Analysis | null>(null); const [fail, setFail] = useState(false); const [i, setI] = useState(0);
  const alive = useRef(true);
  // Aqui o tabuleiro é só para olhar: ele encolhe um pouco para a explicação caber na mesma tela.
  const { height } = useWindowDimensions(); const bp = Math.min(px, Math.max(270, height - 396));
  useEffect(() => {
    alive.current = true;
    analyse(v.game, (fen, d) => evaluate(fen, d), x => alive.current && setDone(x), () => !alive.current)
      .then(r => { if (!alive.current || !r) return; setA(r); if (r.steps.length) say(`Você acertou ${r.score} por cento!`); const worst = [...r.steps].sort((x, y) => x.after - x.before - (y.after - y.before))[0]; setI(worst && worst.grade !== 'otima' && worst.grade !== 'boa' ? r.steps.indexOf(worst) : 0); sfx('magic'); })
      .catch(() => alive.current && setFail(true));
    return () => { alive.current = false; };
  }, []);
  const face = (size: number, mood: 'animado' | 'pensando') => (mentor ? <MentorArt id={mentor.id} size={size} stage={kidStage(kid)} mood={mood} /> : <Faisca size={size} />);
  const foe = skinOfBot(v.pick.foe)?.id ?? 'turma';
  const review: KView = { k: 'replay', game: v.game, foe, back: v.back };
  if (!a) return (
    <Page>
      <KCard style={{ alignItems: 'center', gap: 14, paddingVertical: 26, marginTop: 20 }}>
        {face(90, 'pensando')}
        <Text style={{ fontFamily: KF.title, fontSize: 24, color: K.ink, textAlign: 'center' }}>{fail ? 'A análise não abriu agora' : 'Analisando a partida…'}</Text>
        {fail ? <>
          <Text style={{ fontFamily: KF.semi, fontSize: 16, lineHeight: 22, color: K.ink, textAlign: 'center' }}>O motor de xadrez não respondeu. Dá para rever a partida com a Faísca.</Text>
          <KBtn small title="Rever a partida" onPress={() => go(review)} style={{ alignSelf: 'stretch' }} />
        </> : <View accessibilityLabel={`${Math.round(done * 100)}%`} style={{ alignSelf: 'stretch', height: 16, borderRadius: 8, borderWidth: 2.5, borderColor: K.ink, backgroundColor: '#e8eef5', overflow: 'hidden' }}><View style={{ height: '100%', width: `${done * 100}%`, backgroundColor: K.yellow }} /></View>}
      </KCard>
    </Page>
  );
  const s = a.steps[i]; const slips = a.counts.escorregao + a.counts.melhorar;
  const pick = (n: number) => { const x = Math.max(0, Math.min(a.steps.length - 1, n)); if (x === i) return; sfx('pop'); setI(x); say(a.steps[x].text); };
  return (
    <Page footer={
      <View style={{ flexDirection: 'row', gap: 8 }}>
        <KBtn small tight kind="white" title="Anterior" onPress={() => pick(i - 1)} style={{ flex: 1, opacity: i ? 1 : 0.45 }} />
        <KBtn small tight title="Próxima" onPress={() => pick(i + 1)} style={{ flex: 1, opacity: i < a.steps.length - 1 ? 1 : 0.45 }} />
      </View>
    }>
      <View style={{ gap: 10 }}>
        <KCard style={{ gap: 2, paddingVertical: 8 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
            <Text style={{ flex: 1, fontFamily: KF.title, fontSize: 20, color: K.ink }}>Acerto: {a.score}%</Text>
            {(Object.keys(GRADES) as Grade[]).filter(g => a.counts[g]).map(g => <View key={g} accessibilityLabel={`${a.counts[g]} ${GRADES[g].many}`} style={{ flexDirection: 'row', alignItems: 'center', gap: 3 }}><GradeDot g={g} size={22} /><Text style={{ fontFamily: KF.title, fontSize: 16, color: K.ink }}>{a.counts[g]}</Text></View>)}
          </View>
          <Graph steps={a.steps} i={i} w={Math.min(W, 620) - 66} onPick={pick} />
        </KCard>
        <SkinCtx.Provider value={{ w: v.pick.skin, b: foe, board: kidBoard(kid, v.pick.skin) }}>
          <KidChess rival="b">
            <Frame color={GRADES[s.grade].color}>
              <Board fx={false} fen={s.pre} size={bp} coords last={null} arrows={s.best ? [{ from: s.from, to: s.to, color: s.grade === 'boa' || s.grade === 'otima' ? 'rgba(79,168,240,0.85)' : 'rgba(240,130,50,0.9)', kind: s.grade === 'boa' || s.grade === 'otima' ? undefined : 'perigo' }, { from: s.best.from, to: s.best.to, color: 'rgba(47,174,108,0.95)' }] : [{ from: s.from, to: s.to, color: 'rgba(47,174,108,0.95)' }]} />
            </Frame>
          </KidChess>
        </SkinCtx.Provider>
        <KCard style={{ flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 8 }}>
          {face(48, s.grade === 'otima' || s.grade === 'boa' ? 'animado' : 'pensando')}
          <View style={{ flex: 1, gap: 2 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}><GradeDot g={s.grade} size={22} /><Text style={{ flex: 1, fontFamily: KF.title, fontSize: 17, color: K.ink }}>{GRADES[s.grade].name}</Text><Text style={{ fontFamily: KF.semi, fontSize: 14, color: K.mute }}>jogada {i + 1}</Text></View>
            <Text style={{ fontFamily: KF.semi, fontSize: 16, lineHeight: 21, color: K.ink }}>{s.text}</Text>
          </View>
        </KCard>
        {slips ? <KBtn small kind="white" title="Tentar de novo onde escorreguei" onPress={() => go(review)} /> : null}
      </View>
    </Page>
  );
}

/** Quem estava ganhando depois de cada jogada: em cima, a criança; embaixo, o adversário. Tocar escolhe a jogada. */
function Graph({ steps, i, w, onPick }: { steps: Step[]; i: number; w: number; onPick: (n: number) => void }) {
  const h = 46, pad = 8; const x = (n: number) => (steps.length < 2 ? w / 2 : pad + (n / (steps.length - 1)) * (w - 2 * pad)); const y = (e: number) => pad + (1 - e) * (h - 2 * pad);
  const line = steps.map((s, n) => `${n ? 'L' : 'M'}${x(n).toFixed(1)} ${y(s.after).toFixed(1)}`).join('');
  return (
    <Pressable accessibilityLabel="Gráfico da partida" onPress={e => { const px = (e.nativeEvent as any).locationX ?? (e.nativeEvent as any).offsetX ?? 0; onPick(Math.round(((px - pad) / Math.max(1, w - 2 * pad)) * (steps.length - 1))); }} style={{ width: w, height: h, alignSelf: 'center' }}>
      <Svg width={w} height={h} pointerEvents="none">
        <Path d={`${line}L${x(steps.length - 1)} ${h}L${x(0)} ${h}Z`} fill="#dff3e6" />
        <SvgLine x1={0} x2={w} y1={h / 2} y2={h / 2} stroke="#9fb0c4" strokeWidth={1.5} strokeDasharray="4 4" />
        <Path d={line} stroke={K.ink} strokeWidth={2} fill="none" strokeLinejoin="round" />
        {steps.map((s, n) => (n === i || s.grade === 'melhorar' || s.grade === 'escorregao' ? <Circle key={n} cx={x(n)} cy={y(s.after)} r={n === i ? 7.5 : 4.5} fill={GRADES[s.grade].color} stroke={K.ink} strokeWidth={n === i ? 2.5 : 1.5} /> : null))}
      </Svg>
    </Pressable>
  );
}
