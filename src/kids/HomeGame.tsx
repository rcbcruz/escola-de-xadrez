// Jogar com alguém de casa: duas pessoas no mesmo aparelho (pai e filho, irmãos, amigos).
// Jogos: Guerra dos Peões e as mini-partidas que a criança já aprendeu (6×6) e, depois do rei, a partida completa (8×8).
// A Faísca ajuda quem está aprendendo: bolinhas com ✕ onde a peça pode ser capturada e aviso depois de uma jogada arriscada.
import { Chess, Square } from 'chess.js';
import React, { useEffect, useMemo, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import Board from '../components/Board';
import { army, PIECE_INFO } from './data';
import { Battle, battleMoves, battlePlay, battleStart, battleWinner, BMove, Kind, riskyMove, VALUE, warnAfter } from './engine';
import { Faisca } from './Faisca';
import { drawReason, drawSlip, drawText, freeCapture } from './arena';
import { capturePause } from './Captures';
import { useLater } from './later';
import { Frame, KidChess, Line } from './Levels';
import { sfx } from './sfx';
import { Cell, K, KBtn, KCard, KF, KidBoard, KidPiece, Lock, useFala } from './ui';

export type HomeKind = 'peoes' | 'torres' | 'bispos' | 'cavalos' | 'rainha' | 'completa';
/** Os jogos, na ordem em que a criança aprende; `world` = mundo que precisa estar feito. */
export const HOME_GAMES: { id: HomeKind; name: string; back: string | null; world: string | null; hero: Kind }[] = [
  { id: 'peoes', name: 'Guerra dos Peões', back: '......', world: 'peao', hero: 'p' },
  { id: 'torres', name: 'Com torres', back: 'r....r', world: 'torre', hero: 'r' },
  { id: 'bispos', name: 'Com bispos', back: 'r.bb.r', world: 'bispo', hero: 'b' },
  { id: 'cavalos', name: 'Com cavalos', back: 'rnbbnr', world: 'cavalo', hero: 'n' },
  { id: 'rainha', name: 'Com a rainha', back: 'rnbqnr', world: 'rainha', hero: 'q' },
  { id: 'completa', name: 'Partida completa', back: null, world: 'rei', hero: 'k' },
];
export type Player = { name: string; help: boolean };
export const HOME_LIMIT = 15;

/** Escolha do jogo e de quem joga. */
export function HomeSetup({ kidName, others, open, onStart }: { kidName: string; others: string[]; open: (world: string | null) => boolean; onStart: (g: HomeKind, w: Player, b: Player) => void }) {
  const [game, setGame] = useState<HomeKind>('peoes');
  const [rival, setRival] = useState(others[0] ?? 'Adulto');
  const [helpW, setHelpW] = useState(true); const [helpB, setHelpB] = useState(false);
  const [swap, setSwap] = useState(false);
  const chip = (label: string, on: boolean, onPress: () => void, key?: string) => (
    <Pressable key={key ?? label} accessibilityLabel={label} onPress={() => { sfx('pop'); onPress(); }}
      style={{ paddingHorizontal: 12, paddingVertical: 8, borderRadius: 16, borderWidth: 3, borderColor: K.ink, backgroundColor: on ? K.yellow : '#ffffff' }}>
      <Text style={{ fontFamily: KF.title, fontSize: 16, color: K.ink }}>{label}</Text>
    </Pressable>
  );
  const white = swap ? rival : kidName, black = swap ? kidName : rival;
  return (
    <View style={{ gap: 12 }}>
      <KCard style={{ gap: 10 }}>
        <Text style={{ fontFamily: KF.title, fontSize: 18, color: K.ink }}>Qual jogo?</Text>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
          {HOME_GAMES.map(g => {
            const ok = open(g.world); const on = game === g.id;
            return (
              <Pressable key={g.id} accessibilityLabel={g.name} disabled={!ok} onPress={() => { sfx('pop'); setGame(g.id); }}
                style={{ flexBasis: '30%', flexGrow: 1, alignItems: 'center', gap: 2, padding: 8, borderRadius: 18, borderWidth: on ? 4 : 3, borderColor: ok ? K.ink : '#9fb0c4', backgroundColor: on ? '#fff4c2' : ok ? '#ffffff' : '#eef3f8' }}>
                {ok ? <KidPiece kind={g.hero} size={40} still /> : <Lock size={26} color="#9fb0c4" />}
                <Text style={{ fontFamily: KF.semi, fontSize: 14, color: ok ? K.ink : K.mute, textAlign: 'center' }}>{g.name}</Text>
              </Pressable>
            );
          })}
        </View>
      </KCard>
      <KCard style={{ gap: 10 }}>
        <Text style={{ fontFamily: KF.title, fontSize: 18, color: K.ink }}>Quem joga com {kidName}?</Text>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
          {[...others, 'Adulto', 'Amigo', 'Irmão ou irmã'].map(n => chip(n, rival === n, () => setRival(n)))}
        </View>
      </KCard>
      <KCard style={{ gap: 8 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
          <Text style={{ flex: 1, fontFamily: KF.title, fontSize: 18, color: K.ink }}>Cores</Text>
          {chip('Trocar', false, () => setSwap(x => !x))}
        </View>
        {[[white, 'w', swap ? helpB : helpW, (v: boolean) => (swap ? setHelpB(v) : setHelpW(v))] as const, [black, 'b', swap ? helpW : helpB, (v: boolean) => (swap ? setHelpW(v) : setHelpB(v))] as const].map(([n, c, h, set]) => (
          <View key={c} style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
            <KidPiece kind="p" color={c} size={34} still />
            <Text style={{ flex: 1, fontFamily: KF.semi, fontSize: 16, color: K.ink }}>{n} ({c === 'w' ? 'brancas, começa' : 'pretas'})</Text>
            <Pressable accessibilityRole="switch" accessibilityState={{ checked: h }} accessibilityLabel={`Ajuda da Faísca para ${n}`} onPress={() => { sfx('pop'); set(!h); }}
              style={{ flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 8, paddingVertical: 4, borderRadius: 14, borderWidth: 2.5, borderColor: K.ink, backgroundColor: h ? '#e9f9ee' : '#ffffff' }}>
              <Faisca size={20} /><Text style={{ fontFamily: KF.semi, fontSize: 14, color: K.ink }}>{h ? 'com ajuda' : 'sem ajuda'}</Text>
            </Pressable>
          </View>
        ))}
      </KCard>
      <KBtn title="Começar!" onPress={() => onStart(game, { name: white, help: swap ? helpB : helpW }, { name: black, help: swap ? helpW : helpB })} />
    </View>
  );
}

/** Faixa de quem joga agora (grande, com a cor da peça). */
function TurnBar({ name, color, check }: { name: string; color: 'w' | 'b'; check?: boolean }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: color === 'w' ? '#ffffff' : '#3a3357', borderRadius: 18, borderWidth: 3, borderColor: K.ink, paddingVertical: 6, paddingHorizontal: 12 }}>
      <KidPiece kind="k" color={color} size={36} mood="animado" still />
      <Text style={{ flex: 1, fontFamily: KF.title, fontSize: 19, color: color === 'w' ? K.ink : '#ffffff' }}>Vez de {name}{check ? ': XEQUE!' : ''}</Text>
    </View>
  );
}

