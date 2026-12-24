import { memo } from 'react';
import styles from './Cat.module.css';
import { comb, type Patch } from './fur';

const VIEW_BOX = '0 0 170 150';
const LINE = '#6b4a3c';

const BODY: Patch = { cx: 88, cy: 101, rx: 66, ry: 44, length: 9.5, count: 1500 };
const RUFF: Patch = { cx: 76, cy: 92, rx: 43, ry: 31, length: 12, count: 1000 };
const CHEEKS: Patch = { cx: 76, cy: 73, rx: 47, ry: 25, length: 8.5, count: 850 };
const CROWN: Patch = { cx: 76, cy: 60, rx: 41, ry: 31, length: 5.5, count: 850 };
const TAIL: Patch[] = [
  { cx: 143, cy: 126, rx: 15, ry: 14, length: 8, count: 340 },
  { cx: 126, cy: 131, rx: 19, ry: 12, length: 8, count: 380 },
  { cx: 107, cy: 134, rx: 13, ry: 9, length: 8, count: 260 },
];
const ARM: Patch = { cx: 59, cy: 142, rx: 10, ry: 14, length: 5, count: 160 };

const EYES = [
  { side: 'left', x: 55, lid: 'rotate(13 55 65)' },
  { side: 'right', x: 97, lid: 'rotate(-13 97 65)' },
];

/** The parts are separate drawings, so that the browser can move them without painting them again. */
export const CatDrawing = memo(function CatDrawing() {
  return (
    <>
      <svg viewBox={VIEW_BOX} aria-hidden>
        <Definitions />
        <ellipse cx="88" cy="146.500" rx="74" ry="4" fill="#0f0702" opacity=".6" />
      </svg>

      <svg viewBox={VIEW_BOX} className={styles.body} aria-hidden>
        <Fur patches={[BODY]} colour="url(#cat-body)" />
        <ellipse cx="78" cy="108" rx="58" ry="34" fill="url(#cat-shadow)" />
      </svg>

      <svg viewBox={VIEW_BOX} aria-hidden>
        <Paw x={94} />
      </svg>

      <svg viewBox={VIEW_BOX} className={styles.tail} aria-hidden>
        <ellipse cx="122" cy="125" rx="42" ry="19" fill="url(#cat-shadow)" />
        <Fur patches={TAIL} colour="url(#cat-tail)" />
      </svg>

      <svg viewBox={VIEW_BOX} className={styles.head} aria-hidden>
        <Ear className={styles.leftEar} />
        <g transform="matrix(-1 0 0 1 152 0)">
          <Ear className={styles.rightEar} />
        </g>
      </svg>

      <svg viewBox={VIEW_BOX} className={styles.head} aria-hidden>
        <Fur patches={[RUFF]} colour="url(#cat-ruff)" />
        <ellipse cx="76" cy="92" rx="44" ry="16" fill="url(#cat-shadow)" opacity=".75" />
        <Fur patches={[CHEEKS, CROWN]} colour="url(#cat-head)" />
        <ellipse cx="42" cy="83" rx="12" ry="8" fill="url(#cat-blush)" />
        <ellipse cx="110" cy="83" rx="12" ry="8" fill="url(#cat-blush)" />
        <ellipse cx="76" cy="69" rx="17" ry="14" fill="url(#cat-shadow)" opacity=".6" />
        <g fill="#fffcf6" filter="url(#cat-soft)">
          <ellipse cx="69" cy="82.500" rx="9" ry="7" />
          <ellipse cx="83" cy="82.500" rx="9" ry="7" />
          <ellipse cx="76" cy="89" rx="7.500" ry="4.500" />
        </g>
      </svg>

      <svg viewBox={VIEW_BOX} className={styles.head} aria-hidden>
        <Face />
      </svg>

      <svg viewBox={VIEW_BOX} aria-hidden>
        <g className={styles.paw}>
          <g className={styles.arm}>
            <Fur patches={[ARM]} colour="url(#cat-ruff)" />
          </g>
          <Paw x={58} />
        </g>
      </svg>
    </>
  );
});

