// Estúdio de voz (área dos pais): grava cada fala do Xequinho, uma por uma, e baixa tudo num .zip
// (com o roteiro) para mandar ao Claude, que publica as gravações no site (`public/voz/`).
// A gravação já toca neste aparelho assim que é salva.
import { strToU8, zipSync } from 'fflate';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Platform, View } from 'react-native';
import { deleteLocal, getLocal, hasLocal, hasPublished, localCount, preloadVoices, script, saveLocal } from '../kids/voice';
import { speak, stopSpeak } from '../kids/ui';
import { useTheme } from '../theme';
import { Btn, Card, Header, Progress, Row, Screen, Segmented, T } from '../ui';

const mime = () => {
  const MR = (window as any).MediaRecorder;
  if (!MR) return null;
  for (const m of ['audio/mp4', 'audio/webm;codecs=opus', 'audio/webm']) if (MR.isTypeSupported?.(m)) return m;
  return '';
};
const extOf = (type: string) => (type.includes('mp4') || type.includes('aac') ? 'm4a' : type.includes('ogg') ? 'ogg' : 'webm');

export default function VoiceStudio({ onBack }: { onBack: () => void }) {
  const t = useTheme();
  const lines = useMemo(() => script(), []);
  const [ready, setReady] = useState(false);
  const [i, setI] = useState(0);
  const [filter, setFilter] = useState<'falta' | 'todas'>('falta');
  const [rec, setRec] = useState<'parado' | 'gravando'>('parado');
  const [err, setErr] = useState<string | null>(null);
  const [tick, setTick] = useState(0);
  const mr = useRef<any>(null); const chunks = useRef<Blob[]>([]); const stream = useRef<MediaStream | null>(null);
  useEffect(() => { preloadVoices().then(() => setReady(true)); return () => { stream.current?.getTracks().forEach(x => x.stop()); stopSpeak(); }; }, []);
  const done = (id: string) => hasLocal(id) || hasPublished(id);
  const list = filter === 'falta' ? lines.filter(l => !done(l.id) || hasLocal(l.id)) : lines;
  const cur = list[Math.min(i, Math.max(0, list.length - 1))];
  const total = lines.filter(l => done(l.id)).length;
  if (Platform.OS !== 'web') return <Screen><Header title="Estúdio de voz" onBack={onBack} /><T>O estúdio funciona no navegador (celular ou computador).</T></Screen>;

  const start = async () => {
    setErr(null);
    const type = mime();
    if (type === null || !navigator.mediaDevices?.getUserMedia) { setErr('Este navegador não grava áudio. Tente o Safari (iPhone) ou o Chrome.'); return; }
    try {
      const s = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } as any });
      stream.current = s; chunks.current = [];
      const m = new (window as any).MediaRecorder(s, type ? { mimeType: type } : undefined); mr.current = m;
      m.ondataavailable = (e: any) => { if (e.data?.size) chunks.current.push(e.data); };
      m.onstop = async () => {
        s.getTracks().forEach(x => x.stop());
        const blob = new Blob(chunks.current, { type: m.mimeType || type || 'audio/webm' });
        if (blob.size > 0 && cur) { await saveLocal(cur.id, blob); setTick(x => x + 1); }
        setRec('parado');
      };
      m.start(); setRec('gravando');
    } catch { setErr('Não deu para usar o microfone. Permita o microfone para este site nos ajustes do navegador.'); }
  };
  const stop = () => { try { mr.current?.stop(); } catch {} };
  const download = async () => {
    const files: Record<string, Uint8Array> = {};
    const rows = ['codigo;arquivo;onde;texto'];
    for (const l of lines) {
      if (!hasLocal(l.id)) continue;
      const b = await getLocal(l.id); if (!b) continue;
      const name = `${l.id}.${extOf(b.type)}`;
      files[name] = new Uint8Array(await b.arrayBuffer());
      rows.push([l.id, name, l.where, l.text].map(x => `"${x.replace(/"/g, '""')}"`).join(';'));
    }
    files['roteiro.csv'] = strToU8('﻿' + rows.join('\n'));
    const zip = zipSync(files, { level: 0 });
    const url = URL.createObjectURL(new Blob([zip], { type: 'application/zip' }));
    const a = document.createElement('a'); a.href = url; a.download = `xequinho-vozes-${new Date().toISOString().slice(0, 10)}.zip`; a.click();
    setTimeout(() => URL.revokeObjectURL(url), 5000);
  };

  return (
    <Screen>
      <Header title="Estúdio de voz" onBack={onBack} backText="Área dos pais" />
      <T muted>Grave cada fala do jogo. A gravação já toca neste aparelho; para ir para o site, toque em "Baixar gravações" e mande o .zip para o Claude. Fala que não foi gravada continua com a voz automática.</T>
      <Card style={{ gap: 6 }}>
        <T v="strong">{total} de {lines.length} falas com voz gravada</T>
        <Progress value={lines.length ? total / lines.length : 0} />
        <T v="small" muted>Dicas: lugar quieto (um quarto com cortina ou um armário de roupas ajuda), celular a um palmo da boca, ler devagar e animado. Voz de criança: tenha a autorização por escrito dos pais ou responsáveis.</T>
      </Card>
      <Segmented value={filter} onChange={v => { setFilter(v); setI(0); }} options={[{ key: 'falta', label: 'Para gravar' }, { key: 'todas', label: 'Todas' }]} />
      {!ready ? <T muted>Carregando…</T> : !cur ? <Card><T v="strong">Tudo gravado!</T><T muted>Toque em "Baixar gravações" para mandar.</T></Card> : (
        <Card style={{ gap: 12 }}>
          <T v="small" muted>{Math.min(i, list.length - 1) + 1} de {list.length} · {cur.where}</T>
          <T v="strong" style={{ fontSize: 22, lineHeight: 30 }}>“{cur.text}”</T>
          <T v="small" muted>{hasLocal(cur.id) ? 'Gravada neste aparelho.' : hasPublished(cur.id) ? 'Já tem voz publicada no site (gravar de novo substitui neste aparelho).' : 'Ainda com a voz automática.'}</T>
          {err ? <T color={t.warn}>{err}</T> : null}
          <Row>
            {rec === 'gravando'
              ? <Btn title="⏹ Parar" onPress={stop} kind="danger" style={{ flex: 1 }} />
              : <Btn title={hasLocal(cur.id) ? '🎙️ Regravar' : '🎙️ Gravar'} onPress={start} style={{ flex: 1 }} />}
            <Btn title="▶️ Ouvir" kind="secondary" onPress={() => speak(cur.text)} disabled={rec === 'gravando'} style={{ flex: 1 }} />
          </Row>
          <Row>
            <Btn small title="← Anterior" kind="secondary" disabled={i === 0 || rec === 'gravando'} onPress={() => setI(x => Math.max(0, x - 1))} style={{ flex: 1 }} />
            <Btn small title="Próxima →" kind="secondary" disabled={i >= list.length - 1 || rec === 'gravando'} onPress={() => setI(x => Math.min(list.length - 1, x + 1))} style={{ flex: 1 }} />
          </Row>
          {hasLocal(cur.id) ? <Btn small title="Apagar esta gravação" kind="ghost" onPress={async () => { await deleteLocal(cur.id); setTick(x => x + 1); }} /> : null}
        </Card>
      )}
      <Btn title={`Baixar gravações (${localCount()})`} kind="primary" disabled={!localCount()} onPress={download} />
      <View style={{ height: 24 }}>{tick ? null : null}</View>
    </Screen>
  );
}
