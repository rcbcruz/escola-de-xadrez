// Fim de fase, desafio ou partida. Uma coisa de cada vez: estrelas, moedas e, se houver, a medalha nova caindo por cima.
// Os botões ficam embaixo desde o primeiro quadro e nunca esperam a festa; um toque na tela adianta a fila.
import React, { useEffect, useRef, useState } from 'react';
import { useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Badge, newBadges, takeBadges } from '../badges';
import type { MotifId } from '../BoardFx';
import { MedalDrop } from '../Badges';
import { CoinGain } from '../CoinFly';
import { useCalm } from '../motion';
import { Party } from '../Party';
import { KBtn } from '../ui';
import { WishBar } from '../Wish';
import { Page, useKidApp } from './ctx';

type Act = [title: string, run: () => void];
/** O próximo passo grande e os outros caminhos embaixo, lado a lado. */
export const EndButtons = ({ main, others }: { main: Act; others: Act[] }) => (
  <View style={{ gap: 8 }}>
    <KBtn title={main[0]} onPress={main[1]} />
    <View style={{ flexDirection: 'row', gap: 8 }}>{others.map(([t, run]) => <KBtn key={t} small kind="white" title={t} onPress={run} style={{ flex: 1 }} />)}</View>
  </View>
);

/** Quando as moedas saem: com a última estrela do `Victory` pousando (é o tempo que a fala dele espera). */
const AFTER_STARS = 1250;
/** Depois das moedas, um respiro para a fala e então a medalha (sem animações as moedas chegam na hora: o respiro é maior). */
const BREATH = 1100, BREATH_CALM = 2600;
/** As conquistas novas são pagas quando a medalha aparece. A criança saiu antes? Elas esperam no mapa (`NewBadge`). */
export function EndPage({ footer, party, coins = 0, at = AFTER_STARS, turned, children }: {
  footer: React.ReactNode; /** Tamanho da festa: 1 fase, 2 robô, 3 primeira vitória sobre chefão ou mestre. */ party?: { level: 1 | 2 | 3; colors?: string[]; motif?: MotifId } | null;
  /** Moedas que a partida deu (já guardadas no perfil). */ coins?: number; /** Espera das moedas, em ms. */ at?: number; /** Já passou da página das moedas (a medalha não espera por elas). */ turned?: boolean;
  /** Recebe o cartão das moedas, para pôr onde ele aparece sem rolar. */ children: (gain: React.ReactNode) => React.ReactNode;
}) {
  const { kid, save, say, go } = useKidApp(); const { height } = useWindowDimensions(); const ins = useSafeAreaInsets();
  const [skip, setSkip] = useState(false); const [paid, setPaid] = useState(!coins); const [medals, setMedals] = useState<Badge[]>([]); const [foot, setFoot] = useState(144);
  const breath = useCalm() ? BREATH_CALM : BREATH; const ready = paid || !!turned; const now = useRef(kid); now.current = kid; const shown = useRef(false);
  useEffect(() => {
    if (!ready || shown.current) return;
    const t = setTimeout(() => {
      shown.current = true; const list = newBadges(now.current); if (!list.length) return;
      save(takeBadges); setMedals(list); say(list.length === 1 ? `Nova conquista! ${list[0].name}!` : `${list.length} conquistas novas!`);
    }, skip ? 150 : coins ? breath : at + breath);
    return () => clearTimeout(t);
  }, [ready, skip]);
  return (
    <>
      <View style={{ flex: 1 }} onStartShouldSetResponderCapture={e => { if (e.nativeEvent.pageY < height - foot) setSkip(true); return false; }}>
        <Page footer={<View onLayout={e => setFoot(e.nativeEvent.layout.height + 23 + ins.bottom)}>{footer}</View>}>
          {/* Um lugar só para as moedas de toda tela de fim: a barrinha do desejo (`WishBar`) entra aqui, como filho do cartão. */}
          {children(coins ? <View style={{ gap: 8 }}><CoinGain amount={coins} delay={skip ? 0 : at} onDone={() => setPaid(true)} /><WishBar kid={kid} gain={coins} delay={at + 700} onPress={() => go({ k: 'loja' })} /></View> : null)}
        </Page>
        {medals.length ? <MedalDrop list={medals} bottom={foot} onClose={() => setMedals([])} /> : null}
      </View>
      {party ? <Party {...party} /> : null}
    </>
  );
}
