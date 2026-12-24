// Área dos pais: guardar uma cópia do perfil da criança, levar para outro aparelho e instalar o Xequinho no celular.
import React, { useState } from 'react';
import { Platform, TextInput, View } from 'react-native';
import { F, useTheme } from '../theme';
import { Btn, Card, Section, T } from '../ui';
import { Kid, useKids } from './profiles';
import { packKid, unpackKid } from './safe';

const web = Platform.OS === 'web' && typeof window !== 'undefined';
/** iPhone ou iPad com o app aberto no Safari (não instalado): é onde o navegador pode apagar os dados. */
export const iosBrowser = () => web && (/iPhone|iPad|iPod/.test(navigator.userAgent) || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1)) && !(navigator as any).standalone && !window.matchMedia?.('(display-mode: standalone)').matches;
const androidBrowser = () => web && /Android/.test(navigator.userAgent) && !window.matchMedia?.('(display-mode: standalone)').matches;

/** Link que leva o perfil: o código vai depois do #, que o navegador não manda para nenhum servidor. */
const linkOf = (k: Kid) => `${window.location.origin}${window.location.pathname.replace(/(xequinho\/?)?$/, '')}xequinho/#${packKid(k)}`;
/** Perfil que chegou por um link aberto agora (e tira o código do endereço). */
export function kidFromLink(): Kid | null {
  if (!web || !window.location.hash.includes('XQ1.')) return null;
  // Um `%` solto no fim de um link cortado não pode derrubar a abertura.
  let hash = window.location.hash; try { hash = decodeURIComponent(hash); } catch {}
  return unpackKid(hash);
}
/** O endereço traz uma cópia que não dá para ler (link cortado no meio). */
export const brokenLink = () => web && window.location.hash.startsWith('#XQ') && !kidFromLink();
export const clearLink = () => { if (web) window.history.replaceState(null, '', window.location.pathname + window.location.search); };

export default function SaveProgress() {
  const t = useTheme(); const { kids, restore } = useKids();
  const [msg, setMsg] = useState<{ t: string; bad?: boolean } | null>(null);
  const [text, setText] = useState(''); const [open, setOpen] = useState(!kids.length);
  if (!web) return null;
  const send = async (k: Kid) => {
    const url = linkOf(k); const nav = navigator as any;
    if (nav.share && nav.maxTouchPoints > 0) {
      try { await nav.share({ title: `Perfil de ${k.name} no Xequinho`, url }); setMsg({ t: `Pronto! Abra esse link no outro aparelho para trazer o perfil de ${k.name}.` }); return; } catch (e: any) { if (e?.name === 'AbortError') return; }
    }
    try { await nav.clipboard.writeText(url); setMsg({ t: `Link do perfil de ${k.name} copiado. Mande para você mesmo e abra no outro aparelho.` }); } catch { setText(url); setOpen(true); setMsg({ t: 'Copie o texto do campo abaixo e guarde.' }); }
  };
  const bring = () => {
    const k = unpackKid(text);
    if (!k) { setMsg({ t: 'Não achei um perfil do Xequinho nesse texto. Cole o link inteiro.', bad: true }); return; }
    restore(k); setText(''); setOpen(false); setMsg({ t: `O perfil de ${k.name} está neste aparelho.` });
  };
  const ios = iosBrowser(), android = androidBrowser();
  return (
    <Section title="Guardar o progresso">
      <Card style={{ gap: 12 }}>
        <T>O progresso fica só neste aparelho. Guarde uma cópia para não perder ou para continuar em outro.</T>
        {kids.map(k => <Btn key={k.id} small kind="secondary" title={`Guardar cópia de ${k.name}`} onPress={() => send(k)} />)}
        {kids.length ? <T v="small" muted>A cópia é um link com o nome e o progresso da criança. Mande só para você mesmo.</T> : null}
        {open ? (
          <View style={{ gap: 8 }}>
            <T v="label" muted>Trazer um perfil</T>
            <TextInput value={text} onChangeText={setText} accessibilityLabel="Link do perfil" placeholder="Cole aqui o link que você guardou" placeholderTextColor={t.mute} autoCapitalize="none" autoCorrect={false}
              style={{ fontFamily: F.body, fontSize: 16, color: t.ink, backgroundColor: t.bg, borderRadius: 12, borderWidth: 1, borderColor: t.line, paddingHorizontal: 14, minHeight: 46 }} />
            <Btn small title="Trazer para este aparelho" disabled={!text.trim()} onPress={bring} />
          </View>
        ) : <Btn small kind="ghost" title="Trazer um perfil de outro aparelho" onPress={() => setOpen(true)} />}
        {msg ? <T v="small" color={msg.bad ? t.warn : t.accent} accessibilityLiveRegion="polite">{msg.t}</T> : null}
      </Card>
      {ios || android ? (
        <Card style={{ gap: 6, marginTop: 10, borderWidth: 2, borderColor: t.primary }}>
          <T v="strong">Instale no {ios ? 'iPhone ou iPad' : 'celular'}</T>
          {ios ? <T>O Safari pode apagar o progresso de sites que ficam uns 7 dias sem abrir. No app da Tela de Início isso não acontece.</T> : <T>Com o ícone na tela inicial, o Xequinho abre em tela cheia e funciona sem internet.</T>}
          {(ios ? [...(kids.length ? ['Guarde a cópia do perfil (botão acima).'] : []), 'No Safari, toque em Compartilhar e em "Adicionar à Tela de Início".', 'Abra o Xequinho pelo ícone novo.', ...(kids.length ? ['Se ele começar vazio, volte aqui (Área dos pais) e cole o link da cópia.'] : [])]
            : ['No Chrome, toque nos três pontinhos.', 'Escolha "Adicionar à tela inicial" ou "Instalar app".']).map((s, i) => <T key={i}>{i + 1}. {s}</T>)}
        </Card>
      ) : null}
    </Section>
  );
}
