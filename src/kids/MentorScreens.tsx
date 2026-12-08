// Telas dos estilos: escolha do jogador que a criança quer imitar, cartão no mapa, "Meu estilo" (evolução da
// criança, jeito de jogar e fatos do jogador) e a lista do Caminho do Mestre.
import React, { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { BELTS, WORLDS } from './data';
import { Mentor as MentorAnim, MentorArt, MentorMood } from './Mentor';
import { daDo, Legend, masterTitle, Mentor, MentorId, MENTORS, mastered, mentorBot, mentorById, PATH_AFTER, progressOf, STAGES, stageName, stageOf, stepOpen, withArt } from './mentors';
export { progressOf };
import type { Kid } from './profiles';
import { firstGameDone, worldDone } from './profiles';
import { SkinRow } from './Pieces';
import { masterSkin, masterWon } from './skins';
import { PrizeChest } from './Chest';
import { PHOTOS } from './playerPhotos';
import { Image } from 'react-native';
import type { RobotMood } from './Robot';
import { sfx } from './sfx';
import { K, KBtn, KCard, KF, Lock, Star } from './ui';

/** Nível da criança no estilo, pelos mundos terminados (`kid.belts` guarda um registro por mundo; as faixas não aparecem mais). */
export const kidStage = (k: Kid) => progressOf(k).stage;
export const pathOpen = (k: Kid) => worldDone(k, PATH_AFTER);
/** Humor do robô (partida) → humor do emblema. */
export const mentorMood = (r: RobotMood): MentorMood => (r === 'bravo' ? 'animado' : r === 'amigo' || r === 'perigo' ? 'feliz' : r);
const title = masterTitle;
const cap = (s: string) => s[0].toUpperCase() + s.slice(1);
/** Cor clarinha e sólida (nada transparente sobre o cenário). */
export const soft = (hex: string, k = 0.75) => '#' + [1, 3, 5].map(i => Math.round(parseInt(hex.slice(i, i + 2), 16) * (1 - k) + 255 * k).toString(16).padStart(2, '0')).join('');

const Pill = ({ text, color, ink = K.ink }: { text: string; color: string; ink?: string }) => (
  <View style={{ alignSelf: 'center', backgroundColor: color, borderRadius: 12, borderWidth: 2.5, borderColor: K.ink, paddingHorizontal: 10, paddingVertical: 2 }}>
    <Text style={{ fontFamily: KF.title, fontSize: 14, color: ink }}>{text}</Text>
  </View>
);

/** Escolha do estilo: um cartão por jogador, a prévia do escolhido e a comemoração. */
export function MentorPick({ kidName, current, onPick, say }: { kidName: string; current?: string; onPick: (id: MentorId) => void; say: (t: string) => void }) {
  const [sel, setSel] = useState<MentorId | null>(null);
  const [done, setDone] = useState(false);
  const m = mentorById(sel);
  if (done && m) {
    return (
      <View style={{ gap: 14 }}>
        <KCard style={{ alignItems: 'center', gap: 8, paddingVertical: 20, backgroundColor: soft(m.color, 0.82) }}>
          <MentorAnim id={m.id} size={170} mood="vitoria" />
          <Text style={{ fontFamily: KF.title, fontSize: 26, color: K.ink, textAlign: 'center' }}>Agora você joga no estilo {daDo(m)}, {kidName}!</Text>
          <Text style={{ fontFamily: KF.semi, fontSize: 16, lineHeight: 22, color: K.ink, textAlign: 'center' }}>A cada 3 mundos terminados você sobe de nível no estilo, até virar Mestre. Depois das Jogadas Especiais, abre o Caminho do Mestre: aberturas e táticas do jeito {m.art === 'a' ? 'dela' : 'dele'} e um desafio final.</Text>
        </KCard>
        <KBtn title="Vamos lá!" onPress={() => onPick(m.id)} />
      </View>
    );
  }
  return (
    <View style={{ gap: 12 }}>
      <KCard style={{ paddingVertical: 10 }}>
        <Text style={{ fontFamily: KF.semi, fontSize: 16, lineHeight: 22, color: K.ink, textAlign: 'center' }}>Cada grande campeão joga de um jeito. Toque em um para conhecer e escolha como você quer jogar!</Text>
      </KCard>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
        {MENTORS.filter(x => x.id !== current).map(x => {
          const on = sel === x.id;
          return (
            <Pressable key={x.id} accessibilityLabel={x.name} onPress={() => { sfx('pop'); setSel(x.id); say(x.intro); }}
              style={({ pressed }) => ({ flexBasis: '46%', flexGrow: 1, alignItems: 'center', gap: 4, backgroundColor: on ? soft(x.color, 0.78) : K.card, borderRadius: 22, borderWidth: on ? 4 : 3, borderColor: on ? x.dark : K.ink, paddingVertical: 10, paddingHorizontal: 6, transform: [{ translateY: pressed ? 2 : 0 }, { scale: on ? 1.02 : 1 }] })}>
              <View style={{ width: 104, height: 104, borderRadius: 52, backgroundColor: soft(x.color, 0.72), alignItems: 'center', justifyContent: 'center' }}>
                <Portrait m={x} size={96} mood={on ? 'animado' : 'feliz'} still />
                <View style={{ position: 'absolute', left: -12, bottom: -6 }}><PrizeChest open={false} size={38} /></View>
              </View>
              <Text style={{ fontFamily: KF.title, fontSize: 20, color: K.ink }}>{x.name}</Text>
              <Text style={{ fontFamily: KF.semi, fontSize: 14, color: K.mute }}>{x.country}</Text>
              <Pill text={x.style} color={x.color} />
            </Pressable>
          );
        })}
      </View>
      {m ? (
        <KCard style={{ gap: 10, borderColor: m.dark }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
            <Portrait m={m} size={96} say={say} />
            <View style={{ flex: 1, gap: 4 }}>
              <Text style={{ fontFamily: KF.title, fontSize: 21, lineHeight: 25, color: K.ink }}>{m.full}</Text>
              <Text style={{ fontFamily: KF.semi, fontSize: 14, color: K.mute }}>{m.country}</Text>
              <Pill text={m.style} color={m.color} />
            </View>
          </View>
          <Text style={{ fontFamily: KF.title, fontSize: 16, color: m.dark }}>Quem é</Text>
          <Text style={{ fontFamily: KF.semi, fontSize: 15, lineHeight: 21, color: K.ink }}>{m.legends[0].fact}</Text>
          <Text style={{ fontFamily: KF.title, fontSize: 16, color: m.dark }}>Como você vai jogar</Text>
          <Text style={{ fontFamily: KF.semi, fontSize: 15, lineHeight: 21, color: K.ink }}>{m.intro}</Text>
          <Text style={{ fontFamily: KF.semi, fontSize: 15, color: m.dark }}>Regra do estilo: {m.motto}</Text>
        </KCard>
      ) : null}
      {m ? <MasterPrize m={m} won={false} title="O baú do mestre" /> : null}
      {m ? <KCard style={{ backgroundColor: '#fff7d6', paddingVertical: 10 }}><Text style={{ fontFamily: KF.semi, fontSize: 15, lineHeight: 21, color: K.ink, textAlign: 'center' }}>{current ? 'Trocando de mestre: com o novo, o progresso começa do zero.' : 'Dá para trocar depois, mas o progresso com o novo mestre começa do zero.'}</Text></KCard> : null}
      {m ? <KBtn title={`Jogar como ${withArt(m)}!`} onPress={() => { sfx('magic'); setDone(true); say(`Agora você joga no estilo ${daDo(m)}!`); }} /> : null}
    </View>
  );
}

/** Cartão do estilo no mapa (ou o convite para escolher). */
export function MentorCard({ kid, onOpen }: { kid: Kid; onOpen: () => void }) {
  const m = mentorById(kid.mentor);
  if (!m && !firstGameDone(kid)) {
    // O estilo é escolhido depois da primeira partida completa, quando a criança já sabe jogar.
    return (
      <View accessibilityLabel="Escolha seu estilo: abre depois da partida completa"
        style={{ alignSelf: 'stretch', flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: '#eef3f8', borderRadius: 20, borderWidth: 3, borderColor: '#9fb0c4', padding: 10 }}>
        <View style={{ flexDirection: 'row' }}>{MENTORS.slice(0, 3).map((x, i) => <View key={x.id} style={{ marginLeft: i ? -14 : 0 }}><MentorArt id={x.id} size={40} /></View>)}</View>
        <View style={{ flex: 1 }}>
          <Text style={{ fontFamily: KF.title, fontSize: 17, color: K.mute }}>Jogue como um campeão</Text>
          <Text style={{ fontFamily: KF.semi, fontSize: 14, color: K.mute }}>Abre depois da sua primeira partida completa.</Text>
        </View>
        <Lock size={20} color="#9fb0c4" />
      </View>
    );
  }
  if (!m) {
    return (
      <Pressable accessibilityLabel="Escolha seu estilo" onPress={() => { sfx('pop'); onOpen(); }}
        style={({ pressed }) => ({ alignSelf: 'stretch', flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: K.yellow, borderRadius: 20, borderWidth: 3, borderColor: K.ink, padding: 10, transform: [{ translateY: pressed ? 2 : 0 }] })}>
        <View style={{ flexDirection: 'row' }}>{MENTORS.map((x, i) => <View key={x.id} style={{ marginLeft: i ? -14 : 0 }}><MentorArt id={x.id} size={44} /></View>)}</View>
        <View style={{ flex: 1 }}>
          <Text style={{ fontFamily: KF.title, fontSize: 18, color: K.ink }}>Escolha seu estilo!</Text>
          <Text style={{ fontFamily: KF.semi, fontSize: 14, color: K.ink }}>Jogue como um grande campeão.</Text>
        </View>
      </Pressable>
    );
  }
  const pr = progressOf(kid); const s = pr.stage; const next = STAGES[s + 1]; const left = next ? pr.need[s + 1] - pr.have : 0;
  const done = mastered(m, kid.path);
  const line = done ? `${title(m)}!` : pathOpen(kid) ? 'O Caminho do Mestre está aberto!'
    : next ? `Falta${left > 1 ? 'm' : ''} ${left} ${left > 1 ? pr.unit : pr.unit.slice(0, -1)} para virar ${next.name}.` : 'Mestre!';
  return (
    <Pressable accessibilityLabel={`Meu estilo: ${m.name}`} onPress={() => { sfx('pop'); onOpen(); }}
      style={({ pressed }) => ({ alignSelf: 'stretch', flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: K.card, borderRadius: 20, borderWidth: 3, borderColor: K.ink, padding: 8, transform: [{ translateY: pressed ? 2 : 0 }] })}>
      <View style={{ width: 66, height: 66, borderRadius: 33, backgroundColor: soft(m.color, 0.72), alignItems: 'center', justifyContent: 'center' }}><MentorArt id={m.id} size={62} stage={s} /></View>
      <View style={{ flex: 1, gap: 2 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
          <Text style={{ fontFamily: KF.title, fontSize: 18, color: K.ink }}>Estilo {m.name}</Text>
          <View style={{ backgroundColor: m.color, borderRadius: 10, borderWidth: 2, borderColor: K.ink, paddingHorizontal: 6 }}><Text style={{ fontFamily: KF.title, fontSize: 14, color: K.ink }}>{stageName(m, s)}</Text></View>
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
      <View style={{ backgroundColor: soft(color, 0.7), borderRadius: 10, paddingHorizontal: 8, paddingVertical: 1 }}><Text style={{ fontFamily: KF.semi, fontSize: 14, color: K.ink }}>{l.country}</Text></View>
    </View>
    <Text style={{ fontFamily: KF.semi, fontSize: 15, lineHeight: 21, color: K.ink }}>{l.fact}</Text>
  </KCard>
);

/** "Meu estilo": evolução da criança, jeito de jogar, Caminho do Mestre e fatos do jogador. */
export function MentorHome({ kid, onPath, onChange, say }: { kid: Kid; onPath: () => void; onChange: () => void; say: (t: string) => void }) {
  const m = mentorById(kid.mentor)!;
  const pr = progressOf(kid); const s = pr.stage; const open = pathOpen(kid);
  const lastWorld = WORLDS.find(w => w.id === PATH_AFTER)!;
  const [mood, setMood] = useState<MentorMood>('feliz');
  const [ask, setAsk] = useState(false);
  return (
    <View style={{ gap: 12 }}>
      <KCard style={{ alignItems: 'center', gap: 6, backgroundColor: soft(m.color, 0.85) }}>
        <MentorAnim id={m.id} size={150} stage={s} mood={mood} onPress={() => { setMood('animado'); say(m.motto); setTimeout(() => setMood('feliz'), 1600); }} />
        <Text style={{ fontFamily: KF.title, fontSize: 26, color: K.ink, textAlign: 'center' }}>Estilo {m.name}</Text>
        <Text style={{ fontFamily: KF.semi, fontSize: 15, color: K.mute, textAlign: 'center' }}>{m.full} ({m.country}). Jeito de jogar: {m.style.toLowerCase()}.</Text>
        <Pill text={`Você: ${stageName(m, s)}`} color={m.color} />
        {mastered(m, kid.path) ? <Pill text={title(m)} color={K.yellow} /> : null}
      </KCard>

      <Text style={{ fontFamily: KF.title, fontSize: 21, color: K.ink, marginTop: 4 }}>Sua evolução no estilo</Text>
      <View style={{ flexDirection: 'row', gap: 6 }}>
        {STAGES.map((st, i) => {
          const got = s >= i;
          return (
            <View key={st.name} style={{ flex: 1, alignItems: 'center', gap: 2, backgroundColor: got ? K.card : '#eef3f8', borderRadius: 16, borderWidth: 3, borderColor: i === s ? m.dark : got ? K.ink : '#9fb0c4', paddingVertical: 6 }}>
              {got ? <MentorArt id={m.id} size={54} stage={i} /> : <View style={{ width: 54, height: 54, alignItems: 'center', justifyContent: 'center' }}><Lock size={22} color="#9fb0c4" /></View>}
              <Text style={{ fontFamily: KF.title, fontSize: 14, color: got ? K.ink : K.mute }} numberOfLines={1}>{stageName(m, i)}</Text>
              <Text style={{ fontFamily: KF.med, fontSize: 14, color: K.mute }}>{i === 0 ? 'começo' : pr.unit === 'mundos' ? `${pr.need[i]} mundos` : i === 3 ? 'desafio' : `${pr.need[i]} passos`}</Text>
            </View>
          );
        })}
      </View>

      {open ? (
        <Pressable accessibilityLabel="Caminho do Mestre" onPress={() => { sfx('pop'); onPath(); }}
          style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: m.color, borderRadius: 20, borderWidth: 3, borderColor: K.ink, padding: 12, transform: [{ translateY: pressed ? 2 : 0 }] })}>
          <View style={{ flex: 1 }}>
            <Text style={{ fontFamily: KF.title, fontSize: 20, color: K.ink }}>Caminho do Mestre</Text>
            <Text style={{ fontFamily: KF.semi, fontSize: 14, lineHeight: 19, color: K.ink }}>{m.path.filter(p => (kid.path?.[p.id] ?? 0) > 0).length} de {m.path.length} passos. Aberturas, táticas e desafio do jeito {m.art === 'a' ? 'dela' : 'dele'}.</Text>
          </View>
          <Text style={{ fontFamily: KF.title, fontSize: 28, color: K.ink }}>›</Text>
        </Pressable>
      ) : (
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: '#eef3f8', borderRadius: 20, borderWidth: 3, borderColor: '#9fb0c4', padding: 12 }}>
          <Lock size={22} color={K.mute} />
          <Text style={{ flex: 1, fontFamily: KF.semi, fontSize: 15, lineHeight: 20, color: K.mute }}>O Caminho do Mestre abre quando você terminar o mundo {lastWorld.name}.</Text>
        </View>
      )}

      <Text style={{ fontFamily: KF.title, fontSize: 21, color: K.ink, marginTop: 4 }}>Quem joga assim</Text>
      {m.legends.map(l => <LegendCard key={l.name} l={l} color={m.color} />)}

      <MasterPrize m={m} won={masterWon(kid, m.id)} />

      {/* Trocar de mestre: o novo começa do zero; o prêmio já ganho fica. */}
      {ask ? (
        <KCard style={{ gap: 10, backgroundColor: '#fff7d6' }}>
          <Text style={{ fontFamily: KF.title, fontSize: 20, color: K.ink, textAlign: 'center' }}>Trocar de mestre?</Text>
          <Text style={{ fontFamily: KF.semi, fontSize: 15, lineHeight: 21, color: K.ink, textAlign: 'center' }}>Com o novo mestre você começa do zero: Iniciante e Caminho do Mestre desde o primeiro passo.{open ? ' Como você já terminou os mundos, o caminho abre na hora: é só ir para os desafios contra os robôs!' : ''}{masterWon(kid, m.id) ? ` As peças do ${masterSkin(m.id)?.name} continuam suas.` : ''}</Text>
          <KBtn small title="Escolher outro mestre" onPress={() => { sfx('pop'); onChange(); }} />
          <KBtn small kind="white" title={`Ficar com ${withArt(m)}`} onPress={() => { sfx('pop'); setAsk(false); }} />
        </KCard>
      ) : (
        <KBtn small kind="white" title="Trocar de mestre" onPress={() => { sfx('pop'); setAsk(true); }} />
      )}
    </View>
  );
}

