import React from 'react';
import { Text, View } from 'react-native';
import { SvgXml } from 'react-native-svg';
import { fmtEval } from '../chess/core';
import { PIECES } from '../data/pieces';
import { Cls, F, useTheme } from '../theme';
import ClassIcon from './ClassIcon';

export function CoachAvatar({ size = 44 }: { size?: number }) {
  return (
    <View style={{ width: size, height: size, borderRadius: size / 2, backgroundColor: '#7a7fc9', alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderColor: '#e4e5f6' }}>
      <SvgXml xml={PIECES.wN} width={size * 0.78} height={size * 0.78} />
    </View>
  );
}

/** Balão do treinador: selo da classificação, título, avaliação e explicação. */
export default function Coach({ cls, headline, body, evalCp, children, compact }: {
  cls?: Cls | null; headline?: string; body?: string; evalCp?: number | null; children?: React.ReactNode; compact?: boolean;
}) {
  const t = useTheme();
  const whiteBetter = (evalCp ?? 0) >= 0;
  return (
    <View style={{ flexDirection: 'row', gap: 10, alignItems: 'flex-start' }}>
      {compact ? null : <CoachAvatar />}
      <View style={{ flex: 1 }}>
        {compact ? null : <View style={{ position: 'absolute', left: -6, top: 16, width: 12, height: 12, backgroundColor: t.surf, transform: [{ rotate: '45deg' }] }} />}
        <View style={{ backgroundColor: t.surf, borderRadius: 16, padding: 14, gap: 6 }}>
          {headline ? (
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
              {cls ? <ClassIcon cls={cls} size={24} /> : null}
              <Text style={{ flex: 1, fontFamily: F.bold, fontSize: 17, lineHeight: 22, color: t.ink }}>{headline}</Text>
              {evalCp != null ? (
                <View style={{ backgroundColor: whiteBetter ? '#f4f4fb' : '#403f56', borderRadius: 6, paddingHorizontal: 7, paddingVertical: 3, borderWidth: 1, borderColor: t.line }}>
                  <Text style={{ fontFamily: F.bold, fontSize: 13, color: whiteBetter ? '#1a1c3a' : '#f4f4fb' }}>{fmtEval(evalCp)}</Text>
                </View>
              ) : null}
            </View>
          ) : null}
          {body ? <Text style={{ fontFamily: F.body, fontSize: 15.5, lineHeight: 22, color: t.ink }}>{body}</Text> : null}
          {children}
        </View>
      </View>
    </View>
  );
}
