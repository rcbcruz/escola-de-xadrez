// Os conjuntos de peças na tela: fileira, captura de demonstração, prêmio e selinho de moedas.
// A Coleção e a Loja (a vitrine, um conjunto de perto, comprar) ficam em app/ShopScreens.tsx.
import React, { useEffect, useRef, useState } from 'react';
import { Animated, Easing, Platform, Text, View } from 'react-native';
import { botById, de } from './arena';
import type { Kind } from './engine';
import type { Kid } from './profiles';
import { RobotArt } from './Robot';
import { CaptureFx } from './Captures';
import { ATTACK_NAME, AttackFx, hitMs } from './Attacks';
import { BoardLook, kidSkin, Skin } from './skins';
import { MentorArt } from './Mentor';
import { useCalm } from './motion';
import { boardById } from './boards';
import { AURA, Motif, SquareArt } from './BoardFx';
import { sfx } from './sfx';
import { Coin, K, KBtn, KCard, KF, KidPiece, PieceOn } from './ui';

const ND = Platform.OS !== 'web';
const TEAM: Kind[] = ['p', 'n', 'b', 'r', 'q', 'k'];

/** Fileira do tabuleiro do conjunto com as seis peças em cima: os personagens de perto ou, com `board`, como ficam na partida. */
export function SkinRow({ skin, size, color = 'w', still, gold, board, look = skin }: { skin: Skin; /** Tabuleiro embaixo (padrão: o do conjunto). */ look?: BoardLook; size: number; color?: 'w' | 'b'; still?: boolean; gold?: boolean; board?: boolean }) {
  const own = boardById(look.id);
  return (
    <View style={{ flexDirection: 'row', alignSelf: 'center', borderRadius: 10, borderWidth: 3, borderColor: look.board.frame, overflow: 'visible' }}>
      {TEAM.map((k, i) => (
        <View key={k} style={{ width: size, height: size, backgroundColor: i % 2 ? look.board.dark : look.board.light, alignItems: 'center', justifyContent: 'center', borderTopLeftRadius: i === 0 ? 7 : 0, borderBottomLeftRadius: i === 0 ? 7 : 0, borderTopRightRadius: i === 5 ? 7 : 0, borderBottomRightRadius: i === 5 ? 7 : 0 }}>
          {own ? <SquareArt id={own.id} x={i} y={0} light={i % 2 === 0} size={size} /> : null}
          {board ? <PieceOn kind={k} color={color} size={size * 0.93} skin={skin.id} still={still} gold={gold} /> : <KidPiece kind={k} color={color} size={size * 0.9} skin={skin.id} still={still} gold={gold} />}
        </View>
      ))}
    </View>
  );
}

/** Quem dá o conjunto (o robô, com a cara de amigo quando já foi vencido). */
export const Giver = ({ skin, beat, size }: { skin: Skin; beat: boolean; size: number }) => {
  if (skin.master) return <MentorArt id={skin.master} size={size} stage={beat ? 3 : 0} />;
  if (!skin.from) return null;
  const b = botById(skin.from);
  return <RobotArt color={b.color} size={size} look={b.look} shadow={!beat} mood={beat ? (b.boss ? 'amigo' : 'feliz') : b.boss ? 'bravo' : 'feliz'} />;
};

/** Uma captura de verdade num tabuleirinho: `kind` sai da casa dela e captura `victim`. Usado na Coleção, na Loja, no prêmio e no
 *  "vídeo" dos mestres. `run` muda a cada repetição; sem ele, as peças ficam esperando. */
