// Área dos pais, um cartão por criança: como está indo, quanto tempo jogou, o tempo combinado e os ajustes.
import React, { useState } from 'react';
import { Pressable, TextInput, View } from 'react-native';
import { seasonSongs } from '../kids/app/session';
import { BOTS } from '../kids/arena';
import { ALL_LEVELS, AVATARS, MAX_STARS, TIPS_FOR_PARENTS, TRAIL, WORLDS } from '../kids/data';
import { TRASH_DAYS } from '../kids/keep';
import { mentorById, STAGES, stageOf } from '../kids/mentors';
import { PieceStyle, pieceStyle } from '../kids/prefs';
import { Kid, minutesLeft, nextLevel, syncBelts, today, totalStars, weekMinutes, worldDone } from '../kids/profiles';
import { unlockAll } from '../kids/testKid';
import { KidPiece } from '../kids/ui';
import { F, useTheme } from '../theme';
import { Btn, Card, Progress, Row, Section, Segmented, T } from '../ui';

type Save = (fn: (k: Kid) => Kid) => void;

export default function KidCard({ k, save, onDelete, test }: { k: Kid; save: Save; onDelete: () => void; /** Modo teste: mostra "Liberar tudo". */ test: boolean }) {
  const t = useTheme(); const [open, setOpen] = useState(false); const [del, setDel] = useState(false);
  const a = AVATARS.find(x => x.kind === k.avatar)!; const m = mentorById(k.mentor);
  const done = WORLDS.filter(w => worldDone(k, w.id)); const cur = TRAIL.find(w => !worldDone(k, w.id)) ?? WORLDS.find(w => !worldDone(k, w.id));
  const nl = nextLevel(k); const nw = nl ? WORLDS.find(w => w.id === (nl as unknown as { world: string }).world) : null;
  return (
    <Section title={k.name}>
      <Card style={{ gap: 14 }}>
        <Row gap={12} style={{ alignItems: 'center' }}>
          <View style={{ width: 54, height: 54, borderRadius: 27, backgroundColor: a.color, alignItems: 'center', justifyContent: 'center' }}><KidPiece kind={k.avatar} size={44} /></View>
          <View style={{ flex: 1, gap: 2 }}>
            <T v="strong">{totalStars(k)} de {MAX_STARS} estrelas</T>
            <T v="small" muted>{STAGES[stageOf(syncBelts(k).length)].name}{m ? ` no estilo ${m.name}` : ''} · {TRAIL.filter(w => worldDone(k, w.id)).length} de {TRAIL.length} mundos</T>
          </View>
        </Row>
        <Progress value={totalStars(k) / MAX_STARS} />
        <View style={{ gap: 4 }}>
          <T v="label" muted>O que já aprendeu</T>
          <T>{done.length ? done.map(w => w.name).join(', ') : 'Começando pela Vila dos Peões.'}</T>
        </View>
        {nl ? <View style={{ gap: 4 }}><T v="label" muted>Próxima fase</T><T>{nl.name} ({nw?.name})</T></View> : null}
        {cur ? (
          <View style={{ borderLeftWidth: 3, borderLeftColor: t.primary, paddingLeft: 12, gap: 2 }}>
            <T v="label" color={t.accent}>Para fazer junto</T>
            <T>{TIPS_FOR_PARENTS[cur.id]}</T>
          </View>
        ) : null}
        <PlayTime k={k} save={save} />
        <League k={k} />
        <Levels k={k} />
        <Pressable accessibilityRole="button" accessibilityState={{ expanded: open }} onPress={() => setOpen(!open)} style={{ flexDirection: 'row', alignItems: 'center', minHeight: 46, paddingHorizontal: 14, borderRadius: 12, backgroundColor: t.surf2 }}>
          <T v="strong" style={{ flex: 1 }}>Ajustes de {k.name}</T><T v="strong">{open ? '−' : '+'}</T>
        </Pressable>
        {open ? <KidSettings k={k} save={save} /> : null}
        {test || open ? (
          <Row gap={8} style={{ flexWrap: 'wrap' }}>
            {test ? <Btn small kind="secondary" title="Liberar tudo (teste)" onPress={() => save(unlockAll)} /> : null}
            {open ? <Btn small kind={del ? 'danger' : 'ghost'} title={del ? 'Toque de novo para apagar' : 'Apagar perfil'} onPress={() => (del ? onDelete() : setDel(true))} /> : null}
          </Row>
        ) : null}
        {open && del ? <T v="small" muted>O perfil vai para "Perfis apagados", aqui embaixo, por {TRASH_DAYS} dias. Dá para trazer de volta.</T> : null}
      </Card>
    </Section>
  );
}

