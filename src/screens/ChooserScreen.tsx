// "Quem vai jogar?": a primeira tela do app. Adulto (treino) ou uma criança (Xequinho).
import React, { useRef, useState } from 'react';
import { Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Mark } from '../components/Logo';
import { AVATARS } from '../kids/data';
import { TRASH_DAYS } from '../kids/keep';
import { XLogo } from '../kids/Logo';
import { KIDS_ONLY } from '../kidsOnly';
import { Scene } from '../kids/Scene';
import { Start, totalStars, useKids } from '../kids/profiles';
import { K, KBtn, KCard, KF, KidPiece } from '../kids/ui';
import { brokenLink, clearLink, kidFromLink } from '../kids/SaveProgress';
import { setTest, TEST_NAME, TEST_TAPS, testOn, unlockAll } from '../kids/testKid';
import { useStore } from '../store';
import { F, useTheme } from '../theme';

export default function ChooserScreen({ onAdult, onKid, onParents, onWhy, onPrivacy }: { onAdult: () => void; onKid: (id: string) => void; onParents: () => void; onWhy?: () => void; onPrivacy?: () => void }) {
  const t = useTheme(); const ins = useSafeAreaInsets();
  const { getJSON } = useStore();
  const { kids, add, update, remove, restore } = useKids();
  // Perfil que chegou pelo link de uma cópia: pergunta antes de guardar.
  const [arrived, setArrived] = useState(kidFromLink);
  const [cut, setCut] = useState(brokenLink);
  // Modo teste (Rodrigo): link com `?teste` ou 5 toques no logo. Entra direto num perfil com tudo liberado.
  const [test, setOn] = useState(testOn); const taps = useRef(0);
  const tapLogo = () => { if (++taps.current >= TEST_TAPS) { taps.current = 0; setTest(true); setOn(true); } };
  const openTest = () => { const k = kids.find(x => x.name === TEST_NAME) ?? add({ name: TEST_NAME, avatar: 'q', age: 'grande', voice: false }); update(k.id, unlockAll); onKid(k.id); };
  const [edit, setEdit] = useState(false);
  const [del, setDel] = useState<string | null>(null);
  const adult = getJSON<{ name: string } | null>('profile', null);
  const [creating, setCreating] = useState(false);
  const [name, setName] = useState('');
  const [missing, setMissing] = useState(false);
  const [avatar, setAvatar] = useState(AVATARS[0].kind);
  const [age, setAge] = useState<'pequeno' | 'medio' | 'grande'>('medio');
  const [start, setStart] = useState<Start>('zero');
  const form = useRef<React.ComponentRef<typeof ScrollView>>(null);

  const pill = { paddingHorizontal: 16, paddingVertical: 9, borderRadius: 20, backgroundColor: 'rgba(255,255,255,0.9)', borderWidth: 2, borderColor: K.ink };
  const card = { borderRadius: 22, padding: 16, flexDirection: 'row' as const, alignItems: 'center' as const, gap: 14 };
  const STARTS: [Start, string, string][] = [
    ['zero', 'Ainda não', 'Começa do início: como cada peça anda.'],
    ['pecas', 'Sabe como as peças andam', 'Pula as aulas e começa pelas mini-partidas.'],
    ['joga', 'Já joga partidas', 'Vai direto para a escolha do mestre e a Liga dos Robôs.'],
  ];
  if (creating) {
    const AGES = [['pequeno', '4 a 6'], ['medio', '7 a 9'], ['grande', '10 a 12']] as const;
    const ageNote = age === 'pequeno' ? 'O app lê tudo em voz alta.' : 'A voz pode ser ligada na área dos pais.';
    const create = () => {
      if (!name.trim()) { setMissing(true); form.current?.scrollTo?.({ y: 0, animated: true }); return; }
      const k = add({ name: name.trim().slice(0, 20), avatar, age, voice: age !== 'grande' }, start);
      setCreating(false); setName(''); setMissing(false); setStart('zero'); onKid(k.id);
    };
    const label = { fontFamily: KF.title, fontSize: 18, color: K.ink } as const;
    return (
      <View style={{ flex: 1, backgroundColor: K.bg }}>
        <Scene />
        <ScrollView ref={form} style={{ flex: 1 }} contentContainerStyle={{ padding: 18, paddingTop: ins.top + 18, paddingBottom: 30, gap: 14, width: '100%', maxWidth: 480, alignSelf: 'center' }} keyboardShouldPersistTaps="handled">
          <View style={{ alignItems: 'center' }}><XLogo height={46} /></View>
          <KCard style={{ gap: 14, padding: 18 }}>
            <View style={{ gap: 4 }}>
              <Text style={{ fontFamily: KF.title, fontSize: 28, color: K.ink }}>Novo jogador</Text>
              <Text style={{ fontFamily: KF.med, fontSize: 15, lineHeight: 21, color: K.mute }}>Só o primeiro nome ou um apelido. Não pedimos e-mail nem outros dados da criança.</Text>
            </View>
            <TextInput value={name} onChangeText={n => { setName(n); if (n.trim()) setMissing(false); }} placeholder="Nome da criança" placeholderTextColor="#8aa0b8" autoCapitalize="words" maxLength={20} returnKeyType="done"
              accessibilityLabel="Nome da criança"
              style={{ fontFamily: KF.semi, fontSize: 20, color: K.ink, backgroundColor: '#f3f9ff', borderRadius: 16, borderWidth: 3, borderColor: missing ? '#d9473f' : K.ink, paddingHorizontal: 16, paddingVertical: 12 }} />
            {missing ? <Text style={{ fontFamily: KF.semi, fontSize: 15, color: '#d9473f', marginTop: -6 }}>Escreva o nome para começar.</Text> : null}
            <Text style={label}>Escolha um amigo</Text>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', rowGap: 10 }}>
              {AVATARS.map(a => {
                const on = avatar === a.kind;
                return (
                  <Pressable key={a.kind} accessibilityRole="button" accessibilityState={{ selected: on }} accessibilityLabel={a.name} onPress={() => setAvatar(a.kind)}
                    style={{ width: '31.5%', alignItems: 'center', gap: 4, paddingVertical: 10, borderRadius: 18, backgroundColor: on ? '#fff7d6' : '#f3f9ff', borderWidth: 3, borderColor: on ? K.ink : '#d6e6f5' }}>
                    <View style={{ width: 64, height: 64, borderRadius: 32, backgroundColor: a.color, borderWidth: 3, borderColor: K.ink, alignItems: 'center', justifyContent: 'center' }}><KidPiece kind={a.kind} size={54} mood={on ? 'animado' : 'feliz'} /></View>
                    <Text style={{ fontFamily: KF.semi, fontSize: 15, color: K.ink }}>{a.name}</Text>
                    {on ? <View style={{ position: 'absolute', top: 6, right: 6, width: 24, height: 24, borderRadius: 12, backgroundColor: '#5cb86a', borderWidth: 2.5, borderColor: K.ink, alignItems: 'center', justifyContent: 'center' }}><Text style={{ fontFamily: KF.title, fontSize: 13, color: '#fff', marginTop: -1 }}>✓</Text></View> : null}
                  </Pressable>
                );
              })}
            </View>
            <Text style={label}>Idade</Text>
            <View style={{ flexDirection: 'row', gap: 8 }}>
              {AGES.map(([k, l]) => (
                <Pressable key={k} accessibilityRole="button" accessibilityState={{ selected: age === k }} onPress={() => setAge(k)} style={{ flex: 1, paddingVertical: 11, borderRadius: 16, alignItems: 'center', backgroundColor: age === k ? K.yellow : '#f3f9ff', borderWidth: 3, borderColor: age === k ? K.ink : '#d6e6f5' }}>
                  <Text style={{ fontFamily: KF.semi, fontSize: 15, color: K.ink }}>{l} anos</Text>
                </Pressable>
              ))}
            </View>
            <Text style={{ fontFamily: KF.med, fontSize: 14, color: K.mute, marginTop: -6 }}>{ageNote}</Text>
            <Text style={label}>Já sabe jogar xadrez?</Text>
            <View style={{ gap: 8 }}>
              {STARTS.map(([k, l, d]) => (
                <Pressable key={k} accessibilityRole="button" accessibilityState={{ selected: start === k }} onPress={() => setStart(k)} style={{ paddingVertical: 10, paddingHorizontal: 14, borderRadius: 16, backgroundColor: start === k ? K.yellow : '#f3f9ff', borderWidth: 3, borderColor: start === k ? K.ink : '#d6e6f5' }}>
                  <Text style={{ fontFamily: KF.title, fontSize: 16, color: K.ink }}>{l}</Text>
                  <Text style={{ fontFamily: KF.med, fontSize: 14, color: K.ink }}>{d}</Text>
                </Pressable>
              ))}
            </View>
          </KCard>
        </ScrollView>
        {/* Botões sempre à vista: o formulário é mais alto que a tela do celular. */}
        <View style={{ backgroundColor: '#ffffff', borderTopWidth: 3, borderColor: K.ink, paddingHorizontal: 16, paddingTop: 10, paddingBottom: ins.bottom + 10 }}>
          <View style={{ flexDirection: 'row', gap: 8, width: '100%', maxWidth: 480, alignSelf: 'center' }}>
            <KBtn small kind="white" title="Cancelar" onPress={() => { setCreating(false); setMissing(false); }} style={{ flex: 1 }} />
            <KBtn small title="Criar e começar" onPress={create} style={{ flex: 1.8 }} />
          </View>
        </View>
      </View>
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: KIDS_ONLY ? K.bg : t.bg }}>
      {KIDS_ONLY ? <Scene /> : null}
      <ScrollView contentContainerStyle={{ padding: 22, paddingTop: ins.top + 30, paddingBottom: ins.bottom + 30, gap: 14, width: '100%', maxWidth: 480, alignSelf: 'center', flexGrow: 1, justifyContent: 'center' }}>
        {KIDS_ONLY ? (
          <View style={{ alignItems: 'center', gap: 10, marginBottom: 6 }}>
            <Pressable onPress={tapLogo}><XLogo height={60} /></Pressable>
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
        <Pressable onPress={tapLogo} style={{ marginTop: 14, marginBottom: 2, alignSelf: 'flex-start' }}><XLogo height={38} /></Pressable>
        </>}
        {test && !edit ? (
          <Pressable accessibilityRole="button" accessibilityLabel="Entrar com tudo liberado (teste)" onPress={openTest} style={({ pressed }) => ({ ...card, backgroundColor: '#e9f9ee', borderWidth: 3, borderColor: K.ink, opacity: pressed ? 0.85 : 1 })}>
            <View style={{ width: 58, height: 58, borderRadius: 29, backgroundColor: '#ffffff', borderWidth: 3, borderColor: K.ink, alignItems: 'center', justifyContent: 'center' }}><KidPiece kind="q" size={46} /></View>
            <View style={{ flex: 1 }}>
              <Text style={{ fontFamily: KF.title, fontSize: 20, color: K.ink }}>Entrar com tudo liberado</Text>
              <Text style={{ fontFamily: KF.med, fontSize: 14, color: K.ink }}>Perfil de teste: fases, mestres, skins e moedas</Text>
            </View>
          </Pressable>
        ) : null}
        {cut ? (
          <KCard style={{ gap: 12, backgroundColor: '#fff7d6' }}>
            <View style={{ gap: 4 }}>
              <Text style={{ fontFamily: KF.title, fontSize: 20, color: K.ink }}>O link chegou cortado</Text>
              <Text style={{ fontFamily: KF.med, fontSize: 15, lineHeight: 20, color: K.ink }}>Não deu para trazer o perfil. Peça a um adulto para mandar o link inteiro de novo.</Text>
            </View>
            <KBtn small title="Entendi" onPress={() => { clearLink(); setCut(false); }} />
          </KCard>
        ) : null}
        {arrived ? (
          <KCard style={{ gap: 12, backgroundColor: '#fff7d6' }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
              <KidPiece kind={arrived.avatar} size={60} mood="animado" />
              <View style={{ flex: 1 }}>
                <Text style={{ fontFamily: KF.title, fontSize: 20, color: K.ink }}>Chegou o perfil de {arrived.name}!</Text>
                <Text style={{ fontFamily: KF.med, fontSize: 15, lineHeight: 20, color: K.ink }}>{totalStars(arrived)} estrelas. {kids.some(k => k.id === arrived.id) ? 'Junta com o que já está aqui, sem perder nada.' : 'Guardar neste aparelho?'}</Text>
              </View>
            </View>
            <KBtn small title="Guardar neste aparelho" onPress={() => { restore(arrived); clearLink(); setArrived(null); }} />
            <KBtn small kind="white" title="Agora não" onPress={() => { clearLink(); setArrived(null); }} />
          </KCard>
        ) : null}
        {kids.filter(k => edit || !test || k.name !== TEST_NAME).map(k => {
          const a = AVATARS.find(x => x.kind === k.avatar)!;
          if (edit) return (
            <View key={k.id} style={{ ...card, backgroundColor: K.bg }}>
              <View style={{ width: 48, height: 48, borderRadius: 24, backgroundColor: a.color, alignItems: 'center', justifyContent: 'center' }}><KidPiece kind={k.avatar} size={40} /></View>
              <TextInput defaultValue={k.name} onEndEditing={e => { const n = e.nativeEvent.text.trim(); if (n) update(k.id, x => ({ ...x, name: n.slice(0, 20) })); }} onBlur={(e: any) => { const n = String(e?.nativeEvent?.text ?? e?.target?.value ?? '').trim(); if (n) update(k.id, x => ({ ...x, name: n.slice(0, 20) })); }}
                style={{ flex: 1, minWidth: 0, fontFamily: KF.semi, fontSize: 18, color: K.ink, backgroundColor: K.card, borderRadius: 12, paddingHorizontal: 12, paddingVertical: 8 }} />
              <Pressable accessibilityLabel={`Apagar ${k.name}`} onPress={() => { if (del === k.id) { remove(k.id); setDel(null); if (kids.length === 1) setEdit(false); } else setDel(k.id); }} style={{ paddingHorizontal: 12, paddingVertical: 10, borderRadius: 12, backgroundColor: del === k.id ? '#ff6b6b' : K.card }}>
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
        {edit ? <Text style={{ fontFamily: F.body, fontSize: 14, color: KIDS_ONLY ? K.ink : t.mute }}>Toque no nome para mudar. O perfil apagado fica {TRASH_DAYS} dias na Área dos pais, em "Perfis apagados".</Text> : null}
        {/* A Área dos pais aparece sempre, até no primeiro acesso (sem nenhuma criança ainda); "Editar perfis" só quando há perfis. */}
        <View style={{ flexDirection: 'row', justifyContent: 'center', gap: 8 }}>
          {kids.length ? (
            <Pressable onPress={() => { if (edit) { setEdit(false); setDel(null); } else setEdit(true); }} style={KIDS_ONLY ? pill : { padding: 12 }}>
              <Text style={{ fontFamily: F.semi, fontSize: 15, color: KIDS_ONLY ? K.ink : edit ? t.accent : t.mute }}>{edit ? 'Pronto' : 'Editar perfis'}</Text>
            </Pressable>
          ) : null}
          <Pressable onPress={onParents} style={KIDS_ONLY ? pill : { padding: 12 }}>
            <Text style={{ fontFamily: F.semi, fontSize: 15, color: KIDS_ONLY ? K.ink : t.mute }}>Área dos pais</Text>
          </Pressable>
        </View>
        {KIDS_ONLY && !kids.length && !arrived ? (
          <Pressable onPress={onParents} style={[pill, { alignSelf: 'center' }]} accessibilityRole="button">
            <Text style={{ fontFamily: F.semi, fontSize: 15, color: K.ink }}>Já joguei em outro aparelho</Text>
          </Pressable>
        ) : null}
        {KIDS_ONLY && onWhy ? (
          <Pressable onPress={onWhy} style={[pill, { alignSelf: 'center' }]} accessibilityRole="button">
            <Text style={{ fontFamily: F.semi, fontSize: 15, color: K.ink }}>Por que xadrez? (para os pais)</Text>
          </Pressable>
        ) : null}
        {KIDS_ONLY && onPrivacy ? (
          <Pressable onPress={onPrivacy} style={[pill, { alignSelf: 'center' }]} accessibilityRole="button">
            <Text style={{ fontFamily: F.semi, fontSize: 15, color: K.ink }}>De 4 a 12 anos · Privacidade</Text>
          </Pressable>
        ) : null}
      </ScrollView>
    </View>
  );
}
