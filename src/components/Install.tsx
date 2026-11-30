// Cartão "Instalar o app": no Chrome/Edge abre o pedido de instalação; no iPhone explica o Adicionar à Tela de Início.
import React, { useEffect, useState } from 'react';
import { Platform, View } from 'react-native';
import { useStore } from '../store';
import { useTheme } from '../theme';
import { Btn, Card, Row, T } from '../ui';
import { Mark } from './Logo';

const isStandalone = () => Platform.OS === 'web' && (window.matchMedia?.('(display-mode: standalone)').matches || (navigator as any).standalone === true);
const isIOS = () => Platform.OS === 'web' && (/iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.userAgent.includes('Macintosh') && navigator.maxTouchPoints > 1));

export default function InstallCard({ dismissable = false }: { dismissable?: boolean }) {
  const t = useTheme(); const { getJSON, setJSON } = useStore();
  const [prompt, setPrompt] = useState<any>(Platform.OS === 'web' ? (window as any).__installPrompt ?? null : null);
  const [done, setDone] = useState(false);
  useEffect(() => {
    if (Platform.OS !== 'web') return;
    const h = () => setPrompt((window as any).__installPrompt ?? null);
    const ok = () => setDone(true);
    window.addEventListener('rc-install', h); window.addEventListener('appinstalled', ok);
    return () => { window.removeEventListener('rc-install', h); window.removeEventListener('appinstalled', ok); };
  }, []);
  if (Platform.OS !== 'web' || isStandalone() || done || (dismissable && getJSON('installHide', false))) return null;

  const install = async () => {
    if (!prompt) return;
    prompt.prompt();
    try { const r = await prompt.userChoice; if (r?.outcome === 'accepted') setDone(true); } catch {}
    (window as any).__installPrompt = null; setPrompt(null);
  };
  const how = isIOS()
    ? 'No Safari, toque em Compartilhar (o quadrado com a seta para cima) e depois em Adicionar à Tela de Início. O ícone do rcpolgar aparece junto com os outros apps e abre em tela cheia.'
    : prompt
      ? 'Cria um ícone do rcpolgar na área de trabalho e no menu Iniciar. Ele abre numa janela própria, sem barra do navegador, e funciona mesmo sem internet.'
      : 'No Chrome ou no Edge, clique no ícone de instalar no fim da barra de endereço (ou no menu ⋮, em Instalar rcpolgar). O ícone vai para a área de trabalho e o menu Iniciar.';
  return (
    <Card style={{ gap: 10 }}>
      <Row gap={12} style={{ alignItems: 'center' }}>
        <Mark size={44} />
        <View style={{ flex: 1 }}><T v="h2">Instale o rcpolgar</T><T v="small" muted>Um toque no ícone e o app abre, até sem internet.</T></View>
      </Row>
      <T v="small">{how}</T>
      <Row gap={8} style={{ flexWrap: 'wrap' }}>
        {prompt ? <Btn small title="Instalar agora" onPress={install} /> : null}
        {dismissable ? <Btn small kind="ghost" title="Agora não" onPress={() => setJSON('installHide', true)} /> : null}
      </Row>
    </Card>
  );
}