const LIMITS = ['0', '20', '30', '45', '60'] as const;
/** Minutos dos últimos 7 dias e o tempo combinado por dia (desligado de início; quem decide são os pais). */
function PlayTime({ k, save }: { k: Kid; save: Save }) {
  const t = useTheme(); const left = minutesLeft(k);
  const days = Array.from({ length: 7 }, (_, i) => { const d = new Date(); d.setDate(d.getDate() - (6 - i)); const key = d.toLocaleDateString('sv-SE'); return { key, m: k.minutes[key] ?? 0, l: d.toLocaleDateString('pt-BR', { weekday: 'narrow' }) }; });
  const max = Math.max(20, ...days.map(d => d.m));
  const value = LIMITS.find(x => +x === (k.limit ?? 0)) ?? '0';
  return (
    <View style={{ gap: 8 }}>
      <T v="label" muted>Tempo nos últimos 7 dias: {weekMinutes(k)} min (hoje, {k.minutes[today()] ?? 0})</T>
      <Row gap={6} style={{ alignItems: 'flex-end', height: 80 }}>
        {days.map(d => (
          <View key={d.key} accessibilityLabel={`${d.m} minutos`} style={{ flex: 1, alignItems: 'center', gap: 2 }}>
            <T v="small" muted style={{ fontSize: 11, lineHeight: 14 }}>{d.m || ''}</T>
            <View style={{ width: '70%', height: Math.max(3, (d.m / max) * 44), borderRadius: 4, backgroundColor: d.key === today() ? t.primary : t.surf2 }} />
            <T v="small" muted>{d.l}</T>
          </View>
        ))}
      </Row>
      <T v="label" muted>Tempo combinado por dia (minutos)</T>
      <Segmented value={value} onChange={v => save(x => ({ ...x, limit: +v || undefined, extra: undefined }))} options={LIMITS.map(key => ({ key, label: key === '0' ? 'Livre' : key }))} />
      <T v="small" muted>{left === null ? 'Sem limite: o jogo só sugere uma pausa depois de 20 minutos seguidos.' : `Hoje ainda ${left === 1 ? 'falta 1 minuto' : `faltam ${left} minutos`}. A criança vê o tempo no mapa e sempre pode terminar a partida que começou.`}</T>
    </View>
  );
}

function League({ k }: { k: Kid }) {
  return (
      <View style={{ gap: 4 }}>
        <T v="label" muted>Liga dos Robôs (partidas de verdade)</T>
        <T>{(() => {
          const won = BOTS.filter(b => (k.arena?.[b.id]?.wins ?? 0) > 0);
          const games = BOTS.reduce((a, b) => a + (k.arena?.[b.id]?.games ?? 0), 0);
          if (!worldDone(k, 'amigo')) return 'Abre quando a criança jogar a primeira partida completa.';
          if (!games) return 'Ainda não jogou. Os adversários vão do nível 250 ao 700, como os bots iniciantes do chess.com.';
          return won.length ? `Venceu ${won.map(b => `${b.name} (nível ${b.rating})`).join(', ')}, em ${games} ${games === 1 ? 'partida' : 'partidas'}.` : `${games} ${games === 1 ? 'partida' : 'partidas'}, ainda sem vitória: o Bip é o primeiro.`;
        })()}</T>
      </View>
  );
}

