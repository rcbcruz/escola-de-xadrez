import React from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleProp, Text, TextProps, TextStyle, View, ViewStyle } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { backLabel, useNav } from './nav';
import { F, useTheme } from './theme';

type TV = 'title' | 'h2' | 'body' | 'small' | 'label' | 'big' | 'strong';
export function T({ v = 'body', style, muted, color, ...p }: TextProps & { v?: TV; muted?: boolean; color?: string }) {
  const t = useTheme();
  const base: Record<TV, TextStyle> = {
    title: { fontFamily: F.display, fontSize: 26, lineHeight: 30, letterSpacing: -0.3 },
    h2: { fontFamily: F.displayMed, fontSize: 16, lineHeight: 22 },
    big: { fontFamily: F.display, fontSize: 30, lineHeight: 34, letterSpacing: -0.5 },
    body: { fontFamily: F.body, fontSize: 16, lineHeight: 23 },
    strong: { fontFamily: F.semi, fontSize: 16, lineHeight: 22 },
    small: { fontFamily: F.body, fontSize: 13, lineHeight: 18 },
    label: { fontFamily: F.semi, fontSize: 13, lineHeight: 18 },
  };
  return <Text {...p} style={[base[v], { color: color ?? (muted ? t.mute : t.ink) }, style]} />;
}

export function Btn({ title, onPress, kind = 'primary', disabled, icon, style, small, loading }: {
  title: string; onPress?: () => void; kind?: 'primary' | 'secondary' | 'ghost' | 'danger'; disabled?: boolean; icon?: React.ReactNode;
  style?: StyleProp<ViewStyle>; small?: boolean; loading?: boolean;
}) {
  const t = useTheme();
  const bg = kind === 'primary' ? t.primary : kind === 'secondary' ? t.surf2 : 'transparent';
  const fg = kind === 'primary' ? t.primaryInk : kind === 'danger' ? t.warn : t.ink;
  return (
    <Pressable accessibilityRole="button" onPress={onPress} disabled={disabled || loading}
      style={({ pressed }) => [{ minHeight: small ? 40 : 50, paddingHorizontal: small ? 14 : 18, borderRadius: 12, backgroundColor: bg, alignItems: 'center', justifyContent: 'center', flexDirection: 'row', gap: 8, opacity: disabled ? 0.45 : pressed ? 0.8 : 1, transform: [{ scale: pressed ? 0.985 : 1 }] }, kind === 'primary' && { borderBottomWidth: 3, borderBottomColor: t.primaryEdge }, style]}>
      {loading ? <ActivityIndicator color={fg} /> : icon}
      <Text style={{ fontFamily: F.bold, fontSize: small ? 15 : 17, color: fg }}>{title}</Text>
    </Pressable>
  );
}

export function Card({ children, style, pad = 16 }: { children: React.ReactNode; style?: StyleProp<ViewStyle>; pad?: number }) {
  const t = useTheme();
  return <View style={[{ backgroundColor: t.surf, borderRadius: 16, padding: pad }, style]}>{children}</View>;
}

export function Row({ children, style, gap = 10 }: { children: React.ReactNode; style?: StyleProp<ViewStyle>; gap?: number }) {
  return <View style={[{ flexDirection: 'row', alignItems: 'center', gap }, style]}>{children}</View>;
}

export function ListItem({ title, sub, right, onPress, first }: { title: React.ReactNode; sub?: React.ReactNode; right?: React.ReactNode; onPress?: () => void; first?: boolean }) {
  const t = useTheme();
  const inner = (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 12, paddingHorizontal: 16, minHeight: 56, borderTopWidth: first ? 0 : 1, borderTopColor: t.line }}>
      <View style={{ flex: 1, gap: 2 }}>{typeof title === 'string' ? <T v="strong">{title}</T> : title}{typeof sub === 'string' ? <T v="small" muted>{sub}</T> : sub}</View>
      {right}
      {onPress ? <Chevron /> : null}
    </View>
  );
  return onPress ? <Pressable onPress={onPress} style={({ pressed }) => ({ backgroundColor: pressed ? t.surf2 : 'transparent' })}>{inner}</Pressable> : inner;
}

