// Moldura do mapa do Xequinho: botão grande "JOGAR", barra de ícones embaixo e a engrenagem de ajustes.
import React, { useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import Svg, { Circle, Path, Rect, SvgXml } from 'react-native-svg';
import { PIECES } from '../data/pieces';
import type { Kind } from './engine';
import type { PieceStyle } from './prefs';
import { sfx } from './sfx';
import { Coin, K, KBtn, KF, KidPiece, Lock } from './ui';

/** Engrenagem (abre os ajustes). */
export const Gear = ({ size = 24, color = K.ink }: { size?: number; color?: string }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24">
    <Path d="M10.3 2h3.4l.5 2.6 1.9.8 2.2-1.5 2.4 2.4-1.5 2.2.8 1.9 2.6.5v3.4l-2.6.5-.8 1.9 1.5 2.2-2.4 2.4-2.2-1.5-1.9.8-.5 2.6h-3.4l-.5-2.6-1.9-.8-2.2 1.5-2.4-2.4 1.5-2.2-.8-1.9L2 13.7v-3.4l2.6-.5.8-1.9-1.5-2.2 2.4-2.4 2.2 1.5 1.9-.8z" fill="#ffffff" stroke={color} strokeWidth={2} strokeLinejoin="round" />
    <Circle cx={12} cy={12} r={3.6} fill={K.yellow} stroke={color} strokeWidth={2} />
  </Svg>
);

/** Botão grande do mapa: leva direto para o próximo passo da aventura, com a cara e o nome dele. */
export function PlayButton({ hero = 'p', art, color, sub, onPress }: { hero?: Kind; /** Desenho no lugar da peça (robô, mestre). */ art?: React.ReactNode; color: string; sub: string; onPress: () => void }) {
  return (
    <Pressable accessibilityLabel={`Jogar: ${sub}`} onPress={() => { sfx('pop'); onPress(); }}
      style={({ pressed }) => ({ alignSelf: 'stretch', borderRadius: 28, backgroundColor: K.ink, paddingBottom: pressed ? 2 : 8, marginTop: pressed ? 6 : 0 })}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: K.yellow, borderRadius: 26, borderWidth: 4, borderColor: K.ink, paddingVertical: 10, paddingHorizontal: 14 }}>
        <View style={{ width: 70, height: 70, borderRadius: 35, backgroundColor: color, borderWidth: 3, borderColor: K.ink, alignItems: 'center', justifyContent: 'center' }}>{art ?? <KidPiece kind={hero} size={60} mood="animado" />}</View>
        <View style={{ flex: 1 }}>
          <Text style={{ fontFamily: KF.title, fontSize: 34, lineHeight: 38, color: K.ink }}>JOGAR</Text>
          <Text numberOfLines={2} style={{ fontFamily: KF.semi, fontSize: 15, color: K.ink }}>{sub}</Text>
        </View>
        <Svg width={34} height={34} viewBox="0 0 34 34"><Circle cx={17} cy={17} r={15} fill="#ffffff" stroke={K.ink} strokeWidth={3} /><Path d="M13 9 L24 17 L13 25 Z" fill={K.ink} /></Svg>
      </View>
    </Pressable>
  );
}

export type BarItem = { id: string; label: string; icon: React.ReactNode; locked?: string; onPress: () => void };
/** Barra de ícones fixa embaixo do mapa. Item trancado mostra o cadeado e diz quando abre. */
export function BottomBar({ items, bottom }: { items: BarItem[]; bottom: number }) {
  const [note, setNote] = useState<string | null>(null);
  return (
    <View style={{ position: 'absolute', left: 0, right: 0, bottom: 0, paddingBottom: bottom + 6, paddingTop: 6, paddingHorizontal: 8, backgroundColor: '#ffffff', borderTopWidth: 3, borderColor: K.ink }}>
      {note ? (
        <View style={{ position: 'absolute', left: 12, right: 12, bottom: '100%', marginBottom: 8, backgroundColor: K.card, borderRadius: 16, borderWidth: 3, borderColor: K.ink, padding: 10 }}>
          <Text style={{ fontFamily: KF.semi, fontSize: 15, color: K.ink, textAlign: 'center' }}>{note}</Text>
        </View>
      ) : null}
      <View style={{ flexDirection: 'row', justifyContent: 'space-around', maxWidth: 560, alignSelf: 'center', width: '100%' }}>
        {items.map(it => (
          <Pressable key={it.id} accessibilityLabel={it.label} onPress={() => {
            sfx('pop');
            if (it.locked) { setNote(it.locked); setTimeout(() => setNote(null), 2600); return; }
            setNote(null); it.onPress();
          }} style={({ pressed }) => ({ alignItems: 'center', gap: 2, minWidth: 60, transform: [{ translateY: pressed ? 2 : 0 }] })}>
            <View style={{ width: 46, height: 46, borderRadius: 16, backgroundColor: it.locked ? '#eef3f8' : '#fff7d6', borderWidth: 3, borderColor: it.locked ? '#9fb0c4' : K.ink, alignItems: 'center', justifyContent: 'center' }}>
              {it.icon}
              {it.locked ? <View style={{ position: 'absolute', right: -6, top: -6, backgroundColor: '#ffffff', borderRadius: 10, padding: 2 }}><Lock size={14} color="#9fb0c4" /></View> : null}
            </View>
            <Text style={{ fontFamily: KF.semi, fontSize: 14, color: it.locked ? K.mute : K.ink }}>{it.label}</Text>
          </Pressable>
        ))}
      </View>
    </View>
  );
}

