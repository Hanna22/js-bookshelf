import { memo } from 'react';
import { Coat } from './Coat';
import styles from './Cat.module.css';

const VIEW_BOX = '0 0 170 150';
const GREY: [string, string, string, string] = ['#5d5a60', '#8f8c90', '#5f5c63', '#c9c5c4'];
const DEEP: [string, string, string, string] = ['#4e4b52', '#7d7a80', '#535058', '#b3afb0'];
const WHITE: [string, string, string, string] = ['#a9a39e', '#e6e1d8', '#b0a9a1', '#fffdf6'];

const EYES = [
  { side: 'left', x: 57, lid: 'rotate(17 57 64)' },
  { side: 'right', x: 95, lid: 'rotate(-17 95 64)' },
];

/** The parts are separate drawings, so that the browser can move them without painting them again. */
export const CatDrawing = memo(function CatDrawing() {
  return (
    <>
      <svg viewBox={VIEW_BOX} aria-hidden>
        <ellipse cx="86" cy="147" rx="72" ry="4" fill="#0f0702" opacity=".6" />
      </svg>

      <svg viewBox={VIEW_BOX} className={styles.tail} aria-hidden>
        <g transform="rotate(14 142 100)">
          <Coat
            patch={{ cx: 142, cy: 94, rx: 11, ry: 38, length: 9, count: 60, seed: 11 }}
            colours={DEEP}
          />
          <Coat
            patch={{ cx: 142, cy: 64, rx: 7, ry: 9, length: 8, count: 28, seed: 17 }}
            colours={WHITE}
          />
        </g>
      </svg>

      <svg viewBox={VIEW_BOX} className={styles.body} aria-hidden>
        <Coat
          patch={{ cx: 88, cy: 102, rx: 58, ry: 35, length: 9, count: 120, seed: 3 }}
          colours={GREY}
        />
        <Coat
          patch={{ cx: 76, cy: 114, rx: 25, ry: 19, length: 9, count: 60, seed: 5 }}
          colours={WHITE}
        />
      </svg>

      <svg viewBox={VIEW_BOX} aria-hidden>
        <Paw x={98} seed={29} />
      </svg>

      <svg viewBox={VIEW_BOX} className={styles.head} aria-hidden>
        <Ear className={styles.leftEar} />
        <g transform="matrix(-1 0 0 1 152 0)">
          <Ear className={styles.rightEar} />
        </g>
        <Coat
          patch={{ cx: 76, cy: 68, rx: 41, ry: 32, length: 10, count: 96, seed: 7 }}
          colours={GREY}
        />
        <Face />
      </svg>

      <svg viewBox={VIEW_BOX} aria-hidden>
        <g className={styles.paw}>
          <g className={styles.arm}>
            <Coat
              patch={{ cx: 57, cy: 152, rx: 9, ry: 18, length: 5, count: 44, seed: 37 }}
              colours={GREY}
            />
          </g>
          <Paw x={54} seed={23} />
        </g>
      </svg>
    </>
  );
});

function Paw({ x, seed }: { x: number; seed: number }) {
  return (
    <>
      <Coat patch={{ cx: x, cy: 139, rx: 13, ry: 6, length: 3, count: 34, seed }} colours={WHITE} />
      <path
        d={`M${x - 4} 140v5M${x + 4} 140v5`}
        stroke="#8d857d"
        strokeWidth="1.200"
        strokeLinecap="round"
      />
    </>
  );
}

function Ear({ className }: { className?: string }) {
  return (
    <g className={className}>
      <path d="M36 50C33 34 35 21 40 14c9 4 18 13 23 26Z" fill="#6f6c72" />
      <path d="M41 46c-2-11-1-19 1-24 6 4 11 10 14 18Z" fill="#c08f88" />
      <path
        d="M41 48c1-8 1-13 2-20M45 47c1-7 1-10 1-16M50 45c0-5-1-8-2-11M39 19q-1-4-3-7M40 17q0-4-1-8"
        fill="none"
        stroke="#d6d1cb"
        strokeWidth="1"
        strokeLinecap="round"
      />
    </g>
  );
}

