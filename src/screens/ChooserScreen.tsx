// "Quem vai jogar?": a primeira tela do app. Adulto (treino) ou uma criança (Xequinho).
import React, { useState } from 'react';
import { Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Mark } from '../components/Logo';
import { AVATARS } from '../kids/data';
import { XLogo } from '../kids/Logo';
import { KIDS_ONLY } from '../kidsOnly';
import { Scene } from '../kids/Scene';
import { ParentGate } from '../kids/KidsApp';
import { totalStars, useKids } from '../kids/profiles';
import { K, KBtn, KF, KidPiece } from '../kids/ui';
import { useStore } from '../store';
import { F, useTheme } from '../theme';

export default function ChooserScreen({ onAdult, onKid, onParents }: { onAdult: () => void; onKid: (id: string) => void; onParents: () => void }) {
  const t = useTheme(); const ins = useSafeAreaInsets();
  const { getJSON } = useStore();
  const { kids, add, update, remove } = useKids();
  const [edit, setEdit] = useState(false);
  const [gateFor, setGateFor] = useState<'parents' | 'edit'>('parents');
  const [del, setDel] = useState<string | null>(null);
  const adult = getJSON<{ name: string } | null>('profile', null);
  const [creating, setCreating] = useState(false);
  const [gate, setGate] = useState(false);
  const [name, setName] = useState('');
  const [avatar, setAvatar] = useState(AVATARS[0].kind);
  const [age, setAge] = useState<'pequeno' | 'medio' | 'grande'>('medio');

  const card = { borderRadius: 22, padding: 16, flexDirection: 'row' as const, alignItems: 'center' as const, gap: 14 };
  if (creating) {
    return (
      <View style={{ flex: 1, backgroundColor: K.bg }}>
        <Scene />
        <ScrollView contentContainerStyle={{ padding: 22, paddingTop: ins.top + 22, paddingBottom: ins.bottom + 30, gap: 16, width: '100%', maxWidth: 480, alignSelf: 'center' }} keyboardShouldPersistTaps="handled">
          <XLogo height={44} />
          <Text style={{ fontFamily: KF.title, fontSize: 30, color: K.ink }}>Novo jogador</Text>
          <Text style={{ fontFamily: KF.semi, fontSize: 16, color: K.ink }}>Só o primeiro nome ou um apelido. Não pedimos e-mail nem outros dados da criança.</Text>
          <TextInput value={name} onChangeText={setName} placeholder="Nome da criança" placeholderTextColor="#8aa597" autoCapitalize="words"
            style={{ fontFamily: KF.semi, fontSize: 20, color: K.ink, backgroundColor: K.card, borderRadius: 18, borderWidth: 3, borderColor: K.ink, paddingHorizontal: 16, paddingVertical: 14 }} />
          <Text style={{ fontFamily: KF.semi, fontSize: 17, color: K.ink }}>Escolha um amigo</Text>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
            {AVATARS.map(a => (
              <Pressable key={a.kind} onPress={() => setAvatar(a.kind)} style={{ alignItems: 'center', gap: 4, padding: 8, borderRadius: 18, backgroundColor: avatar === a.kind ? K.card : 'rgba(255,255,255,0.5)', borderWidth: 3, borderColor: avatar === a.kind ? K.ink : 'transparent' }}>
                <View style={{ width: 66, height: 66, borderRadius: 33, backgroundColor: a.color, borderWidth: 3, borderColor: K.ink, alignItems: 'center', justifyContent: 'center' }}><KidPiece kind={a.kind} size={56} mood={avatar === a.kind ? 'animado' : 'feliz'} /></View>
                <Text style={{ fontFamily: KF.semi, fontSize: 14, color: K.ink }}>{a.name}</Text>
              </Pressable>
            ))}
          </View>
          <Text style={{ fontFamily: KF.semi, fontSize: 17, color: K.ink }}>Idade</Text>
          <View style={{ flexDirection: 'row', gap: 8 }}>
            {([['pequeno', '4 a 6'], ['medio', '7 a 9'], ['grande', '10 a 12']] as const).map(([k, l]) => (
              <Pressable key={k} onPress={() => setAge(k)} style={{ flex: 1, paddingVertical: 12, borderRadius: 16, alignItems: 'center', backgroundColor: age === k ? K.yellow : K.card, borderWidth: 3, borderColor: K.ink }}>
                <Text style={{ fontFamily: KF.semi, fontSize: 16, color: K.ink }}>{l} anos</Text>
              </Pressable>
            ))}
          </View>
          <Text style={{ fontFamily: KF.semi, fontSize: 14, color: K.ink }}>Para 4 a 6 anos, o app lê tudo em voz alta.</Text>
          <KBtn title="Criar e começar" onPress={() => { if (!name.trim()) return; const k = add({ name: name.trim().slice(0, 20), avatar, age, voice: age === 'pequeno' }); setCreating(false); setName(''); onKid(k.id); }} />
          <KBtn kind="white" title="Cancelar" onPress={() => setCreating(false)} />
        </ScrollView>
      </View>
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: KIDS_ONLY ? K.bg : t.bg }}>
      {KIDS_ONLY ? <Scene /> : null}
      <ScrollView contentContainerStyle={{ padding: 22, paddingTop: ins.top + 30, paddingBottom: ins.bottom + 30, gap: 14, width: '100%', maxWidth: 480, alignSelf: 'center', flexGrow: 1, justifyContent: 'center' }}>
        {KIDS_ONLY ? (
          <View style={{ alignItems: 'center', gap: 10, marginBottom: 6 }}>
            <XLogo height={60} />
            <Text style={{ fontFamily: KF.title, fontSize: 30, color: K.ink }}>Quem vai jogar?</Text>
          </View>
        ) : <>
        <Mark size={56} />
        <Text style={{ fontFamily: F.display, fontSize: 34, lineHeight: 40, color: t.ink }}>Quem vai jogar?</Text>
        <Pressable onPress={onAdult} style={({ pressed }) => ({ ...card, backgroundColor: t.surf, borderWidth: 1, borderColor: t.line, opacity: pressed ? 0.85 : 1 })}>
          <View style={{ width: 56, height: 56, borderRadius: 28, backgroundColor: t.primary, alignItems: 'center', justifyContent: 'center' }}>
            <Text style={{ fontFamily: F.display, fontSize: 26, color: t.primaryInk }}>{adult ? adult.name.slice(0, 1).toUpperCase() : 'A'}</Text>
          </View>
          <View style={{ flex: 1 }}>
            <Text style={{ fontFamily: F.bold, fontSize: 18, color: t.ink }}>{adult ? adult.name : 'Adulto'}</Text>
            <Text style={{ fontFamily: F.body, fontSize: 14, color: t.mute }}>Treino de xadrez: plano, táticas, revisão</Text>
          </View>
        </Pressable>
        <View style={{ marginTop: 14, marginBottom: 2 }}><XLogo height={38} /></View>
        </>}
        {kids.map(k => {
          const a = AVATARS.find(x => x.kind === k.avatar)!;
          if (edit) return (
            <View key={k.id} style={{ ...card, backgroundColor: K.bg }}>
              <View style={{ width: 48, height: 48, borderRadius: 24, backgroundColor: a.color, alignItems: 'center', justifyContent: 'center' }}><KidPiece kind={k.avatar} size={40} /></View>
              <TextInput defaultValue={k.name} onEndEditing={e => { const n = e.nativeEvent.text.trim(); if (n) update(k.id, x => ({ ...x, name: n.slice(0, 20) })); }} onBlur={(e: any) => { const n = String(e?.nativeEvent?.text ?? e?.target?.value ?? '').trim(); if (n) update(k.id, x => ({ ...x, name: n.slice(0, 20) })); }}
                style={{ flex: 1, minWidth: 0, fontFamily: KF.semi, fontSize: 18, color: K.ink, backgroundColor: K.card, borderRadius: 12, paddingHorizontal: 12, paddingVertical: 8 }} />
              <Pressable accessibilityLabel={`Apagar ${k.name}`} onPress={() => { if (del === k.id) { remove(k.id); setDel(null); } else setDel(k.id); }} style={{ paddingHorizontal: 12, paddingVertical: 10, borderRadius: 12, backgroundColor: del === k.id ? '#ff6b6b' : K.card }}>
                <Text style={{ fontFamily: KF.semi, fontSize: 14, color: del === k.id ? '#fff' : '#d9473f' }}>{del === k.id ? 'Confirmar' : 'Apagar'}</Text>
              </Pressable>
            </View>
          );
          return (
            <Pressable key={k.id} onPress={() => onKid(k.id)} style={({ pressed }) => ({ ...card, backgroundColor: '#e3f4ff', borderWidth: 3, borderColor: K.ink, opacity: pressed ? 0.85 : 1 })}>
              <View style={{ width: 58, height: 58, borderRadius: 29, backgroundColor: a.color, borderWidth: 3, borderColor: K.ink, alignItems: 'center', justifyContent: 'center' }}><KidPiece kind={k.avatar} size={46} /></View>
              <View style={{ flex: 1 }}>
                <Text style={{ fontFamily: KF.title, fontSize: 20, color: K.ink }}>{k.name}</Text>
                <Text style={{ fontFamily: KF.med, fontSize: 14, color: K.mute }}>{totalStars(k)} estrelas</Text>
              </View>
            </Pressable>
          );
        })}
        {!edit ? <Pressable onPress={() => setCreating(true)} style={({ pressed }) => ({ ...card, backgroundColor: K.yellow, borderWidth: 3, borderColor: K.ink, opacity: pressed ? 0.85 : 1 })}>
          <View style={{ width: 58, height: 58, borderRadius: 29, backgroundColor: '#fff4dc', borderWidth: 3, borderColor: K.ink, alignItems: 'center', justifyContent: 'center' }}><KidPiece kind="p" size={46} /></View>
          <View style={{ flex: 1 }}>
            <Text style={{ fontFamily: KF.title, fontSize: 20, color: K.ink }}>{kids.length ? 'Adicionar criança' : KIDS_ONLY ? 'Começar a aventura' : 'Modo Kids'}</Text>
            <Text style={{ fontFamily: KF.med, fontSize: 14, color: K.ink }}>Aprender xadrez brincando, uma peça de cada vez</Text>
          </View>
        </Pressable> : null}
        {edit ? <Text style={{ fontFamily: F.body, fontSize: 14, color: KIDS_ONLY ? K.ink : t.mute }}>Toque no nome para mudar. Apagar remove o perfil e o progresso da criança deste aparelho.</Text> : null}
        {kids.length ? (
          <View style={{ flexDirection: 'row', justifyContent: 'center', gap: 8 }}>
            <Pressable onPress={() => { if (edit) { setEdit(false); setDel(null); } else { setGateFor('edit'); setGate(true); } }} style={{ padding: 12 }}>
              <Text style={{ fontFamily: F.semi, fontSize: 15, color: KIDS_ONLY ? K.ink : edit ? t.accent : t.mute }}>{edit ? 'Pronto' : 'Editar perfis'}</Text>
            </Pressable>
            <Pressable onPress={() => { setGateFor('parents'); setGate(true); }} style={{ padding: 12 }}>
              <Text style={{ fontFamily: F.semi, fontSize: 15, color: KIDS_ONLY ? K.ink : t.mute }}>Área dos pais</Text>
            </Pressable>
          </View>
        ) : null}
      </ScrollView>
      {gate ? <ParentGate title={gateFor === 'edit' ? 'Editar perfis' : 'Área dos pais'} onCancel={() => setGate(false)} onPass={() => { setGate(false); if (gateFor === 'edit') setEdit(true); else onParents(); }} /> : null}
    </View>
  );
}