type End = { winner: 'w' | 'b' | 'd'; why: string };
const umA = (k: Kind) => (k === 'r' || k === 'q' ? 'uma ' : 'um ') + PIECE_INFO[k].name.toLowerCase();

/** Mini-partida 6×6 entre duas pessoas. */
export function HomeMini({ back, white, black, px, onEnd }: { back: string; white: Player; black: Player; px: number; onEnd: (e: End) => void }) {
  const start = () => { const a = army(back); return battleStart(6, a.w, a.b); };
  const [g, setG] = useState<Battle>(start);
  const [sel, setSel] = useState<string | null>(null);
  const [last, setLast] = useState<{ from: string; to: string; n: number } | null>(null);
  const [ask, setAsk] = useState<{ prev: Battle; text: string } | null>(null);
  useFala(ask?.text, true);
  const [msg, setMsg] = useState<{ t: string; tone?: 'ok' | 'bad' } | null>(null);
  const [done, setDone] = useState(false); const { later } = useLater();
  const who = g.turn === 'w' ? white : black;
  const legal = useMemo(() => battleMoves(g, g.turn), [g]);
  const mine = sel ? legal.filter(m => m.from === sel) : [];
  const risky = who.help ? mine.filter(m => riskyMove(g, m)).map(m => m.to) : [];
  useEffect(() => {
    if (ask || done) return;
    const w = battleWinner(g, HOME_LIMIT);
    if (!w) return;
    setDone(true);
    const why = [...g.w, ...g.b].some(p => p.kind === 'p' && (p.at.endsWith('6') && g.w.includes(p) || p.at.endsWith('1') && g.b.includes(p))) ? 'Um peão chegou do outro lado!' : !g.w.length || !g.b.length ? 'Capturou todas as peças!' : `Pontos: ${g.pts.w} a ${g.pts.b}.`;
    later(() => onEnd({ winner: w, why }), 1900);
  }, [g, ask]);
  const play = (m: BMove) => {
    const warn = who.help ? warnAfter(g, m) : null;
    if (warn) setAsk({ prev: g, text: `${who.name}, cuidado! Sua peça (${PIECE_INFO[warn.kind].name.toLowerCase()}, ${VALUE[warn.kind]} ${VALUE[warn.kind] === 1 ? 'ponto' : 'pontos'}) pode ser capturada. Quer voltar a jogada?` });
    sfx(m.cap ? 'capture' : 'move'); setLast(l => ({ from: m.from, to: m.to, n: (l?.n ?? 0) + 1 })); setSel(null);
    setMsg(m.cap ? { t: `${who.name} capturou ${umA(m.cap)}: +${VALUE[m.cap]}!`, tone: 'ok' } : null);
    setG(battlePlay(g, m));
  };
  const tap = (a: string) => {
    if (done || ask) return;
    const m = mine.find(x => x.to === a); if (m) { play(m); return; }
    const own = (g.turn === 'w' ? g.w : g.b).some(p => p.at === a);
    if (own) { setSel(a); if (!legal.some(x => x.from === a)) setMsg({ t: 'Essa peça está presa. Tente outra!', tone: 'bad' }); return; }
    setSel(null);
  };
  const cells: Record<string, Cell> = {};
  g.w.forEach(p => (cells[p.at] = { kind: p.kind, color: 'w' }));
  g.b.forEach(p => (cells[p.at] = { kind: p.kind, color: 'b' }));
  const turnNo = Math.min(HOME_LIMIT, Math.floor(g.ply / 2) + 1);
  return (
    <View style={{ gap: 10 }}>
      <TurnBar name={who.name} color={g.turn} />
      <View style={{ flexDirection: 'row', gap: 8 }}>
        <Text style={{ flex: 1, fontFamily: KF.title, fontSize: 15, color: K.ink, backgroundColor: K.card, borderRadius: 12, borderWidth: 2.5, borderColor: K.ink, padding: 6, textAlign: 'center' }}>{white.name}: {g.pts.w}</Text>
        <Text style={{ flex: 1, fontFamily: KF.title, fontSize: 15, color: K.ink, backgroundColor: K.card, borderRadius: 12, borderWidth: 2.5, borderColor: K.ink, padding: 6, textAlign: 'center' }}>{black.name}: {g.pts.b}</Text>
      </View>
      <View accessibilityLabel={`Jogada ${turnNo} de ${HOME_LIMIT}`} style={{ flexDirection: 'row', gap: 3, backgroundColor: K.card, borderRadius: 12, borderWidth: 3, borderColor: K.ink, padding: 4 }}>
        {Array.from({ length: HOME_LIMIT }, (_, k) => <View key={k} style={{ flex: 1, height: 10, borderRadius: 5, backgroundColor: k < turnNo - 1 ? '#5cb86a' : k === turnNo - 1 ? K.yellow : '#e3e9f0' }} />)}
      </View>
      <KidBoard n={6} px={px} cells={cells} last={last} dots={mine.map(m => m.to)} risky={risky} points sel={sel} onTap={tap} />
      {ask ? (
        <View style={{ gap: 8 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: '#fff1ef', borderRadius: 18, borderWidth: 3, borderColor: K.ink, padding: 10 }}>
            <Faisca size={40} /><Text style={{ flex: 1, fontFamily: KF.semi, fontSize: 16, lineHeight: 22, color: K.ink }}>{ask.text}</Text>
          </View>
          <View style={{ flexDirection: 'row', gap: 8 }}>
            <KBtn small title="Voltar jogada" onPress={() => { setG(ask.prev); setAsk(null); setMsg(null); }} style={{ flex: 1 }} />
            <KBtn small kind="white" title="Seguir assim" onPress={() => setAsk(null)} style={{ flex: 1 }} />
          </View>
        </View>
      ) : <Line who="p" text={msg?.t ?? `Ganha quem levar um peão até o outro lado ou fizer mais pontos em ${HOME_LIMIT} jogadas.`} tone={msg?.tone} />}
    </View>
  );
}