function Face() {
  return (
    <>
      <Coat
        patch={{ cx: 76, cy: 85, rx: 19, ry: 10, length: 6, count: 44, seed: 31 }}
        colours={WHITE}
      />
      <path
        d="M76 38v11M69 39l2 9M83 39l-2 9"
        stroke="#55525a"
        strokeWidth="2.600"
        strokeLinecap="round"
      />

      <g className={styles.eyes}>
        {EYES.map(({ side, x, lid }) => (
          <g key={side}>
            <clipPath id={`cat-${side}-eye`}>
              <ellipse cx={x} cy="66" rx="10.500" ry="9" />
            </clipPath>
            <ellipse cx={x} cy="66" rx="12" ry="10.400" fill="#34313a" />
            <g clipPath={`url(#cat-${side}-eye)`}>
              <path d={`M${x - 12} 54h24v24h-24z`} fill="#e2a52b" />
              <ellipse cx={x} cy="71" rx="9" ry="5" fill="#f6d66c" opacity=".6" />
              <g className={styles.look}>
                <ellipse
                  className={styles.pupil}
                  cx={x}
                  cy="67"
                  rx="3.400"
                  ry="6.500"
                  fill="#15121a"
                />
                <circle cx={x + 2.5} cy="64.500" r="1.700" fill="#fffdf2" />
              </g>
              <g transform={lid}>
                <g className={styles.lid}>
                  <path d={`M${x - 18} 36h36v25h-36z`} fill="#85828a" />
                  <path d={`M${x - 18} 61h36`} stroke="#34313a" strokeWidth="2.200" />
                </g>
              </g>
            </g>
          </g>
        ))}
      </g>
      <path
        className={styles.shut}
        d="M47 66q10 7 20 1M85 67q10 6 20-1"
        fill="none"
        stroke="#34313a"
        strokeWidth="2.600"
        strokeLinecap="round"
      />

      <g className={styles.brows} fill="none" strokeLinecap="round">
        <path d="M44 52q12 1 22 9M108 52q-12 1-22 9" stroke="#4b4850" strokeWidth="4.500" />
        <path
          d="M45 50q10 0 17 5M49 53q8 1 14 5M107 50q-10 0-17 5M103 53q-8 1-14 5"
          stroke="#a5a1a4"
          strokeWidth="1"
        />
      </g>

      <path d="M71 74.500q5-2.500 10 0-1 4.500-5 6-4-1.500-5-6Z" fill="#b9736f" />
      <path d="M73 75q3-1.300 6 0" fill="none" stroke="#e6aaa2" strokeLinecap="round" />
      <g fill="none" stroke="#4a3f42" strokeWidth="2" strokeLinecap="round">
        <path className={styles.frown} d="M76 80.500v4.500M62 93q3-8 14-8t14 8" />
        <path className={styles.smile} d="M76 80.500v4M66 85q5 5 10-.5 5 5.500 10 .5" />
      </g>
      <g className={styles.hiss}>
        <path d="M64 86q12-6 24 0 1 14-12 15-13-1-12-15Z" fill="#4a1c22" />
        <path d="M70 97q6-5 12 0-2 3.500-6 4-4-.5-6-4Z" fill="#c9737a" />
        <path d="m67 85.500 2 6.500 2.500-7.500ZM85 85.500 83 92l-2.500-7.500Z" fill="#fffdf2" />
      </g>
      <g fill="none" stroke="#f7f3ea" strokeOpacity=".85" strokeWidth=".9" strokeLinecap="round">
        <path d="M60 84q-20-3-33 5M60 87q-18 1-28 12M61 90q-13 4-20 15" />
        <path d="M92 84q20-3 33 5M92 87q18 1 28 12M91 90q13 4 20 15" />
      </g>
    </>
  );
}
