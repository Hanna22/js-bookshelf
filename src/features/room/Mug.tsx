import type { CSSProperties } from 'react';

const width = { '--w': 66 } as CSSProperties;

export function Mug() {
  return (
    <svg viewBox="0 0 66 58" style={width} aria-hidden>
      <defs>
        <linearGradient id="mug-body" x2="1" y2="0">
          <stop offset="0" stopColor="#8f9a94" />
          <stop offset=".25" stopColor="#eef0e6" />
          <stop offset=".55" stopColor="#cfd5ca" />
          <stop offset="1" stopColor="#707b74" />
        </linearGradient>
        <linearGradient id="mug-clay" x2="1" y2="0">
          <stop offset="0" stopColor="#6d4a30" />
          <stop offset=".28" stopColor="#c89a70" />
          <stop offset="1" stopColor="#573821" />
        </linearGradient>
      </defs>
      <ellipse cx="29" cy="56.500" rx="27" ry="2.500" fill="#0f0702" opacity=".55" />
      <path
        d="M46 15c22-5 22 28-1 27"
        fill="none"
        stroke="#9aa49c"
        strokeWidth="6"
        strokeLinecap="round"
      />
      <path d="M46 14c20-4 20 25 0 25" fill="none" stroke="#e6e9de" strokeWidth="1.500" />
      <path d="M4 5h46l-2 45c0 4-3 6-7 6H13c-4 0-7-2-7-6Z" fill="url(#mug-body)" />
      <path
        d="M5.500 41c8 3 14-1 21 1s14 2 21.500-1L47.600 50c0 4-3 6-7 6H13c-4 0-7-2-7-6Z"
        fill="url(#mug-clay)"
      />
      <ellipse cx="27" cy="5" rx="23" ry="2.800" fill="#f4f4ea" />
      <ellipse cx="27" cy="5.300" rx="20.500" ry="1.900" fill="#5d3d25" />
      <g fill="#6f7a70" opacity=".45">
        <circle cx="16" cy="18" r=".8" />
        <circle cx="33" cy="25" r=".7" />
        <circle cx="24" cy="33" r=".9" />
        <circle cx="41" cy="16" r=".7" />
        <circle cx="12" cy="29" r=".6" />
      </g>
    </svg>
  );
}
