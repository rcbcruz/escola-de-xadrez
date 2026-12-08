// Telas dos estilos: escolha do jogador que a criança quer imitar, cartão no mapa, "Meu estilo" (evolução da
// criança, jeito de jogar e fatos do jogador) e a lista do Caminho do Mestre.
import React, { useEffect, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { BELTS, WORLDS } from './data';
import { Mentor as MentorAnim, MentorArt, MentorMood } from './Mentor';
import { daDo, Legend, masterTitle, Mentor, MentorId, MENTORS, mastered, mentorBot, mentorById, PATH_AFTER, pathDone, progressOf, STAGES, stageName, stageOf, stepOpen, withArt } from './mentors';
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
import { useCalm } from './motion';
import { CaptureFx, MoveFx } from './SkinMoves';
import type { Kind } from './engine';
import { K, KBtn, KCard, KF, KidPiece, Lock, Star } from './ui';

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
    <Text style={{ fontFamily: KF.title, fontSize: 13, color: ink }}>{text}</Text>
  </View>
);

/** Peça especial de cada mestre (além do cavalo), a que aparece no "vídeo". */
const SPECIAL: Record<MentorId, Kind> = { judit: 'r', kasparov: 'k', mequinho: 'p', magnus: 'q', fischer: 'q' };

/** "Vídeo" do mestre: o tabuleiro e as peças do prêmio jogando sozinhos, em repetição. O cavalo e a peça especial
 *  se revezam capturando a peça preta, com o efeito do mestre. Com "Animações calmas", fica parado. */
export function MasterReel({ m, size = 70 }: { m: Mentor; size?: number }) {
  const sk = masterSkin(m.id); const calm = useCalm();
  const [run, setRun] = useState(0); const [busy, setBusy] = useState(false);
  useEffect(() => {
    if (calm || !sk) return;
    const t = setTimeout(() => { if (busy) setBusy(false); else { setRun(r => r + 1); setBusy(true); } }, busy ? 1900 : 900);
    return () => clearTimeout(t);
  }, [busy, calm, sk]);
  if (!sk) return null;
  const knightGoes = run % 2 === 1; // em cada volta, uma peça captura
  const knight = <KidPiece kind="n" color="w" size={size * 0.92} skin={sk.id} still={busy} />;
  const special = <KidPiece kind={SPECIAL[m.id]} color="w" size={size * 0.92} skin={sk.id} still={busy} />;
  const target = <KidPiece kind="p" color="b" size={size * 0.92} skin={sk.id} mood={busy ? 'tonto' : 'perigo'} still />;
  const sq = (i: number, child?: React.ReactNode) => (
    <View key={i} style={{ width: size, height: size, backgroundColor: i % 2 ? sk.board.dark : sk.board.light, alignItems: 'center', justifyContent: 'center', zIndex: i === 2 ? 2 : 1 }}>{child}</View>
  );
  const hit = (
    <View key={run} style={{ width: size, height: size }}>
      <CaptureFx skin={sk} size={size}>{target}</CaptureFx>
      <View style={{ position: 'absolute', left: 0, top: 0 }}>
        {knightGoes ? <MoveFx skin={sk} size={size} dx={-2 * size} dy={0} ms={280}>{knight}</MoveFx> : <MoveFx skin={sk} size={size} dx={size} dy={0} ms={280}>{special}</MoveFx>}
      </View>
    </View>
  );
  return (
    <View accessibilityLabel={`As peças do prêmio ${daDo(m)} em ação`} style={{ alignSelf: 'center', flexDirection: 'row', borderRadius: 14, borderWidth: 4, borderColor: sk.board.frame, overflow: 'visible' }}>
      {sq(0, busy && knightGoes ? null : knight)}{sq(1)}{sq(2, busy ? hit : target)}{sq(3, busy && !knightGoes ? null : special)}
    </View>
  );
}

/** Escolha do estilo: um mestre por vez, com o "vídeo" das peças dele, o essencial e um botão. Setas ou as carinhas
 *  de cima trocam o mestre; "Saber mais" mostra quem é e como joga. */
