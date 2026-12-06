import React from 'react';
import Svg, { Path } from 'react-native-svg';

export const ArrowRight: React.FC<{ size?: number; color?: string }> = ({ size = 14, color = '#FFFFFF' }) => (
    <Svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="none"
        stroke={color}
        strokeWidth={2.4}
        strokeLinecap="round"
        strokeLinejoin="round"
    >
        <Path d="M5 12h14M13 6l6 6-6 6" />
    </Svg>
);