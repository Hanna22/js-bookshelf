import type { CSSProperties } from 'react';

const width = { '--w': 122 } as CSSProperties;

export function Lamp({ lit }: { lit: boolean }) {
  return (
    <svg viewBox="0 0 122 212" style={width} aria-hidden data-lit={lit || undefined}>
      <defs>
        <linearGradient id="lamp-shade" x2="1" y2="0">
          <stop offset="0" stopColor="#b9a27a" />
          <stop offset=".28" stopColor="#ecdcb9" />
          <stop offset=".6" stopColor="#e0cca3" />
          <stop offset="1" stopColor="#97805a" />
        </linearGradient>
        <radialGradient id="lamp-shade-lit" cx=".5" cy=".78" r=".85">
          <stop offset="0" stopColor="#fff6d8" />
          <stop offset=".38" stopColor="#ffdf98" />
          <stop offset="1" stopColor="#dd9242" />
        </radialGradient>
        <linearGradient id="lamp-brass" x2="1" y2="0">
          <stop offset="0" stopColor="#6d4d1c" />
          <stop offset=".3" stopColor="#e9cd86" />
          <stop offset=".5" stopColor="#b98f43" />
          <stop offset="1" stopColor="#553a12" />
        </linearGradient>
        <linearGradient id="lamp-body" x2="1" y2="0">
          <stop offset="0" stopColor="#1f3a37" />
          <stop offset=".28" stopColor="#6f9b92" />
          <stop offset=".45" stopColor="#40706a" />
          <stop offset="1" stopColor="#142624" />
        </linearGradient>
      </defs>
      <ellipse cx="64" cy="210" rx="42" ry="4" fill="#0f0702" opacity=".55" />
      <path d="M58 88h6v34h-6z" fill="url(#lamp-brass)" />
      <path
        d="M52 122h18c1 9 20 20 20 44 0 18-10 28-15 34H47c-5-6-15-16-15-34 0-24 19-35 20-44Z"
        fill="url(#lamp-body)"
      />
      <path
        d="M50 118h22v6H50zM44 199h34l4 9c0 2-1 3-3 3H43c-2 0-3-1-3-3Z"
        fill="url(#lamp-brass)"
      />
      <path d="M31 3h60l29 88c-18 6-100 6-118 0Z" fill="url(#lamp-shade)" />
      <path className="glow" d="M31 3h60l29 88c-18 6-100 6-118 0Z" fill="url(#lamp-shade-lit)" />
      <g fill="none" stroke="#6e5227" strokeOpacity=".16">
        <path d="M40 3 20 94M49 3 38 95M58 3l-2 93M67 3l5 93M76 3l14 92M84 3l22 90" />
      </g>
      <path d="M31 3h60l1 4c-16 3-46 3-62 0Z" fill="#8a6a36" opacity=".55" />
      <path
        d="M2 91c18 6 100 6 118 0l-1.500-4.500c-20 5.500-95 5.500-115 0Z"
        fill="#8a6a36"
        opacity=".55"
      />
      <path d="M80 96v22" stroke="#c9a55c" strokeWidth="1.200" />
      <circle cx="80" cy="120" r="2.600" fill="#d9b86c" />
    </svg>
  );
}
