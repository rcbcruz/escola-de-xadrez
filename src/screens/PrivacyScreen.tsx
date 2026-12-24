// Privacidade e segurança: para os pais, em linguagem simples, o que fica no aparelho, o que sai dele e o que não existe no jogo.
// Só fatos do código: mudou o que o app guarda ou manda (profiles.ts, voice.ts, analytics.ts), mude aqui também.
import React, { useState } from 'react';
import { Linking, Pressable, View } from 'react-native';
import { counting, setCounting } from '../analytics';
import { TRASH_DAYS } from '../kids/keep';
import { useTheme } from '../theme';
import { Card, Header, Screen, Section, Segmented, T } from '../ui';

const LINKS: [string, string][] = [
  ['ECA Digital (Lei nº 15.211, de 2025)', 'https://www.planalto.gov.br/ccivil_03/_ato2023-2026/2025/Lei/L15211.htm'],
  ['O que o contador guarda (GoatCounter, em inglês)', 'https://www.goatcounter.com/help/privacy'],
];

export default function PrivacyScreen({ onBack, backText }: { onBack: () => void; backText?: string }) {
  const t = useTheme(); const [on, setOn] = useState(counting);
  const item = (title: string, text: string) => <View style={{ gap: 2 }}><T v="strong">{title}</T><T muted>{text}</T></View>;
  return (
    <Screen>
      <Header title="Privacidade e segurança" onBack={onBack} backText={backText} />
      <T muted>O Xequinho é feito para crianças de 4 a 12 anos. Não tem conta, e-mail nem senha, e o progresso não sai do aparelho sozinho.</T>
      <Section title="O que fica no aparelho">
        <Card style={{ gap: 12 }}>
          {item('Perfil', 'Primeiro nome ou apelido, personagem e faixa de idade que você escolheu.')}
          {item('Progresso', 'Estrelas, partidas (também a que ficou pela metade), prêmios, minutos de jogo e como foi cada fase, para você acompanhar na Área dos pais.')}
          {item('Voz', 'Se vocês gravarem falas no Estúdio de voz, as gravações ficam só aqui.')}
          <T>"Apagar perfil" leva o perfil para "Perfis apagados", na Área dos pais, por até {TRASH_DAYS} dias, para dar tempo de trazer de volta. Passado o prazo, ele sai de vez na próxima vez que o app abrir. Para apagar na hora, toque em "Apagar de vez".</T>
          <T muted>Isso não apaga as cópias que você guardou (link ou arquivo de backup) nem as gravações de voz, que não são de um perfil: apague cada uma no Estúdio de voz.</T>
        </Card>
      </Section>
      <Section title="O que sai do aparelho">
        <Card style={{ gap: 12 }}>
          {item('Contagem anônima', 'Mandamos números para saber se o jogo está sendo usado: que o app abriu, que uma fase foi jogada ou vencida, que um perfil foi criado, o resultado das partidas da Liga e do Modo livre e se uma tela deu erro. Nunca vai nome, idade ou qualquer dado do perfil, e não usamos cookies. O contador (GoatCounter) anota também o navegador, o sistema, o tamanho da tela, o idioma, o país e o site de onde a pessoa veio, e informa que não guarda o endereço de internet (IP).')}
          <Segmented value={on ? 'on' : 'off'} onChange={v => { setCounting(v === 'on'); setOn(v === 'on'); }} options={[{ key: 'on', label: 'Contar' }, { key: 'off', label: 'Não contar' }]} />
          {item('Hospedagem', 'O site fica no GitHub Pages. Como em qualquer site, o servidor recebe o endereço de internet de quem abre a página.')}
          {item('Cópia do perfil', 'Só sai se você tocar em "Guardar cópia": o link leva o nome e o progresso. Mande só para você mesmo.')}
        </Card>
      </Section>
      <Section title="O que não existe no Xequinho">
        <Card style={{ gap: 6 }}>
          {['Anúncios.', 'Compras nem caixas-surpresa: as moedas só se ganham jogando, e o baú do dia dá sempre a mesma coisa (peças douradas e 15 moedas).', 'Conversa ou partida com desconhecidos.', 'Notificações chamando a criança de volta.', 'Sequência de dias que se perde: faltar não tira nada.'].map(x => <T key={x}>• {x}</T>)}
        </Card>
      </Section>
      <Section title="O que você controla">
        <Card style={{ gap: 6 }}>
          <T>Na Área dos pais você vê o tempo de cada dia, combina um limite de minutos, desliga sons, voz e animações, guarda uma cópia, apaga o perfil e traz de volta um apagado há pouco.</T>
          <T muted>Mesmo sem limite, o jogo sugere uma pausa depois de 20 minutos seguidos.</T>
        </Card>
      </Section>
      <Section title="Para ler mais">
        <Card style={{ gap: 10 }}>
          {LINKS.map(([l, u]) => <Pressable key={u} accessibilityRole="link" onPress={() => Linking.openURL(u)}><T color={t.accent}>{l}</T></Pressable>)}
        </Card>
      </Section>
    </Screen>
  );
}
