/** The parts of the envelope share one drawing area, so that they can be stacked. */
export const VIEW_BOX = '0 0 60 86';

const SEAL_EDGE =
  'M30 15.700c2.400-.5 4.300.7 5.500 2.300 1.900 1.300 2.600 3.200 1.900 5.300.2 2.300-1 4.200-3 5-1.500 1.600-3.800 2-5.700 1.100-2.300 0-4.100-1.300-4.900-3.200-1.500-1.800-1.500-4.100-.4-5.900.6-2.500 2.700-4.500 6.600-4.600Z';

function Seal() {
  return (
    <g>
      <path d={SEAL_EDGE} fill="#3c1208" opacity=".35" transform="translate(.5 1)" />
      <path d={SEAL_EDGE} fill="#97231f" />
      <path
        d="M25 20.500c1.200-2.400 3.600-3.700 6-3.300"
        fill="none"
        stroke="#e58a78"
        strokeOpacity=".75"
        strokeWidth=".9"
        strokeLinecap="round"
      />
      <circle cx="30.200" cy="22.700" r="4.500" fill="#7d1917" />
      <path
        d="M26.100 24.500a4.500 4.500 0 0 0 8.400-.4"
        fill="none"
        stroke="#c04a3e"
        strokeWidth=".6"
      />
      <path
        d="M30.200 25.600c-4.600-2.900-2.300-5.700 0-3.800 2.300-1.900 4.600.9 0 3.800Z"
        fill="#b23a31"
        stroke="#5c0f0e"
        strokeWidth=".3"
      />
    </g>
  );
}

/** The inside, seen when the flap is up. */
export function Back() {
  return <rect width="60" height="86" rx="1" fill="#c9b48b" />;
}

/** The front pocket: two side folds under a bottom fold. */
export function Pocket() {
  return (
    <>
      <path d="M0 1 30 23 60 1V85a1 1 0 0 1-1 1H1a1 1 0 0 1-1-1Z" fill="#eee0c0" />
      <path d="M0 1 28 44 0 85Z" fill="#f3e7cb" />
      <path d="M60 1 32 44 60 85Z" fill="#e6d6b3" />
      <path d="M0 85.500 27 47q3-3.500 6 0l27 38.500-1 .5H1Z" fill="#6b4a22" opacity=".25" />
      <path d="M0 86 27 48q3-3.500 6 0l27 38Z" fill="#f1e5c8" />
      <path
        d="M.3 85.500 27 48q3-3.500 6 0l26.700 37.500"
        fill="none"
        stroke="#fffaf0"
        strokeOpacity=".7"
        strokeWidth=".4"
      />
    </>
  );
}

const FLAP = 'M0 1a1 1 0 0 1 1-1h58a1 1 0 0 1 1 1L32.500 25.500q-2.500 2-5 0Z';

/** The flap held down by the seal. */
export function ClosedFlap() {
  return (
    <>
      <path d={FLAP} fill="#6b4a22" opacity=".3" transform="translate(0 1.200)" />
      <path d={FLAP} fill="#f8eed6" />
      <path
        d="M.4 1.400 27.500 25.500q2.500 2 5 0L59.600 1.400"
        fill="none"
        stroke="#c3ab7c"
        strokeWidth=".4"
      />
      <Seal />
    </>
  );
}

/** The other side of the flap, hiding most of the broken seal. */
export function OpenFlap() {
  return (
    <>
      <Seal />
      <path d={FLAP} fill="#dccba4" />
    </>
  );
}