/** Partida completa 8×8 entre duas pessoas. `flip` vira o tabuleiro para quem joga. */
export function HomeFull({ white, black, px, onEnd }: { white: Player; black: Player; px: number; onEnd: (e: End) => void }) {
  const [game] = useState(() => new Chess()); // a partida inteira: o empate por repetição precisa do histórico
  const [fen, setFen] = useState(() => game.fen());
  const [last, setLast] = useState<{ from: string; to: string } | null>(null);
  const [ask, setAsk] = useState<string | null>(null);
  useFala(ask, true);
  const [msg, setMsg] = useState<{ t: string; tone?: 'ok' | 'bad' } | null>(null);
  const [flip, setFlip] = useState(false);
  const [done, setDone] = useState(false); const { later } = useLater();
  const c = useMemo(() => new Chess(fen), [fen]);
  const turn = c.turn(); const who = turn === 'w' ? white : black;
  const onMove = (m: { from: string; to: string; promotion?: string }) => {
    if (done || ask) return;
    const n = game; let mv;
    try { mv = n.move({ ...m, promotion: m.promotion ?? 'q' }); } catch { return; }
    sfx(mv.captured ? 'capture' : 'move');
    setFen(n.fen()); setLast({ from: mv.from, to: mv.to });
    if (n.isCheckmate()) { setDone(true); setMsg({ t: 'XEQUE-MATE!', tone: 'ok' }); later(() => onEnd({ winner: turn, why: 'Xeque-mate!' }), 2600 + capturePause(!!mv.captured)); return; }
    // Empate sem querer: a Faísca de quem jogou pergunta antes de a partida acabar.
    const slip = who.help ? drawSlip(n) : null;
    if (slip) { setAsk(`${who.name}, assim dá empate! ${drawText(slip).replace(' Dá empate.', '')} Quer voltar a jogada?`); return; }
    if (n.isDraw()) { tie(); return; }
    // Ajuda da Faísca: a jogada deixou alguma peça para ser capturada de graça?
    const threat = who.help ? freeCapture(n) : null;
    if (threat && threat.gain >= 2) {
      const p = n.get(threat.to as Square);
      setAsk(`${who.name}, cuidado! ${p ? `Sua peça (${PIECE_INFO[p.type as Kind].name.toLowerCase()})` : 'Uma peça sua'} pode ser capturada de graça. Quer voltar a jogada?`);
    }
    setMsg(n.inCheck() ? { t: 'Xeque!', tone: 'ok' } : mv.captured ? { t: `${who.name} capturou ${umA(mv.captured as Kind)}!`, tone: 'ok' } : null);
  };
  const tie = () => { const why = drawText(drawReason(game)!); setDone(true); setAsk(null); setMsg({ t: `Empate! ${why}` }); later(() => onEnd({ winner: 'd', why }), 1900); };
  const undo = () => { if (!game.undo()) return; setFen(game.fen()); setLast(null); setAsk(null); setMsg(null); };
  return (
    <View style={{ gap: 10 }}>
      <TurnBar name={who.name} color={turn} check={c.inCheck()} />
      <KidChess>
        <Frame color={turn === 'w' ? '#ffffff' : '#3a3357'}>
          <Board fx fen={fen} size={px} flip={flip && turn === 'b'} coords={false} last={last} movable={done || ask ? null : turn} onMove={onMove} />
        </Frame>
      </KidChess>
      {ask ? (
        <View style={{ gap: 8 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: '#fff1ef', borderRadius: 18, borderWidth: 3, borderColor: K.ink, padding: 10 }}>
            <Faisca size={40} /><Text style={{ flex: 1, fontFamily: KF.semi, fontSize: 16, lineHeight: 22, color: K.ink }}>{ask}</Text>
          </View>
          <View style={{ flexDirection: 'row', gap: 8 }}>
            <KBtn small title="Voltar jogada" onPress={undo} style={{ flex: 1 }} />
            <KBtn small kind="white" title="Seguir assim" onPress={() => (game.isDraw() ? tie() : setAsk(null))} style={{ flex: 1 }} />
          </View>
        </View>
      ) : <Line who="k" text={msg?.t ?? 'Ganha quem der xeque-mate.'} tone={msg?.tone} />}
      <KBtn small kind="white" title={flip ? 'Tabuleiro parado' : 'Virar o tabuleiro para quem joga'} onPress={() => setFlip(x => !x)} />
    </View>
  );
}

