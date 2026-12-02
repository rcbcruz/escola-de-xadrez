// "Por que xadrez?": para os pais. A história dos Polgár, o que o xadrez desenvolve, o que as
// pesquisas dizem de verdade (sem exagero) e como aplicar em casa. Fontes no fim.
import React from 'react';
import { Linking, Pressable, View } from 'react-native';
import { KidPiece } from '../kids/ui';
import { useTheme } from '../theme';
import { Card, Header, Row, Screen, Section, T } from '../ui';

const SOURCES: [string, string][] = [
  ['Judit Polgár (Wikipédia)', 'https://en.wikipedia.org/wiki/Judit_Polg%C3%A1r'],
  ['László Polgár (Wikipédia)', 'https://en.wikipedia.org/wiki/L%C3%A1szl%C3%B3_Polg%C3%A1r'],
  ['Judit Polgár, perfil na FIDE', 'https://wom.fide.com/judit-polgar/'],
  ['Programa Chess Palace no currículo da Hungria (Chessdom)', 'https://www.chessdom.com/chess-integrated-into-national-curriculum-in-hungary/'],
  ['Fundação Judit Polgár', 'https://www.thejpcf.com/index.php/en/activities'],
  ['Sala e Gobet (2016), meta-análise sobre xadrez na escola', 'https://researchonline.lse.ac.uk/id/eprint/102237'],
  ['Sala, Foley e Gobet (2017), o estado das pesquisas', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC5322219'],
];

export default function WhyChessScreen({ onBack, backText }: { onBack: () => void; backText?: string }) {
  const t = useTheme();
  const fact = (big: string, small: string) => (
    <View style={{ flex: 1, minWidth: 140, backgroundColor: t.surf2, borderRadius: 14, padding: 12, gap: 2 }}>
      <T v="big" style={{ fontSize: 24, lineHeight: 28 }}>{big}</T>
      <T v="small" muted>{small}</T>
    </View>
  );
  const sister = (name: string, kind: 'b' | 'r' | 'q', text: string) => (
    <Row gap={12} style={{ alignItems: 'flex-start' }}>
      <View style={{ width: 46, height: 46, borderRadius: 23, backgroundColor: t.surf2, alignItems: 'center', justifyContent: 'center' }}><KidPiece kind={kind} size={38} still /></View>
      <View style={{ flex: 1, gap: 2 }}><T v="strong">{name}</T><T>{text}</T></View>
    </Row>
  );
  const bullet = (title: string, text: string) => (
    <View style={{ gap: 2 }}><T v="strong">{title}</T><T muted>{text}</T></View>
  );
  return (
    <Screen>
      <Header title="Por que xadrez?" onBack={onBack} backText={backText} />
      <T muted>O xadrez ensina a criança a parar, olhar e pensar antes de agir. E uma família da Hungria mostrou até onde a prática, começada cedo e com carinho, pode levar.</T>

      <Section title="A experiência dos Polgár">
        <Card style={{ gap: 12 }}>
          <T>O psicólogo húngaro László Polgár defendia que gênios são feitos, não nascem: para ele, qualquer criança saudável podia chegar muito longe se aprendesse cedo, com dedicação e no ambiente certo. Ele escreveu um livro sobre isso, Bring Up Genius! (algo como "Eduque um gênio!").</T>
          <T>Com a esposa, Klára, que era professora, ele educou as três filhas em casa, com o xadrez como matéria principal. O resultado chamou a atenção do mundo inteiro:</T>
          {sister('Susan', 'b', 'Uma das primeiras mulheres a conquistar o título de Grande Mestre (1991) e campeã mundial feminina de 1996 a 1999.')}
          {sister('Sofia', 'r', 'Aos 14 anos venceu um torneio forte em Roma, à frente de vários grandes mestres. Chegou a Mestre Internacional.')}
          {sister('Judit', 'q', 'A mais nova se tornou a maior jogadora da história. E, segundo a própria Susan, não era a irmã mais talentosa: começou devagar, mas era a que mais se esforçava.')}
        </Card>
        <Row gap={8} style={{ flexWrap: 'wrap', alignItems: 'stretch' }}>
          {fact('15 anos', 'Judit vira Grande Mestre aos 15 anos e 4 meses (1991), quebrando o recorde de Bobby Fischer')}
          {fact('8º lugar', 'Única mulher a entrar no top 10 do ranking mundial geral')}
          {fact('26 anos', 'Seguidos como a número 1 entre as mulheres')}
          {fact('2002', 'Vence Garry Kasparov, número 1 do mundo, numa partida rápida')}
        </Row>
      </Section>

      <Section title="Do recorde para a escola">
        <Card style={{ gap: 8 }}>
          <T>Hoje a Judit usa o xadrez para ensinar a pensar, não para formar campeões. O programa dela, o Chess Palace, faz parte do currículo nacional da Hungria como matéria opcional desde 2013, para crianças de 6 a 10 anos, e já formou milhares de professores.</T>
          <T muted>No Xequinho seguimos a mesma ideia: uma peça de cada vez, brincando, e depois partidas de verdade na Liga dos Robôs, com a Faísca explicando cada lance.</T>
        </Card>
      </Section>

      <Section title="O que o xadrez exercita">
        <Card style={{ gap: 10 }}>
          {bullet('Atenção', 'Olhar o tabuleiro inteiro antes de mexer, sem pressa.')}
          {bullet('Planejamento', '"Se eu fizer isso, o que o outro vai fazer?" é pensar dois passos à frente.')}
          {bullet('Números e padrões', 'Contar pontos das peças, coordenadas (e4, f6) e reconhecer desenhos que se repetem.')}
          {bullet('Lidar com o erro', 'Perder faz parte. A criança aprende a tentar de novo e a melhorar.')}
          {bullet('Regras e respeito', 'Esperar a vez, aceitar o resultado e cumprimentar o adversário.')}
        </Card>
      </Section>

      <Section title="O que as pesquisas dizem">
        <Card style={{ gap: 8 }}>
          <T>Uma revisão de 24 estudos com mais de 5 mil crianças (Sala e Gobet, 2016) encontrou um efeito moderado das aulas de xadrez na matemática e no raciocínio, principalmente quando as crianças tiveram pelo menos 25 a 30 horas de aula e jogo.</T>
          <T muted>Os mesmos pesquisadores avisam que a maior parte dos estudos não tinha um bom grupo de comparação, e os experimentos mais cuidadosos acharam efeitos menores. Ou seja: o xadrez não é mágica. O que faz diferença é praticar com frequência e com prazer.</T>
        </Card>
      </Section>

      <Section title="A lição dos Polgár para a sua casa">
        <Card style={{ gap: 10 }}>
          {bullet('Pouco e sempre', 'Dez a quinze minutos por dia rendem mais do que uma tarde inteira de vez em quando.')}
          {bullet('Elogie o esforço', 'Como a Judit: "você pensou muito nesse lance" vale mais do que "você é um gênio".')}
          {bullet('Jogue junto', 'Peça para a criança explicar o lance dela. Explicar é aprender duas vezes.')}
          {bullet('Comemore a partida, não só a vitória', 'Depois de perder, procurem juntos o lance que mudou o jogo.')}
          <T v="small" muted>Os Polgár estudavam muitas horas por dia, o que não é a proposta aqui. A ideia é aproveitar o que eles mostraram: começar cedo, com constância e alegria.</T>
        </Card>
      </Section>

      <Section title="Fontes">
        <Card style={{ gap: 8 }}>
          {SOURCES.map(([label, url]) => (
            <Pressable key={url} accessibilityRole="link" onPress={() => Linking.openURL(url)}>
              <T style={{ color: t.accent, textDecorationLine: 'underline' }}>{label}</T>
            </Pressable>
          ))}
        </Card>
      </Section>
    </Screen>
  );
}