function Definitions() {
  return (
    <defs>
      <filter id="cat-soft" x="-20%" y="-20%" width="140%" height="140%">
        <feGaussianBlur stdDeviation="1.300" />
      </filter>
      <radialGradient id="cat-head" gradientUnits="userSpaceOnUse" cx="74" cy="54" r="62">
        <stop offset="0" stopColor="#fffaf0" />
        <stop offset=".55" stopColor="#fbeeda" />
        <stop offset="1" stopColor="#e8c79f" />
      </radialGradient>
      <radialGradient id="cat-ruff" gradientUnits="userSpaceOnUse" cx="76" cy="96" r="50">
        <stop offset="0" stopColor="#fffcf5" />
        <stop offset=".6" stopColor="#fdf4e5" />
        <stop offset="1" stopColor="#efd7b7" />
      </radialGradient>
      <radialGradient id="cat-body" gradientUnits="userSpaceOnUse" cx="84" cy="82" r="86">
        <stop offset="0" stopColor="#fbeeda" />
        <stop offset=".5" stopColor="#f3dcbc" />
        <stop offset="1" stopColor="#cf9f70" />
      </radialGradient>
      <linearGradient
        id="cat-tail"
        gradientUnits="userSpaceOnUse"
        x1="126"
        y1="112"
        x2="126"
        y2="148"
      >
        <stop offset="0" stopColor="#fff6e8" />
        <stop offset=".5" stopColor="#f6e1c4" />
        <stop offset="1" stopColor="#d9ae80" />
      </linearGradient>
      <radialGradient id="cat-shadow">
        <stop offset="0" stopColor="#a56f45" stopOpacity=".5" />
        <stop offset=".6" stopColor="#a56f45" stopOpacity=".28" />
        <stop offset="1" stopColor="#a56f45" stopOpacity="0" />
      </radialGradient>
      <radialGradient id="cat-blush">
        <stop offset="0" stopColor="#e59a83" stopOpacity=".38" />
        <stop offset="1" stopColor="#e59a83" stopOpacity="0" />
      </radialGradient>
      <radialGradient id="cat-iris" cx=".5" cy=".75" r=".75">
        <stop offset="0" stopColor="#ffd374" />
        <stop offset=".55" stopColor="#e8963a" />
        <stop offset="1" stopColor="#a9521c" />
      </radialGradient>
    </defs>
  );
}

/** Patches that share a colour melt into one coat. */
function Fur({ patches, colour }: { patches: Patch[]; colour: string }) {
  const coats = patches.map((patch) => ({ ...patch, key: patch.cx, hairs: comb(patch) }));
  return (
    <g strokeLinecap="round" fill="none">
      <g fill={colour} filter="url(#cat-soft)">
        {coats.map(({ key, cx, cy, rx, ry }) => (
          <ellipse key={key + cy} cx={cx} cy={cy} rx={rx} ry={ry} />
        ))}
      </g>
      {coats.map(({ key, cy, hairs }) => (
        <g key={key + cy}>
          <path d={hairs.edge} stroke={colour} strokeWidth=".6" opacity=".85" />
          <path d={hairs.shade} stroke="#b98456" strokeWidth=".5" opacity=".2" />
          <path d={hairs.light} stroke="#fffdf8" strokeWidth=".6" opacity=".5" />
        </g>
      ))}
    </g>
  );
}

function Paw({ x }: { x: number }) {
  return (
    <>
      <ellipse cx={x} cy="140" rx="15" ry="8" fill="url(#cat-shadow)" />
      <path
        d={`M${x - 11} 146c-2.500-6 2-11 11-11s13.500 5 11 11c-.6 1.500-2 2-4 2h-14c-2 0-3.400-.5-4-2Z`}
        fill="#fff8ec"
      />
      <path
        d={`M${x - 3.6} 142.500v4M${x + 3.6} 142.500v4`}
        stroke="#c79c76"
        strokeWidth="1"
        strokeLinecap="round"
      />
    </>
  );
}