/** Ícones da barra (desenhos simples, no traço do Xequinho). */
export const Icons = {
  coin: <Coin size={30} />,
  trophy: (
    <Svg width={30} height={30} viewBox="0 0 30 30"><Path d="M8 4h14v7q0 8-7 9q-7-1-7-9z" fill={K.yellow} stroke={K.ink} strokeWidth={2.5} strokeLinejoin="round" /><Path d="M8 7H4q0 6 5 6 M22 7h4q0 6-5 6" fill="none" stroke={K.ink} strokeWidth={2.5} /><Rect x={10} y={22} width={10} height={5} rx={2} fill="#c98a52" stroke={K.ink} strokeWidth={2.5} /></Svg>
  ),
  book: (
    <Svg width={30} height={30} viewBox="0 0 30 30"><Path d="M4 6q5-2 11 1v18q-6-3-11-1z M26 6q-5-2-11 1v18q6-3 11-1z" fill="#ffffff" stroke={K.ink} strokeWidth={2.5} strokeLinejoin="round" /><Path d="M7 11h5 M18 11h5 M7 15h5 M18 15h5" stroke="#9fb0c4" strokeWidth={2} strokeLinecap="round" /></Svg>
  ),
  bolt: (
    <Svg width={30} height={30} viewBox="0 0 30 30"><Path d="M17 3 L6 17 h8 l-2 10 L24 12 h-8 z" fill="#ff9a3d" stroke={K.ink} strokeWidth={2.5} strokeLinejoin="round" /></Svg>
  ),
};

/** Alto-falante e lâmpada desenhados no traço do Xequinho (emoji muda de cara em cada celular). */
export const SpeakerIcon = ({ size = 22 }: { size?: number }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24"><Path d="M3 9h4l5-4v14l-5-4H3z" fill={K.yellow} stroke={K.ink} strokeWidth={2.2} strokeLinejoin="round" /><Path d="M15.5 8.5q2 3.5 0 7 M18.5 6q4 6 0 12" fill="none" stroke={K.ink} strokeWidth={2.2} strokeLinecap="round" /></Svg>
);
export const BulbIcon = ({ size = 22, on }: { size?: number; on?: boolean }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24"><Path d="M12 2.5a6.5 6.5 0 0 0-3.8 11.8c.6.5.8 1 .8 1.7v.5h6v-.5c0-.7.2-1.2.8-1.7A6.5 6.5 0 0 0 12 2.5z" fill={on ? K.yellow : '#fff6cf'} stroke={K.ink} strokeWidth={2.2} strokeLinejoin="round" /><Path d="M9.5 19.5h5 M10.5 22h3" stroke={K.ink} strokeWidth={2.2} strokeLinecap="round" /></Svg>
);

type Opt = { id: string; label: string; sub: string; on: boolean; set: (v: boolean) => void };
/** Ajustes da criança, abertos pela engrenagem. */
const STYLES: { id: PieceStyle; label: string }[] = [{ id: 'claras', label: 'Fáceis de ver' }, { id: 'personagens', label: 'Personagens' }, { id: 'classicas', label: 'Clássicas' }];
/** Uma peça em cada desenho, para escolher olhando (sem precisar ler). */
const Sample = ({ id, kind, size }: { id: PieceStyle; kind: Kind; size: number }) => id === 'classicas'
  ? <SvgXml xml={PIECES['w' + kind.toUpperCase()]} width={size} height={size} /> : <KidPiece kind={kind} size={size} still board={id === 'claras'} />;

