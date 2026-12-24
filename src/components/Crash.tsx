// Se uma tela quebrar, em vez de ficar tudo branco aparece um aviso amigável. O progresso já está salvo no aparelho.
import React from 'react';
import { Platform, Pressable, Text, View } from 'react-native';
import { countEvent } from '../analytics';
import { Faisca } from '../kids/Faisca';

type Props = { children: React.ReactNode; /** Tela que quebrou, para o contador (nunca a mensagem nem dados do perfil). */ where: string; kids?: boolean; onHome: () => void };
export default class Crash extends React.Component<Props, { failed: boolean; again: number }> {
  state = { failed: false, again: 0 };
  static getDerivedStateFromError() { return { failed: true }; }
  componentDidCatch(e: unknown) { console.error('Tela com erro:', e); countEvent(`xequinho/erro/${this.props.where}`, true); }
  retry = () => {
    // Na segunda vez, recarrega: pode ser uma versão nova que acabou de ser publicada.
    if (this.state.again && Platform.OS === 'web') { window.location.reload(); return; }
    this.setState(s => ({ failed: false, again: s.again + 1 })); this.props.onHome();
  };
  render() {
    if (!this.state.failed) return this.props.children;
    const { kids } = this.props; const ink = kids ? '#26324d' : '#eeede3';
    return (
      <View style={{ flex: 1, backgroundColor: kids ? '#bfe6ff' : '#0e1f18', alignItems: 'center', justifyContent: 'center', padding: 24, gap: 14 }}>
        {kids ? <Faisca size={110} /> : null}
        <Text style={{ fontFamily: kids ? 'Fredoka_700Bold' : undefined, fontSize: 26, fontWeight: '700', color: ink, textAlign: 'center' }}>{kids ? 'Ops! As peças tropeçaram.' : 'Algo deu errado nesta tela.'}</Text>
        <Text style={{ fontFamily: kids ? 'Fredoka_500Medium' : undefined, fontSize: 17, lineHeight: 24, color: ink, textAlign: 'center', maxWidth: 320 }}>{kids ? 'Suas estrelas estão guardadas. Vamos de novo?' : 'Seu progresso está salvo neste aparelho.'}</Text>
        <Pressable accessibilityRole="button" onPress={this.retry} style={({ pressed }) => ({ marginTop: 6, minWidth: 200, alignItems: 'center', paddingVertical: 16, paddingHorizontal: 28, borderRadius: 20, backgroundColor: '#ffc93c', borderWidth: 3, borderColor: '#26324d', opacity: pressed ? 0.8 : 1 })}>
          <Text style={{ fontFamily: kids ? 'Fredoka_700Bold' : undefined, fontSize: 20, fontWeight: '700', color: '#26324d' }}>{this.state.again ? 'Abrir de novo' : 'Vamos de novo!'}</Text>
        </Pressable>
      </View>
    );
  }
}
