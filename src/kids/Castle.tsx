// Meu Castelo: o quarto da criança no reino. Cada cantinho troca de enfeite ao tocar;
// os enfeites são liberados com estrelas ou chegam como presente do dia da Faísca.
import React, { useEffect, useRef, useState } from 'react';
import { Animated, Easing, Platform, Pressable, Text, View } from 'react-native';
import Svg, { Circle, Ellipse, G, Path, Rect } from 'react-native-svg';
import type { Kind } from './engine';
import { Faisca, Twinkle } from './Faisca';
import { Kid, today, totalStars } from './profiles';
import { sfx } from './sfx';
import { K, KBtn, KCard, KF, KidPiece, Star } from './ui';

const ND = Platform.OS !== 'web';
const I = '#26324d';

export type Slot = 'bandeira' | 'janela' | 'parede1' | 'parede2' | 'chao1' | 'chao2' | 'tapete';
export type Item = { id: string; slot: Slot; name: string; need: number | 'presente' | 'liga'; who?: Kind };
export const ITEMS: Item[] = [
  { id: 'tapete-redondo', slot: 'tapete', name: 'Tapete redondo', need: 0 },
  { id: 'quadro-pepe', slot: 'parede1', name: 'Quadro do Pepe', need: 0, who: 'p' },
  { id: 'planta', slot: 'chao1', name: 'Plantinha', need: 0 },
  { id: 'cortina-azul', slot: 'janela', name: 'Cortina azul', need: 6 },
  { id: 'bandeirolas', slot: 'bandeira', name: 'Bandeirinhas', need: 12 },
  { id: 'abajur', slot: 'chao2', name: 'Abajur', need: 18 },
  { id: 'tapete-xadrez', slot: 'tapete', name: 'Tapete de xadrez', need: 24 },
  { id: 'quadro-teca', slot: 'parede2', name: 'Quadro da Teca', need: 30, who: 'r' },
  { id: 'trofeu', slot: 'chao2', name: 'Troféu', need: 36 },
  { id: 'luzinhas', slot: 'bandeira', name: 'Luzinhas', need: 42 },
  { id: 'trono', slot: 'chao1', name: 'Tronozinho', need: 50 },
  { id: 'guirlanda', slot: 'bandeira', name: 'Guirlanda de estrelas', need: 56 },
  { id: 'cavalinho', slot: 'chao1', name: 'Cavalinho de balanço', need: 62 },
  { id: 'quadro-beto', slot: 'parede2', name: 'Quadro do Rei Beto', need: 70, who: 'k' },
  { id: 'tapete-real', slot: 'tapete', name: 'Tapete real', need: 78 },
  { id: 'bau', slot: 'chao2', name: 'Baú do tesouro', need: 'presente' },
  { id: 'relogio', slot: 'parede2', name: 'Relógio', need: 'presente' },
  { id: 'quadro-caco', slot: 'parede1', name: 'Quadro do Caco', need: 'presente', who: 'n' },
  { id: 'quadro-bia', slot: 'parede2', name: 'Quadro da Bia', need: 'presente', who: 'b' },
  { id: 'cortina-rosa', slot: 'janela', name: 'Cortina rosa', need: 'presente' },
  { id: 'estrela', slot: 'parede1', name: 'Estrela da Faísca', need: 'presente' },
  { id: 'livros', slot: 'chao1', name: 'Pilha de livros', need: 'presente' },
  { id: 'quadro-rita', slot: 'parede1', name: 'Quadro da Rita', need: 'presente', who: 'q' },
  { id: 'baloes', slot: 'chao2', name: 'Balões', need: 'presente' },
  // Prêmio por vencer o Lorde Bagunça, o chefão final da Liga dos Robôs.
  { id: 'taca-liga', slot: 'chao2', name: 'Taça da Liga', need: 'liga' },
  { id: 'mapa', slot: 'parede1', name: 'Mapa do reino', need: 'presente' },
];
/** Começo do castelo: tapete, quadro do Pepe e plantinha já colocados. */
export const DEFAULT_CASTLE: Record<string, string> = { tapete: 'tapete-redondo', parede1: 'quadro-pepe', chao1: 'planta' };
export const owned = (k: Kid) => { const s = totalStars(k); return ITEMS.filter(it => (typeof it.need === 'number' ? s >= it.need : (k.gifts ?? []).includes(it.id))); };
export const giftReady = (k: Kid) => k.giftDay !== today();
/** Próximo enfeite que se ganha com estrelas (ou nada, se já tem todos). */
export const nextItem = (stars: number) => ITEMS.filter(it => typeof it.need === 'number' && it.need > stars).sort((a, b) => (a.need as number) - (b.need as number))[0] ?? null;
/** Enfeites liberados ao passar de `a` para `b` estrelas. */
export const itemsUnlocked = (a: number, b: number) => ITEMS.filter(it => typeof it.need === 'number' && it.need > a && it.need <= b);
/** Quantas estrelas pedia o enfeite anterior ao próximo (para a barrinha de progresso). */
export const prevNeed = (stars: number) => Math.max(0, ...ITEMS.filter(it => typeof it.need === 'number' && it.need <= stars).map(it => it.need as number));
/** Sorteia o presente do dia: um enfeite de presente que a criança ainda não tem. */
export const drawGift = (k: Kid) => { const left = ITEMS.filter(it => it.need === 'presente' && !(k.gifts ?? []).includes(it.id)); return left.length ? left[Math.floor(Math.random() * left.length)] : null; };