/** Onde a criança trava: fases com mais saídas sem terminar e mais tentativas por vitória (dados só deste aparelho). */
function Levels({ k }: { k: Kid }) {
  const all = Object.entries(k.stats ?? {}).map(([id, x]) => ({ id, ...x, lv: ALL_LEVELS.find(l => l.id === id) })).filter(x => x.lv && x.plays > 0);
  if (!all.length) return null;
  const hard = all.map(x => ({ ...x, score: x.quits * 2 + Math.max(0, x.plays - x.wins - x.quits) + (x.wins ? 0 : 1) })).filter(x => x.score > 1).sort((a, b) => b.score - a.score).slice(0, 3);
  const mins = Math.round(all.reduce((a, x) => a + x.ms, 0) / 60000);
  const avg = (x: { ms: number; plays: number }) => Math.max(1, Math.round(x.ms / Math.max(1, x.plays) / 60000));
  return (
    <View style={{ gap: 6 }}>
      <T v="label" muted>Como está indo</T>
      <T>{all.length} {all.length === 1 ? 'fase jogada' : 'fases jogadas'}, {all.reduce((a, x) => a + x.wins, 0)} terminadas, uns {mins} min no total.</T>
      {hard.length ? hard.map(x => (
        <T key={x.id} v="small">• <T v="small" style={{ fontWeight: '700' }}>{x.lv!.name}</T> ({WORLDS.find(w => w.id === (x.lv as any).world)?.name}): entrou {x.plays}×, terminou {x.wins}×, saiu sem terminar {x.quits}×, uns {avg(x)} min por vez. {x.wins ? 'Vale jogar junto.' : 'Ainda não conseguiu: experimente juntos a lâmpada de dica e a ajuda da Faísca.'}</T>
      )) : <T v="small" muted>Nenhuma fase travando por enquanto.</T>}
    </View>
  );
}

/** Os mesmos ajustes da engrenagem do jogo, mais o nome. */
function KidSettings({ k, save }: { k: Kid; save: Save }) {
  const t = useTheme(); const onOff = [{ key: 'on', label: 'Ligado' }, { key: 'off', label: 'Desligado' }] as const;
  const row = (label: string, on: boolean, set: (on: boolean) => Partial<Kid>) => (
    <View style={{ gap: 6 }}><T v="label" muted>{label}</T><Segmented value={on ? 'on' : 'off'} onChange={v => save(x => ({ ...x, ...set(v === 'on') }))} options={[...onOff]} /></View>
  );
  const rename = (text: string) => { const n = text.trim(); if (n) save(x => ({ ...x, name: n.slice(0, 20) })); };
  return (
    <View style={{ gap: 14 }}>
      <View style={{ gap: 6 }}>
        <T v="label" muted>Peças no tabuleiro</T>
        <Segmented value={pieceStyle(k)} onChange={v => save(x => ({ ...x, pieces: v as PieceStyle }))} options={[{ key: 'claras', label: 'Fáceis de ver' }, { key: 'personagens', label: 'Personagens' }, { key: 'classicas', label: 'Clássicas' }]} />
      </View>
      {row('Ler em voz alta', !!k.voice, voice => ({ voice }))}
      {row('Sons do jogo', k.sound !== false, sound => ({ sound }))}
      {seasonSongs() ? row('Música da festa', k.music !== false, music => ({ music })) : null}
      {row('Animações', !k.calm, on => ({ calm: !on }))}
      {row('Modo daltônico', !!k.colorblind, colorblind => ({ colorblind }))}
      <View style={{ gap: 6 }}>
        <T v="label" muted>Nome</T>
        <TextInput defaultValue={k.name} accessibilityLabel="Nome" onEndEditing={e => rename(e.nativeEvent.text)} onBlur={(e: any) => rename(String(e?.nativeEvent?.text ?? e?.target?.value ?? ''))}
          style={{ fontFamily: F.body, fontSize: 16, color: t.ink, backgroundColor: t.bg, borderRadius: 12, borderWidth: 1, borderColor: t.line, paddingHorizontal: 14, minHeight: 46 }} />
      </View>
    </View>
  );
}