export const DEMO_FROM: Record<Kind, [number, number]> = { p: [1, 3], n: [0, 3], b: [3, 3], r: [0, 2], q: [0, 2], k: [3, 2] };
const DEMO_TO: [number, number] = [2, 2];
export function CaptureStage({ skin, size, kind, victim = 'p', run, onDone }: { skin: Skin; size: number; kind: Kind; victim?: Kind; run: number | null; onDone?: () => void }) {
  const [fx, fy] = DEMO_FROM[kind], [tx, ty] = DEMO_TO; const s = size;
  const hit = hitMs(kind, Math.max(Math.abs(fx - tx), Math.abs(fy - ty))); const [on, setOn] = useState(false);
  useEffect(() => {
    setOn(false); if (run === null) return;
    const a = setTimeout(() => setOn(true), hit), b = setTimeout(() => onDone?.(), hit + 1900);
    return () => { clearTimeout(a); clearTimeout(b); };
  }, [run]);
  const who = <PieceOn kind={kind} color="w" size={s * 0.94} skin={skin.id} still mood={on ? 'animado' : 'feliz'} />;
  const foe = (mood: 'perigo' | 'tonto') => <PieceOn kind={victim} color="b" size={s * 0.94} skin={skin.id} still mood={mood} />;
  const at = (x: number, y: number, z: number, child: React.ReactNode, key: string) => <View key={key} pointerEvents="none" style={{ position: 'absolute', left: x * s, top: y * s, width: s, height: s, zIndex: z, alignItems: 'center', justifyContent: 'center' }}>{child}</View>;
  return (
    <View style={{ borderRadius: 12, borderWidth: 4, borderColor: skin.board.frame, overflow: 'hidden', alignSelf: 'center' }}>
      <View style={{ width: s * 4, height: s * 4 }}>
        {Array.from({ length: 16 }, (_, i) => { const x = i % 4, y = Math.floor(i / 4); return <View key={i} style={{ position: 'absolute', left: x * s, top: y * s, width: s, height: s, backgroundColor: (x + y) % 2 ? skin.board.dark : skin.board.light, alignItems: 'center', justifyContent: 'center' }}>{(x + y) % 2 ? <View style={{ opacity: 0.17 }}><Motif id={AURA[skin.id].m} color="#ffffff" size={s * 0.6} /></View> : null}</View>; })}
        {run === null ? [at(fx, fy, 2, who, 'a'), at(tx, ty, 1, foe('perigo'), 'b')] : [
          at(tx, ty, on ? 4 : 1, <CaptureFx key={run} skin={skin} size={s} info={{ kind: victim, hit, ox: -0.95, oy: -0.92, room: [2.5, 1.5] }} before={foe('perigo')}>{foe('tonto')}</CaptureFx>, 'c' + run),
          at(tx, ty, 3, <AttackFx key={run} kind={kind} skin={skin} size={s} dx={(fx - tx) * s} dy={(fy - ty) * s} hit={hit}>{who}</AttackFx>, 'd' + run),
        ]}
      </View>
    </View>
  );
}

/** "Ver as animações": cada toque mostra o golpe de uma peça do conjunto (começa pelo cavalo). */
const SHOW: [Kind, Kind][] = [['n', 'p'], ['r', 'b'], ['q', 'r'], ['b', 'n'], ['p', 'q'], ['k', 'p']];
export function FxDemo({ skin, size = 56 }: { skin: Skin; size?: number }) {
  const [i, setI] = useState(0); const [run, setRun] = useState<number | null>(null);
  const [kind, victim] = SHOW[i % SHOW.length];
  return (
    <View style={{ alignItems: 'center', gap: 8 }}>
      <CaptureStage skin={skin} size={size} kind={kind} victim={victim} run={run} onDone={() => { setRun(null); setI(k => k + 1); }} />
      <KBtn small kind="white" title={run !== null ? ATTACK_NAME[kind] : i ? 'Ver o próximo golpe' : 'Ver as animações'} onPress={() => { if (run === null) { sfx('capture'); setRun(Date.now()); } }} />
    </View>
  );
}

/** As peças mais transformadas do conjunto, grandes, para ver de perto. */
export function Spotlight({ skin }: { skin: Skin }) {
  const show: [Kind, 'w' | 'b'][] = [['n', 'w'], ['k', 'b'], ['q', 'w']];
  return (
    <View style={{ flexDirection: 'row', alignSelf: 'center', borderRadius: 14, borderWidth: 3, borderColor: skin.board.frame, overflow: 'hidden' }}>
      {show.map(([k, c], i) => (
        <View key={k} style={{ width: 92, height: 92, backgroundColor: i % 2 ? skin.board.dark : skin.board.light, alignItems: 'center', justifyContent: 'center' }}>
          <KidPiece kind={k} color={c} size={80} skin={skin.id} />
        </View>
      ))}
    </View>
  );
}

/** Moedas da criança num selinho. `coinRef` = a moeda desenhada (é para lá que voam as moedas ganhas, em `CoinFly.tsx`). */
export const CoinPill = ({ n, big, coinRef }: { n: number; big?: boolean; coinRef?: React.Ref<React.ComponentRef<typeof View>> }) => (
  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5, backgroundColor: K.card, borderRadius: 20, borderWidth: 3, borderColor: K.ink, paddingHorizontal: big ? 11 : 8, paddingVertical: big ? 6 : 3 }}>
    <View ref={coinRef}><Coin size={big ? 22 : 18} /></View><Text style={{ fontFamily: KF.title, fontSize: big ? 17 : 15, color: K.ink }}>{n}</Text>
  </View>
);

