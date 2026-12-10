import React from 'react';
import { View } from 'react-native';
import Svg, { ClipPath, Defs, G, Path, Rect } from 'react-native-svg';

const Frame: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <View
    className="h-[14px] w-[20px] overflow-hidden rounded-[3px]"
    style={{ borderWidth: 0.5, borderColor: 'rgba(0,0,0,0.12)' }}
  >
    <Svg width={20} height={14} viewBox="0 0 20 14">
      {children}
    </Svg>
  </View>
);

/** Drapeau français 20 × 14 */
export const FlagFR: React.FC = () => (
  <Frame>
    <Rect width={7} height={14} fill="#1E3A8A" />
    <Rect x={7} width={6} height={14} fill="#FFFFFF" />
    <Rect x={13} width={7} height={14} fill="#E11D48" />
  </Frame>
);

/** Drapeau britannique 20 × 14 (identique à la maquette) */
export const FlagEN: React.FC = () => (
  <Frame>
    <Defs>
      <ClipPath id="flagEnClip">
        <Rect width={20} height={14} />
      </ClipPath>
    </Defs>
    <G clipPath="url(#flagEnClip)">
      <Rect width={20} height={14} fill="#1E3A8A" />
      <Path d="M0 0L20 14M20 0L0 14" stroke="#FFFFFF" strokeWidth={3} />
      <Path d="M0 0L20 14M20 0L0 14" stroke="#E11D48" strokeWidth={1} />
      <Rect x={8} width={4} height={14} fill="#FFFFFF" />
      <Rect y={5} width={20} height={4} fill="#FFFFFF" />
      <Rect x={9} width={2} height={14} fill="#E11D48" />
      <Rect y={6} width={20} height={2} fill="#E11D48" />
    </G>
  </Frame>
);
