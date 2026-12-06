import React from 'react';
import { Image, ImageSourcePropType, StyleProp, View, ViewStyle } from 'react-native';
import Svg, { Circle, Defs, G, Line, LinearGradient, Path, Stop } from 'react-native-svg';
import {
    CIRCUIT_PATHS,
    CIRCUIT_RINGS,
    LOGO_GRADIENT,
    LOGO_RATIO,
    LOGO_VIEWBOX,
    MESH_LINES,
    NODES,
} from './logoMark';

interface SJDocLogoProps {
    /** Côté de la tuile (108 dans la maquette) */
    size?: number;
    style?: StyleProp<ViewStyle>;
    /** Par défaut : logo vectoriel de la maquette. Sinon : `source={require('../../assets/logo.png')}` */
    source?: ImageSourcePropType;
}

// Maquette : le cerveau mesure 66 px dans une tuile de 108 px.
const MARK_RATIO = 66 / 108;
const GRADIENT_ID = 'sjdocLogoMark';

 const SJDocLogoBase: React.FC<SJDocLogoProps> = ({ size = 108, style, source }) => {
    const markWidth = size * MARK_RATIO;
    const markHeight = markWidth * LOGO_RATIO;
    const stroke = `url(#${GRADIENT_ID})`;

    return (
        <View
            className="items-center justify-center bg-sj-primary-light"
            style={[
                {
                    width: size,
                    height: size,
                    borderRadius: (30 / 108) * size,
                    borderWidth: 1,
                    borderColor: 'rgba(44,135,240,0.25)',
                },
                style,
            ]}
        >
            {source ? (
                <Image
                    source={source}
                    style={{ width: markWidth / (700 / 1024), height: markWidth / (700 / 1024) }}
                    resizeMode="contain"
                />
            ) : (
                <Svg width={markWidth} height={markHeight} viewBox={LOGO_VIEWBOX}>
                    <Defs>
                        <LinearGradient
                            id={GRADIENT_ID}
                            gradientUnits="userSpaceOnUse"
                            x1={LOGO_GRADIENT.x1}
                            y1={0}
                            x2={LOGO_GRADIENT.x2}
                            y2={0}
                        >
                            {LOGO_GRADIENT.stops.map((s) => (
                                <Stop key={s.offset} offset={s.offset} stopColor={s.color} />
                            ))}
                        </LinearGradient>
                    </Defs>

                    <G strokeLinecap="round" strokeLinejoin="round" fill="none">
                        {MESH_LINES.map(([x1, y1, x2, y2], i) => (
                            <Line key={`l${i}`} x1={x1} y1={y1} x2={x2} y2={y2} stroke={stroke} strokeWidth={7} />
                        ))}
                        {CIRCUIT_PATHS.map((d, i) => (
                            <Path key={`p${i}`} d={d} stroke={stroke} strokeWidth={8} />
                        ))}
                        {CIRCUIT_RINGS.map(([cx, cy], i) => (
                            <Circle key={`r${i}`} cx={cx} cy={cy} r={11} stroke={stroke} strokeWidth={6} />
                        ))}
                    </G>

                    {NODES.map(([cx, cy, r], i) => (
                        <Circle key={`n${i}`} cx={cx} cy={cy} r={r} fill={stroke} />
                    ))}
                </Svg>
            )}
        </View>
    );
};
export const SJDocLogo = React.memo(SJDocLogoBase);