export function Chevron({ color }: { color?: string }) {
  const t = useTheme();
  return <Svg width={8} height={14} viewBox="0 0 8 14"><Path d="M1 1l6 6-6 6" stroke={color ?? t.mute} strokeWidth={2} fill="none" strokeLinecap="round" /></Svg>;
}

export function Header({ title, onBack, right, backText }: { title: string; onBack?: () => void; right?: React.ReactNode; backText?: string }) {
  const t = useTheme(); const nav = useNav();
  return (
    <View style={{ gap: 2, marginBottom: 2 }}>
      {onBack ? (
        <Pressable onPress={onBack} accessibilityLabel="Voltar" hitSlop={10} style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'center', gap: 6, alignSelf: 'flex-start', minHeight: 40, paddingRight: 12, opacity: pressed ? 0.6 : 1 })}>
          <Svg width={10} height={17} viewBox="0 0 12 20"><Path d="M10 2L2 10l8 8" stroke={t.accent} strokeWidth={2.6} fill="none" strokeLinecap="round" strokeLinejoin="round" /></Svg>
          <Text style={{ fontFamily: F.semi, fontSize: 15, color: t.accent }}>{backText ?? backLabel(nav)}</Text>
        </Pressable>
      ) : null}
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, minHeight: 40 }}>
        <Text style={{ flex: 1, fontFamily: F.display, fontSize: 22, lineHeight: 28, color: t.ink }} numberOfLines={1}>{title}</Text>
        {right}
      </View>
    </View>
  );
}

export function Screen({ children, scroll = true, maxWidth = 720, pad = 16 }: { children: React.ReactNode; scroll?: boolean; maxWidth?: number; pad?: number }) {
  const t = useTheme();
  const inner = <View style={{ width: '100%', maxWidth, alignSelf: 'center', paddingHorizontal: pad, paddingBottom: 32, gap: 12 }}>{children}</View>;
  return scroll ? <ScrollView style={{ flex: 1, backgroundColor: t.bg }} contentContainerStyle={{ paddingTop: 4 }} keyboardShouldPersistTaps="handled">{inner}</ScrollView> : <View style={{ flex: 1, backgroundColor: t.bg }}>{inner}</View>;
}

export function Section({ title, children, action }: { title: string; children: React.ReactNode; action?: React.ReactNode }) {
  return (
    <View style={{ gap: 8, marginTop: 10 }}>
      <Row style={{ justifyContent: 'space-between' }}><T v="h2">{title}</T>{action}</Row>
      {children}
    </View>
  );
}

export function Pill({ text, bg, fg }: { text: string; bg: string; fg: string }) {
  return <View style={{ backgroundColor: bg, borderRadius: 8, paddingHorizontal: 8, paddingVertical: 3 }}><Text style={{ fontFamily: F.bold, fontSize: 13, color: fg }}>{text}</Text></View>;
}

export function Progress({ value }: { value: number }) {
  const t = useTheme();
  return <View style={{ height: 6, backgroundColor: t.surf2, borderRadius: 3, overflow: 'hidden' }}><View style={{ height: 6, width: `${Math.round(value * 100)}%`, backgroundColor: t.primary }} /></View>;
}

export function Segmented<K extends string>({ value, options, onChange }: { value: K; options: { key: K; label: string }[]; onChange: (k: K) => void }) {
  const t = useTheme();
  return (
    <View style={{ flexDirection: 'row', backgroundColor: t.surf2, borderRadius: 12, padding: 3 }}>
      {options.map(o => (
        <Pressable key={o.key} accessibilityRole="radio" accessibilityState={{ checked: value === o.key }} accessibilityLabel={o.label} onPress={() => onChange(o.key)} style={{ flex: 1, minHeight: 40, borderRadius: 9, alignItems: 'center', justifyContent: 'center', backgroundColor: value === o.key ? t.surf : 'transparent' }}>
          <Text style={{ fontFamily: F.semi, fontSize: 14, color: value === o.key ? t.ink : t.mute }}>{o.label}</Text>
        </Pressable>
      ))}
    </View>
  );
}
