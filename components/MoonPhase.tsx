/**
 * Renders the moon at a given illuminated fraction using an accurate
 * terminator (two arcs: the bright limb + the elliptical shadow line).
 */
import React from 'react';
import Svg, {
  Circle,
  Defs,
  Ellipse,
  Path,
  RadialGradient,
  Stop,
} from 'react-native-svg';

type Props = {
  size?: number;
  illumination: number; // 0..1
  waxing: boolean;
  glow?: boolean;
};

function litPath(cx: number, cy: number, r: number, illum: number, waxing: boolean): string {
  const gibbous = illum > 0.5;
  const rx = Math.max(0.0001, Math.abs(1 - 2 * illum)) * r;
  const limbSweep = waxing ? 1 : 0;
  // The terminator bulges toward the lit limb for a crescent and toward the dark
  // side for a gibbous — so its sweep matches (waxing === gibbous), not `!==`
  // (which inverted lit/dark and put the gold on the wrong side).
  const termSweep = waxing === gibbous ? 1 : 0;
  const top = `${cx},${cy - r}`;
  const bottom = `${cx},${cy + r}`;
  return [
    `M ${top}`,
    `A ${r},${r} 0 0,${limbSweep} ${bottom}`,
    `A ${rx},${r} 0 0,${termSweep} ${top}`,
    'Z',
  ].join(' ');
}

export function MoonPhase({ size = 120, illumination, waxing, glow = true }: Props) {
  const r = size * 0.42;
  const c = size / 2;
  const path = litPath(c, c, r, illumination, waxing);

  return (
    <Svg width={size} height={size}>
      <Defs>
        <RadialGradient id="moonLit" cx="38%" cy="34%" r="75%">
          <Stop offset="0%" stopColor="#FFF7E6" />
          <Stop offset="55%" stopColor="#F5C451" />
          <Stop offset="100%" stopColor="#C99227" />
        </RadialGradient>
        <RadialGradient id="moonGlow" cx="50%" cy="50%" r="50%">
          <Stop offset="0%" stopColor="#F5C451" stopOpacity={0.45} />
          <Stop offset="70%" stopColor="#F5C451" stopOpacity={0.08} />
          <Stop offset="100%" stopColor="#F5C451" stopOpacity={0} />
        </RadialGradient>
      </Defs>

      {glow && <Circle cx={c} cy={c} r={size * 0.5} fill="url(#moonGlow)" />}

      {/* Dark side of the moon */}
      <Circle cx={c} cy={c} r={r} fill="#1E1633" stroke="rgba(245,196,81,0.25)" strokeWidth={1} />

      {/* Illuminated portion */}
      <Path d={path} fill="url(#moonLit)" />

      {/* Soft craters for texture (only show where lit enough) */}
      {illumination > 0.25 && (
        <>
          <Ellipse cx={c - r * 0.15} cy={c - r * 0.2} rx={r * 0.13} ry={r * 0.1} fill="#00000018" />
          <Ellipse cx={c + r * 0.25} cy={c + r * 0.15} rx={r * 0.1} ry={r * 0.09} fill="#00000014" />
          <Ellipse cx={c + r * 0.05} cy={c + r * 0.4} rx={r * 0.08} ry={r * 0.07} fill="#00000014" />
        </>
      )}
    </Svg>
  );
}
