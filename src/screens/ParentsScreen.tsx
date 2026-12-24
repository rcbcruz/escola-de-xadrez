// Área dos pais: um cartão por criança (`KidCard`), a cópia do progresso, leituras para os pais e como o jogo ensina.
import React, { useRef, useState } from 'react';
import { Pressable, View } from 'react-native';
import { XLogo } from '../kids/Logo';
import { PAUSE_AFTER } from '../kids/app/session';
import { useKids } from '../kids/profiles';
import SaveProgress from '../kids/SaveProgress';
import { setTest, TEST_NAME, TEST_TAPS, testOn, unlockAll } from '../kids/testKid';
import { KIDS_ONLY } from '../kidsOnly';
import { useNav } from '../nav';
import { useTheme } from '../theme';
import { Btn, Card, Header, Screen, Section, T } from '../ui';
import KidCard from './KidCard';
import PrivacyScreen from './PrivacyScreen';
import TrashCard from './TrashCard';
import VoiceStudio from './VoiceStudio';
import WhyChessScreen from './WhyChessScreen';

const LinkCard = ({ title, text, onPress }: { title: string; text: string; onPress: () => void }) => (
  <Pressable accessibilityRole="button" onPress={onPress}><Card style={{ gap: 4 }}><T v="strong">{title}</T><T muted>{text}</T></Card></Pressable>
);

export default function ParentsScreen() {
  const t = useTheme(); const nav = useNav();
  const { kids, add, update, remove } = useKids();
  const [page, setPage] = useState<'why' | 'privacy' | 'studio' | null>(null);
  // Modo teste escondido: link com ?teste ou 5 toques no texto do topo.
  const taps = useRef(0); const [test, setOn] = useState(testOn);
  const show = (on: boolean) => { taps.current = 0; setTest(on); setOn(on); };
  if (page === 'why') return <WhyChessScreen onBack={() => setPage(null)} backText="Área dos pais" />;
  if (page === 'privacy') return <PrivacyScreen onBack={() => setPage(null)} backText="Área dos pais" />;
  if (page === 'studio') return <VoiceStudio onBack={() => setPage(null)} />;
  return (
    <Screen>
      {KIDS_ONLY ? <View style={{ alignItems: 'flex-start', marginBottom: -4 }}><XLogo height={34} /></View> : null}
      <Header title="Área dos pais" onBack={nav.pop} backText={KIDS_ONLY ? 'Voltar' : undefined} />
      <Pressable onPress={() => { if (++taps.current >= TEST_TAPS) show(true); }}><T muted>O progresso de cada criança no Xequinho. Os perfis guardam só o primeiro nome e ficam neste aparelho.</T></Pressable>
      {test ? (
        <Card style={{ gap: 8, borderWidth: 2, borderColor: t.accent }}>
          <T v="strong">Modo teste</T>
          <T muted>Perfil com tudo liberado: todas as fases com 3 estrelas, a Liga vencida, todos os mestres e todas as peças, e 9999 moedas. Só para testar.</T>
          <Btn title="Criar perfil de teste (tudo liberado)" onPress={() => { const k = add({ name: TEST_NAME, avatar: 'q', age: 'grande', voice: false }); update(k.id, unlockAll); }} />
          <Btn small kind="ghost" title="Esconder o modo teste" onPress={() => show(false)} />
        </Card>
      ) : null}
      {!kids.length ? <Card><T>Nenhuma criança ainda neste aparelho. Na tela "Quem vai jogar?", toque em {KIDS_ONLY ? 'Começar a aventura' : 'Modo Kids'} para criar um perfil.</T></Card> : null}
      {kids.map(k => <KidCard key={k.id} k={k} test={test} save={fn => update(k.id, fn)} onDelete={() => remove(k.id)} />)}
      <TrashCard />
      <SaveProgress />
      <Section title="Para os pais">
        <View style={{ gap: 10 }}>
          <LinkCard title="Por que xadrez?" text="A história da Judit Polgár, o que o xadrez exercita e o que as pesquisas dizem." onPress={() => setPage('why')} />
          <LinkCard title="Privacidade e segurança" text="O que fica no aparelho, o que sai dele e o que não existe no jogo." onPress={() => setPage('privacy')} />
          <LinkCard title="🎙️ Estúdio de voz" text="Grave as falas do jogo (com a voz de vocês ou de uma criança) para substituir a voz automática." onPress={() => setPage('studio')} />
        </View>
      </Section>
      <Section title={KIDS_ONLY ? 'Como o Xequinho ensina' : 'Como o rcpolgar Kids ensina'}>
        <Card style={{ gap: 8 }}>
          <T>Uma peça de cada vez, em minijogos curtos e em tabuleiros pequenos. A criança só vê a partida completa depois de conhecer todas as peças.</T>
          <T>Depois vem a Liga dos Robôs: partidas de verdade contra cinco adversários, do nível 250 ao 700 (valores aproximados). Começa com dois robozinhos e sobe até três chefões (Capitão Ferrugem, Dragão de Lata e Lorde Bagunça), assustadores só de brincadeira: quando perdem, viram amigos. Nos três primeiros, a Faísca avisa quando uma peça vai ficar sem proteção e deixa voltar a jogada; nos dois últimos, a criança joga sozinha, como num torneio.</T>
          <T>Errar nunca tira estrelas: o app mostra para onde a peça pode ir e deixa tentar de novo. Depois de {PAUSE_AFTER} minutos seguidos, ele sugere uma pausa.</T>
          <T>Sem anúncios, sem compras e sem conversa com estranhos.</T>
        </Card>
      </Section>
    </Screen>
  );
}
