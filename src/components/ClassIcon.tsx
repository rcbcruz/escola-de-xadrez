import React from 'react';
import Svg, { Circle, Path, Text as SvgText } from 'react-native-svg';
import { CLS, Cls } from '../theme';

/** Ícone redondo da classificação do lance (como os selos do Game Review). */
export default function ClassIcon({ cls, size = 22 }: { cls: Cls; size?: number }) {
  const c = CLS[cls];
  let glyph: React.ReactNode;
  switch (c.sym) {
    case 'star': glyph = <Path d="M12 5.2l2.05 4.15 4.58.67-3.31 3.23.78 4.56L12 15.66l-4.1 2.15.78-4.56-3.31-3.23 4.58-.67z" fill="#fff" />; break;
    case 'check': glyph = <Path d="M7.2 12.4l3.1 3.1 6.5-6.6" stroke="#fff" strokeWidth={2.6} fill="none" strokeLinecap="round" strokeLinejoin="round" />; break;
    case 'check2': glyph = <Path d="M5.6 12.6l2.6 2.6 5.2-5.4M10.6 14.6l.6.6 6.2-6.4" stroke="#fff" strokeWidth={2.3} fill="none" strokeLinecap="round" strokeLinejoin="round" />; break;
    case 'book': glyph = <Path d="M12 8.2c-1.4-1-3.3-1.3-5.2-1v8.6c1.9-.3 3.8 0 5.2 1 1.4-1 3.3-1.3 5.2-1V7.2c-1.9-.3-3.8 0-5.2 1zM12 8.2v8.6" stroke="#fff" strokeWidth={1.6} fill="none" strokeLinejoin="round" />; break;
    case 'x': glyph = <Path d="M8.3 8.3l7.4 7.4M15.7 8.3l-7.4 7.4" stroke="#fff" strokeWidth={2.6} strokeLinecap="round" />; break;
    default: glyph = <SvgText x={12} y={16.3} fontSize={c.sym.length > 1 ? 10.5 : 13} fontWeight="900" fill="#fff" textAnchor="middle" letterSpacing={-0.6}>{c.sym}</SvgText>;
  }
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Circle cx={12} cy={12} r={11.2} fill={c.color} stroke="#fff" strokeWidth={1.2} />
      {glyph}
    </Svg>
  );
}
