// Telas dos mentores: escolha (como o "inicial" dos jogos), cartão no mapa, "Meu mentor" (evolução, jeito de
// jogar e Lendas) e a lista do Caminho do Mestre.
import React, { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { WORLDS } from './data';
import { Mentor as MentorAnim, MentorArt, MentorMood } from './Mentor';
import { Legend, Mentor, MentorId, MENTORS, mastered, mentorById, PATH_AFTER, STAGES, stageName, stageOf, stepOpen, withArt } from './mentors';
import type { Kid } from './profiles';
import { worldDone } from './profiles';
import type { RobotMood } from './Robot';
import { sfx } from './sfx';
import { K, KBtn, KCard, KF, Lock, Star } from './ui';

/** Estágio do mentor pelas faixas da criança. */
export const kidStage = (k: Kid) => stageOf(k.belts.length);
export const pathOpen = (k: Kid) => worldDone(k, PATH_AFTER);
/** Humor do robô (partida) → humor do mentor. */
export const mentorMood = (r: RobotMood): MentorMood => (r === 'bravo' ? 'animado' : r === 'amigo' || r === 'perigo' ? 'feliz' : r);
const title = (m: Mentor) => (m.element === 'Fogo' ? 'Mestre do Fogo' : m.element === 'Água' ? 'Mestre da Água' : m.element === 'Pedra' ? 'Mestre da Pedra' : 'Mestre do Raio');
const cap = (s: string) => s[0].toUpperCase() + s.slice(1);
/** Cor clarinha e sólida (nada transparente sobre o cenário). */
export const soft = (hex: string, k = 0.75) => '#' + [1, 3, 5].map(i => Math.round(parseInt(hex.slice(i, i + 2), 16) * (1 - k) + 255 * k).toString(16).padStart(2, '0')).join('');

const Pill = ({ text, color, ink = K.ink }: { text: string; color: string; ink?: string }) => (
  <View style={{ alignSelf: 'center', backgroundColor: color, borderRadius: 12, borderWidth: 2.5, borderColor: K.ink, paddingHorizontal: 10, paddingVertical: 2 }}>
    <Text style={{ fontFamily: KF.title, fontSize: 13, color: ink }}>{text}</Text>
  </View>
);

/** Escolha do mentor: quatro cartões, a prévia do escolhido e a comemoração. */
export function MentorPick({ kidName, current, onPick, say }: { kidName: string; current?: string; onPick: (id: MentorId) => void; say: (t: string) => void }) {
  const [sel, setSel] = useState<MentorId | null>((current as MentorId) ?? null);
  const [done, setDone] = useState(false);
  const m = mentorById(sel);
  if (done && m) {
    return (
      <View style={{ gap: 14 }}>
        <KCard style={{ alignItems: 'center', gap: 8, paddingVertical: 20, backgroundColor: soft(m.color, 0.82) }}>
          <MentorAnim id={m.id} size={170} mood="vitoria" />
          <Text style={{ fontFamily: KF.title, fontSize: 26, color: K.ink, textAlign: 'center' }}>{cap(withArt(m))} vai com você, {kidName}!</Text>
          <Text style={{ fontFamily: KF.semi, fontSize: 16, lineHeight: 22, color: K.ink, textAlign: 'center' }}>A cada 3 faixas, {withArt(m)} evolui. Depois das Jogadas Especiais, abre o Caminho do Mestre: aberturas, táticas e Lendas do jeito {m.art === 'a' ? 'dela' : 'dele'}.</Text>
        </KCard>
        <KBtn title="Vamos lá!" onPress={() => onPick(m.id)} />
      </View>
    );
  }
  return (
    <View style={{ gap: 12 }}>
      <KCard style={{ paddingVertical: 10 }}>
        <Text style={{ fontFamily: KF.semi, fontSize: 16, lineHeight: 22, color: K.ink, textAlign: 'center' }}>Cada mentor joga de um jeito. Toque em um para conhecer e escolha quem vai aprender com você!</Text>
      </KCard>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
        {MENTORS.map(x => {
          const on = sel === x.id;
          return (
            <Pressable key={x.id} accessibilityLabel={x.name} onPress={() => { sfx('pop'); setSel(x.id); say(x.intro); }}
              style={({ pressed }) => ({ flexBasis: '46%', flexGrow: 1, alignItems: 'center', gap: 4, backgroundColor: on ? soft(x.color, 0.78) : K.card, borderRadius: 22, borderWidth: on ? 4 : 3, borderColor: on ? x.dark : K.ink, paddingVertical: 10, paddingHorizontal: 6, transform: [{ translateY: pressed ? 2 : 0 }, { scale: on ? 1.02 : 1 }] })}>
              <View style={{ width: 104, height: 104, borderRadius: 52, backgroundColor: soft(x.color, 0.72), alignItems: 'center', justifyContent: 'center' }}>
                <MentorArt id={x.id} size={96} mood={on ? 'animado' : 'feliz'} />
              </View>
              <Text style={{ fontFamily: KF.title, fontSize: 20, color: K.ink }}>{x.name}</Text>
              <Pill text={`${x.element}: ${x.style.toLowerCase()}`} color={x.color} />
            </Pressable>
          );
        })}
      </View>
      {m ? (
        <KCard style={{ gap: 8, borderColor: m.dark }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
            <MentorAnim id={m.id} size={88} mood="animado" onPress={() => say(m.intro)} />
            <View style={{ flex: 1, gap: 2 }}>
              <Text style={{ fontFamily: KF.title, fontSize: 21, color: K.ink }}>{m.name}, {m.art} {m.animal}</Text>
              <Text style={{ fontFamily: KF.semi, fontSize: 15, color: m.dark }}>"{m.motto}"</Text>
            </View>
          </View>
          <Text style={{ fontFamily: KF.semi, fontSize: 16, lineHeight: 22, color: K.ink }}>{m.intro}</Text>
          <Text style={{ fontFamily: KF.med, fontSize: 14, lineHeight: 19, color: K.mute }}>Inspirad{m.art} em {m.inspired}, grandes jogadores de verdade.</Text>
        </KCard>
      ) : null}
      {m ? <KBtn title={`Escolher ${withArt(m)}!`} onPress={() => { sfx('magic'); setDone(true); say(`${cap(withArt(m))} vai com você!`); }} /> : null}
    </View>
  );
}

/** Cartão do mentor no mapa (ou o convite para escolher). */
export function MentorCard({ kid, onOpen }: { kid: Kid; onOpen: () => void }) {
  const m = mentorById(kid.mentor);
  if (!m) {
    return (
      <Pressable accessibilityLabel="Escolha seu mentor" onPress={() => { sfx('pop'); onOpen(); }}
        style={({ pressed }) => ({ alignSelf: 'stretch', flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: K.yellow, borderRadius: 20, borderWidth: 3, borderColor: K.ink, padding: 10, transform: [{ translateY: pressed ? 2 : 0 }] })}>
        <View style={{ flexDirection: 'row' }}>{MENTORS.map((x, i) => <View key={x.id} style={{ marginLeft: i ? -14 : 0 }}><MentorArt id={x.id} size={44} /></View>)}</View>
        <View style={{ flex: 1 }}>
          <Text style={{ fontFamily: KF.title, fontSize: 18, color: K.ink }}>Escolha seu mentor!</Text>
          <Text style={{ fontFamily: KF.semi, fontSize: 14, color: K.ink }}>Um amigo que joga do seu jeito.</Text>
        </View>
      </Pressable>
    );
  }
  const s = kidStage(kid); const next = STAGES[s + 1];
  const done = mastered(m, kid.path);
  const line = done ? `${title(m)}!` : pathOpen(kid) ? 'O Caminho do Mestre está aberto!'
    : next ? `Falta${next.belts - kid.belts.length > 1 ? 'm' : ''} ${next.belts - kid.belts.length} faixa${next.belts - kid.belts.length > 1 ? 's' : ''} para evoluir.` : 'Mestre!';
  return (
    <Pressable accessibilityLabel={`Meu mentor: ${m.name}`} onPress={() => { sfx('pop'); onOpen(); }}
      style={({ pressed }) => ({ alignSelf: 'stretch', flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: K.card, borderRadius: 20, borderWidth: 3, borderColor: K.ink, padding: 8, transform: [{ translateY: pressed ? 2 : 0 }] })}>
      <View style={{ width: 66, height: 66, borderRadius: 33, backgroundColor: soft(m.color, 0.72), alignItems: 'center', justifyContent: 'center' }}><MentorArt id={m.id} size={62} stage={s} /></View>
      <View style={{ flex: 1, gap: 2 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
          <Text style={{ fontFamily: KF.title, fontSize: 18, color: K.ink }}>{m.name}</Text>
          <View style={{ backgroundColor: m.color, borderRadius: 10, borderWidth: 2, borderColor: K.ink, paddingHorizontal: 6 }}><Text style={{ fontFamily: KF.title, fontSize: 12, color: K.ink }}>{stageName(m, s)}</Text></View>
        </View>
        <Text style={{ fontFamily: KF.semi, fontSize: 14, color: pathOpen(kid) && !done ? m.dark : K.mute }}>{line}</Text>
      </View>
      <Text style={{ fontFamily: KF.title, fontSize: 24, color: K.ink, paddingRight: 6 }}>›</Text>
    </Pressable>
  );
}

export const LegendCard = ({ l, color }: { l: Legend; color: string }) => (
  <KCard style={{ gap: 4 }}>
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
      <Text style={{ fontFamily: KF.title, fontSize: 18, color: K.ink, flexShrink: 1 }}>{l.name}</Text>
      <View style={{ backgroundColor: soft(color, 0.7), borderRadius: 10, paddingHorizontal: 8, paddingVertical: 1 }}><Text style={{ fontFamily: KF.semi, fontSize: 13, color: K.ink }}>{l.country}</Text></View>
    </View>
    <Text style={{ fontFamily: KF.semi, fontSize: 15, lineHeight: 21, color: K.ink }}>{l.fact}</Text>
  </KCard>
);

/** "Meu mentor": evolução, jeito de jogar, Caminho do Mestre e Lendas. */
export function MentorHome({ kid, onPath, onChange, say }: { kid: Kid; onPath: () => void; onChange: () => void; say: (t: string) => void }) {
  const m = mentorById(kid.mentor)!;
  const s = kidStage(kid); const open = pathOpen(kid);
  const lastWorld = WORLDS.find(w => w.id === PATH_AFTER)!;
  const [mood, setMood] = useState<MentorMood>('feliz');
  return (
    <View style={{ gap: 12 }}>
      <KCard style={{ alignItems: 'center', gap: 6, backgroundColor: soft(m.color, 0.85) }}>
        <MentorAnim id={m.id} size={150} stage={s} mood={mood} onPress={() => { setMood('animado'); say(m.motto); setTimeout(() => setMood('feliz'), 1600); }} />
        <Text style={{ fontFamily: KF.title, fontSize: 26, color: K.ink }}>{m.name}</Text>
        <Pill text={stageName(m, s)} color={m.color} />
        <Text style={{ fontFamily: KF.semi, fontSize: 15, color: K.mute, textAlign: 'center' }}>{cap(m.animal)}. Elemento: {m.element.toLowerCase()}. Jeito de jogar: {m.style.toLowerCase()}.</Text>
        {mastered(m, kid.path) ? <Pill text={title(m)} color={K.yellow} /> : null}
      </KCard>

      <Text style={{ fontFamily: KF.title, fontSize: 21, color: K.ink, marginTop: 4 }}>Evolução</Text>
      <View style={{ flexDirection: 'row', gap: 6 }}>
        {STAGES.map((st, i) => {
          const got = s >= i;
          return (
            <View key={st.name} style={{ flex: 1, alignItems: 'center', gap: 2, backgroundColor: got ? K.card : '#eef3f8', borderRadius: 16, borderWidth: 3, borderColor: i === s ? m.dark : got ? K.ink : '#9fb0c4', paddingVertical: 6 }}>
              {got ? <MentorArt id={m.id} size={54} stage={i} /> : <View style={{ width: 54, height: 54, alignItems: 'center', justifyContent: 'center' }}><Lock size={22} color="#9fb0c4" /></View>}
              <Text style={{ fontFamily: KF.title, fontSize: 12, color: got ? K.ink : K.mute }} numberOfLines={1}>{stageName(m, i)}</Text>
              <Text style={{ fontFamily: KF.med, fontSize: 11, color: K.mute }}>{st.belts ? `${st.belts} faixas` : 'começo'}</Text>
            </View>
          );
        })}
      </View>

      {open ? (
        <Pressable accessibilityLabel="Caminho do Mestre" onPress={() => { sfx('pop'); onPath(); }}
          style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: m.color, borderRadius: 20, borderWidth: 3, borderColor: K.ink, padding: 12, transform: [{ translateY: pressed ? 2 : 0 }] })}>
          <View style={{ flex: 1 }}>
            <Text style={{ fontFamily: KF.title, fontSize: 20, color: K.ink }}>Caminho do Mestre</Text>
            <Text style={{ fontFamily: KF.semi, fontSize: 14, lineHeight: 19, color: K.ink }}>{m.path.filter(p => (kid.path?.[p.id] ?? 0) > 0).length} de {m.path.length} passos. Aberturas, táticas e duelo do jeito {m.art === 'a' ? 'dela' : 'dele'}.</Text>
          </View>
          <Text style={{ fontFamily: KF.title, fontSize: 28, color: K.ink }}>›</Text>
        </Pressable>
      ) : (
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: '#eef3f8', borderRadius: 20, borderWidth: 3, borderColor: '#9fb0c4', padding: 12 }}>
          <Lock size={22} color={K.mute} />
          <Text style={{ flex: 1, fontFamily: KF.semi, fontSize: 15, lineHeight: 20, color: K.mute }}>O Caminho do Mestre abre quando você terminar o mundo {lastWorld.name}.</Text>
        </View>
      )}

      <Text style={{ fontFamily: KF.title, fontSize: 21, color: K.ink, marginTop: 4 }}>Lendas que jogam assim</Text>
      {m.legends.map(l => <LegendCard key={l.name} l={l} color={m.color} />)}

      <KBtn small kind="white" title="Trocar de mentor" onPress={onChange} />
      <Text style={{ fontFamily: KF.med, fontSize: 13, color: K.mute, textAlign: 'center' }}>Trocar não apaga nada: o caminho de cada mentor fica guardado.</Text>
    </View>
  );
}

