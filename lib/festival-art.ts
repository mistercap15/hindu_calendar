/**
 * Custom festival vector artwork — hand-drawn SVG in the app's gold/cosmic
 * palette, rendered via react-native-svg's SvgXml. Each `ART` entry is the inner
 * markup on a 0 0 240 240 canvas; `festivalArtXml` wraps it with the shared
 * gradient defs and suffixes every gradient id with a per-instance token so
 * multiple icons on screen never share (and clobber) an id.
 *
 * The exact same markup was rendered to PNG and reviewed before shipping, so
 * what the app draws matches the approved pilot.
 */
const DEFS = `
<defs>
  <linearGradient id="gold" x1="0" y1="0" x2="0.35" y2="1">
    <stop offset="0" stop-color="#FFF3CC"/><stop offset="0.5" stop-color="#F5C451"/><stop offset="1" stop-color="#D9952A"/>
  </linearGradient>
  <linearGradient id="saffron" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#FF9A3D"/><stop offset="1" stop-color="#E85D04"/>
  </linearGradient>
  <linearGradient id="flame" x1="0" y1="1" x2="0" y2="0">
    <stop offset="0" stop-color="#FF6A00"/><stop offset="0.55" stop-color="#FFC24D"/><stop offset="1" stop-color="#FFF6D8"/>
  </linearGradient>
  <linearGradient id="green" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#7BD07A"/><stop offset="1" stop-color="#3E8E41"/>
  </linearGradient>
  <linearGradient id="teal" x1="0" y1="0" x2="1" y2="1">
    <stop offset="0" stop-color="#3FD0C9"/><stop offset="1" stop-color="#1E5E8E"/>
  </linearGradient>
  <linearGradient id="red" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#F0565B"/><stop offset="1" stop-color="#A31515"/>
  </linearGradient>
  <linearGradient id="cream" x1="0" y1="0" x2="0.4" y2="1">
    <stop offset="0" stop-color="#FFFDF5"/><stop offset="1" stop-color="#E8D9B0"/>
  </linearGradient>
  <radialGradient id="glow" cx="0.5" cy="0.5" r="0.5">
    <stop offset="0" stop-color="#FFB627" stop-opacity="0.5"/><stop offset="1" stop-color="#FFB627" stop-opacity="0"/>
  </radialGradient>
</defs>`;

const GRAD_IDS = ['gold', 'saffron', 'flame', 'green', 'teal', 'red', 'cream', 'glow'];