/** Desenho de cada enfeite. */
export function ItemArt({ id, w }: { id: string; w: number }) {
  const it = ITEMS.find(x => x.id === id);
  if (it?.who) return (
    <View style={{ width: w, height: w * 1.15, borderRadius: 10, borderWidth: 4, borderColor: '#c9962f', backgroundColor: '#e3f4ff', alignItems: 'center', justifyContent: 'flex-end', overflow: 'hidden', transform: [{ rotate: '-3deg' }] }}>
      <View style={{ position: 'absolute', inset: 0, borderWidth: 2, borderColor: I, borderRadius: 6 }} />
      <KidPiece kind={it.who} size={w * 0.86} still />
    </View>
  );
  const S = (vb: string, h: number, kids: React.ReactNode) => <Svg width={w} height={w * h} viewBox={vb}>{kids}</Svg>;
  switch (id) {
    case 'tapete-redondo': return S('0 0 120 36', 0.3, <><Ellipse cx={60} cy={18} rx={57} ry={16} fill="#ff6b6b" stroke={I} strokeWidth={3} /><Ellipse cx={60} cy={18} rx={42} ry={11} fill="#ffc93c" /><Ellipse cx={60} cy={18} rx={26} ry={6.5} fill="#ff6b6b" /></>);
    case 'tapete-xadrez': return S('0 0 120 36', 0.3, <><Path d="M14 2 H106 L118 34 H2 Z" fill="#fff4dc" stroke={I} strokeWidth={3} strokeLinejoin="round" />{[0, 1, 2, 3, 4, 5].map(c => [0, 1].map(r => (c + r) % 2 ? <Path key={c + '-' + r} d={`M${14 + c * 15.3 - r * 6} ${2 + r * 16} h15.3 l${r ? 6 : 6} 16 h-15.3 Z`} fill="#5cb86a" /> : null))}</>);
    case 'planta': return S('0 0 40 56', 1.4, <><Path d="M20 30 Q8 20 6 6 Q18 12 20 30 Q24 10 36 8 Q32 24 20 30" fill="#5cb86a" stroke={I} strokeWidth={2.5} strokeLinejoin="round" /><Path d="M8 30 H32 L29 54 H11 Z" fill="#ff9a3d" stroke={I} strokeWidth={3} strokeLinejoin="round" /></>);
    case 'abajur': return S('0 0 40 60', 1.5, <><Path d="M8 22 L14 4 H26 L32 22 Z" fill="#ffc93c" stroke={I} strokeWidth={3} strokeLinejoin="round" /><Path d="M20 22 V52" stroke={I} strokeWidth={3} /><Rect x={10} y={52} width={20} height={6} rx={3} fill="#c98a52" stroke={I} strokeWidth={3} /></>);
    case 'taca-liga': return S('0 0 48 60', 1.25, <><Path d="M10 6 H38 V16 Q38 32 24 34 Q10 32 10 16 Z" fill="#ffc93c" stroke={I} strokeWidth={3} strokeLinejoin="round" /><Path d="M10 9 Q1 9 3 17 Q5 23 11 23 M38 9 Q47 9 45 17 Q43 23 37 23" stroke={I} strokeWidth={3} fill="none" /><Path d="M24 11 l2.4 5 l5.4 0.6 l-4 3.6 l1.2 5.4 l-5 -2.8 l-5 2.8 l1.2 -5.4 l-4 -3.6 l5.4 -0.6 Z" fill="#fff" stroke={I} strokeWidth={1.5} strokeLinejoin="round" /><Path d="M21 34 V42 H27 V34" fill="#ffc93c" stroke={I} strokeWidth={3} /><Rect x={11} y={42} width={26} height={12} rx={3} fill="#6b4fb8" stroke={I} strokeWidth={3} /><Path d="M16 48 h16" stroke="#ffc93c" strokeWidth={2.5} strokeLinecap="round" /></>);
    case 'trofeu': return S('0 0 44 52', 1.18, <><Path d="M10 4 H34 V14 Q34 28 22 30 Q10 28 10 14 Z" fill="#ffc93c" stroke={I} strokeWidth={3} strokeLinejoin="round" /><Path d="M10 8 Q2 8 4 15 Q6 20 11 20 M34 8 Q42 8 40 15 Q38 20 33 20" stroke={I} strokeWidth={3} fill="none" /><Path d="M19 30 V38 H25 V30" fill="#ffc93c" stroke={I} strokeWidth={3} /><Rect x={12} y={38} width={20} height={10} rx={3} fill="#c98a52" stroke={I} strokeWidth={3} /></>);
    case 'trono': return S('0 0 44 56', 1.27, <><Path d="M8 54 V30 H36 V54" fill="none" stroke={I} strokeWidth={3} /><Path d="M10 30 V8 Q22 0 34 8 V30 Z" fill="#ff6b6b" stroke={I} strokeWidth={3} strokeLinejoin="round" /><Rect x={6} y={28} width={32} height={10} rx={4} fill="#ffc93c" stroke={I} strokeWidth={3} /></>);
    case 'bau': return S('0 0 48 40', 0.83, <><Rect x={4} y={16} width={40} height={22} rx={4} fill="#c98a52" stroke={I} strokeWidth={3} /><Path d="M4 18 Q4 4 24 4 Q44 4 44 18 Z" fill="#b5733f" stroke={I} strokeWidth={3} strokeLinejoin="round" /><Rect x={20} y={14} width={8} height={10} rx={2} fill="#ffc93c" stroke={I} strokeWidth={2.5} /></>);
    case 'livros': return S('0 0 44 40', 0.9, <><Rect x={4} y={28} width={36} height={9} rx={2} fill="#4f86ff" stroke={I} strokeWidth={2.5} /><Rect x={8} y={18} width={30} height={10} rx={2} fill="#ff6b6b" stroke={I} strokeWidth={2.5} /><Rect x={6} y={8} width={32} height={10} rx={2} fill="#5cb86a" stroke={I} strokeWidth={2.5} /></>);
    case 'relogio': return S('0 0 44 44', 1, <><Circle cx={22} cy={22} r={18} fill="#fff" stroke={I} strokeWidth={3.5} /><Path d="M22 22 V11 M22 22 L30 26" stroke={I} strokeWidth={3} strokeLinecap="round" />{[0, 90, 180, 270].map(a => <Circle key={a} cx={22 + 13 * Math.cos((a * Math.PI) / 180)} cy={22 + 13 * Math.sin((a * Math.PI) / 180)} r={1.8} fill={I} />)}</>);
    case 'estrela': return S('-12 -12 24 24', 1, <Path d="M0 -10 L3 -3 L10 -3 L4.5 1.5 L6.5 9 L0 4.5 L-6.5 9 L-4.5 1.5 L-10 -3 L-3 -3 Z" fill="#ffc93c" stroke={I} strokeWidth={1.6} strokeLinejoin="round" />);
    case 'cortina-azul': case 'cortina-rosa': { const c = id === 'cortina-rosa' ? '#ff8fb1' : '#7cc8ff'; return S('0 0 50 44', 0.88, <><Path d="M2 3 H48" stroke={I} strokeWidth={3} /><Path d="M4 4 H18 Q12 22 18 42 H4 Z" fill={c} stroke={I} strokeWidth={2.5} strokeLinejoin="round" /><Path d="M46 4 H32 Q38 22 32 42 H46 Z" fill={c} stroke={I} strokeWidth={2.5} strokeLinejoin="round" /></>); }
    case 'bandeirolas': return S('0 0 60 24', 0.4, <><Path d="M2 4 Q30 14 58 4" stroke={I} strokeWidth={1.8} fill="none" />{[0, 1, 2, 3].map(i => { const x = 6 + i * 13, y = 4 + Math.sin(((x - 2) / 56) * Math.PI) * 7; return <Path key={i} d={`M${x} ${y} h10 l-5 10 Z`} fill={['#ff6b6b', '#ffc93c', '#5cb86a', '#7cc8ff'][i]} stroke={I} strokeWidth={1.4} strokeLinejoin="round" />; })}</>);
    case 'guirlanda': return S('0 0 60 24', 0.4, <><Path d="M2 4 Q30 16 58 4" stroke={I} strokeWidth={1.8} fill="none" />{[0, 1, 2, 3, 4].map(i => { const x = 7 + i * 11.5, y = 7 + Math.sin(((x - 2) / 56) * Math.PI) * 7; return <Path key={i} transform={`translate(${x} ${y}) scale(0.48)`} d="M0 -10 L3 -3 L10 -3 L4.5 1.5 L6.5 9 L0 4.5 L-6.5 9 L-4.5 1.5 L-10 -3 L-3 -3 Z" fill={i % 2 ? '#ffffff' : '#ffc93c'} stroke={I} strokeWidth={2.4} strokeLinejoin="round" />; })}</>);
    case 'cavalinho': return S('0 0 56 52', 0.93, <><Path d="M4 44 Q28 56 52 44" stroke={I} strokeWidth={4} fill="none" strokeLinecap="round" /><Path d="M14 44 L18 30 M40 44 L36 30" stroke={I} strokeWidth={3} /><Path d="M12 30 Q12 20 26 20 H36 L38 8 Q46 6 50 14 Q52 20 46 22 L44 30 Z" fill="#ff9a3d" stroke={I} strokeWidth={3} strokeLinejoin="round" /><Path d="M38 8 Q34 4 32 10" stroke={I} strokeWidth={2.5} fill="#ff6b6b" /><Circle cx={44} cy={13} r={2} fill={I} /><Path d="M12 26 Q4 24 6 32" stroke={I} strokeWidth={3} fill="none" strokeLinecap="round" /><Rect x={22} y={18} width={10} height={6} rx={2} fill="#ff6b6b" stroke={I} strokeWidth={2} /></>);
    case 'tapete-real': return S('0 0 120 36', 0.3, <><Ellipse cx={60} cy={18} rx={57} ry={16} fill="#9b7fe0" stroke={I} strokeWidth={3} /><Ellipse cx={60} cy={18} rx={47} ry={12} fill="none" stroke="#ffc93c" strokeWidth={3} strokeDasharray="5 4" /><Path d="M48 22 L50 12 L55 17 L60 9 L65 17 L70 12 L72 22 Z" fill="#ffc93c" stroke={I} strokeWidth={2} strokeLinejoin="round" /></>);
    case 'baloes': return S('0 0 44 64', 1.45, <><Path d="M14 30 Q18 46 22 62 M30 28 Q26 46 22 62 M22 22 V62" stroke={I} strokeWidth={1.6} fill="none" /><Ellipse cx={14} cy={18} rx={10} ry={12} fill="#ff6b6b" stroke={I} strokeWidth={2.5} /><Ellipse cx={31} cy={16} rx={10} ry={12} fill="#7cc8ff" stroke={I} strokeWidth={2.5} /><Ellipse cx={22} cy={12} rx={9} ry={11} fill="#ffc93c" stroke={I} strokeWidth={2.5} /><Ellipse cx={19} cy={8} rx={2.5} ry={3.5} fill="#fff" opacity={0.7} /></>);
    case 'mapa': return S('0 0 52 44', 0.85, <><Path d="M3 6 L17 2 L35 8 L49 4 V38 L35 42 L17 36 L3 40 Z" fill="#fff4dc" stroke={I} strokeWidth={3} strokeLinejoin="round" /><Path d="M17 2 V36 M35 8 V42" stroke={I} strokeWidth={1.5} opacity={0.5} /><Path d="M8 32 Q14 20 24 26 T42 14" stroke="#ff6b6b" strokeWidth={2.5} fill="none" strokeDasharray="3 3" strokeLinecap="round" /><Path d="M38 10 l8 8 M46 10 l-8 8" stroke="#ff6b6b" strokeWidth={3} strokeLinecap="round" /><Circle cx={10} cy={14} r={4} fill="#5cb86a" stroke={I} strokeWidth={1.5} /></>);
    case 'luzinhas': return S('0 0 60 24', 0.4, <><Path d="M2 4 Q30 16 58 4" stroke={I} strokeWidth={1.8} fill="none" />{[0, 1, 2, 3, 4].map(i => { const x = 7 + i * 11.5, y = 6 + Math.sin(((x - 2) / 56) * Math.PI) * 7; return <Circle key={i} cx={x} cy={y} r={3.6} fill={['#ffc93c', '#ff6b6b', '#7cc8ff', '#5cb86a', '#ffc93c'][i]} stroke={I} strokeWidth={1.2} />; })}</>);
    default: return null;
  }
}