function Ear({ className }: { className?: string }) {
  return (
    <g className={className}>
      <path d="M36 54C33 40 32 31 35 25q1.500-3 4.500-1.500C50 28 58 35 62 44Z" fill="#f1d6b3" />
      <path d="M40 50c-2-9-2-15-.5-20 7 3 12 8 15 14Z" fill="#e6ab9a" />
      <path
        d="M37 52q-1-10 2-17 1 6 3.500 9 0-5 1.500-9 1.500 6 4.500 9l.5-5q4 5 5 11Z"
        fill="#fffaf0"
      />
    </g>
  );
}

function Face() {
  return (
    <>
      <g className={styles.eyes}>
        {EYES.map(({ side, x, lid }) => (
          <g key={side}>
            <clipPath id={`cat-${side}-eye`}>
              <circle cx={x} cy="66" r="11.800" />
            </clipPath>
            <clipPath id={`cat-${side}-lid`}>
              <circle cx={x} cy="66" r="12.800" />
            </clipPath>
            <g clipPath={`url(#cat-${side}-eye)`}>
              <circle cx={x} cy="66" r="12" fill={LINE} />
              <circle cx={x} cy="66.300" r="10.500" fill="url(#cat-iris)" />
              <g className={styles.look}>
                <ellipse
                  className={styles.pupil}
                  cx={x}
                  cy="67"
                  rx="4.300"
                  ry="6.400"
                  fill="#24140f"
                />
                <circle cx={x + 2.8} cy="64.500" r="2" fill="#fffdf6" />
                <circle cx={x - 2.4} cy="70.500" r="1" fill="#fffdf6" opacity=".7" />
              </g>
            </g>
            <g clipPath={`url(#cat-${side}-lid)`}>
              <g transform={lid}>
                <g className={styles.lid}>
                  <path d={`M${x - 18} 36h36v25h-36z`} fill="#fbefdd" />
                  <path d={`M${x - 18} 61h36`} stroke={LINE} strokeWidth="2.200" />
                </g>
              </g>
            </g>
          </g>
        ))}
      </g>
      <path
        className={styles.shut}
        d="M45 67q10 7 20 1M87 68q10 6 20-1"
        fill="none"
        stroke={LINE}
        strokeWidth="2.200"
        strokeLinecap="round"
      />

      <g className={styles.brows}>
        <path d="M41 54q13-3 27 8-4-1-6 0-2-3-5-2-3-3-6-2-4-4-10-4Z" fill="#dcb68c" />
        <path d="M111 54q-13-3-27 8 4-1 6 0 2-3 5-2 3-3 6-2 4-4 10-4Z" fill="#dcb68c" />
      </g>

      <path d="M71 71.500q5-2 10 0-.5 4-5 5.500-4.500-1.500-5-5.500Z" fill="#d98a7c" />
      <path d="M73 72.300q3-1 6 0" fill="none" stroke="#f6c5b7" strokeLinecap="round" />
      <g fill="none" stroke={LINE} strokeWidth="1.500" strokeLinecap="round">
        <path
          className={styles.frown}
          d="M76 77v4M65.500 87.500q3-6.500 10.500-6.500t10.500 6.500"
        />
        <path className={styles.smile} d="M76 77v4M67 81.500q4.500 4.500 9-.5 4.500 5 9 .5" />
      </g>
      <g className={styles.hiss}>
        <path d="M66 81.500q10-4 20 0 1 12-10 13-11-1-10-13Z" fill="#5a2426" />
        <path d="M71 91q5-4 10 0-1.500 3-5 3.500-3.500-.5-5-3.500Z" fill="#dc8d88" />
        <path d="m68.500 81 1.700 5.500 2.200-6ZM83.500 81l-1.700 5.500-2.200-6Z" fill="#fffdf6" />
      </g>
      <g fill="none" stroke="#fffdf6" strokeWidth=".7" strokeLinecap="round" opacity=".9">
        <path d="M61 81q-20-3-37 3M61 84q-19 1-34 10" />
        <path d="M91 81q20-3 37 3M91 84q19 1 34 10" />
      </g>
    </>
  );
}