export const ART: Record<string, string> = {
  diya: `
    <circle cx="120" cy="104" r="66" fill="url(#glow)"/>
    <path d="M120 150 C94 120 104 88 120 66 C136 88 146 120 120 150 Z" fill="url(#flame)"/>
    <path d="M120 146 C108 126 112 104 120 88 C128 104 132 126 120 146 Z" fill="#FFF6D8"/>
    <rect x="116.5" y="146" width="7" height="14" rx="3.5" fill="#6E4415"/>
    <path d="M44 156 C52 206 188 206 196 156 C198 186 168 198 120 198 C72 198 42 186 44 156 Z" fill="url(#gold)"/>
    <path d="M52 160 C82 180 158 180 188 160" fill="none" stroke="#FFF6D8" stroke-width="3" opacity="0.55"/>`,
  ganesha: `
    <circle cx="120" cy="120" r="82" fill="url(#glow)"/>
    <path d="M64 96 C34 92 30 140 58 152 C74 158 86 140 84 120 Z" fill="url(#saffron)"/>
    <path d="M176 96 C206 92 210 140 182 152 C166 158 154 140 156 120 Z" fill="url(#saffron)"/>
    <path d="M120 64 C160 64 174 96 172 126 C170 158 150 180 120 180 C90 180 70 158 68 126 C66 96 80 64 120 64 Z" fill="url(#saffron)"/>
    <path d="M92 68 L104 32 L120 56 L136 32 L148 68 Z" fill="url(#gold)"/>
    <circle cx="120" cy="42" r="6.5" fill="#FFF6D8"/>
    <path d="M120 84 L120 110 M111 90 L111 108 M129 90 L129 108" stroke="url(#gold)" stroke-width="4" stroke-linecap="round"/>
    <ellipse cx="99" cy="120" rx="10" ry="7" fill="#3A1E08"/>
    <ellipse cx="141" cy="120" rx="10" ry="7" fill="#3A1E08"/>
    <path d="M120 130 C120 158 126 182 150 186 C172 189 182 170 170 156" fill="none" stroke="url(#saffron)" stroke-width="24" stroke-linecap="round"/>
    <circle cx="169" cy="160" r="9" fill="url(#gold)"/>
    <path d="M102 152 L93 172" stroke="#FFF6D8" stroke-width="9" stroke-linecap="round"/>
    <path d="M138 152 L146 170" stroke="#FFF6D8" stroke-width="9" stroke-linecap="round"/>`,
  chariot: `
    <circle cx="120" cy="112" r="88" fill="url(#glow)"/>
    <line x1="120" y1="18" x2="120" y2="44" stroke="url(#gold)" stroke-width="4"/>
    <path d="M120 20 L148 28 L120 36 Z" fill="url(#saffron)"/>
    <circle cx="120" cy="48" r="8" fill="url(#gold)"/>
    <path d="M120 56 C152 64 166 110 162 140 L78 140 C74 110 88 64 120 56 Z" fill="url(#saffron)"/>
    <path d="M92 86 H148" stroke="url(#gold)" stroke-width="3" opacity="0.85"/>
    <path d="M83 112 H157" stroke="url(#gold)" stroke-width="3" opacity="0.85"/>
    <path d="M78 140 q10.5 12 21 0 q10.5 12 21 0 q10.5 12 21 0 q10.5 12 21 0" fill="none" stroke="url(#gold)" stroke-width="5"/>
    <circle cx="120" cy="118" r="26" fill="#160B30"/>
    <circle cx="110" cy="116" r="7.5" fill="#FFF6D8"/><circle cx="110" cy="116" r="3.2" fill="#160B30"/>
    <circle cx="130" cy="116" r="7.5" fill="#FFF6D8"/><circle cx="130" cy="116" r="3.2" fill="#160B30"/>
    <path d="M111 131 q9 7 18 0" fill="none" stroke="#F5C451" stroke-width="3" stroke-linecap="round"/>
    <rect x="58" y="150" width="124" height="16" rx="5" fill="url(#gold)"/>
    <g><circle cx="86" cy="186" r="22" fill="none" stroke="url(#gold)" stroke-width="7"/><circle cx="86" cy="186" r="5" fill="url(#gold)"/><path d="M86 167 V205 M67 186 H105 M72 172 L100 200 M100 172 L72 200" stroke="url(#gold)" stroke-width="3"/></g>
    <g><circle cx="154" cy="186" r="22" fill="none" stroke="url(#gold)" stroke-width="7"/><circle cx="154" cy="186" r="5" fill="url(#gold)"/><path d="M154 167 V205 M135 186 H173 M140 172 L168 200 M168 172 L140 200" stroke="url(#gold)" stroke-width="3"/></g>`,
  krishna: `
    <circle cx="120" cy="120" r="80" fill="url(#glow)"/>
    <path d="M150 175 C150 130 158 92 172 58" fill="none" stroke="url(#green)" stroke-width="5" stroke-linecap="round"/>
    <ellipse cx="176" cy="52" rx="20" ry="26" fill="url(#green)"/>
    <ellipse cx="176" cy="54" rx="13" ry="17" fill="url(#teal)"/>
    <ellipse cx="176" cy="58" rx="7" ry="10" fill="#2A1560"/>
    <ellipse cx="176" cy="60" rx="3.5" ry="5" fill="#F5C451"/>
    <g transform="rotate(-26 120 138)">
      <rect x="36" y="130" width="168" height="16" rx="8" fill="url(#gold)"/>
      <circle cx="176" cy="138" r="6" fill="#2A1560"/>
      <circle cx="86" cy="138" r="3.6" fill="#7A4A12"/><circle cx="104" cy="138" r="3.6" fill="#7A4A12"/>
      <circle cx="122" cy="138" r="3.6" fill="#7A4A12"/><circle cx="140" cy="138" r="3.6" fill="#7A4A12"/>
    </g>`,
  trishul: `
    <circle cx="120" cy="112" r="80" fill="url(#glow)"/>
    <rect x="115" y="70" width="10" height="140" rx="5" fill="url(#gold)"/>
    <path d="M120 74 L120 20" stroke="url(#gold)" stroke-width="10" stroke-linecap="round"/>
    <path d="M120 20 C124 30 128 34 134 36" stroke="url(#gold)" stroke-width="9" stroke-linecap="round" fill="none"/>
    <path d="M120 20 C116 30 112 34 106 36" stroke="url(#gold)" stroke-width="9" stroke-linecap="round" fill="none"/>
    <path d="M88 66 C88 40 152 40 152 66" fill="none" stroke="url(#gold)" stroke-width="10"/>
    <path d="M88 66 L86 44" stroke="url(#gold)" stroke-width="9" stroke-linecap="round"/>
    <path d="M152 66 L154 44" stroke="url(#gold)" stroke-width="9" stroke-linecap="round"/>
    <path d="M100 118 L140 138 L140 118 L100 138 Z" fill="url(#saffron)"/>
    <rect x="116" y="122" width="8" height="12" fill="url(#gold)"/>`,
  durga: `
    <circle cx="120" cy="118" r="84" fill="url(#glow)"/>
    <path d="M78 76 L92 34 L106 60 L120 26 L134 60 L148 34 L162 76 Z" fill="url(#gold)"/>
    <circle cx="120" cy="40" r="6" fill="url(#red)"/>
    <path d="M120 68 C150 68 160 96 158 122 C156 152 140 176 120 176 C100 176 84 152 82 122 C80 96 90 68 120 68 Z" fill="url(#cream)"/>
    <path d="M82 108 C70 130 74 160 88 172 L92 120 Z" fill="#241033"/>
    <path d="M158 108 C170 130 166 160 152 172 L148 120 Z" fill="#241033"/>
    <path d="M120 90 L113 104 L127 104 Z" fill="url(#red)"/>
    <path d="M86 122 Q102 110 118 122 Q102 130 86 122 Z" fill="#FFFDF5"/>
    <path d="M154 122 Q138 110 122 122 Q138 130 154 122 Z" fill="#FFFDF5"/>
    <circle cx="102" cy="121" r="5.5" fill="#2A1033"/>
    <circle cx="138" cy="121" r="5.5" fill="#2A1033"/>
    <path d="M84 121 Q101 107 120 120" fill="none" stroke="#2A1033" stroke-width="2.6" stroke-linecap="round"/>
    <path d="M156 121 Q139 107 120 120" fill="none" stroke="#2A1033" stroke-width="2.6" stroke-linecap="round"/>
    <path d="M80 120 l-8 -3 M160 120 l8 -3" stroke="#2A1033" stroke-width="2.6" stroke-linecap="round"/>
    <path d="M110 150 q10 7 20 0" fill="none" stroke="url(#red)" stroke-width="4" stroke-linecap="round"/>`,
  bow: `
    <circle cx="120" cy="112" r="80" fill="url(#glow)"/>
    <path d="M150 32 C96 78 96 148 150 194" fill="none" stroke="url(#gold)" stroke-width="10" stroke-linecap="round"/>
    <line x1="150" y1="32" x2="150" y2="194" stroke="#FFF6D8" stroke-width="3"/>
    <line x1="72" y1="113" x2="176" y2="113" stroke="url(#gold)" stroke-width="6" stroke-linecap="round"/>
    <path d="M188 113 L168 104 L168 122 Z" fill="url(#gold)"/>
    <path d="M72 113 L86 104 L84 113 Z" fill="url(#saffron)"/>
    <path d="M72 113 L86 122 L84 113 Z" fill="url(#saffron)"/>`,
  gada: `
    <circle cx="120" cy="96" r="72" fill="url(#glow)"/>
    <rect x="113" y="120" width="14" height="92" rx="7" fill="url(#gold)"/>
    <rect x="108" y="188" width="24" height="8" rx="4" fill="url(#saffron)"/>
    <circle cx="120" cy="80" r="44" fill="url(#gold)"/>
    <circle cx="120" cy="80" r="44" fill="none" stroke="#D9952A" stroke-width="2"/>
    <g stroke="#B87A1E" stroke-width="3" opacity="0.7"><path d="M120 36 V124 M76 80 H164 M89 49 L151 111 M151 49 L89 111"/></g>
    <circle cx="120" cy="80" r="12" fill="url(#saffron)"/>
    <path d="M120 30 l6 10 -12 0 Z" fill="url(#gold)"/>`,
  surya: `
    <circle cx="120" cy="116" r="92" fill="url(#glow)"/>
    <g stroke="url(#gold)" stroke-width="7" stroke-linecap="round"><path d="M120 22 V44 M120 188 V210 M26 116 H48 M192 116 H214 M53 49 L69 65 M171 163 L187 179 M187 53 L171 69 M69 163 L53 179"/></g>
    <circle cx="120" cy="116" r="52" fill="url(#gold)"/>
    <circle cx="120" cy="116" r="52" fill="none" stroke="#E8B84B" stroke-width="2"/>
    <circle cx="104" cy="108" r="5" fill="#7A4A12"/><circle cx="136" cy="108" r="5" fill="#7A4A12"/>
    <path d="M104 132 q16 14 32 0" fill="none" stroke="#7A4A12" stroke-width="4" stroke-linecap="round"/>`,
  veena: `
    <circle cx="120" cy="120" r="82" fill="url(#glow)"/>
    <g transform="rotate(-32 120 120)">
      <circle cx="86" cy="168" r="34" fill="url(#gold)"/>
      <circle cx="86" cy="168" r="34" fill="none" stroke="#D9952A" stroke-width="2"/>
      <circle cx="86" cy="168" r="12" fill="#2A1560"/>
      <rect x="98" y="52" width="18" height="120" rx="9" fill="url(#saffron)"/>
      <circle cx="107" cy="52" r="16" fill="url(#gold)"/>
      <g stroke="#FFF6D8" stroke-width="1.6" opacity="0.8"><path d="M103 60 V168 M107 60 V168 M111 60 V168"/></g>
      <g stroke="#D9952A" stroke-width="2"><path d="M100 82 H116 M100 100 H116 M100 118 H116 M100 136 H116"/></g>
    </g>`,
  om: `
    <circle cx="120" cy="120" r="80" fill="url(#glow)"/>
    <circle cx="120" cy="120" r="70" fill="none" stroke="url(#gold)" stroke-width="3" opacity="0.35"/>
    <text x="120" y="170" font-family="'Noto Sans','Arial',sans-serif" font-weight="bold" font-size="140" fill="url(#gold)" text-anchor="middle">ॐ</text>`,
  book: `
    <circle cx="120" cy="120" r="80" fill="url(#glow)"/>
    <path d="M120 74 C104 62 76 60 54 66 L54 172 C76 166 104 168 120 180 Z" fill="url(#gold)"/>
    <path d="M120 74 C136 62 164 60 186 66 L186 172 C164 166 136 168 120 180 Z" fill="url(#saffron)"/>
    <line x1="120" y1="74" x2="120" y2="180" stroke="#8A5A16" stroke-width="4"/>
    <g stroke="#FFF6D8" stroke-width="2.4" opacity="0.75"><path d="M66 88 H108 M66 104 H108 M66 120 H108 M66 136 H104"/></g>
    <g stroke="#FFF6D8" stroke-width="2.4" opacity="0.6"><path d="M132 88 H174 M132 104 H174 M132 120 H174 M136 136 H174"/></g>
    <text x="120" y="56" font-size="26" fill="url(#gold)" text-anchor="middle" font-family="serif">ॐ</text>`,
  moon: `
    <circle cx="120" cy="116" r="86" fill="url(#glow)"/>
    <circle cx="120" cy="116" r="60" fill="url(#cream)"/>
    <circle cx="102" cy="100" r="10" fill="#DFCF9E" opacity="0.7"/>
    <circle cx="140" cy="120" r="14" fill="#DFCF9E" opacity="0.6"/>
    <circle cx="112" cy="140" r="7" fill="#DFCF9E" opacity="0.6"/>
    <circle cx="150" cy="146" r="6" fill="#F5C451" opacity="0.9"/>
    <circle cx="70" cy="72" r="4" fill="#F5C451" opacity="0.9"/>
    <circle cx="182" cy="90" r="3.4" fill="#F5C451" opacity="0.9"/>`,
  snake: `
    <circle cx="120" cy="116" r="80" fill="url(#glow)"/>
    <path d="M120 200 C80 190 78 150 108 140 C138 132 138 108 120 104" fill="none" stroke="url(#green)" stroke-width="16" stroke-linecap="round"/>
    <path d="M120 104 C104 96 100 66 120 50 C140 66 136 96 120 104 Z" fill="url(#green)"/>
    <ellipse cx="120" cy="66" rx="18" ry="22" fill="url(#green)"/>
    <circle cx="112" cy="62" r="4" fill="#160B30"/><circle cx="128" cy="62" r="4" fill="#160B30"/>
    <path d="M120 84 L120 96 M116 90 L120 96 L124 90" stroke="#E5484D" stroke-width="2.5" fill="none" stroke-linecap="round"/>
    <circle cx="120" cy="40" r="5" fill="url(#gold)"/>`,
  rakhi: `
    <circle cx="120" cy="104" r="72" fill="url(#glow)"/>
    <path d="M96 150 C70 176 60 196 66 210 M144 150 C170 176 180 196 174 210" fill="none" stroke="url(#saffron)" stroke-width="8" stroke-linecap="round"/>
    <circle cx="166.0" cy="104.0" r="15" fill="url(#saffron)"/>
    <circle cx="157.2" cy="131.0" r="15" fill="url(#saffron)"/>
    <circle cx="134.2" cy="147.7" r="15" fill="url(#saffron)"/>
    <circle cx="105.8" cy="147.7" r="15" fill="url(#saffron)"/>
    <circle cx="82.8" cy="131.0" r="15" fill="url(#saffron)"/>
    <circle cx="74.0" cy="104.0" r="15" fill="url(#saffron)"/>
    <circle cx="82.8" cy="77.0" r="15" fill="url(#saffron)"/>
    <circle cx="105.8" cy="60.3" r="15" fill="url(#saffron)"/>
    <circle cx="134.2" cy="60.3" r="15" fill="url(#saffron)"/>
    <circle cx="157.2" cy="77.0" r="15" fill="url(#saffron)"/>
    <circle cx="120" cy="104" r="42" fill="url(#gold)"/>
    <circle cx="120" cy="104" r="42" fill="none" stroke="#D9952A" stroke-width="2"/>
    <circle cx="120" cy="104" r="16" fill="url(#red)"/>
    <circle cx="120" cy="104" r="6" fill="#FFF6D8"/>`,
  bonfire: `
    <circle cx="120" cy="110" r="82" fill="url(#glow)"/>
    <path d="M120 176 C86 150 96 112 116 84 C114 104 128 110 130 92 C150 112 156 150 120 176 Z" fill="url(#flame)"/>
    <path d="M120 172 C100 154 106 128 120 108 C122 128 138 132 130 150 C136 158 132 168 120 172 Z" fill="#FFF6D8" opacity="0.85"/>
    <g stroke="url(#gold)" stroke-width="12" stroke-linecap="round"><path d="M74 190 L166 190"/><path d="M84 202 L156 202"/><path d="M92 184 L150 208 M148 184 L90 208" stroke-width="9"/></g>`,
  kalash: `
    <circle cx="120" cy="120" r="80" fill="url(#glow)"/>
    <g fill="url(#green)">
      <path d="M120 96 C96 92 78 74 76 52 C100 56 116 74 120 96 Z"/>
      <path d="M120 96 C144 92 162 74 164 52 C140 56 124 74 120 96 Z"/>
      <path d="M120 92 C112 70 116 50 120 40 C124 50 128 70 120 92 Z"/>
    </g>
    <circle cx="120" cy="52" r="17" fill="url(#saffron)"/>
    <path d="M84 104 C84 98 156 98 156 104 L150 112 C150 112 90 112 90 112 Z" fill="url(#gold)"/>
    <path d="M88 112 C74 140 78 186 120 190 C162 186 166 140 152 112 Z" fill="url(#gold)"/>
    <path d="M88 112 C74 140 78 186 120 190 C162 186 166 140 152 112 Z" fill="none" stroke="#D9952A" stroke-width="2"/>
    <path d="M92 150 C110 160 130 160 148 150" fill="none" stroke="url(#red)" stroke-width="5"/>
    <path d="M96 138 h48" stroke="#FFF6D8" stroke-width="3" opacity="0.6"/>`,
  lotus: `
    <circle cx="120" cy="120" r="80" fill="url(#glow)"/>
    <g fill="url(#saffron)" opacity="0.9">
      <path d="M120 160 C96 150 82 120 92 92 C112 108 124 132 120 160 Z"/>
      <path d="M120 160 C144 150 158 120 148 92 C128 108 116 132 120 160 Z"/>
    </g>
    <path d="M120 164 C104 150 96 118 120 84 C144 118 136 150 120 164 Z" fill="url(#gold)"/>
    <g fill="url(#gold)" opacity="0.95">
      <path d="M120 162 C88 158 60 138 56 112 C92 116 116 134 120 162 Z"/>
      <path d="M120 162 C152 158 180 138 184 112 C148 116 124 134 120 162 Z"/>
    </g>
    <path d="M120 166 C112 154 108 132 120 110 C132 132 128 154 120 166 Z" fill="#FFF6D8"/>
    <path d="M64 176 C96 168 144 168 176 176" fill="none" stroke="url(#teal)" stroke-width="5" opacity="0.6"/>`,
  wheel: `
    <circle cx="120" cy="116" r="84" fill="url(#glow)"/>
    <circle cx="120" cy="116" r="64" fill="none" stroke="url(#gold)" stroke-width="9"/>
    <circle cx="120" cy="116" r="50" fill="none" stroke="url(#gold)" stroke-width="3" opacity="0.7"/>
    <circle cx="120" cy="116" r="14" fill="url(#gold)"/>
    <g stroke="url(#gold)" stroke-width="6" stroke-linecap="round">
      <line x1="136.0" y1="116.0" x2="182.0" y2="116.0"/>
      <line x1="131.3" y1="127.3" x2="163.8" y2="159.8"/>
      <line x1="120.0" y1="132.0" x2="120.0" y2="178.0"/>
      <line x1="108.7" y1="127.3" x2="76.2" y2="159.8"/>
      <line x1="104.0" y1="116.0" x2="58.0" y2="116.0"/>
      <line x1="108.7" y1="104.7" x2="76.2" y2="72.2"/>
      <line x1="120.0" y1="100.0" x2="120.0" y2="54.0"/>
      <line x1="131.3" y1="104.7" x2="163.8" y2="72.2"/>
    </g>`,
  mountain: `
    <circle cx="120" cy="104" r="82" fill="url(#glow)"/>
    <path d="M40 150 C64 96 92 66 120 64 C148 66 176 96 200 150 Z" fill="url(#saffron)"/>
    <path d="M40 150 C64 96 92 66 120 64 C132 90 132 120 120 150 Z" fill="#E85D04" opacity="0.35"/>
    <g fill="url(#green)"><circle cx="88" cy="120" r="10"/><circle cx="120" cy="104" r="12"/><circle cx="150" cy="122" r="10"/></g>
    <path d="M40 150 H200" stroke="url(#gold)" stroke-width="5"/>
    <rect x="114" y="150" width="12" height="40" rx="6" fill="url(#gold)"/>
    <path d="M98 196 C104 184 136 184 142 196 C138 204 102 204 98 196 Z" fill="url(#gold)"/>`,
};