/** Lista dos passos do Caminho do Mestre. */
export function PathList({ kid, onStep }: { kid: Kid; onStep: (i: number) => void }) {
  const m = mentorById(kid.mentor)!;
  return (
    <View style={{ gap: 10 }}>
      <KCard style={{ flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: soft(m.color, 0.85) }}>
        <MentorArt id={m.id} size={70} stage={kidStage(kid)} mood="animado" />
        <Text style={{ flex: 1, fontFamily: KF.semi, fontSize: 15, lineHeight: 21, color: K.ink }}>Cinco passos do jeito {m.art === 'a' ? 'da' : 'do'} {m.name}. No fim, um duelo: vença e vire {title(m)}!</Text>
      </KCard>
      {m.path.map((st, i) => {
        const open = stepOpen(m, kid.path, i); const stars = kid.path?.[st.id] ?? 0; const duel = st.kind === 'duel';
        return (
          <Pressable key={st.id} disabled={!open} accessibilityLabel={st.name} onPress={() => { sfx('pop'); onStep(i); }}
            style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: !open ? '#eef3f8' : duel ? soft(m.color, 0.72) : K.card, borderRadius: 18, borderWidth: duel && open ? 4 : 3, borderColor: !open ? '#9fb0c4' : duel ? m.dark : K.ink, padding: 10, transform: [{ translateY: pressed ? 2 : 0 }] })}>
            <View style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: open ? m.color : '#dfe7ef', borderWidth: 2.5, borderColor: open ? K.ink : '#9fb0c4', alignItems: 'center', justifyContent: 'center' }}>
              {open ? <Text style={{ fontFamily: KF.title, fontSize: 18, color: K.ink }}>{i + 1}</Text> : <Lock size={16} color="#9fb0c4" />}
            </View>
            <View style={{ flex: 1, gap: 2 }}>
              <Text style={{ fontFamily: KF.title, fontSize: 17, color: open ? K.ink : K.mute }}>{st.name}</Text>
              {open ? <View style={{ flexDirection: 'row', gap: 2 }}>{[1, 2, 3].map(n => <Star key={n} size={18} on={stars >= n} />)}</View>
                : <Text style={{ fontFamily: KF.med, fontSize: 13, color: K.mute }}>Termine o passo {i} para abrir.</Text>}
            </View>
            {duel && open ? <MentorArt id={m.id} size={50} stage={kidStage(kid)} mood={stars ? 'feliz' : 'animado'} /> : null}
          </Pressable>
        );
      })}
    </View>
  );
}

/** Cartão "evoluiu!" da tela de resultado. */
export function EvolveCard({ kid, stage }: { kid: Kid; stage: number }) {
  const m = mentorById(kid.mentor); if (!m) return null;
  return (
    <View style={{ backgroundColor: K.card, borderRadius: 24, padding: 16, alignItems: 'center', gap: 8, borderWidth: 3, borderColor: m.dark }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
        <MentorArt id={m.id} size={74} stage={stage - 1} />
        <Text style={{ fontFamily: KF.title, fontSize: 30, color: m.dark }}>›</Text>
        <MentorAnim id={m.id} size={104} stage={stage} mood="vitoria" />
      </View>
      <Text style={{ fontFamily: KF.title, fontSize: 22, color: K.ink, textAlign: 'center' }}>{cap(withArt(m))} evoluiu!</Text>
      <Text style={{ fontFamily: KF.semi, fontSize: 16, color: K.ink, textAlign: 'center' }}>Agora {m.art === 'a' ? 'ela' : 'ele'} é {stageName(m, stage)}.</Text>
    </View>
  );
}
