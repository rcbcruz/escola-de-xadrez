import { Chess } from 'chess.js';
import React, { useState } from 'react';
import { ScrollView, View } from 'react-native';
import { numbered, pt } from '../chess/core';
import { Judgement, judgeMove } from '../chess/judge';
import { lessonById, mainLine } from '../chess/lessons';
import Board from '../components/Board';
import ClassIcon from '../components/ClassIcon';
import Coach from '../components/Coach';
import { LESSONS, Lesson } from '../data/lessons';
import { useNav } from '../nav';
import { TestResult, useLog } from '../progress';
import { useStore } from '../store';
import { CLS, useTheme } from '../theme';
import { Btn, Card, Header, Progress, Row, T } from '../ui';

type Q = { L: Lesson; k: number };
type Answer = { q: Q; ok: boolean; played: string };

function buildQuiz(lessonId: string | null): Q[] {
  const pool: Q[] = [];
  const lessons = lessonId ? [lessonById(lessonId)!] : LESSONS;
  for (const L of lessons) mainLine(L).moves.forEach((m, k) => { if (m.color === L.cor && (lessonId || k >= 2)) pool.push({ L, k }); });
  if (lessonId) return pool.slice(0, 10);
  const out: Q[] = []; const copy = [...pool];
  while (out.length < 10 && copy.length) out.push(copy.splice(Math.floor(Math.random() * copy.length), 1)[0]);
  return out;
}