/** Which motif to draw for each festival id. Unmapped ids fall back to emoji. */
export const FESTIVAL_ART: Record<string, string> = {
  diwali: 'diya',
  dhanteras: 'diya',
  'kartik-purnima': 'diya',
  'ganesh-chaturthi': 'ganesha',
  sankashti: 'ganesha',
  'rath-yatra': 'chariot',
  janmashtami: 'krishna',
  govardhan: 'mountain',
  'maha-shivaratri': 'trishul',
  pradosh: 'trishul',
  'masik-shivaratri': 'trishul',
  'hartalika-teej': 'trishul',
  navaratri: 'durga',
  'durga-ashtami': 'durga',
  ramnavami: 'bow',
  dussehra: 'bow',
  'hanuman-jayanti': 'gada',
  chhath: 'surya',
  'makar-sankranti': 'surya',
  'ganga-dussehra': 'surya',
  'vasant-panchami': 'veena',
  ekadashi: 'om',
  ugadi: 'om',
  'guru-purnima': 'book',
  'gita-jayanti': 'book',
  'sharad-purnima': 'moon',
  'karva-chauth': 'moon',
  'nag-panchami': 'snake',
  'raksha-bandhan': 'rakhi',
  holika: 'bonfire',
  'akshaya-tritiya': 'kalash',
  'tulsi-vivah': 'lotus',
  'hariyali-teej': 'lotus',
  mahalaya: 'lotus',
  'buddha-purnima': 'wheel',
};

