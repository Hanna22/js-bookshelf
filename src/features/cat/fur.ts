export interface Patch {
  cx: number;
  cy: number;
  rx: number;
  ry: number;
  /** The length of the hairs. */
  length: number;
  count: number;
  seed: number;
}

/** The same numbers every time, so that the cat never changes its coat between two drawings. */
function randomFrom(seed: number) {
  let state = seed;
  return () => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return state / 2 ** 32;
  };
}

const point = (x: number, y: number) => `${x.toFixed(1)} ${y.toFixed(1)}`;

/** A filled shape with a shaggy outline: hairs around an ellipse, pulled down a little. */
export function shaggy({ cx, cy, rx, ry, length, count, seed }: Patch): string {
  const random = randomFrom(seed);
  const root = (i: number) => {
    const angle = (i / count) * Math.PI * 2;
    return point(cx + Math.cos(angle) * rx, cy + Math.sin(angle) * ry);
  };
  const hairs = Array.from({ length: count }, (_, i) => {
    const angle = ((i + 0.5 + (random() - 0.5) * 1.4) / count) * Math.PI * 2;
    const reach = length * (0.45 + random() * 0.75);
    const x = cx + Math.cos(angle) * (rx + reach);
    const y = cy + Math.sin(angle) * (ry + reach * 0.8) + reach * 0.35;
    const bend = point(
      cx + Math.cos(angle) * (rx + reach * 0.6),
      cy + Math.sin(angle) * (ry + reach * 0.6),
    );
    return `Q${bend} ${point(x, y)}L${root(i + 1)}`;
  });
  return `M${root(0)}${hairs.join('')}Z`;
}

/** Loose hairs inside an ellipse, growing outwards and down. */
export function strands({ cx, cy, rx, ry, length, count, seed }: Patch): string {
  const random = randomFrom(seed);
  return Array.from({ length: count }, () => {
    const angle = random() * Math.PI * 2;
    const distance = Math.sqrt(random());
    const reach = length * (0.5 + random() * 0.7);
    const dx = Math.cos(angle) * distance * reach;
    const dy = (0.55 + Math.sin(angle) * distance * 0.6) * reach;
    const start = point(cx + Math.cos(angle) * distance * rx, cy + Math.sin(angle) * distance * ry);
    return `M${start}q${point(dx * 0.8, dy * 0.3)} ${point(dx, dy)}`;
  }).join('');
}
