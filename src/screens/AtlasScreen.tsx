import { Chess, Move } from 'chess.js';
import React, { useMemo, useState } from 'react';
import { Pressable, ScrollView, View } from 'react-native';
import { pt } from '../chess/core';
import Board from '../components/Board';
import { ATLAS, AtlasEntry, GRUPOS, TEORIA, atlasById } from '../data/atlas';
import { useNav } from '../nav';
import { useTheme } from '../theme';
import { Btn, Card, Header, Row, Screen, Section, T } from '../ui';

type Filtro = 'todas' | 'agressivas' | 'gambitos' | 'solidas' | 'brancas' | 'pretas' | 'pouca';
const FILTROS: { key: Filtro; label: string; ok: (a: AtlasEntry) => boolean }[] = [
  { key: 'todas', label: 'Todas', ok: () => true },
  { key: 'agressivas', label: 'Agressivas', ok: a => a.estilo.includes('Agressiva') },
  { key: 'gambitos', label: 'Gambitos', ok: a => a.estilo.includes('Gambito') },
  { key: 'solidas', label: 'Sólidas', ok: a => a.estilo.includes('Sólida') || a.estilo.includes('Posicional') },
  { key: 'brancas', label: 'Com brancas', ok: a => a.cor === 'w' },
  { key: 'pretas', label: 'Com pretas', ok: a => a.cor === 'b' },
  { key: 'pouca', label: 'Pouca teoria', ok: a => a.teoria === 1 },
];

function line(a: AtlasEntry) {
  const c = new Chess(); const moves: Move[] = []; const fens = [c.fen()];
  for (const m of a.lances.split(' ')) { moves.push(c.move(m)); fens.push(c.fen()); }
  return { moves, fens };
}

function Detail({ a }: { a: AtlasEntry }) {
  const t = useTheme(); const nav = useNav();
  const ln = useMemo(() => line(a), [a.id]);
  const [ply, setPly] = useState(ln.moves.length);
  const size = Math.min(nav.width - 64, 340);
  const last = ply ? ln.moves[ply - 1] : null;
  const Block = ({ title, text }: { title: string; text: string }) => (
    <View style={{ gap: 2 }}><T v="label" muted>{title}</T><T>{text}</T></View>
  );
  return (
    <View style={{ gap: 14, paddingHorizontal: 16, paddingBottom: 18 }}>
      <View style={{ alignSelf: 'center', borderRadius: 8, overflow: 'hidden' }}>
        <Board fen={ln.fens[ply]} size={size} flip={a.cor === 'b'} last={last} />
      </View>
      <Row gap={6} style={{ flexWrap: 'wrap' }}>
        {ln.moves.map((m, i) => (
          <Pressable key={i} onPress={() => setPly(i + 1)} hitSlop={4}
            style={{ paddingHorizontal: 7, paddingVertical: 4, borderRadius: 7, backgroundColor: ply === i + 1 ? t.primary : t.surf2 }}>
            <T v="label" color={ply === i + 1 ? t.primaryInk : t.ink}>{i % 2 === 0 ? `${i / 2 + 1}.` : ''}{pt(m.san)}</T>
          </Pressable>
        ))}
      </Row>
      <Row gap={8}>
        <Btn small kind="secondary" title="Início" onPress={() => setPly(0)} style={{ flex: 1 }} />
        <Btn small kind="secondary" title="Voltar" onPress={() => setPly(p => Math.max(0, p - 1))} style={{ flex: 1 }} />
        <Btn small kind="secondary" title="Avançar" onPress={() => setPly(p => Math.min(ln.moves.length, p + 1))} style={{ flex: 1 }} />
      </Row>
      {a.voce ? <View style={{ borderLeftWidth: 3, borderLeftColor: t.primary, paddingLeft: 12 }}><T v="label" color={t.accent}>Para o seu estilo</T><T>{a.voce}</T></View> : null}
      <Block title="A ideia" text={a.ideia} />
      <Block title="O plano" text={a.plano} />
      <Block title="Cuidado com" text={a.cuidado} />
      {a.licao ? <Btn title="Abrir a lição completa" onPress={() => nav.push({ name: 'lesson', id: a.licao! })} /> : null}
    </View>
  );
}

export default function AtlasScreen({ id }: { id?: string }) {
  const t = useTheme(); const nav = useNav();
  const [filtro, setFiltro] = useState<Filtro>('todas');
  const [open, setOpen] = useState<string | null>(id ?? null);
  const ok = FILTROS.find(f => f.key === filtro)!.ok;
  const lista = ATLAS.filter(ok);
  const kit = ['jobava', 'india-rei', 'pirc'].map(k => atlasById(k)!);

  return (
    <Screen>
      <Header title="Atlas de aberturas" onBack={nav.pop} />
      <T muted>O básico de {ATLAS.length} aberturas: os primeiros lances, a ideia, o plano e a principal armadilha. Toque numa abertura para ver no tabuleiro.</T>

      <Card style={{ gap: 10, borderWidth: 2, borderColor: t.primary }}>
        <T v="h2">Indicado para você</T>
        <T>Você gosta de atacar e de jogar sempre a mesma coisa. O kit que eu montaria: com brancas, o Jobava London, o mesmo esquema contra qualquer defesa. Com pretas, o esquema da Índia do Rei, que vira Pirc contra 1.e4. Nos dois, o plano é rocar e partir para cima do rei com os peões.</T>
        <Row gap={8} style={{ flexWrap: 'wrap' }}>
          {kit.map(k => <Btn key={k.id} small kind="secondary" title={k.nome} onPress={() => { setFiltro('todas'); setOpen(k.id); }} />)}
        </Row>
      </Card>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 6 }} style={{ flexGrow: 0 }}>
        {FILTROS.map(f => (
          <Pressable key={f.key} onPress={() => setFiltro(f.key)}
            style={{ paddingHorizontal: 14, paddingVertical: 9, borderRadius: 999, backgroundColor: filtro === f.key ? t.primary : t.surf }}>
            <T v="label" color={filtro === f.key ? t.primaryInk : t.ink}>{f.label}</T>
          </Pressable>
        ))}
      </ScrollView>

      {GRUPOS.map(g => {
        const items = lista.filter(a => a.grupo === g);
        if (!items.length) return null;
        return (
          <Section key={g} title={g}>
            <Card pad={0} style={{ overflow: 'hidden' }}>
              {items.map((a, i) => {
                const isOpen = open === a.id;
                return (
                  <View key={a.id} style={{ borderTopWidth: i ? 1 : 0, borderTopColor: t.line }}>
                    <Pressable onPress={() => setOpen(isOpen ? null : a.id)} style={{ paddingHorizontal: 16, paddingVertical: 13, flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                      <View style={{ flex: 1, gap: 2 }}>
                        <Row gap={8}><T v="strong" style={{ flexShrink: 1 }}>{a.nome}</T>{a.voce ? <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: t.primary }} /> : null}</Row>
                        <T v="small" muted>{[...a.estilo, TEORIA[a.teoria]].join(', ').toLowerCase().replace(/^./, c => c.toUpperCase())}</T>
                      </View>
                      <T v="h2" muted>{isOpen ? '–' : '+'}</T>
                    </Pressable>
                    {isOpen ? <Detail a={a} /> : null}
                  </View>
                );
              })}
            </Card>
          </Section>
        );
      })}
    </Screen>
  );
}
