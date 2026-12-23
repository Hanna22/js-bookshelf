export const CREAM = '#f6eedc';
export const INK = '#1e1814';

function luminance(hex: string): number {
  const [r = 0, g = 0, b = 0] = [1, 3, 5].map((start) => {
    const value = parseInt(hex.slice(start, start + 2), 16) / 255;
    return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** The WCAG contrast ratio, from 1 to 21. */
export function contrast(a: string, b: string): number {
  const [light = 0, dark = 0] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (light + 0.05) / (dark + 0.05);
}

/** The first colour that is easy to read on the background, or else the clearest one. */
export function readableOn(background: string, preferred: string[]): string {
  const options = [...preferred, CREAM, INK, '#ffffff', '#000000'];
  return (
    options.find((colour) => contrast(colour, background) >= 4.5) ??
    options.sort((a, b) => contrast(b, background) - contrast(a, background))[0] ??
    INK
  );
}