/** Presente do dia: a Faísca traz uma caixinha que abre e mostra o enfeite. */
export function GiftPop({ item, onClose, onPlace }: { item: Item | null; onClose: () => void; onPlace: () => void }) {
  const v = useRef(new Animated.Value(0)).current;
  const [open, setOpen] = useState(false);
  useEffect(() => { Animated.spring(v, { toValue: 1, speed: 10, bounciness: 12, useNativeDriver: ND }).start(); }, []);
  return (
    <View style={{ position: 'absolute', left: 0, top: 0, right: 0, bottom: 0, backgroundColor: 'rgba(38,50,77,0.55)', alignItems: 'center', justifyContent: 'center', padding: 24, zIndex: 70 }}>
      <Animated.View style={{ width: '100%', maxWidth: 380, transform: [{ scale: v }] }}>
        <KCard style={{ alignItems: 'center', gap: 12, padding: 20 }}>
          <Faisca size={64} />
          <Text style={{ fontFamily: KF.title, fontSize: 24, color: K.ink, textAlign: 'center' }}>{item ? (open ? `Você ganhou: ${item.name}!` : 'Trouxe um presente!') : 'Você já tem todos os presentes!'}</Text>
          {item ? (open ? (
            <View style={{ alignItems: 'center', justifyContent: 'center', minHeight: 110 }}><ItemArt id={item.id} w={item.slot === 'tapete' ? 160 : 90} /></View>
          ) : (
            <Pressable accessibilityLabel="Abrir presente" onPress={() => { sfx('open'); setOpen(true); }}>
              <Svg width={110} height={110} viewBox="0 0 60 60"><Rect x={8} y={24} width={44} height={32} rx={4} fill="#ff6b6b" stroke={I} strokeWidth={3} /><Rect x={5} y={16} width={50} height={10} rx={3} fill="#ff8a8a" stroke={I} strokeWidth={3} /><Rect x={26} y={16} width={8} height={40} fill="#ffc93c" stroke={I} strokeWidth={2.5} /><Path d="M30 16 Q18 2 14 10 Q12 16 30 16 Q42 2 46 10 Q48 16 30 16" fill="#ffc93c" stroke={I} strokeWidth={2.5} strokeLinejoin="round" /></Svg>
            </Pressable>
          )) : <Text style={{ fontFamily: KF.semi, fontSize: 16, color: K.ink, textAlign: 'center' }}>Ela volta amanhã com um abraço de estrela.</Text>}
          {item && !open ? <Text style={{ fontFamily: KF.semi, fontSize: 15, color: K.ink }}>Toque na caixinha!</Text> : null}
          {item && open ? <KBtn title="Colocar no meu castelo" onPress={onPlace} style={{ alignSelf: 'stretch' }} /> : null}
          {!item || open ? <KBtn kind="white" small title="Fechar" onPress={onClose} style={{ alignSelf: 'stretch' }} /> : null}
        </KCard>
      </Animated.View>
    </View>
  );
}

