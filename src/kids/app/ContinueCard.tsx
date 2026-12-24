// "Continuar a partida": aparece no mapa, na Liga e no Modo livre quando ficou uma partida pela metade. Sem prazo e sem cobrança.
import React from 'react';
import { Pressable, Text, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { type Bot, botById, type BotId, o, seasonBot, trainBot } from '../arena';
import { freeBot } from '../free';
import { MentorArt } from '../Mentor';
import { mentorBot, mentorById } from '../mentors';
import { RobotArt } from '../Robot';
import { isSeason } from '../season';
import { resumeView, type SavedGame, type SavedKind, useSaved } from '../saved';
import { sfx } from '../sfx';
import { K, KF } from '../ui';
import { useKidApp } from './ctx';

const botOf = (g: SavedGame): Bot => {
  const m = mentorById(g.foe);
  return g.kind === 'torneio' ? trainBot(g.level!) : g.kind === 'livre' ? freeBot(g.pick!) : m ? mentorBot(m) : isSeason(g.foe) ? seasonBot(g.foe, g.level) : botById(g.foe as BotId);
};

export function ContinueCard({ kinds }: { /** Só estes tipos de partida (sem a lista, qualquer uma). */ kinds?: SavedKind[] }) {
  const { kid, go } = useKidApp(); const { list } = useSaved(kid.id);
  // O desafio do mestre só continua enquanto a criança joga no estilo dele.
  const g = list.find(x => (!kinds || kinds.includes(x.kind)) && (x.kind !== 'mestre' || x.foe === kid.mentor)); if (!g) return null;
  const bot = botOf(g); const m = mentorById(bot.id); const n = Math.ceil(g.moves.length / 2);
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={`Continuar a partida contra ${o(bot)}`} onPress={() => { sfx('pop'); go(resumeView(g)); }}
      style={({ pressed }) => ({ alignSelf: 'stretch', borderRadius: 20, backgroundColor: K.ink, paddingBottom: pressed ? 1 : 5, marginTop: pressed ? 4 : 0 })}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: '#e9f9ee', borderRadius: 18, borderWidth: 3, borderColor: K.ink, paddingVertical: 6, paddingHorizontal: 10 }}>
        {m ? <MentorArt id={m.id} size={48} /> : <RobotArt color={bot.color} size={48} look={bot.look} mood="feliz" />}
        <View style={{ flex: 1 }}>
          <Text numberOfLines={1} style={{ fontFamily: KF.title, fontSize: 18, color: K.ink }}>Continuar a partida</Text>
          <Text numberOfLines={1} style={{ fontFamily: KF.semi, fontSize: 14, color: K.ink }}>Contra {o(bot)}{g.kind === 'livre' ? ` ${bot.rating}` : ''} · {n} {n === 1 ? 'jogada' : 'jogadas'}</Text>
        </View>
        <View style={{ width: 40, height: 40, borderRadius: 20, borderWidth: 3, borderColor: K.ink, backgroundColor: K.ok, alignItems: 'center', justifyContent: 'center' }}>
          <Svg width={16} height={18} viewBox="0 0 16 18"><Path d="M3 2l11 7-11 7z" fill="#ffffff" stroke="#ffffff" strokeWidth={2} strokeLinejoin="round" /></Svg>
        </View>
      </View>
    </Pressable>
  );
}
