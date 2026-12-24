// Cartão da peça no fim de cada mundo: o que ela faz e quanto vale, com a régua de pontos de todas as peças.
import React from 'react';
import { Text, View } from 'react-native';
import { PIECE_INFO } from './data';
import { Kind } from './engine';
import { K, KF, KidPiece, PieceOn, WithBoard } from './ui';

const SCALE: Kind[] = ['p', 'n', 'b', 'r', 'q', 'k'];

/** `kind` = a peça do mundo que terminou; `null` mostra só a régua (fim da partida completa). */
export function PieceCard({ kind }: { kind: Kind | null }) {
  const info = kind ? PIECE_INFO[kind] : null;
  return (
    <View style={{ backgroundColor: K.card, borderRadius: 24, borderWidth: 3, borderColor: K.ink, padding: 14, gap: 10 }}>
      {info && kind ? (
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
          <WithBoard kind={kind} s={34}><KidPiece kind={kind} size={72} mood="feliz" /></WithBoard>
          <View style={{ flex: 1, gap: 2 }}>
            <Text style={{ fontFamily: KF.title, fontSize: 21, color: K.ink }}>{info.name}</Text>
            <Text style={{ fontFamily: KF.semi, fontSize: 15, lineHeight: 20, color: K.ink }}>{info.does}</Text>
          </View>
          <View style={{ alignItems: 'center', backgroundColor: K.yellow, borderRadius: 16, borderWidth: 3, borderColor: K.ink, paddingHorizontal: 10, paddingVertical: 4 }}>
            <Text style={{ fontFamily: KF.title, fontSize: 24, color: K.ink }}>{info.value || '∞'}</Text>
            <Text style={{ fontFamily: KF.semi, fontSize: 14, color: K.ink }}>{info.value ? (info.value === 1 ? 'ponto' : 'pontos') : 'o jogo'}</Text>
          </View>
        </View>
      ) : (
        <Text style={{ fontFamily: KF.title, fontSize: 20, color: K.ink, textAlign: 'center' }}>Quanto vale cada peça</Text>
      )}
      {/* Régua de pontos: a peça do mundo fica em destaque. */}
      <View accessibilityLabel="Pontos de cada peça" style={{ flexDirection: 'row', justifyContent: 'space-between', gap: 4 }}>
        {SCALE.map(k => {
          const on = k === kind;
          return (
            <View key={k} style={{ flex: 1, alignItems: 'center', gap: 2, paddingVertical: 4, borderRadius: 12, backgroundColor: on ? '#fff4c2' : 'transparent', borderWidth: on ? 2 : 0, borderColor: K.ink }}>
              {/* A mesma peça do tabuleiro: a régua ajuda a criança a ligar o desenho ao valor. */}
              <PieceOn kind={k} size={38} still />
              <Text style={{ fontFamily: KF.title, fontSize: 15, color: K.ink }}>{PIECE_INFO[k].value || '∞'}</Text>
            </View>
          );
        })}
      </View>
      <Text style={{ fontFamily: KF.semi, fontSize: 14, lineHeight: 18, color: K.mute, textAlign: 'center' }}>
        {kind === 'k' ? 'O rei não tem pontos: proteja ele sempre!' : 'Antes de trocar, compare: vale a pena dar a sua peça pela do outro?'}
      </Text>
    </View>
  );
}
