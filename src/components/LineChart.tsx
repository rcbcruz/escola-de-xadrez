import React, { useState } from 'react';
import { View } from 'react-native';
import Svg, { Circle, Line, Path, Text as SvgText } from 'react-native-svg';
import { F, useTheme } from '../theme';

/** Gráfico de linha simples com rótulos de mínimo e máximo. */
export default function LineChart({ values, height = 140, color = '#ffd25e', fmt = (v: number) => String(Math.round(v)) }: { values: number[]; height?: number; color?: string; fmt?: (v: number) => string }) {
  const t = useTheme(); const [w, setW] = useState(0);
  if (values.length < 2) return <View style={{ height: 40 }} />;
  const min = Math.min(...values), max = Math.max(...values), span = Math.max(1, max - min);
  const pad = 22, top = 14, bottom = 10;
  const X = (i: number) => pad + (i / (values.length - 1)) * (w - pad - 10);
  const Y = (v: number) => top + (1 - (v - min) / span) * (height - top - bottom);
  const d = values.map((v, i) => `${i ? 'L' : 'M'}${X(i).toFixed(1)},${Y(v).toFixed(1)}`).join(' ');
  const area = `${d} L${X(values.length - 1)},${height} L${X(0)},${height}Z`;
  return (
    <View onLayout={e => setW(e.nativeEvent.layout.width)} style={{ height }}>
      {w ? (
        <Svg width={w} height={height}>
          <Line x1={pad} x2={w - 10} y1={Y(max)} y2={Y(max)} stroke={t.line} strokeDasharray="3 4" />
          <Line x1={pad} x2={w - 10} y1={Y(min)} y2={Y(min)} stroke={t.line} strokeDasharray="3 4" />
          <Path d={area} fill={color} opacity={0.12} />
          <Path d={d} stroke={color} strokeWidth={2.5} fill="none" strokeLinejoin="round" />
          <Circle cx={X(values.length - 1)} cy={Y(values[values.length - 1])} r={4.5} fill={color} stroke={t.surf} strokeWidth={2} />
          <SvgText x={0} y={Y(max) + 4} fontSize={10} fill={t.mute} fontFamily={F.semi}>{fmt(max)}</SvgText>
          <SvgText x={0} y={Y(min) + 4} fontSize={10} fill={t.mute} fontFamily={F.semi}>{fmt(min)}</SvgText>
        </Svg>
      ) : null}
    </View>
  );
}