export function MentorPick({ kid, kidName, current, onPick, onBack, say }: { kid?: Kid; kidName: string; current?: string; onPick: (id: MentorId) => void; onBack?: () => void; say: (t: string) => void }) {
  const startAt = current ? (MENTORS.findIndex(x => x.id === current) + 1) % MENTORS.length : 0;
  const [i, setI] = useState(startAt);
  const [more, setMore] = useState(false);
  const [done, setDone] = useState(false);
  const m = MENTORS[i];
  const go = (n: number) => { const j = (n + MENTORS.length) % MENTORS.length; sfx('pop'); setI(j); setMore(false); say(MENTORS[j].motto); };
  if (done) {
    return (
      <View style={{ gap: 14 }}>
        <KCard style={{ alignItems: 'center', gap: 8, paddingVertical: 20, backgroundColor: soft(m.color, 0.82) }}>
          <MentorAnim id={m.id} size={170} mood="vitoria" />
          <Text style={{ fontFamily: KF.title, fontSize: 26, color: K.ink, textAlign: 'center' }}>Agora você joga no estilo {daDo(m)}, {kidName}!</Text>
          <Text style={{ fontFamily: KF.semi, fontSize: 16, lineHeight: 22, color: K.ink, textAlign: 'center' }}>Faça o Caminho do Mestre e vença o desafio final para abrir o baú.</Text>
        </KCard>
        <KBtn title="Vamos lá!" onPress={() => onPick(m.id)} />
      </View>
    );
  }
  const isCur = m.id === current;
  const steps = pathDone(m, kid?.path); const won = kid ? masterWon(kid, m.id) : false;
  const sk = masterSkin(m.id);
  const arrow = (dir: -1 | 1) => (
    <Pressable accessibilityRole="button" accessibilityLabel={dir < 0 ? 'Mestre anterior' : 'Próximo mestre'} onPress={() => go(i + dir)}
      style={({ pressed }) => ({ width: 48, height: 48, borderRadius: 24, backgroundColor: K.card, borderWidth: 3, borderColor: K.ink, alignItems: 'center', justifyContent: 'center', transform: [{ translateY: pressed ? 2 : 0 }] })}>
      <Text style={{ fontFamily: KF.title, fontSize: 28, lineHeight: 32, color: K.ink }}>{dir < 0 ? '‹' : '›'}</Text>
    </Pressable>
  );
  return (
    <View style={{ gap: 12 }}>
      {/* As cinco carinhas: toque para ir direto a um mestre. */}
      <View style={{ flexDirection: 'row', justifyContent: 'center', gap: 6 }}>
        {MENTORS.map((x, j) => (
          <Pressable key={x.id} accessibilityRole="button" accessibilityLabel={x.name} onPress={() => go(j)}
            style={{ width: 54, height: 54, borderRadius: 27, alignItems: 'center', justifyContent: 'center', backgroundColor: j === i ? soft(x.color, 0.6) : K.card, borderWidth: j === i ? 4 : 2.5, borderColor: j === i ? x.dark : K.ink }}>
            <Portrait m={x} size={44} still />
          </Pressable>
        ))}
      </View>

      <KCard style={{ gap: 12, alignItems: 'center', borderColor: m.dark, backgroundColor: soft(m.color, 0.88) }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, alignSelf: 'stretch' }}>
          {arrow(-1)}
          <View style={{ flex: 1, alignItems: 'center', gap: 4 }}>
            <Portrait m={m} size={96} say={say} />
            <Text style={{ fontFamily: KF.title, fontSize: 24, color: K.ink, textAlign: 'center' }}>{m.full}</Text>
            <Pill text={m.style} color={m.color} />
          </View>
          {arrow(1)}
        </View>
        <Text style={{ fontFamily: KF.semi, fontSize: 16, lineHeight: 22, color: K.ink, textAlign: 'center' }}>{m.motto}</Text>
        <MasterReel m={m} />
        {sk ? (
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
            <PrizeChest open={won} size={40} />
            <Text style={{ fontFamily: KF.title, fontSize: 15, color: K.ink }}>{won ? `Seu: ${sk.name}` : `Prêmio: ${sk.name}`}</Text>
          </View>
        ) : null}
        <Text style={{ fontFamily: KF.semi, fontSize: 14, color: m.dark }}>
          {isCur ? 'Você joga assim agora.' : mastered(m, kid?.path) ? `Você já é Mestre com ${withArt(m)}!` : steps ? `Você já fez ${steps} de ${m.path.length} passos com ${withArt(m)}.` : 'Você começa como Iniciante.'}
        </Text>
        <Pressable accessibilityRole="button" onPress={() => { sfx('pop'); setMore(v => !v); }}>
          <Text style={{ fontFamily: KF.title, fontSize: 15, color: m.dark, textDecorationLine: 'underline' }}>{more ? 'Mostrar menos' : `Saber mais sobre ${withArt(m)}`}</Text>
        </Pressable>
        {more ? (
          <View style={{ alignSelf: 'stretch', gap: 6 }}>
            <Text style={{ fontFamily: KF.title, fontSize: 16, color: m.dark }}>Quem é</Text>
            <Text style={{ fontFamily: KF.semi, fontSize: 15, lineHeight: 21, color: K.ink }}>{m.legends[0].fact}</Text>
            <Text style={{ fontFamily: KF.title, fontSize: 16, color: m.dark }}>Como você vai jogar</Text>
            <Text style={{ fontFamily: KF.semi, fontSize: 15, lineHeight: 21, color: K.ink }}>{m.intro}</Text>
          </View>
        ) : null}
      </KCard>

      {isCur
        ? (onBack ? <KBtn kind="white" title={`Ficar com ${withArt(m)}`} onPress={() => { sfx('pop'); onBack(); }} /> : null)
        : <KBtn title={`Jogar como ${withArt(m)}!`} onPress={() => { sfx('magic'); setDone(true); say(`Agora você joga no estilo ${daDo(m)}!`); }} />}
      {current && !isCur && onBack ? <KBtn small kind="white" title="Voltar" onPress={() => { sfx('pop'); onBack(); }} /> : null}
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
              <Text style={{ fontFamily: KF.title, fontSize: 12, color: got ? K.ink : K.mute }} numberOfLines={1}>{stageName(m, i)}</Text>
              <Text style={{ fontFamily: KF.med, fontSize: 11, color: K.mute }}>{i === 0 ? 'começo' : pr.unit === 'mundos' ? `${pr.need[i]} mundos` : i === 3 ? 'desafio' : `${pr.need[i]} passos`}</Text>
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

      {/* Trocar de mestre: cada mestre guarda o próprio progresso; o prêmio já ganho fica. */}
      {ask ? (
        <KCard style={{ gap: 10, backgroundColor: '#fff7d6' }}>
          <Text style={{ fontFamily: KF.title, fontSize: 20, color: K.ink, textAlign: 'center' }}>Trocar de mestre?</Text>
          <Text style={{ fontFamily: KF.semi, fontSize: 15, lineHeight: 21, color: K.ink, textAlign: 'center' }}>Cada mestre guarda o seu progresso: se voltar {m.art === 'a' ? 'para a' : 'para o'} {m.name}, continua de onde parou.{open ? ' Como você já terminou os mundos, o caminho do novo mestre abre na hora.' : ''}{masterWon(kid, m.id) ? ` As peças do ${masterSkin(m.id)?.name} continuam suas.` : ''}</Text>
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
      {still ? null : <Text style={{ fontFamily: KF.med, fontSize: 10, color: K.mute, maxWidth: size + 20, textAlign: 'center' }}>{p.credit}</Text>}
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
                : <Text style={{ fontFamily: KF.med, fontSize: 13, color: K.mute }}>Termine o passo {i} para abrir.</Text>}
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