const SLOTS: { slot: Slot; label: string }[] = [
  { slot: 'bandeira', label: 'Teto' }, { slot: 'janela', label: 'Janela' }, { slot: 'parede1', label: 'Parede' }, { slot: 'parede2', label: 'Parede' },
  { slot: 'chao1', label: 'Chão' }, { slot: 'chao2', label: 'Chão' }, { slot: 'tapete', label: 'Tapete' },
];

/** O quarto do castelo, com os cantinhos para decorar. */
export function CastleRoom({ kid, w, onChange }: { kid: Kid; w: number; onChange: (slot: Slot, id: string | null) => void }) {
  const h = w * 1.02;
  const mine = owned(kid);
  const pick = kid.castle ?? DEFAULT_CASTLE;
  const [spark, setSpark] = useState<{ slot: Slot; n: number } | null>(null);
  const cycle = (slot: Slot) => {
    const opts = mine.filter(it => it.slot === slot).map(it => it.id);
    if (!opts.length) { sfx('bad'); return; }
    const cur = pick[slot] ?? null; const i = cur ? opts.indexOf(cur) : -1;
    const nx = i + 1 >= opts.length ? null : opts[i + 1];
    sfx(nx ? 'magic' : 'pop'); onChange(slot, nx); setSpark({ slot, n: Date.now() });
  };
  const box = (slot: Slot, left: number, top: number, bw: number, bh: number, content: React.ReactNode) => {
    const has = !!pick[slot]; const can = mine.some(it => it.slot === slot);
    return (
      <Pressable key={slot} accessibilityLabel={`Decorar: ${SLOTS.find(s => s.slot === slot)!.label}`} onPress={() => cycle(slot)} style={{ position: 'absolute', left, top, width: bw, height: bh, alignItems: 'center', justifyContent: 'center' }}>
        {has ? content : can ? (
          <View style={{ width: Math.min(bw, bh, 46), height: Math.min(bw, bh, 46), borderRadius: 30, borderWidth: 3, borderStyle: 'dashed', borderColor: 'rgba(38,50,77,0.45)', alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(255,255,255,0.5)' }}>
            <Text style={{ fontFamily: KF.title, fontSize: 22, color: K.ink }}>+</Text>
          </View>
        ) : null}
        {spark?.slot === slot ? <View key={spark.n} pointerEvents="none" style={{ position: 'absolute', top: -6, right: 0 }}><Twinkle size={22} color="#ffe38a" /></View> : null}
      </Pressable>
    );
  };
  const curtain = pick.janela === 'cortina-rosa' ? '#ff8fb1' : '#7cc8ff';
  return (
    <View style={{ width: w, height: h, borderRadius: 26, borderWidth: 4, borderColor: I, overflow: 'hidden', backgroundColor: '#fff4dc', alignSelf: 'center' }}>
      {/* Parede listrada e chão de tábuas */}
      <View style={{ position: 'absolute', left: 0, right: 0, top: 0, height: h * 0.66, flexDirection: 'row' }}>
        {Array.from({ length: 10 }, (_, i) => <View key={i} style={{ flex: 1, backgroundColor: i % 2 ? '#fff4dc' : '#ffeccc' }} />)}
      </View>
      <View style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: h * 0.34, backgroundColor: '#c98a52', borderTopWidth: 4, borderColor: I }}>
        {[0.25, 0.5, 0.75].map(y => <View key={y} style={{ position: 'absolute', left: 0, right: 0, top: `${y * 100}%` as any, height: 2, backgroundColor: '#a86e3f' }} />)}
      </View>
      {/* Janela com o céu do reino */}
      <View style={{ position: 'absolute', left: w * 0.32, top: h * 0.1, width: w * 0.36, height: h * 0.34, borderTopLeftRadius: w * 0.18, borderTopRightRadius: w * 0.18, borderWidth: 4, borderColor: I, backgroundColor: '#9fd8ff', overflow: 'hidden' }}>
        <View style={{ position: 'absolute', right: '14%', top: '16%', width: w * 0.08, height: w * 0.08, borderRadius: w, backgroundColor: '#ffc93c', borderWidth: 3, borderColor: I }} />
        <View style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: '26%', backgroundColor: '#5cb86a', borderTopWidth: 3, borderColor: I }} />
        <View style={{ position: 'absolute', left: '50%', top: 0, bottom: 0, width: 4, marginLeft: -2, backgroundColor: I }} />
      </View>
      {box('janela', w * 0.22, h * 0.08, w * 0.56, h * 0.4, (
        <Svg width={w * 0.56} height={h * 0.4} viewBox="0 0 100 70" preserveAspectRatio="none">
          <Path d="M2 2 H22 Q14 36 22 68 H2 Z" fill={curtain} stroke={I} strokeWidth={2.5} strokeLinejoin="round" />
          <Path d="M98 2 H78 Q86 36 78 68 H98 Z" fill={curtain} stroke={I} strokeWidth={2.5} strokeLinejoin="round" />
          <Path d="M0 2 H100" stroke={I} strokeWidth={4} />
        </Svg>
      ))}
      {box('bandeira', 0, 0, w, h * 0.09, pick.bandeira === 'guirlanda' ? (
        <Svg width={w} height={h * 0.09} viewBox="0 0 200 20" preserveAspectRatio="none">
          <Path d="M0 3 Q100 14 200 3" stroke={I} strokeWidth={1.6} fill="none" />
          {Array.from({ length: 9 }, (_, i) => { const x = i * 22 + 12, y = 4 + 9 * Math.sin((x / 200) * Math.PI); return <Path key={i} transform={`translate(${x} ${y}) scale(0.5 0.42)`} d="M0 -10 L3 -3 L10 -3 L4.5 1.5 L6.5 9 L0 4.5 L-6.5 9 L-4.5 1.5 L-10 -3 L-3 -3 Z" fill={i % 2 ? '#ffffff' : '#ffc93c'} stroke={I} strokeWidth={2} strokeLinejoin="round" />; })}
        </Svg>
      ) : pick.bandeira === 'luzinhas' ? (
        <Svg width={w} height={h * 0.09} viewBox="0 0 200 20" preserveAspectRatio="none">
          <Path d="M0 4 Q50 16 100 4 Q150 16 200 4" stroke={I} strokeWidth={1.6} fill="none" />
          {Array.from({ length: 11 }, (_, i) => <Circle key={i} cx={i * 19 + 5} cy={4 + 9 * Math.sin(((i * 19 + 5) % 100) / 100 * Math.PI)} r={3} fill={['#ffc93c', '#ff6b6b', '#7cc8ff', '#5cb86a'][i % 4]} stroke={I} strokeWidth={1} />)}
        </Svg>
      ) : (
        <Svg width={w} height={h * 0.09} viewBox="0 0 200 20" preserveAspectRatio="none">
          <Path d="M0 3 Q100 12 200 3" stroke={I} strokeWidth={1.6} fill="none" />
          {Array.from({ length: 10 }, (_, i) => { const x = i * 20 + 4, y = 3 + 9 * Math.sin((x / 200) * Math.PI); return <Path key={i} d={`M${x} ${y} L${x + 12} ${y} L${x + 6} ${y + 10} Z`} fill={['#ff6b6b', '#ffc93c', '#5cb86a', '#7cc8ff', '#9b7fe0'][i % 5]} stroke={I} strokeWidth={1} strokeLinejoin="round" />; })}
        </Svg>
      ))}
      {box('parede1', w * 0.04, h * 0.16, w * 0.24, h * 0.3, pick.parede1 ? <ItemArt id={pick.parede1} w={w * 0.18} /> : null)}
      {box('parede2', w * 0.72, h * 0.16, w * 0.24, h * 0.3, pick.parede2 ? <ItemArt id={pick.parede2} w={w * 0.18} /> : null)}
      {box('tapete', w * 0.14, h * 0.8, w * 0.72, h * 0.18, pick.tapete ? <ItemArt id={pick.tapete} w={w * 0.66} /> : null)}
      {box('chao1', w * 0.02, h * 0.52, w * 0.24, h * 0.34, pick.chao1 ? <ItemArt id={pick.chao1} w={w * 0.16} /> : null)}
      {box('chao2', w * 0.74, h * 0.52, w * 0.24, h * 0.34, pick.chao2 ? <ItemArt id={pick.chao2} w={w * 0.16} /> : null)}
      {/* A criança (o avatar) no meio do quarto */}
      <View style={{ position: 'absolute', left: w * 0.5 - w * 0.13, top: h * 0.6, width: w * 0.26, alignItems: 'center' }}>
        <KidPiece kind={kid.avatar} size={w * 0.26} mood="feliz" tickle />
      </View>
    </View>
  );
}

