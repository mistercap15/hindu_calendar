/** North-Indian (diamond) style birth chart rendered with SVG. */
import React from 'react';
import { View } from 'react-native';
import Svg, { Line, Polygon, Rect, Text as SvgText } from 'react-native-svg';
import { colors } from '../constants/theme';
import { GrahaName } from '../lib/grahas';
import { grahasByHouse, Kundli } from '../lib/kundli';

const ABBR: Record<GrahaName, string> = {
  Sun: 'Su', Moon: 'Mo', Mars: 'Ma', Mercury: 'Me', Jupiter: 'Ju', Venus: 'Ve', Saturn: 'Sa', Rahu: 'Ra', Ketu: 'Ke',
};

// Conventional label centroids per house (fractions of the square).
const HOUSE_POS: Record<number, [number, number]> = {
  1: [0.5, 0.25], 2: [0.25, 0.1], 3: [0.1, 0.25], 4: [0.25, 0.5],
  5: [0.1, 0.75], 6: [0.25, 0.9], 7: [0.5, 0.75], 8: [0.75, 0.9],
  9: [0.9, 0.75], 10: [0.75, 0.5], 11: [0.9, 0.25], 12: [0.75, 0.1],
};

export function KundliChart({ kundli, size = 300 }: { kundli: Kundli; size?: number }) {
  const S = size;
  const m = S / 2;
  const byHouse = grahasByHouse(kundli);
  const retro = new Set(kundli.grahas.filter((g) => g.retrograde).map((g) => g.name));

  return (
    <View>
      <Svg width={S} height={S}>
        <Rect x={1} y={1} width={S - 2} height={S - 2} fill="rgba(255,255,255,0.03)" stroke="rgba(245,196,81,0.45)" strokeWidth={1.5} />
        {/* diagonals */}
        <Line x1={1} y1={1} x2={S - 1} y2={S - 1} stroke="rgba(245,196,81,0.30)" strokeWidth={1} />
        <Line x1={S - 1} y1={1} x2={1} y2={S - 1} stroke="rgba(245,196,81,0.30)" strokeWidth={1} />
        {/* inner diamond */}
        <Polygon
          points={`${m},1 ${S - 1},${m} ${m},${S - 1} 1,${m}`}
          fill="none"
          stroke="rgba(245,196,81,0.45)"
          strokeWidth={1.5}
        />

        {Object.entries(HOUSE_POS).map(([hStr, [fx, fy]]) => {
          const h = Number(hStr);
          const rashiNum = ((kundli.lagnaRashi + h - 1) % 12) + 1;
          const planets = byHouse[h];
          const cx = fx * S;
          const cy = fy * S;
          return (
            <React.Fragment key={h}>
              <SvgText x={cx} y={cy - (planets.length ? 14 : 0)} fill={colors.textMuted} fontSize={10} fontWeight="700" textAnchor="middle">
                {rashiNum}
              </SvgText>
              {planets.map((p, idx) => {
                const perRow = 3;
                const row = Math.floor(idx / perRow);
                const col = idx % perRow;
                const offset = (Math.min(planets.length - row * perRow, perRow) - 1) / 2;
                return (
                  <SvgText
                    key={p}
                    x={cx + (col - offset) * 22}
                    y={cy + 4 + row * 15}
                    fill={p === 'Sun' ? '#FF7A1A' : p === 'Moon' ? '#CFE3FF' : colors.accent}
                    fontSize={12}
                    fontWeight="700"
                    textAnchor="middle"
                  >
                    {ABBR[p]}
                    {retro.has(p) ? '↺' : ''}
                  </SvgText>
                );
              })}
            </React.Fragment>
          );
        })}
      </Svg>
    </View>
  );
}
