// O voltar do Android e do navegador faz o mesmo que a seta do app. Na tela inicial, sai como sempre.
import { useEffect, useRef } from 'react';
import { BackHandler, Platform } from 'react-native';

const web = Platform.OS === 'web';
const guards = () => (window.history.state?.xq as number | undefined) ?? 0;

/** `depth`: quantos "voltar" faltam até a tela inicial (0 = já está nela). `back` dá um passo. */
export function useBack(depth: number, back: () => void) {
  const now = useRef({ depth, back }); now.current = { depth, back };
  // Uma entrada no histórico por passo, criadas logo depois do toque (o Chrome ignora as que nascem sem toque).
  useEffect(() => {
    if (!web) return;
    for (let n = guards(); n < depth; n++) window.history.pushState({ xq: n + 1 }, '');
  }); // a cada desenho: duas telas da mesma altura (história → campeão) também repõem a entrada gasta
  useEffect(() => {
    if (!web) {
      const sub = BackHandler.addEventListener('hardwareBackPress', () => { if (!now.current.depth) return false; now.current.back(); return true; });
      return () => sub.remove();
    }
    const pop = () => {
      if (now.current.depth) now.current.back();
      // Sobrou entrada de quem voltou pela seta: passa direto, até sair.
      else window.history.back();
    };
    window.addEventListener('popstate', pop);
    return () => {
      window.removeEventListener('popstate', pop);
      // Saiu para "Quem vai jogar?": apaga as entradas que sobraram.
      const n = guards(); if (n) window.history.go(-n);
    };
  }, []);
}
