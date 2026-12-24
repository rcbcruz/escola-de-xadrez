import { Chess } from 'chess.js';
import React, { memo, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { Animated, PanResponder, Platform, View } from 'react-native';
import Svg, { Circle, G, Line, Polygon, Rect, Text as SvgText } from 'react-native-svg';
import { SvgXml } from 'react-native-svg';
import { PIECES } from '../data/pieces';
import { Cls, F, useTheme } from '../theme';
import ClassIcon from './ClassIcon';
import { BurstCtx, PieceFxCtx, PieceSkinCtx, PieceState } from './PieceSkin';
import { Captured, Slide, useShake } from './Fx';
import { DROP_SLACK, nearSquare, TAP_SLACK } from './snap';

/** `kind`: 'perigo' = tracejada com ✕ na ponta, 'dica' = cheia (dá para distinguir sem cor). */
export type Arrow = { from: string; to: string; color?: string; kind?: 'perigo' | 'dica' };
type Mv = { from: string; to: string; promotion?: string };
type Props = {
  fen: string; size: number; flip?: boolean;
  last?: { from: string; to: string } | null;
  arrows?: Arrow[];
  badge?: { square: string; cls: Cls } | null;
  /** Se definido, o usuário pode mover peças desta cor (tocando ou arrastando). */
  movable?: 'w' | 'b' | null;
  onMove?: (m: Mv) => void;
  /** Cor que pode deixar um pré-lance enquanto o adversário pensa. Ele é jogado assim que `movable` voltar para essa cor. */
  premove?: 'w' | 'b' | null;
  coords?: boolean;
  /** Casas destacadas (dicas). */
  highlight?: string[];
  /** Efeito festivo na captura (estrelinhas), usado no Kids. */
  fx?: boolean;
};

const FILES = 'abcdefgh';
const Piece = memo(({ code, size }: { code: string; size: number }) => <SvgXml xml={PIECES[code]} width={size} height={size} />);
const PRE = 'rgba(96,140,255,0.78)';

/** Casas para onde a peça poderia ir num pré-lance: só a geometria da peça, sem olhar bloqueios (o adversário ainda vai mexer). */
function premoveDests(chess: Chess, sq: string): string[] {
  const p = chess.get(sq as any); if (!p) return [];
  const f = FILES.indexOf(sq[0]), r = +sq[1] - 1;
  const out: string[] = [];
  const add = (df: number, dr: number) => { const nf = f + df, nr = r + dr; if (nf >= 0 && nf < 8 && nr >= 0 && nr < 8) out.push(FILES[nf] + (nr + 1)); };
  const ray = (df: number, dr: number) => { for (let k = 1; k < 8; k++) add(df * k, dr * k); };
  const dir = p.color === 'w' ? 1 : -1;
  switch (p.type) {
    case 'p': add(0, dir); if (r === (p.color === 'w' ? 1 : 6)) add(0, 2 * dir); add(-1, dir); add(1, dir); break;
    case 'n': [[1, 2], [2, 1], [2, -1], [1, -2], [-1, -2], [-2, -1], [-2, 1], [-1, 2]].forEach(([a, b]) => add(a, b)); break;
    case 'b': ray(1, 1); ray(1, -1); ray(-1, 1); ray(-1, -1); break;
    case 'r': ray(1, 0); ray(-1, 0); ray(0, 1); ray(0, -1); break;
    case 'q': ray(1, 1); ray(1, -1); ray(-1, 1); ray(-1, -1); ray(1, 0); ray(-1, 0); ray(0, 1); ray(0, -1); break;
    case 'k':
      for (const a of [-1, 0, 1]) for (const b of [-1, 0, 1]) if (a || b) add(a, b);
      if (sq === (p.color === 'w' ? 'e1' : 'e8')) { add(2, 0); add(-2, 0); }
      break;
  }
  return out;
}

export default function Board({ fen, size, flip = false, last, arrows = [], badge, movable = null, onMove, premove = null, coords = true, highlight = [], fx = false }: Props) {
  const t = useTheme();
  const skin = useContext(PieceSkinCtx);
  const burst = useContext(BurstCtx);
  const pfx = useContext(PieceFxCtx);
  const s = size / 8;
  const [sel, setSel] = useState<string | null>(null);
  const [pre, setPre] = useState<Mv | null>(null);
  const [drag, setDrag] = useState<{ from: string; code: string } | null>(null);
  const [hover, setHover] = useState<string | null>(null);
  useEffect(() => setSel(null), [fen, movable]);
  const chess = useMemo(() => { try { return new Chess(fen); } catch { return new Chess(); } }, [fen]);
  const board = chess.board();
  // Quem o usuário controla agora: a jogada normal ou o pré-lance.
  const mode: 'move' | 'pre' | null = movable && onMove && chess.turn() === movable ? 'move' : premove && onMove && chess.turn() !== premove ? 'pre' : null;
  const me = mode === 'move' ? movable : mode === 'pre' ? premove : null;
  const destsOf = (sq: string) => mode === 'move' ? (chess.moves({ square: sq as any, verbose: true }) as any[]).map(m => m.to) : mode === 'pre' ? premoveDests(chess, sq) : [];
  const targets = useMemo(() => (sel ? destsOf(sel) : []), [sel, chess, mode]);
  const checkSq = useMemo(() => {
    if (!chess.inCheck()) return null;
    for (const row of board) for (const p of row) if (p && p.type === 'k' && p.color === chess.turn()) return p.square;
    return null;
  }, [chess]);

  // Pré-lance: some se o modo for desligado; é jogado quando chega a vez do usuário.
  useEffect(() => { if (!premove) setPre(null); }, [premove]);
  useEffect(() => {
    if (!pre || !onMove || !movable || movable !== premove || chess.turn() !== movable) return;
    setPre(null);
    const legal = (chess.moves({ verbose: true }) as any[]).find(m => m.from === pre.from && m.to === pre.to);
    if (legal) onMove({ from: pre.from, to: pre.to, promotion: legal.promotion ? 'q' : undefined });
  }, [pre, movable, fen, premove]);

  const pos = (sq: string) => { const f = FILES.indexOf(sq[0]), r = 8 - +sq[1]; return flip ? { x: 7 - f, y: 7 - r } : { x: f, y: r }; };
  const sqAt = (px: number, py: number) => {
    const x = Math.floor(px / s), y = Math.floor(py / s);
    if (x < 0 || x > 7 || y < 0 || y > 7) return null;
    const f = flip ? 7 - x : x, r = flip ? 7 - y : y;
    return FILES[f] + (8 - r);
  };

  const play = (from: string, to: string) => {
    if (mode === 'move') {
      const p = chess.get(from as any);
      const promo = p?.type === 'p' && (to[1] === '8' || to[1] === '1') ? 'q' : undefined;
      onMove!({ from, to, promotion: promo });
    } else if (mode === 'pre') setPre({ from, to });
    setSel(null);
  };
  const mine = (sq: string) => { const p = chess.get(sq as any); return !!p && p.color === me; };
  /** A casa possível mais perto do ponto (em pixels), quando o tabuleiro perdoa toques fora. */
  const near = (dests: string[], x: number, y: number, max: number) => (pfx?.forgive ? nearSquare(x / s, y / s, dests.map(sq => ({ sq, ...pos(sq) })), max)?.sq ?? null : null);
  const tap = (sq: string, x: number, y: number) => {
    if (!mode) return;
    if (pre) { setPre(null); if (!mine(sq)) { setSel(null); return; } }
    if (sel && targets.includes(sq)) { play(sel, sq); return; }
    const close = sel && !mine(sq) ? near(targets, x, y, TAP_SLACK) : null;
    if (sel && close) { play(sel, close); return; }
    setSel(mine(sq) && sq !== sel ? sq : null);
  };

  // Arrastar: um único "responder" cobre o tabuleiro todo; a peça arrastada segue o dedo sem redesenhar o tabuleiro.
  const ghost = useRef(new Animated.ValueXY()).current;
  const dropped = useRef<string | null>(null);
  const noSlide = useRef(false);
  const live = useRef<any>({});
  live.current = { tap, play, mine, destsOf, sqAt, s, chess, pre, setPre, sel, near, touch: pfx?.touch };
  const g = useRef({ start: { x: 0, y: 0 }, down: null as string | null, can: false, dragging: false, hover: null as string | null }).current;
  const lift = Platform.OS === 'web' ? 0 : 0.35;
  const pan = useMemo(() => PanResponder.create({
    onStartShouldSetPanResponder: () => true,
    onMoveShouldSetPanResponder: () => true,
    onPanResponderTerminationRequest: () => false,
    onPanResponderGrant: e => {
      const L = live.current; L.touch?.();
      g.start = { x: e.nativeEvent.locationX, y: e.nativeEvent.locationY };
      g.down = L.sqAt(g.start.x, g.start.y); g.dragging = false; g.hover = null;
      g.can = !!g.down && L.mine(g.down);
      if (g.can) ghost.setValue({ x: g.start.x - L.s / 2, y: g.start.y - L.s / 2 });
    },
    onPanResponderMove: (_e, gs) => {
      const L = live.current;
      if (!g.can || !g.down) return;
      const x = g.start.x + gs.dx, y = g.start.y + gs.dy;
      if (!g.dragging && Math.hypot(gs.dx, gs.dy) > L.s * 0.18) {
        g.dragging = true;
        const p = L.chess.get(g.down);
        if (L.pre) L.setPre(null);
        setSel(g.down); setDrag({ from: g.down, code: p.color + p.type.toUpperCase() });
      }
      if (g.dragging) {
        ghost.setValue({ x: x - L.s / 2, y: y - L.s / 2 - L.s * lift });
        const h = L.sqAt(x, y - L.s * lift);
        if (h !== g.hover) { g.hover = h; setHover(h); }
      }
    },
    onPanResponderRelease: (_e, gs) => {
      const L = live.current;
      if (g.dragging && g.down) {
        const x = g.start.x + gs.dx, y = g.start.y + gs.dy - L.s * lift; const over = L.sqAt(x, y); const dests: string[] = L.destsOf(g.down);
        const to = over === g.down || dests.includes(over) ? over : L.near(dests, x, y, DROP_SLACK) ?? over;
        setDrag(null); setHover(null); g.dragging = false;
        if (to && to !== g.down && dests.includes(to)) { dropped.current = to; L.play(g.down, to); }
        else if (to !== g.down) setSel(null);
        return;
      }
      if (g.down) L.tap(g.down, g.start.x, g.start.y);
    },
    onPanResponderTerminate: () => { g.dragging = false; setDrag(null); setHover(null); },
  }), []);

  const squares: React.ReactNode[] = [];
  const pieces: React.ReactNode[] = [];
  // Animação do último lance: a peça desliza da casa de origem (menos quando você acabou de arrastá-la até lá)
  // e a peça capturada some no lugar.
  const prevBoard = useRef<{ fen: string; board: ReturnType<Chess['board']> }>({ fen, board });
  const animKey = useRef<string | null>(null);
  // Capturas em andamento: no Xequinho a cena dura mais que a jogada, então elas ficam numa lista até terminar.
  type Capt = { key: string; sq: string; code: string; hit: number; drop: boolean; dir: number; on: boolean };
  const capts = useRef<Capt[]>([]);
  /** O golpe da última jogada (fica até a próxima, para a peça não andar de novo quando a cena termina). */ const strike = useRef<Capt | null>(null);
  const extra = useRef<{ key: string; rook?: { sq: string; from: string }; promo?: { sq: string; code: string }; check?: { sq: string; mate: boolean; loser: 'w' | 'b' }; wait: number; /** Espera a cena da captura antes da festa (promoção, xeque, mate). */ rest: number }>({ key: '', wait: 0, rest: 0 });
  /** Jogada cuja pancada (ou chegada) já aconteceu, e a captura que está assustando as vizinhas. */
  const arrived = useRef<string | null>(null); const [gasp, setGasp] = useState<string | null>(null);
  if (prevBoard.current.fen !== fen) {
    const moveKey = last ? last.from + last.to + fen : null;
    if (!last) { capts.current = []; strike.current = null; animKey.current = null; arrived.current = null; extra.current = { key: '', wait: 0, rest: 0 }; }
    else if (moveKey !== animKey.current) {
      animKey.current = moveKey;
      const of = (sq: string) => prevBoard.current.board[8 - +sq[1]]?.[FILES.indexOf(sq[0])];
      const now = chess.get(last.to as any); const mover = of(last.from);
      const drop = dropped.current === last.to; const A = pos(last.from), B = pos(last.to);
      let sq = last.to; let was = of(sq);
      // En passant: o peão capturado está do lado, não na casa de chegada.
      if (!was && now?.type === 'p' && last.from[0] !== last.to[0]) { sq = last.to[0] + last.from[1]; was = of(sq); }
      const took = was && now && was.color !== now.color;
      const hit = took && pfx?.hit ? pfx.hit(mover?.type ?? now!.type, Math.max(Math.abs(A.x - B.x), Math.abs(A.y - B.y)), drop) : 0;
      const old = pfx?.capture ? capts.current : [];
      strike.current = took ? { key: moveKey!, sq, code: was!.color + was!.type.toUpperCase(), hit, drop, dir: Math.sign(B.x - A.x), on: hit <= 0 } : null;
      capts.current = strike.current ? [...old, strike.current] : old;
      const wait = took ? hit : drop ? 40 : 280;
      const castle = now?.type === 'k' && Math.abs(FILES.indexOf(last.from[0]) - FILES.indexOf(last.to[0])) === 2; const rank = last.to[1];
      let ck: { sq: string; mate: boolean } | undefined;
      if (chess.inCheck()) for (const row of board) for (const p of row) if (p && p.type === 'k' && p.color === chess.turn()) ck = { sq: p.square, mate: chess.isCheckmate() };
      extra.current = { key: moveKey!, wait, rest: took ? 1050 : 0, check: ck && { ...ck, loser: chess.turn() },
        rook: castle ? (last.to[0] === 'g' ? { sq: 'f' + rank, from: 'h' + rank } : { sq: 'd' + rank, from: 'a' + rank }) : undefined,
        promo: mover?.type === 'p' && now && now.type !== 'p' ? { sq: last.to, code: now.color + now.type.toUpperCase() } : undefined };
    }
    noSlide.current = !!last && dropped.current === last.to; dropped.current = null;
    prevBoard.current = { fen, board };
  }
  const moveNow = animKey.current; const alive = useRef(true);
  useEffect(() => () => { alive.current = false; }, []);
  useEffect(() => {
    if (!moveNow || !pfx?.capture) return;
    const c = strike.current; const wait = extra.current.wait;
    const later = (ms: number, f: () => void) => setTimeout(() => { if (alive.current) f(); }, ms);
    later(wait, () => { arrived.current = moveNow; if (c) c.on = true; setGasp(moveNow); });
    later(wait + 950, () => setGasp(g => (g === moveNow ? null : g)));
    if (c) later(wait + 1750, () => { capts.current = capts.current.filter(x => x !== c); setGasp(g => (g === null ? '' : g === '' ? null : g)); });
  }, [moveNow]);
  const landed = capts.current.filter(c => c.on); const lastHit = landed[landed.length - 1];
  const shake = useShake(pfx?.shake ? lastHit?.key : null, !!pfx?.shake, lastHit ? ({ p: 3, n: 4.5, b: 4.5, r: 6.5, q: 9 } as Record<string, number>)[lastHit.code[1].toLowerCase()] ?? 4 : 4);
  // Só os personagens do Xequinho reagem (as peças clássicas não têm rosto).
  const mated = !!skin && chess.isCheckmate() && (!pfx?.capture || arrived.current === animKey.current);
  const scare = gasp ? capts.current.find(c => c.key === gasp) : undefined;
  const stateOf = (sq: string, p: { color: string; type: string }): PieceState | undefined => {
    if (mated) return p.color !== chess.turn() ? 'ganhou' : p.type === 'k' ? 'mate' : 'perdeu';
    if (sq === checkSq) return 'xeque';
    if (sq === sel) return 'escolhida';
    if (targets.includes(sq)) return 'mira';
    if (last?.to === sq && pfx?.attack && strike.current?.key === animKey.current && strike.current) return 'capturou';
    if (scare && scare.on && p.color === scare.code[0] && Math.max(Math.abs(FILES.indexOf(sq[0]) - FILES.indexOf(scare.sq[0])), Math.abs(+sq[1] - +scare.sq[1])) === 1) return 'susto';
    return undefined;
  };
  const slideFor = (sq: string) => {
    const rk = extra.current.key === animKey.current ? extra.current.rook : undefined;
    if (pfx?.move && rk?.sq === sq && last) { const a = pos(rk.from), b = pos(sq); return { dx: (a.x - b.x) * s, dy: (a.y - b.y) * s }; }
    if (!last || sq !== last.to || noSlide.current || !animKey.current?.startsWith(last.from + last.to)) return null;
    const a = pos(last.from), b = pos(last.to);
    return { dx: (a.x - b.x) * s, dy: (a.y - b.y) * s };
  };
  for (let r = 0; r < 8; r++) for (let f = 0; f < 8; f++) {
    const sq = FILES[f] + (8 - r);
    const { x, y } = pos(sq);
    const light = (f + r) % 2 === 0;
    squares.push(<Rect key={sq} x={x} y={y} width={1} height={1} fill={light ? t.boardLight : t.boardDark} />);
    if (last && (last.from === sq || last.to === sq)) squares.push(<Rect key={'l' + sq} x={x} y={y} width={1} height={1} fill={t.lastMove} />);
    if (highlight.includes(sq)) squares.push(<Rect key={'h' + sq} x={x} y={y} width={1} height={1} fill="rgba(132,169,255,0.55)" />);
    if (pre && (pre.from === sq || pre.to === sq)) squares.push(<Rect key={'p' + sq} x={x} y={y} width={1} height={1} fill={PRE} />);
    if (sel === sq) squares.push(<Rect key={'s' + sq} x={x} y={y} width={1} height={1} fill={t.selected} />);
    if (checkSq === sq) squares.push(<Circle key={'c' + sq} cx={x + 0.5} cy={y + 0.5} r={0.5} fill={t.check} />);
    const p = board[r][f];
    if (p) {
      const code = p.color + p.type.toUpperCase();
      const sl = slideFor(sq);
      const inner = skin ? skin(code, s, stateOf(sq, p)) : <Piece code={code} size={s} />;
      const cap = pfx?.attack && last?.to === sq && strike.current?.key === animKey.current ? strike.current : null;
      const a = cap && last ? pos(last.from) : null;
      const moving = !!sl || !!cap;
      pieces.push(<View key={sq + code + (moving ? animKey.current : '')} pointerEvents="none" style={{ position: 'absolute', left: x * s, top: y * s, width: s, height: s, opacity: drag?.from === sq ? 0.3 : 1, zIndex: cap ? 4 : sl ? 2 : 1 }}>
        {cap && a ? pfx!.attack!({ code, size: s, dx: cap.drop ? 0 : (a.x - x) * s, dy: cap.drop ? 0 : (a.y - y) * s, hit: cap.hit, drop: cap.drop, piece: inner })
          : sl ? (pfx?.move ? pfx.move(code, s, sl.dx, sl.dy, inner) : <Slide dx={sl.dx} dy={sl.dy}>{inner}</Slide>) : inner}
      </View>);
    }
  }
  const labels: React.ReactNode[] = [];
  if (coords) for (let i = 0; i < 8; i++) {
    const fileSq = flip ? FILES[7 - i] : FILES[i];
    const rank = flip ? i + 1 : 8 - i;
    // No Xequinho as peças ocupam a casa quase toda: letras e números ficam menores, no cantinho.
    labels.push(<SvgText key={'f' + i} x={i + (pfx ? 0.025 : 0.06)} y={pfx ? 7.97 : 7.94} fontSize={pfx ? 0.16 : 0.2} fontFamily={F.bold} fill={(i + 7) % 2 === 0 ? t.boardDark : t.boardLight}>{fileSq}</SvgText>);
    labels.push(<SvgText key={'r' + i} x={pfx ? 7.98 : 7.94} y={i + (pfx ? 0.17 : 0.24)} fontSize={pfx ? 0.16 : 0.2} fontFamily={F.bold} textAnchor="end" fill={(i + 7) % 2 === 0 ? t.boardDark : t.boardLight}>{rank}</SvgText>);
  }

  const overlay: React.ReactNode[] = [];
  targets.forEach(sq => {
    const { x, y } = pos(sq); const occupied = !!chess.get(sq as any);
    if (pfx?.kidDots) {
      overlay.push(occupied
        ? <G key={'t' + sq}><Circle cx={x + 0.5} cy={y + 0.5} r={0.44} stroke="#26324d" strokeWidth={0.13} fill="none" /><Circle cx={x + 0.5} cy={y + 0.5} r={0.44} stroke="#ffc93c" strokeWidth={0.07} fill="none" /></G>
        : <Circle key={'t' + sq} cx={x + 0.5} cy={y + 0.5} r={0.16} fill="#ffc93c" stroke="#26324d" strokeWidth={0.055} />);
      return;
    }
    overlay.push(occupied
      ? <Circle key={'t' + sq} cx={x + 0.5} cy={y + 0.5} r={0.45} stroke="rgba(18,26,43,0.35)" strokeWidth={0.08} fill="none" />
      : <Circle key={'t' + sq} cx={x + 0.5} cy={y + 0.5} r={0.16} fill="rgba(18,26,43,0.32)" />);
  });
  // No Xequinho o xeque também tem um anel grosso em volta da casa (não depende só do vermelho).
  if (pfx?.kidDots && checkSq) { const { x, y } = pos(checkSq); overlay.push(<G key="xq"><Circle cx={x + 0.5} cy={y + 0.5} r={0.46} stroke="#26324d" strokeWidth={0.08} fill="none" /><Circle cx={x + 0.5} cy={y + 0.5} r={0.39} stroke="#ffffff" strokeWidth={0.05} fill="none" /></G>); }
  if (hover && drag) { const { x, y } = pos(hover); overlay.push(<Rect key="hov" x={x + 0.04} y={y + 0.04} width={0.92} height={0.92} fill="none" stroke="rgba(255,255,255,0.75)" strokeWidth={0.08} />); }
  arrows.forEach((a, i) => {
    const A = pos(a.from), B = pos(a.to);
    const x1 = A.x + 0.5, y1 = A.y + 0.5, x2 = B.x + 0.5, y2 = B.y + 0.5;
    const dx = x2 - x1, dy = y2 - y1, len = Math.hypot(dx, dy) || 1, ux = dx / len, uy = dy / len;
    const hx = x2 - ux * 0.38, hy = y2 - uy * 0.38;
    const col = (a.kind && pfx?.tones?.[a.kind]) || a.color || 'rgba(95,211,154,0.92)';
    if (a.kind === 'perigo') {
      const cx = x2 - ux * 0.22, cy = y2 - uy * 0.22, k = 0.17;
      const xis = (w: number, c: string) => [1, -1].map(d => <Line key={w + '' + d} x1={cx - k} y1={cy - k * d} x2={cx + k} y2={cy + k * d} stroke={c} strokeWidth={w} strokeLinecap="round" />);
      overlay.push(<G key={'a' + i} opacity={0.95}>
        <Line x1={x1 + ux * 0.15} y1={y1 + uy * 0.15} x2={cx - ux * 0.28} y2={cy - uy * 0.28} stroke={col} strokeWidth={0.15} strokeDasharray="0.22 0.14" />
        {xis(0.22, '#ffffff')}{xis(0.13, col)}
      </G>);
      return;
    }
    overlay.push(<G key={'a' + i} opacity={0.9}>
      <Line x1={x1 + ux * 0.15} y1={y1 + uy * 0.15} x2={hx} y2={hy} stroke={col} strokeWidth={0.17} strokeLinecap="round" />
      <Polygon points={`${x2 - ux * 0.08},${y2 - uy * 0.08} ${hx - uy * 0.27},${hy + ux * 0.27} ${hx + uy * 0.27},${hy - ux * 0.27}`} fill={col} />
    </G>);
  });

  return (
    <Animated.View style={{ width: size, height: size, transform: shake }}>
      <Svg width={size} height={size} viewBox="0 0 8 8" style={{ position: 'absolute' }}>{squares}{labels}</Svg>
      {pfx?.aura?.(size)}
      {/* A peça capturada espera embaixo de quem ataca; depois da pancada, a cena passa por cima de tudo. */}
      {capts.current.map(c => { const q = pos(c.sq); const draw = (st?: PieceState) => (skin ? skin(c.code, s, st) : <Piece code={c.code} size={s} />); return (
        <View key={'cap' + c.key} pointerEvents="none" style={{ position: 'absolute', left: q.x * s, top: q.y * s, width: s, height: s, zIndex: pfx?.capture && c.on ? 6 : 1 }}>
          {pfx?.capture ? pfx.capture({ code: c.code, size: s, hit: c.hit, x: q.x, y: q.y, dir: c.dir, draw }) : <Captured size={s} burst={fx} colors={burst}>{draw()}</Captured>}
        </View>
      ); })}
      {pieces}
      <Svg width={size} height={size} viewBox="0 0 8 8" style={{ position: 'absolute' }} pointerEvents="none">{overlay}</Svg>
      {pfx?.name && sel && !drag && chess.get(sel as any) ? (() => { const p = chess.get(sel as any)!; const q = pos(sel); return <View key={'nome' + sel} pointerEvents="none" style={{ position: 'absolute', left: 0, top: 0, width: size, height: size, zIndex: 9 }}>{pfx.name!(p.color + p.type.toUpperCase(), s, q.x, q.y)}</View>; })() : null}
      {pfx?.promote && extra.current.promo ? (() => { const e = extra.current; const q = pos(e.promo!.sq); return <View key={'pro' + e.key} pointerEvents="none" style={{ position: 'absolute', left: q.x * s, top: q.y * s, width: s, height: s, zIndex: 7 }}>{pfx.promote!(e.promo!.code, s, e.wait + 120 + e.rest, q.x)}</View>; })() : null}
      {pfx?.check && extra.current.check ? (() => {
        const e = extra.current; const { sq, mate, loser } = e.check!; const q = pos(sq);
        return <View key={'chk' + e.key} pointerEvents="none" style={{ position: 'absolute', left: mate ? size / 2 - s / 2 : q.x * s, top: mate ? size / 2 - s / 2 : q.y * s, width: s, height: s, zIndex: 8 }}>{pfx.check!(s, mate, mate ? 0 : q.x < 1 ? 0.7 : q.x > 6 ? -0.7 : 0, mate ? 0 : q.y < 1 ? 0.85 : -0.85, e.wait + (e.rest || (mate ? 520 : 260)) + (e.promo ? 700 : 0), loser)}</View>;
      })() : null}
      {badge ? (() => { const { x, y } = pos(badge.square); const b = s * 0.42; return <View pointerEvents="none" style={{ position: 'absolute', left: Math.min(size - b, (x + 1) * s - b * 0.7), top: Math.max(0, y * s - b * 0.3) }}><ClassIcon cls={badge.cls} size={b} /></View>; })() : null}
      {drag ? (
        <Animated.View pointerEvents="none" style={{ position: 'absolute', left: 0, top: 0, width: s, height: s, zIndex: 5, transform: [...ghost.getTranslateTransform(), { scale: Platform.OS === 'web' ? 1.08 : 1.3 }] }}>
          {skin ? skin(drag.code, s) : <Piece code={drag.code} size={s} />}
        </Animated.View>
      ) : null}
      {mode ? (
        <View {...pan.panHandlers} {...(/* deixa o teste do app jogar uma partida inteira */ { dataSet: { fen } } as object)} accessibilityLabel="Tabuleiro" style={[{ position: 'absolute', left: 0, top: 0, width: size, height: size }, Platform.OS === 'web' ? ({ touchAction: 'none', userSelect: 'none', cursor: 'pointer' } as any) : null]} />
      ) : null}
    </Animated.View>
  );
}