export function artNameForFestival(id: string): string | undefined {
  return FESTIVAL_ART[id];
}

/** Festival-specific greeting for the shareable card. Falls back to the name. */
export const FESTIVAL_GREETING: Record<string, { hi: string; en: string }> = {
  diwali: { hi: 'शुभ दीपावली', en: 'Happy Diwali' },
  dhanteras: { hi: 'शुभ धनतेरस', en: 'Happy Dhanteras' },
  holika: { hi: 'शुभ होली', en: 'Happy Holi' },
  'ganesh-chaturthi': { hi: 'गणपति बप्पा मोरया', en: 'Happy Ganesh Chaturthi' },
  navaratri: { hi: 'शुभ नवरात्रि', en: 'Happy Navaratri' },
  'durga-ashtami': { hi: 'शुभ दुर्गा अष्टमी', en: 'Happy Durga Ashtami' },
  dussehra: { hi: 'शुभ विजयादशमी', en: 'Happy Dussehra' },
  janmashtami: { hi: 'जय श्री कृष्ण', en: 'Happy Janmashtami' },
  ramnavami: { hi: 'जय श्री राम', en: 'Happy Ram Navami' },
  'hanuman-jayanti': { hi: 'जय हनुमान', en: 'Happy Hanuman Jayanti' },
  'maha-shivaratri': { hi: 'हर हर महादेव', en: 'Happy Maha Shivaratri' },
  'raksha-bandhan': { hi: 'शुभ रक्षाबंधन', en: 'Happy Raksha Bandhan' },
  'rath-yatra': { hi: 'जय जगन्नाथ', en: 'Jai Jagannath' },
  'makar-sankranti': { hi: 'शुभ मकर संक्रांति', en: 'Happy Makar Sankranti' },
  ugadi: { hi: 'शुभ उगादि', en: 'Happy Ugadi' },
  chhath: { hi: 'शुभ छठ पूजा', en: 'Happy Chhath Puja' },
  'vasant-panchami': { hi: 'शुभ वसंत पंचमी', en: 'Happy Vasant Panchami' },
  'guru-purnima': { hi: 'शुभ गुरु पूर्णिमा', en: 'Happy Guru Purnima' },
  'kartik-purnima': { hi: 'शुभ कार्तिक पूर्णिमा', en: 'Happy Kartik Purnima' },
  govardhan: { hi: 'शुभ गोवर्धन पूजा', en: 'Happy Govardhan Puja' },
  'bhai-dooj': { hi: 'शुभ भाई दूज', en: 'Happy Bhai Dooj' },
  ekadashi: { hi: 'शुभ एकादशी', en: 'Blessed Ekadashi' },
  'nag-panchami': { hi: 'शुभ नाग पंचमी', en: 'Happy Nag Panchami' },
  'akshaya-tritiya': { hi: 'शुभ अक्षय तृतीया', en: 'Happy Akshaya Tritiya' },
  'buddha-purnima': { hi: 'शुभ बुद्ध पूर्णिमा', en: 'Happy Buddha Purnima' },
};

export function greetingForFestival(id: string, name: string): { hi?: string; en: string } {
  return FESTIVAL_GREETING[id] ?? { en: `Happy ${name}` };
}

/** Build a standalone SVG string for a motif, with gradient ids namespaced by
 *  `uid` so two icons on screen can't clash. */
export function festivalArtXml(name: string, uid: string): string | null {
  const inner = ART[name];
  if (!inner) return null;
  const tag = String(uid).replace(/[^a-zA-Z0-9]/g, '') || 'x';
  let xml = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 240">${DEFS}${inner}</svg>`;
  for (const g of GRAD_IDS) {
    xml = xml.split(`id="${g}"`).join(`id="${g}_${tag}"`).split(`url(#${g})`).join(`url(#${g}_${tag})`);
  }
  return xml;
}
