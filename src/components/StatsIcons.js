/**
 * Icônes stats : noir avec contours bleus, style minimal
 * Remplace les emojis 🔥 ⚡ 📍 ⏱ 🪜
 */
import React from 'react';
import Svg, { Path, Circle, Rect, Line } from 'react-native-svg';

const SIZE = 14;
const STROKE = '#00D4FF';
const FILL = '#000000';

export function IconFlame({ size = SIZE }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 72 72">
      {/* Path Noto emoji 🔥 U+1F525 identique, couleurs noir/bleu */}
      <Path
        d="M36 62s-22-14-22-32c0-8 6-14 10-18-2 4-4 10-4 16 0 12 8 22 16 22 0-10-8-18-8-28 0-6 4-12 8-16-2 4-2 8-2 12 0 12 10 22 22 22 0-12-10-20-10-32 0-4 2-8 4-10 0 6 6 10 6 18 0 12-10 26-10 26z"
        fill={FILL}
        stroke={STROKE}
        strokeWidth={2}
        strokeLinejoin="round"
        strokeLinecap="round"
      />
    </Svg>
  );
}

export function IconLightning({ size = SIZE }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 14 14">
      <Path
        d="M8 1 L4 8 L7 8 L5 13 L11 6 L8 6 Z"
        fill={FILL}
        stroke={STROKE}
        strokeWidth={0.6}
        strokeLinejoin="round"
        strokeLinecap="round"
      />
    </Svg>
  );
}

export function IconPin({ size = SIZE }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 14 14">
      <Path
        d="M7 1 C4.5 1 3 3 3 5.5 C3 8 7 13 7 13 C7 13 11 8 11 5.5 C11 3 9.5 1 7 1 Z"
        fill={FILL}
        stroke={STROKE}
        strokeWidth={0.7}
        strokeLinejoin="round"
      />
      <Circle cx="7" cy="5" r="1.5" fill={FILL} stroke={STROKE} strokeWidth={0.5} />
    </Svg>
  );
}

export function IconTimer({ size = SIZE }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 14 14">
      <Circle
        cx="7"
        cy="7"
        r="5"
        fill={FILL}
        stroke={STROKE}
        strokeWidth={0.7}
      />
      <Path
        d="M7 4 L7 7 L9 9"
        stroke={STROKE}
        strokeWidth={0.6}
        fill="none"
        strokeLinecap="round"
      />
    </Svg>
  );
}

export function IconPerson({ size = SIZE }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 14 14">
      <Circle cx="7" cy="4" r="2.5" fill={FILL} stroke={STROKE} strokeWidth={0.6} />
      <Path
        d="M3 12 C3 9 5 8 7 8 C9 8 11 9 11 12"
        fill="none"
        stroke={STROKE}
        strokeWidth={0.6}
        strokeLinecap="round"
      />
    </Svg>
  );
}

export function IconLadder({ size = SIZE }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 14 14">
      <Rect x="3" y="1" width="1.2" height="11" fill={FILL} stroke={STROKE} strokeWidth={0.6} />
      <Rect x="9.8" y="1" width="1.2" height="11" fill={FILL} stroke={STROKE} strokeWidth={0.6} />
      <Line x1="3.6" y1="4" x2="10.4" y2="4" stroke={STROKE} strokeWidth={0.5} />
      <Line x1="3.6" y1="7" x2="10.4" y2="7" stroke={STROKE} strokeWidth={0.5} />
      <Line x1="3.6" y1="10" x2="10.4" y2="10" stroke={STROKE} strokeWidth={0.5} />
    </Svg>
  );
}