export function SettingsSheet({ opts, pieces, onPieces, onClose, onStory, onFinale, onExit }: { opts: Opt[]; pieces: PieceStyle; onPieces: (p: PieceStyle) => void; onClose: () => void; onStory: () => void; /** Só depois de vencer o Lorde Bagunça. */ onFinale?: () => void; onExit: () => void }) {
  return (
    <View style={{ position: 'absolute', left: 0, right: 0, top: 0, bottom: 0, backgroundColor: 'rgba(38,50,77,0.55)', justifyContent: 'center', padding: 16 }}>
      <View style={{ backgroundColor: K.card, borderRadius: 26, borderWidth: 4, borderColor: K.ink, padding: 16, gap: 10, maxWidth: 480, width: '100%', maxHeight: '100%', alignSelf: 'center' }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
          <Gear size={30} />
          <Text style={{ flex: 1, fontFamily: KF.title, fontSize: 24, color: K.ink }}>Ajustes</Text>
          <Pressable accessibilityLabel="Fechar ajustes" onPress={() => { sfx('pop'); onClose(); }} style={{ width: 40, height: 40, borderRadius: 20, borderWidth: 3, borderColor: K.ink, alignItems: 'center', justifyContent: 'center', backgroundColor: '#ffffff' }}>
            <Text style={{ fontFamily: KF.title, fontSize: 20, color: K.ink }}>✕</Text>
          </Pressable>
        </View>
        {/* Rola só quando não cabe (celular pequeno). */}
        <ScrollView style={{ flexShrink: 1 }} contentContainerStyle={{ gap: 10 }} showsVerticalScrollIndicator={false}>
        <View style={{ gap: 6 }}>
          <Text style={{ fontFamily: KF.title, fontSize: 17, color: K.ink }}>Peças no tabuleiro</Text>
          <View style={{ flexDirection: 'row', gap: 8 }}>
            {STYLES.map(o => { const on = o.id === pieces; return (
              <Pressable key={o.id} accessibilityRole="radio" accessibilityState={{ checked: on }} accessibilityLabel={`Peças: ${o.label}`} onPress={() => { sfx('pop'); onPieces(o.id); }}
                style={{ flex: 1, alignItems: 'center', gap: 4, paddingVertical: 8, borderRadius: 16, borderWidth: on ? 4 : 2.5, borderColor: on ? '#5cb86a' : K.ink, backgroundColor: on ? '#effbf1' : '#ffffff' }}>
                <View style={{ flexDirection: 'row' }}><Sample id={o.id} kind="b" size={42} /><Sample id={o.id} kind="q" size={42} /></View>
                <Text style={{ fontFamily: KF.semi, fontSize: 13, color: K.ink, textAlign: 'center' }}>{on ? '✓ ' : ''}{o.label}</Text>
              </Pressable>
            ); })}
          </View>
        </View>
        {opts.map(o => (
          <Pressable key={o.id} accessibilityRole="switch" accessibilityState={{ checked: o.on }} accessibilityLabel={o.label} onPress={() => { sfx('pop'); o.set(!o.on); }}
            style={{ flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: o.on ? '#fff7d6' : '#ffffff', borderRadius: 18, borderWidth: 3, borderColor: K.ink, padding: 10 }}>
            <View style={{ flex: 1 }}>
              <Text style={{ fontFamily: KF.title, fontSize: 17, color: K.ink }}>{o.label}</Text>
              <Text style={{ fontFamily: KF.semi, fontSize: 14, lineHeight: 18, color: K.mute }}>{o.sub}</Text>
            </View>
            {/* Chave liga/desliga, com a palavra escrita (não só a cor). */}
            <View style={{ width: 64, height: 34, borderRadius: 17, borderWidth: 3, borderColor: K.ink, backgroundColor: o.on ? '#5cb86a' : '#dfe7ee', justifyContent: 'center', paddingHorizontal: 3, alignItems: o.on ? 'flex-end' : 'flex-start' }}>
              <View style={{ width: 24, height: 24, borderRadius: 12, backgroundColor: '#ffffff', borderWidth: 2.5, borderColor: K.ink }} />
            </View>
            <Text style={{ width: 34, fontFamily: KF.semi, fontSize: 14, color: K.ink }}>{o.on ? 'Sim' : 'Não'}</Text>
          </Pressable>
        ))}
        </ScrollView>
        <View style={{ flexDirection: 'row', gap: 8 }}>
          <KBtn small tight kind="white" title="Ver a história" onPress={onStory} style={{ flex: 1 }} />
          {onFinale ? <KBtn small tight kind="white" title="Ver o final" onPress={onFinale} style={{ flex: 1 }} /> : <KBtn small kind="white" title="Sair" onPress={onExit} style={{ flex: 0.7 }} />}
        </View>
        {onFinale ? <KBtn small kind="white" title="Sair" onPress={onExit} /> : null}
      </View>
    </View>
  );
}
