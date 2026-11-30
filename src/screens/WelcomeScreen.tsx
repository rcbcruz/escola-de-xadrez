// Boas-vindas na primeira abertura: cria o perfil (nome e usuário do chess.com) ou restaura um backup.
import React, { useEffect, useRef, useState } from 'react';
import { Animated, Easing, KeyboardAvoidingView, Platform, ScrollView, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { importBackup } from '../backup';
import { Mark } from '../components/Logo';
import { useStore } from '../store';
import { F, useTheme } from '../theme';
import { Btn, T } from '../ui';

export default function WelcomeScreen() {
  const t = useTheme(); const ins = useSafeAreaInsets();
  const { settings, setSettings, setJSON } = useStore();
  const [name, setName] = useState('');
  const [user, setUser] = useState(settings.user);
  const [msg, setMsg] = useState<string | null>(null);
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => { Animated.timing(v, { toValue: 1, duration: 520, easing: Easing.out(Easing.cubic), useNativeDriver: false }).start(); }, []);

  const enter = () => {
    const n = name.trim();
    if (!n) { setMsg('Escreva como você quer ser chamado.'); return; }
    if (user.trim() !== settings.user) setSettings({ user: user.trim() });
    setJSON('profile', { name: n, since: Date.now() });
  };
  const restore = async () => {
    try { const r = await importBackup(); setMsg(`${r.n} itens restaurados. Abrindo…`); setTimeout(() => window.location.reload(), 900); }
    catch (e: any) { setMsg(e.message); }
  };
  const input = { fontFamily: F.med, fontSize: 17, color: t.ink, backgroundColor: t.surf, borderWidth: 1, borderColor: t.line, borderRadius: 14, paddingHorizontal: 16, paddingVertical: 15 } as const;

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1, backgroundColor: t.bg }}>
      <ScrollView contentContainerStyle={{ flexGrow: 1, justifyContent: 'center', paddingTop: 24, paddingBottom: ins.bottom + 24, paddingHorizontal: 24 }} keyboardShouldPersistTaps="handled">
        <Animated.View style={{ width: '100%', maxWidth: 420, alignSelf: 'center', gap: 16, opacity: v, transform: [{ translateY: v.interpolate({ inputRange: [0, 1], outputRange: [24, 0] }) }] }}>
          <Mark size={72} />
          <View style={{ gap: 6 }}>
            <Text style={{ fontFamily: F.display, fontSize: 36, lineHeight: 40, color: t.ink }}>Bem-vindo ao rcpolgar</Text>
            <T muted>Seu treinador de xadrez: revisa suas partidas, treina táticas e finais e organiza um plano para você subir de rating.</T>
          </View>
          <View style={{ gap: 8, marginTop: 8 }}>
            <T v="label" muted>Como você quer ser chamado?</T>
            <TextInput value={name} onChangeText={setName} placeholder="Seu nome" placeholderTextColor={t.mute} autoCapitalize="words" returnKeyType="next" style={input} />
            <T v="label" muted>Seu usuário no chess.com (opcional)</T>
            <TextInput value={user} onChangeText={setUser} placeholder="ex.: rodrigo123" placeholderTextColor={t.mute} autoCapitalize="none" autoCorrect={false} returnKeyType="go" onSubmitEditing={enter} style={input} />
            <T v="small" muted>Com o usuário, eu busco e analiso suas partidas novas sozinho.</T>
          </View>
          <Btn title="Entrar" onPress={enter} />
          {Platform.OS === 'web' ? <Btn kind="ghost" title="Já uso em outro aparelho: restaurar backup" onPress={restore} /> : null}
          {msg ? <T v="small" color={t.accent}>{msg}</T> : null}
        </Animated.View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