/** Lista dos enfeites: os que já tem e quanto falta para os próximos. */
export function CastleShelf({ kid }: { kid: Kid }) {
  const mine = new Set(owned(kid).map(i => i.id)); const s = totalStars(kid);
  const next = ITEMS.filter(it => typeof it.need === 'number' && it.need > s).sort((a, b) => (a.need as number) - (b.need as number))[0];
  return (
    <KCard style={{ gap: 10 }}>
      <Text style={{ fontFamily: KF.title, fontSize: 19, color: K.ink }}>Coisas do castelo: {mine.size} de {ITEMS.length}</Text>
      {next ? <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}><Star size={18} /><Text style={{ fontFamily: KF.semi, fontSize: 15, color: K.ink, flex: 1 }}>Com {next.need} estrelas você ganha: {next.name}</Text></View> : null}
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
        {ITEMS.map(it => {
          const got = mine.has(it.id);
          return (
            <View key={it.id} style={{ width: 64, height: 72, borderRadius: 14, borderWidth: 2.5, borderColor: got ? I : '#c9d6e3', backgroundColor: got ? '#e3f4ff' : '#f1f5f9', alignItems: 'center', justifyContent: 'center', gap: 2 }}>
              {got ? <View style={{ transform: [{ scale: 0.85 }] }}><ItemArt id={it.id} w={it.slot === 'tapete' ? 56 : 34} /></View> : <Text style={{ fontFamily: KF.title, fontSize: 20, color: '#9fb0c4' }}>?</Text>}
              <Text style={{ fontFamily: KF.semi, fontSize: 11, color: got ? K.ink : '#7f8ea3' }}>{got ? 'Seu!' : it.need === 'presente' ? 'Presente' : it.need === 'liga' ? 'Vença a Liga' : `${it.need} estrelas`}</Text>
            </View>
          );
        })}
      </View>
    </KCard>
  );
}