/** Prêmio na vitória da Liga: as peças do adversário caem no tabuleiro, uma de cada vez. */
export function SkinPrize({ skin, kid, onUse, onSee }: { skin: Skin; kid: Kid; onUse: () => void; onSee: () => void }) {
  const bot = skin.from ? botById(skin.from) : null;
  return <Prize skin={skin} title={skin.master ? `Você virou Mestre! Prêmio: ${skin.name}` : `Você ganhou as peças ${bot ? de(bot) : ''}!`} on={kidSkin(kid).id === skin.id} onUse={onUse} onSee={onSee} delay={2300} />;
}

/** As peças novas caem no tabuleiro, uma de cada vez. */
export function Prize({ skin, title, on, onUse, onSee, delay = 0 }: { skin: Skin; title: string; on: boolean; /** Sem eles, só a festa (a tela já tem o botão de usar). */ onUse?: () => void; onSee?: () => void; delay?: number }) {
  const calm = useCalm();
  const drops = useRef(TEAM.map(() => new Animated.Value(calm ? 1 : 0))).current;
  const pop = useRef(new Animated.Value(calm ? 1 : 0)).current;
  useEffect(() => {
    if (calm) return;
    Animated.sequence([
      Animated.delay(delay),
      Animated.spring(pop, { toValue: 1, speed: 10, bounciness: 10, useNativeDriver: ND }),
      Animated.stagger(140, drops.map(d => Animated.timing(d, { toValue: 1, duration: 420, easing: Easing.out(Easing.back(2.2)), useNativeDriver: ND }))),
    ]).start();
    const t = setTimeout(() => sfx('magic'), delay + 100);
    return () => clearTimeout(t);
  }, []);
  const s = 46;
  return (
    <Animated.View style={{ opacity: pop, transform: [{ scale: pop.interpolate({ inputRange: [0, 1], outputRange: [0.5, 1] }) }] }}>
      <KCard style={{ alignItems: 'center', gap: 10, backgroundColor: '#fff7d6' }}>
        <Text style={{ fontFamily: KF.title, fontSize: 21, color: K.ink, textAlign: 'center' }}>{title}</Text>
        <View style={{ flexDirection: 'row', borderRadius: 10, borderWidth: 3, borderColor: skin.board.frame }}>
          {TEAM.map((k, i) => (
            <View key={k} style={{ width: s, height: s, backgroundColor: i % 2 ? skin.board.dark : skin.board.light, alignItems: 'center', justifyContent: 'center' }}>
              <Animated.View style={{ opacity: drops[i], transform: [{ translateY: drops[i].interpolate({ inputRange: [0, 1], outputRange: [-s * 1.4, 0] }) }] }}>
                <KidPiece kind={k} color="w" size={s * 0.9} skin={skin.id} />
              </Animated.View>
            </View>
          ))}
        </View>
        <Text style={{ fontFamily: KF.semi, fontSize: 15, color: K.ink, textAlign: 'center' }}>{skin.name}: {skin.about}</Text>
        {onSee ? <FxDemo skin={skin} size={52} /> : null}
        {on && onSee ? <Text style={{ fontFamily: KF.title, fontSize: 15, color: K.ok }}>Já estão nas suas peças!</Text>
          : onUse ? <KBtn small title="Usar estas peças agora" onPress={onUse} style={{ alignSelf: 'stretch' }} /> : null}
        {onSee ? <KBtn small kind="white" title="Ver minhas peças" onPress={onSee} style={{ alignSelf: 'stretch' }} /> : null}
      </KCard>
    </Animated.View>
  );
}

/** Pequena prévia do prêmio na lista da Liga. */
export function PrizeTag({ skin, won, dark }: { skin: Skin; won: boolean; dark?: boolean }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, alignSelf: 'flex-start', backgroundColor: dark ? '#40366a' : '#fffbea', borderRadius: 12, borderWidth: 2, borderColor: dark ? '#6b5fa0' : K.ink, paddingLeft: 4, paddingRight: 8, paddingVertical: 1 }}>
      <View style={{ flexDirection: 'row' }}>{(['p', 'n', 'k'] as Kind[]).map(k => <KidPiece key={k} kind={k} size={28} skin={skin.id} still />)}</View>
      <Text style={{ fontFamily: KF.semi, fontSize: 14, color: dark ? '#e6dcff' : K.ink }}>{won ? 'Peças ganhas!' : 'Prêmio: as peças dele'}</Text>
    </View>
  );
}

