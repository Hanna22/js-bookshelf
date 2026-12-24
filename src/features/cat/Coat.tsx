import { shaggy, strands, type Patch } from './fur';

interface Props {
  patch: Patch;
  /** From the deepest fur to the lightest hairs. */
  colours: [under: string, coat: string, shade: string, light: string];
}

/** A patch of long fur: two shaggy layers with loose dark and light hairs on top. */
export function Coat({ patch, colours: [under, coat, shade, light] }: Props) {
  const inner = { ...patch, rx: patch.rx - 2, ry: patch.ry - 2, seed: patch.seed + 1 };
  const hairs = { ...inner, count: patch.count * 3, length: patch.length * 1.1 };
  return (
    <>
      <path d={shaggy({ ...patch, length: patch.length * 1.25 })} fill={under} />
      <path d={shaggy(inner)} fill={coat} />
      <g fill="none" strokeWidth=".8" strokeLinecap="round">
        <path d={strands({ ...hairs, seed: patch.seed + 2 })} stroke={shade} opacity=".55" />
        <path d={strands({ ...hairs, seed: patch.seed + 3 })} stroke={light} opacity=".6" />
      </g>
    </>
  );
}