export default function TestScreen({ lessonId = null }: { lessonId?: string | null }) {
  const t = useTheme(); const nav = useNav(); const { getJSON, setJSON } = useStore(); const log = useLog();
  const [quiz, setQuiz] = useState(() => buildQuiz(lessonId));
  const [i, setI] = useState(0);
  const [answers, setAnswers] = useState<Answer[]>([]);
  const [state, setState] = useState<{ k: 'ask' } | { k: 'answered'; ok: boolean; played: string; fen: string; last: any; j?: Judgement | null; checking?: boolean }>({ k: 'ask' });
  const done = i >= quiz.length;
  const size = nav.wide ? Math.min(nav.height - 200, 520) : Math.min(nav.width - 16, 560);

  if (done) {
    const score = answers.filter(a => a.ok).length;
    const wrong = answers.filter(a => !a.ok);
    return (
      <View style={{ flex: 1, backgroundColor: t.bg }}>
        <Header title="Resultado do teste" onBack={nav.pop} />
        <ScrollView contentContainerStyle={{ padding: 16, gap: 12, maxWidth: 720, width: '100%', alignSelf: 'center' }}>
          <Coach headline={`${score} de ${quiz.length} acertos`} body={score === quiz.length ? 'Perfeito! Essas linhas estão automáticas.' : score >= 7 ? 'Bom resultado. Revise as que errou e faça o teste de novo amanhã.' : 'Ainda falta fixar essas linhas. Estude as lições abaixo no modo Praticar e refaça o teste.'} />
          {wrong.length ? (
            <Card pad={0} style={{ overflow: 'hidden' }}>
              {wrong.map((a, n) => {
                const ln = mainLine(a.q.L);
                return (
                  <View key={n} style={{ padding: 14, gap: 4, borderTopWidth: n ? 1 : 0, borderTopColor: t.line }}>
                    <T v="strong">{a.q.L.nome}</T>
                    <T v="small" muted>Depois de {numbered(ln.sans.slice(0, a.q.k), 0) || 'início'}: o lance é {pt(ln.sans[a.q.k])}; você jogou {pt(a.played)}.</T>
                    <Btn small kind="ghost" title="Estudar esta abertura" style={{ alignSelf: 'flex-start' }} onPress={() => nav.push({ name: 'lesson', id: a.q.L.id, ply: a.q.k })} />
                  </View>
                );
              })}
            </Card>
          ) : null}
          <Btn title="Fazer outro teste" onPress={() => { setQuiz(buildQuiz(lessonId)); setI(0); setAnswers([]); setState({ k: 'ask' }); }} />
        </ScrollView>
      </View>
    );
  }

  const q = quiz[i]; const ln = mainLine(q.L); const exp = ln.moves[q.k];
  const onMove = async (m: { from: string; to: string; promotion?: string }) => {
    if (state.k !== 'ask') return;
    const ok = m.from === exp.from && m.to === exp.to;
    const c = new Chess(ln.fens[q.k]); let mv: any; try { mv = c.move(m as any); } catch { return; }
    setAnswers(a => [...a, { q, ok, played: mv.san }]);
    log({ testQ: 1, testOk: ok ? 1 : 0 });
    setState({ k: 'answered', ok, played: mv.san, fen: c.fen(), last: mv, checking: !ok });
    if (!ok) {
      const j = await judgeMove(ln.fens[q.k], m, { ply: q.k, depth: 13 }).catch(() => null);
      setState(s => (s.k === 'answered' ? { ...s, j, checking: false } : s));
    }
  };
  const next = () => {
    const ni = i + 1; setI(ni); setState({ k: 'ask' });
    if (ni >= quiz.length) {
      const score = answers.filter(a => a.ok).length;
      const tests = getJSON<TestResult[]>('tests', []);
      setJSON('tests', [...tests, { at: Date.now(), lessonId, score, total: quiz.length }].slice(-200));
      log({ tests: 1 });
    }
  };

  let coach: React.ReactNode;
  if (state.k === 'ask') {
    coach = <Coach headline={`Qual o lance das ${q.L.cor === 'w' ? 'brancas' : 'pretas'}?`} body={`${q.L.nome}. ${q.k ? `Lances até aqui: ${numbered(ln.sans.slice(0, q.k), 0)}.` : 'Posição inicial.'} Jogue o lance da teoria no tabuleiro.`} />;
  } else if (state.ok) {
    coach = <Coach cls="book" headline={`Certo: ${pt(exp.san)}`} body={ln.com[q.k] || 'Lance da teoria.'}><Btn small title={i + 1 < quiz.length ? 'Próxima pergunta' : 'Ver resultado'} onPress={next} style={{ marginTop: 6, alignSelf: 'flex-start' }} /></Coach>;
  } else {
    const j = state.j;
    const verdict = state.checking ? 'Conferindo seu lance com o motor…'
      : j ? (j.good ? `Seu lance ${pt(state.played)} é jogável (${CLS[j.cls].label.toLowerCase()}), mas não é o da teoria desta abertura.` : `Seu lance ${pt(state.played)}: ${j.ex.body}`) : '';
    coach = (
      <Coach cls={j?.cls ?? null} headline={`A teoria joga ${pt(exp.san)}`} body={`${ln.com[q.k] || ''}\n${verdict}`.trim()}>
        <Btn small title={i + 1 < quiz.length ? 'Próxima pergunta' : 'Ver resultado'} onPress={next} style={{ marginTop: 6, alignSelf: 'flex-start' }} />
      </Coach>
    );
  }
  const showFen = state.k === 'answered' && !state.ok ? ln.fens[q.k] : state.k === 'answered' ? state.fen : ln.fens[q.k];
  const arrows = state.k === 'answered' && !state.ok ? [{ from: exp.from, to: exp.to }, { from: state.last.from, to: state.last.to, color: 'rgba(255,93,108,0.9)' }] : [];
  const board = (
    <View style={{ alignSelf: 'center', borderRadius: 8, overflow: 'hidden' }}>
      <Board fen={showFen} size={size} flip={q.L.cor === 'b'} last={state.k === 'answered' && state.ok ? state.last : q.k ? ln.moves[q.k - 1] : null}
        movable={state.k === 'ask' ? q.L.cor : null} onMove={onMove} arrows={arrows} badge={state.k === 'answered' && state.ok ? { square: exp.to, cls: 'book' } : null} />
    </View>
  );
  const panel = (
    <View style={{ gap: 10, flex: nav.wide ? 1 : undefined }}>
      <Row style={{ justifyContent: 'space-between' }}><T v="label" muted>Pergunta {i + 1} de {quiz.length}</T><Row gap={6}><ClassIcon cls="book" size={18} /><T v="label">{answers.filter(a => a.ok).length} certas</T></Row></Row>
      <Progress value={i / quiz.length} />
      {coach}
    </View>
  );
  return (
    <View style={{ flex: 1, backgroundColor: t.bg }}>
      <Header title={lessonId ? `Teste: ${lessonById(lessonId)!.nome}` : 'Teste de aberturas'} onBack={nav.pop} />
      {nav.wide
        ? <View style={{ flex: 1, flexDirection: 'row', gap: 24, paddingHorizontal: 24 }}>{board}<View style={{ width: 400 }}>{panel}</View></View>
        : <ScrollView contentContainerStyle={{ paddingHorizontal: 8, paddingBottom: 24, gap: 12 }}>{board}<View style={{ paddingHorizontal: 8 }}>{panel}</View></ScrollView>}
    </View>
  );
}
