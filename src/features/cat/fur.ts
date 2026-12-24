export interface Patch {
  cx: number;
  cy: number;
  rx: number;
  ry: number;
  /** The length of the hairs. */
  length: number;
  /** How many hairs the coat has. */
  count: number;
}

export interface Hairs {
  /** Fine hairs around the outline, which make the edge soft. */
  edge: string;
  /** Hairs between the locks. */
  shade: string;
  /** Hairs on top of the locks. */
  light: string;
}

const GOLDEN_ANGLE = Math.PI * (3 - Math.sqrt(5));
const LOCKS = 13;
/** Hairs rest on the plank and never hang below it. */
const PLANK = 148;

/** A number between 0 and 1 that is always the same for the same hair. */
const variation = (i: number) => {
  const value = Math.sin(i * 127.1 + 11.7) * 43758.5453;
  return value - Math.floor(value);
};

/** A soft long coat: evenly spread hairs, combed outwards and down, that gather in locks. */
export function comb({ cx, cy, rx, ry, length, count }: Patch): Hairs {
  const hair = (angle: number, distance: number, i: number, reach: number) => {
    const x = cx + Math.cos(angle) * rx * distance;
    const y = cy + Math.sin(angle) * ry * distance;
    const wave = Math.sin(angle * LOCKS + distance * 4);
    const direction = angle - wave * 0.4 + (variation(i) - 0.5) * 0.35;
    const size = length * reach * (0.75 + variation(i + 0.5) * 0.5);
    const dx = Math.cos(direction) * size;
    const dy = (Math.sin(direction) * 0.75 + 0.5) * size;
    const down = Math.min(y + dy, PLANK) - y;
    const bend = `${(dx * 0.7).toFixed(1)} ${(down * 0.25).toFixed(1)}`;
    return {
      wave,
      path: `M${x.toFixed(1)} ${Math.min(y, PLANK).toFixed(1)}q${bend} ${dx.toFixed(1)} ${down.toFixed(1)}`,
    };
  };

  const inside = Array.from({ length: count }, (_, i) => {
    const distance = Math.sqrt((i + 0.5) / count) * 0.96;
    return hair(i * GOLDEN_ANGLE, distance, i, 0.55 + distance * 0.45);
  });
  const around = Math.round(count * 0.7);
  const edge = Array.from({ length: around }, (_, i) =>
    hair((i / around) * Math.PI * 2, 0.95 + variation(i) * 0.05, i, 1),
  );
  const join = (hairs: { path: string }[]) => hairs.map(({ path }) => path).join('');
  return {
    edge: join(edge),
    shade: join(inside.filter(({ wave }) => wave < -0.35)),
    light: join(inside.filter(({ wave }) => wave > -0.2)),
  };
}
