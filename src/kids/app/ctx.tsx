// O que toda tela do Xequinho recebe: a criança, como salvar, como trocar de tela, a voz e o tamanho do tabuleiro.
import React, { createContext, useContext } from 'react';
import { ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { Level, World } from '../data';
import type { Mentor } from '../mentors';
import type { Kid } from '../profiles';
import { K } from '../ui';
import { DockRoom, SlotOut } from './dock';
import type { KView } from './views';

export type KidApp = {
  kid: Kid;
  /** Nomes das outras crianças deste aparelho. */ others: string[];
  /** Muda e grava o perfil. */ save: (fn: (k: Kid) => Kid) => void;
  go: (v: KView) => void;
  /** Abre um mundo: com a fala de abertura, se for a primeira vez. */ enter: (w: World) => void;
  /** Começa uma fase e lê o enunciado (com a voz ligada). */ play: (w: World, l: Level) => void;
  /** Fala o texto se a voz estiver ligada. */ say: (t: string) => void;
  /** Terminou uma fase da trilha: guarda as estrelas e mostra o resultado. */ finish: (w: World, l: Level, stars: number, note?: string) => void;
  mentor?: Mentor;
  /** Largura do tabuleiro, da coluna de conteúdo e margem. */ px: number; W: number; pad: number;
  onExit: () => void;
};
export const KidAppCtx = createContext<KidApp>(null as any);
export const useKidApp = () => useContext(KidAppCtx);

/** Conteúdo que rola e, se houver, botões fixos embaixo (nunca precisa rolar para achar o próximo passo). */
export function Page({ children, footer, bottom = 32, dock, scroll }: { /** Para a tela rolar sozinha (o mapa, quando uma ilha abre). */ scroll?: React.Ref<React.ComponentRef<typeof ScrollView>>; children: React.ReactNode; footer?: React.ReactNode; /** Espaço no fim da rolagem. */ bottom?: number; /** Os botões do minijogo (`<Dock>`) ficam fixos embaixo. */ dock?: boolean }) {
  const { pad, W } = useKidApp(); const ins = useSafeAreaInsets();
  // O rodapé do minijogo ocupa o próprio espaço (a rolagem acaba em cima dele), com a altura que tiver.
  if (dock) return (
    <DockRoom slot="bottom">
      <ScrollView contentContainerStyle={{ padding: pad, paddingTop: 4, paddingBottom: 8, width: '100%', maxWidth: W, alignSelf: 'center' }}>{children}</ScrollView>
      <SlotOut slot="bottom" wrap={n => <View style={{ paddingHorizontal: 16, paddingTop: 8, paddingBottom: ins.bottom + 8, backgroundColor: '#ffffff', borderTopWidth: 3, borderColor: K.ink }}><View style={{ maxWidth: 528, width: '100%', alignSelf: 'center' }}>{n}</View></View>} />
    </DockRoom>
  );
  return (
    <>
      <ScrollView ref={scroll} contentContainerStyle={{ padding: pad, paddingBottom: ins.bottom + (footer ? 150 : bottom), width: '100%', maxWidth: W, alignSelf: 'center' }}>{children}</ScrollView>
      {footer ? <View style={{ position: 'absolute', left: 0, right: 0, bottom: 0, paddingHorizontal: 16, paddingTop: 10, paddingBottom: ins.bottom + 10, backgroundColor: '#ffffff', borderTopWidth: 3, borderColor: K.ink }}><View style={{ maxWidth: 528, width: '100%', alignSelf: 'center' }}>{footer}</View></View> : null}
    </>
  );
}