/** Fim do jogo em casa: quem ganhou e um convite para a revanche. */
export function HomeEnd({ end, white, black }: { end: End; white: Player; black: Player }) {
  const name = end.winner === 'w' ? white.name : end.winner === 'b' ? black.name : null;
  return (
    <KCard style={{ alignItems: 'center', gap: 10, paddingVertical: 20 }}>
      <View style={{ flexDirection: 'row', gap: 6 }}>
        <KidPiece kind="k" color="w" size={70} mood={end.winner === 'w' ? 'vitoria' : end.winner === 'd' ? 'feliz' : 'triste'} />
        <KidPiece kind="k" color="b" size={70} mood={end.winner === 'b' ? 'vitoria' : end.winner === 'd' ? 'feliz' : 'triste'} />
      </View>
      <Text style={{ fontFamily: KF.title, fontSize: 28, color: K.ink, textAlign: 'center' }}>{name ? `${name} ganhou!` : 'Empate!'}</Text>
      <Text style={{ fontFamily: KF.semi, fontSize: 17, color: K.ink, textAlign: 'center' }}>{end.why}</Text>
      <Text style={{ fontFamily: KF.semi, fontSize: 16, color: K.mute, textAlign: 'center' }}>Que tal a revanche com as cores trocadas?</Text>
    </KCard>
  );
}