/** Foto real (se houver, com licença: `playerPhotos.ts`) ou a caricatura. */
export function Portrait({ m, size, mood = 'animado', still, say }: { m: Mentor; size: number; mood?: MentorMood; still?: boolean; say?: (t: string) => void }) {
  const p = PHOTOS[m.id];
  if (p) return (
    <View style={{ alignItems: 'center', gap: 2 }}>
      <Image source={p.src} accessibilityLabel={m.full} style={{ width: size, height: size, borderRadius: size / 2, borderWidth: 3, borderColor: m.dark }} />
      {still ? null : <Text style={{ fontFamily: KF.med, fontSize: 14, color: K.mute, maxWidth: size + 20, textAlign: 'center' }}>{p.credit}</Text>}
    </View>
  );
  return still ? <MentorArt id={m.id} size={size} mood={mood} /> : <MentorAnim id={m.id} size={size} mood={mood} onPress={say ? () => say(m.intro) : undefined} />;
}

/** Barrinha "Rumo a Mestre": mundos terminados e quanto falta para o próximo nível (no lugar das antigas faixas). */
export function MasterTrack({ kid }: { kid: Kid }) {
  const m = mentorById(kid.mentor); const pr = progressOf(kid);
  const n = Math.min(pr.have, pr.total); const next = STAGES[pr.stage + 1]; const left = next ? pr.need[pr.stage + 1] - n : 0;
  const color = m?.color ?? K.yellow;
  return (
    <View style={{ alignSelf: 'stretch', gap: 6 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
        {m ? <MentorArt id={m.id} size={38} stage={pr.stage} /> : null}
        <Text style={{ flex: 1, fontFamily: KF.title, fontSize: 16, color: K.ink }}>{m ? `Rumo a Mestre no estilo ${m.name}` : 'Rumo a Mestre'}</Text>
        <Text style={{ fontFamily: KF.title, fontSize: 15, color: K.ink }}>{n}/{pr.total}</Text>
      </View>
      <View style={{ height: 14, borderRadius: 8, borderWidth: 2.5, borderColor: K.ink, backgroundColor: '#e8eef5', overflow: 'hidden', flexDirection: 'row' }}>
        <View style={{ width: `${(n / pr.total) * 100}%`, backgroundColor: color }} />
      </View>
      <Text style={{ fontFamily: KF.semi, fontSize: 14, color: K.mute, textAlign: 'center' }}>{next ? `Mais ${left} ${left === 1 ? pr.unit.slice(0, -1) : pr.unit} para virar ${next.name}.` : 'Você chegou a Mestre!'}</Text>
    </View>
  );
}

/** Prêmio do mestre: baú com cadeado e o tabuleiro e as peças que estão dentro. Abre ao vencer o desafio final. */
export function MasterPrize({ m, won, title = 'Prêmio do Mestre' }: { m: Mentor; won: boolean; title?: string }) {
  const sk = masterSkin(m.id); if (!sk) return null;
  return (
    <>
      <Text style={{ fontFamily: KF.title, fontSize: 21, color: K.ink, marginTop: 4 }}>{title}</Text>
      <KCard style={{ gap: 10, borderColor: won ? m.dark : K.ink, backgroundColor: won ? soft(m.color, 0.85) : '#fff7d6' }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
          <PrizeChest open={won} size={78} glow={sk.fx} />
          <View style={{ flex: 1, gap: 2 }}>
            <Text style={{ fontFamily: KF.title, fontSize: 18, color: K.ink }}>{sk.name}</Text>
            <Text style={{ fontFamily: KF.semi, fontSize: 14, lineHeight: 19, color: won ? m.dark : K.mute }}>{won ? 'Baú aberto! É seu.' : 'Trancado: abre quando você terminar o Caminho do Mestre e vencer o desafio final.'}</Text>
          </View>
        </View>
        <SkinRow skin={sk} size={44} still={!won} />
        <Text style={{ fontFamily: KF.semi, fontSize: 15, lineHeight: 21, color: K.ink }}>{won ? 'Escolha na Coleção para jogar com ele.' : sk.about}</Text>
      </KCard>
    </>
  );
}

/** Lista dos passos do Caminho do Mestre. */
export function PathList({ kid, onStep }: { kid: Kid; onStep: (i: number) => void }) {
  const m = mentorById(kid.mentor)!;
  return (
    <View style={{ gap: 10 }}>
      <KCard style={{ flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: soft(m.color, 0.85) }}>
        <MentorArt id={m.id} size={70} stage={kidStage(kid)} mood="animado" />
        <Text style={{ flex: 1, fontFamily: KF.semi, fontSize: 15, lineHeight: 21, color: K.ink }}>Cinco passos para jogar como {withArt(m)}. No fim, um desafio contra o {mentorBot(m).name}: vença, vire {title(m)} e ganhe o prêmio: {masterSkin(m.id)?.name}!</Text>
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
                : <Text style={{ fontFamily: KF.med, fontSize: 14, color: K.mute }}>Termine o passo {i} para abrir.</Text>}
            </View>
            {duel && open ? <MentorArt id={m.id} size={50} stage={kidStage(kid)} mood={stars ? 'feliz' : 'animado'} /> : null}
          </Pressable>
        );
      })}
    </View>
  );
}

/** Cartão "subiu de nível!" da tela de resultado. */
export function EvolveCard({ kid, stage }: { kid: Kid; stage: number }) {
  const m = mentorById(kid.mentor); if (!m) return null;
  return (
    <View style={{ backgroundColor: K.card, borderRadius: 24, padding: 16, alignItems: 'center', gap: 8, borderWidth: 3, borderColor: m.dark }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
        <MentorArt id={m.id} size={74} stage={stage - 1} />
        <Text style={{ fontFamily: KF.title, fontSize: 30, color: m.dark }}>›</Text>
        <MentorAnim id={m.id} size={104} stage={stage} mood="vitoria" />
      </View>
      <Text style={{ fontFamily: KF.title, fontSize: 22, color: K.ink, textAlign: 'center' }}>Você subiu de nível no estilo {daDo(m)}!</Text>
      <Text style={{ fontFamily: KF.semi, fontSize: 16, color: K.ink, textAlign: 'center' }}>Agora você é {stageName(m, stage)}.</Text>
    </View>
  );
}
