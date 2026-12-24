// Backup do progresso num arquivo .json, para levar do computador para o celular (e vice-versa).
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform } from 'react-native';
import { internal, restoreData } from './kids/keep';

type Backup = { app: 'rcpolgar'; v: 1; at: string; data: Record<string, string> };

export async function exportBackup(): Promise<string> {
  if (Platform.OS !== 'web') throw new Error('O backup em arquivo funciona na versão web e no app instalado pelo navegador.');
  const keys = await AsyncStorage.getAllKeys();
  const pairs = await AsyncStorage.multiGet(keys);
  const data: Record<string, string> = {};
  for (const [k, v] of pairs) if (v != null && !internal(k)) data[k] = v;
  const b: Backup = { app: 'rcpolgar', v: 1, at: new Date().toISOString(), data };
  const name = `rcpolgar-progresso-${new Date().toLocaleDateString('sv-SE')}.json`;
  const blob = new Blob([JSON.stringify(b)], { type: 'application/json' });
  const file = typeof File !== 'undefined' ? new File([blob], name, { type: 'application/json' }) : null;
  // No celular, a folha de compartilhar deixa salvar em Arquivos, mandar por AirDrop ou para você mesmo no WhatsApp.
  const nav = navigator as any;
  if (file && nav.canShare?.({ files: [file] }) && /iPhone|iPad|Android/.test(navigator.userAgent)) {
    try { await nav.share({ files: [file], title: 'Progresso do rcpolgar' }); return name; } catch (e: any) { if (e?.name === 'AbortError') throw new Error('Cancelado.'); }
  }
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob); a.download = name;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 10000);
  return name;
}

/** Abre o seletor de arquivo, confere o backup e grava neste aparelho (as crianças daqui se juntam às do arquivo, ver keep.ts). Devolve quantos itens foram restaurados. */
export function importBackup(): Promise<{ n: number; at: string }> {
  return new Promise((res, rej) => {
    if (Platform.OS !== 'web') { rej(new Error('Disponível na versão web.')); return; }
    const input = document.createElement('input');
    input.type = 'file'; input.accept = '.json,application/json';
    input.onchange = async () => {
      const f = input.files?.[0]; if (!f) { rej(new Error('Nenhum arquivo escolhido.')); return; }
      try {
        const b = JSON.parse(await f.text()) as Backup;
        if (b?.app !== 'rcpolgar' || !b.data || typeof b.data !== 'object') throw new Error('Esse arquivo não é um backup do rcpolgar.');
        const entries = Object.entries(b.data).filter(([k, v]) => typeof k === 'string' && typeof v === 'string');
        const here = Object.fromEntries((await AsyncStorage.multiGet(await AsyncStorage.getAllKeys())).filter((e): e is [string, string] => e[1] != null));
        const next = restoreData(here, Object.fromEntries(entries));
        // Só sai o que o arquivo substitui; o que fica nunca passa por um aparelho vazio.
        await AsyncStorage.multiRemove(Object.keys(here).filter(k => !(k in next)));
        await AsyncStorage.multiSet(Object.entries(next));
        res({ n: entries.length, at: b.at });
      } catch (e: any) { rej(new Error(e?.message?.includes('rcpolgar') ? e.message : 'Não consegui ler esse arquivo.')); }
    };
    input.click();
  });
}
