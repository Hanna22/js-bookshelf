import type { CSSProperties } from 'react';

const width = { '--w': 108 } as CSSProperties;

/** Each leaf: where it sits, which way it points, how large it is and its tone. */
const LEAVES: [x: number, y: number, angle: number, scale: number, colour: string][] = [
  [51, 40, -8, 1.05, '#35543a'],
  [70, 52, 38, 0.95, '#2f4c35'],
  [33, 58, -46, 0.95, '#2f4c35'],
  [83, 78, 68, 0.85, '#3d6144'],
  [23, 84, -74, 0.85, '#3d6144'],
  [61, 66, 16, 1, '#4d7550'],
  [44, 74, -24, 0.95, '#547d56'],
  [76, 100, 84, 0.72, '#4d7550'],
  [32, 106, -92, 0.7, '#547d56'],
  [58, 92, 30, 0.75, '#65915f'],
];

export function Plant() {
  return (
    <svg viewBox="-8 0 124 196" style={width} aria-hidden>
      <defs>
        <linearGradient id="pot" x2="1" y2="0">
          <stop offset="0" stopColor="#6f3620" />
          <stop offset=".3" stopColor="#cf7d53" />
          <stop offset=".55" stopColor="#b2623c" />
          <stop offset="1" stopColor="#542614" />
        </linearGradient>
      </defs>
      <ellipse cx="56" cy="194" rx="34" ry="3.500" fill="#0f0702" opacity=".55" />
      <g fill="none" stroke="#4a5f38" strokeWidth="2.200" strokeLinecap="round">
        {LEAVES.map(([x, y]) => (
          <path key={`${x}-${y}`} d={`M54 142Q${54 + (x - 54) * 0.25} ${y + 38} ${x} ${y}`} />
        ))}
      </g>
      {LEAVES.map(([x, y, angle, scale, colour]) => (
        <g key={`${x}-${y}`} transform={`translate(${x} ${y}) rotate(${angle}) scale(${scale})`}>
          <path d="M0 6C-17-3-17-27 0-42 17-27 17-3 0 6Z" fill={colour} />
          <path d="M0 6C17-3 17-27 0-42Z" fill="#fff8d8" opacity=".12" />
          <path
            d="M0 5V-38M0-6l-9-8M0-6l9-8M0-18l-9-8M0-18l9-8"
            fill="none"
            stroke="#dfe8c4"
            strokeOpacity=".38"
            strokeWidth=".9"
          />
        </g>
      ))}
      <path d="M28 146h52l-6 45c-.4 2-2 3-4 3H38c-2 0-3.600-1-4-3Z" fill="url(#pot)" />
      <path d="M24 136h60v13H24z" fill="url(#pot)" />
      <path d="M24 149h60v3H25z" fill="#2c1208" opacity=".35" />
    </svg>
  );
}
