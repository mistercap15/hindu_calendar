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
import { PACK } from './festival-pack';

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
    <circle cx="120" cy="120" r="86" fill="url(#glow)"/>
    <path d="M70 122 C66 84 90 58 120 58 C150 58 174 84 170 122 C176 150 168 178 150 188 L90 188 C72 178 64 150 70 122 Z" fill="#2A1240"/>
    <path d="M76 80 C92 42 148 42 164 80 C148 68 92 68 76 80 Z" fill="url(#gold)"/>
    <path d="M84 62 L96 30 L108 54 L120 24 L132 54 L144 30 L156 62 Z" fill="url(#gold)"/>
    <circle cx="120" cy="34" r="6" fill="url(#red)"/>
    <circle cx="98" cy="50" r="3.4" fill="url(#red)"/><circle cx="142" cy="50" r="3.4" fill="url(#red)"/>
    <path d="M120 78 C146 78 156 102 154 126 C152 152 138 174 120 174 C102 174 88 152 86 126 C84 102 94 78 120 78 Z" fill="url(#cream)"/>
    <ellipse cx="120" cy="100" rx="4" ry="7" fill="url(#red)"/>
    <path d="M97 114 Q107 108 117 113" stroke="#6A4A2A" stroke-width="2.4" fill="none" stroke-linecap="round"/>
    <path d="M123 113 Q133 108 143 114" stroke="#6A4A2A" stroke-width="2.4" fill="none" stroke-linecap="round"/>
    <path d="M98 126 Q109 117 121 125 Q109 132 98 126 Z" fill="#FFFDF5"/>
    <path d="M142 126 Q131 117 119 125 Q131 132 142 126 Z" fill="#FFFDF5"/>
    <circle cx="109" cy="125" r="5" fill="#3A1E33"/><circle cx="131" cy="125" r="5" fill="#3A1E33"/>
    <path d="M96 125 Q109 115 122 124" stroke="#2A1033" stroke-width="2.3" fill="none" stroke-linecap="round"/>
    <path d="M144 125 Q131 115 118 124" stroke="#2A1033" stroke-width="2.3" fill="none" stroke-linecap="round"/>
    <path d="M120 130 L117 143 Q120 146 123 143" stroke="#C9A86A" stroke-width="2" fill="none"/>
    <circle cx="131" cy="146" r="5" fill="none" stroke="url(#gold)" stroke-width="2.4"/>
    <path d="M110 157 Q120 163 130 157 Q120 153 110 157 Z" fill="url(#red)"/>
    <circle cx="86" cy="142" r="5" fill="url(#gold)"/><circle cx="154" cy="142" r="5" fill="url(#gold)"/>`,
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
  shankha: `
    <circle cx="120" cy="120" r="84" fill="url(#glow)"/>
    <path d="M 124.5 96.8 L 124.7 96.6 L 124.9 96.3 L 125.1 96.1 L 125.3 95.9 L 125.5 95.7 L 125.7 95.4 L 126.0 95.2 L 126.3 95.1 L 126.5 94.9 L 126.8 94.7 L 127.2 94.6 L 127.5 94.5 L 127.8 94.3 L 128.2 94.3 L 128.5 94.2 L 128.9 94.1 L 129.3 94.1 L 129.7 94.1 L 130.1 94.1 L 130.4 94.2 L 130.8 94.3 L 131.2 94.4 L 131.6 94.5 L 132.0 94.6 L 132.4 94.8 L 132.8 95.0 L 133.2 95.3 L 133.5 95.5 L 133.9 95.8 L 134.2 96.1 L 134.6 96.4 L 134.9 96.8 L 135.2 97.2 L 135.4 97.6 L 135.7 98.0 L 135.9 98.5 L 136.1 99.0 L 136.3 99.4 L 136.4 100.0 L 136.5 100.5 L 136.6 101.0 L 136.7 101.6 L 136.7 102.1 L 136.7 102.7 L 136.6 103.3 L 136.5 103.8 L 136.4 104.4 L 136.2 105.0 L 136.0 105.6 L 135.7 106.1 L 135.5 106.7 L 135.1 107.2 L 134.8 107.8 L 134.4 108.3 L 133.9 108.8 L 133.5 109.3 L 133.0 109.7 L 132.4 110.2 L 131.8 110.6 L 131.2 110.9 L 130.6 111.2 L 129.9 111.5 L 129.2 111.8 L 128.5 112.0 L 127.8 112.2 L 127.0 112.3 L 126.2 112.4 L 125.4 112.4 L 124.6 112.4 L 123.8 112.3 L 123.0 112.2 L 122.2 112.1 L 121.4 111.8 L 120.5 111.6 L 119.7 111.2 L 118.9 110.8 L 118.2 110.4 L 117.4 109.9 L 116.7 109.4 L 116.0 108.8 L 115.3 108.1 L 114.6 107.4 L 114.0 106.7 L 113.5 105.9 L 112.9 105.0 L 112.5 104.1 L 112.0 103.2 L 111.7 102.3 L 111.3 101.3 L 111.1 100.3 L 110.9 99.2 L 110.7 98.1 L 110.7 97.0 L 110.7 95.9 L 110.7 94.8 L 110.9 93.7 L 111.1 92.6 L 111.4 91.4 L 111.7 90.3 L 112.1 89.2 L 112.6 88.1 L 113.2 87.0 L 113.9 85.9 L 114.6 84.9 L 115.4 83.9 L 116.3 83.0 L 117.2 82.1 L 118.2 81.2 L 119.3 80.4 L 120.4 79.7 L 121.6 79.0 L 122.8 78.4 L 124.1 77.8 L 125.4 77.3 L 126.8 76.9 L 128.2 76.6 L 129.7 76.4 L 131.2 76.3 L 132.7 76.2 L 134.2 76.3 L 135.7 76.4 L 137.3 76.7 L 138.8 77.0 L 140.4 77.4 L 141.9 78.0 L 143.4 78.6 L 144.9 79.4 L 146.3 80.2 L 147.8 81.1 L 149.1 82.2 L 150.5 83.3 L 151.7 84.5 L 152.9 85.9 L 154.0 87.3 L 155.1 88.7 L 156.1 90.3 L 156.9 92.0 L 157.7 93.7 L 158.4 95.5 L 159.0 97.3 L 159.5 99.2 L 159.9 101.2 L 160.1 103.1 L 160.2 105.2 L 160.2 107.2 L 160.1 109.3 L 159.8 111.4 L 159.4 113.5 L 158.9 115.6 L 158.3 117.6 L 157.5 119.7 L 156.5 121.7 L 155.5 123.7 L 154.3 125.6 L 152.9 127.5 L 151.5 129.3 L 149.9 131.1 L 148.2 132.7 L 146.3 134.3 L 144.4 135.8 L 142.3 137.2 L 140.2 138.4 L 137.9 139.6 L 135.5 140.6 L 133.1 141.4 L 130.6 142.2 L 128.0 142.7 L 125.3 143.1 L 122.6 143.4 L 119.9 143.5 L 117.1 143.4 L 114.3 143.2 L 111.5 142.7 L 108.7 142.1 L 105.9 141.4 L 103.1 140.4 L 100.3 139.2 L 97.6 137.9 L 95.0 136.4 L 92.4 134.7 L 89.9 132.8 L 87.5 130.8 L 85.1 128.6 L 83.0 126.2 L 80.9 123.6 L 78.9 121.0 L 77.2 118.1 L 75.5 115.1 L 74.1 112.0 L 72.8 108.8 L 71.7 105.5 L 70.8 102.0 L 70.1 98.5 L 69.7 94.9 L 69.4 91.2 L 69.4 87.5 L 69.6 83.7 L 70.0 79.9 L 70.7 76.1 L 71.6 72.3 L 72.8 68.6 L 74.2 64.8 L 75.8 61.1 L 77.7 57.5 L 79.8 54.0 L 82.2 50.5 L 84.8 47.2 L 87.7 44.0 L 90.8 40.9 L 94.1 38.0 L 97.6 35.3 L 101.3 32.8 L 105.2 30.4 L 109.3 28.3 L 113.6 26.5 L 118.0 24.8 L 122.6 23.5 L 127.3 22.4 L 132.1 21.5 L 137.0 21.0 L 133.1 54.8 L 130.3 55.3 L 127.6 56.0 L 124.9 56.8 L 122.4 57.8 L 119.9 58.9 L 117.6 60.1 L 115.4 61.5 L 113.3 63.0 L 111.3 64.5 L 109.5 66.2 L 107.8 67.9 L 106.2 69.7 L 104.8 71.6 L 103.5 73.5 L 102.4 75.5 L 101.4 77.5 L 100.5 79.5 L 99.8 81.6 L 99.2 83.6 L 98.8 85.7 L 98.4 87.7 L 98.2 89.7 L 98.2 91.7 L 98.2 93.6 L 98.4 95.6 L 98.7 97.4 L 99.1 99.2 L 99.6 101.0 L 100.2 102.7 L 100.9 104.3 L 101.7 105.9 L 102.5 107.4 L 103.4 108.7 L 104.4 110.1 L 105.5 111.3 L 106.6 112.4 L 107.8 113.5 L 109.0 114.5 L 110.2 115.3 L 111.5 116.1 L 112.7 116.8 L 114.1 117.4 L 115.4 117.9 L 116.7 118.3 L 118.0 118.6 L 119.3 118.9 L 120.6 119.0 L 121.9 119.1 L 123.2 119.1 L 124.4 119.0 L 125.7 118.9 L 126.8 118.7 L 128.0 118.4 L 129.1 118.0 L 130.2 117.6 L 131.2 117.1 L 132.1 116.6 L 133.1 116.0 L 133.9 115.4 L 134.7 114.7 L 135.5 114.0 L 136.2 113.3 L 136.8 112.6 L 137.4 111.8 L 137.9 111.0 L 138.4 110.2 L 138.8 109.3 L 139.2 108.5 L 139.5 107.7 L 139.7 106.8 L 139.9 106.0 L 140.0 105.1 L 140.1 104.3 L 140.1 103.5 L 140.1 102.7 L 140.0 101.9 L 139.9 101.2 L 139.7 100.4 L 139.5 99.7 L 139.2 99.0 L 139.0 98.4 L 138.6 97.7 L 138.3 97.1 L 137.9 96.6 L 137.5 96.0 L 137.1 95.6 L 136.6 95.1 L 136.2 94.7 L 135.7 94.3 L 135.2 93.9 L 134.7 93.6 L 134.2 93.3 L 133.6 93.1 L 133.1 92.9 L 132.6 92.7 L 132.1 92.6 L 131.5 92.5 L 131.0 92.4 L 130.5 92.4 L 130.0 92.4 L 129.5 92.4 L 129.0 92.5 L 128.5 92.6 L 128.1 92.7 L 127.6 92.8 L 127.2 93.0 L 126.8 93.2 L 126.4 93.4 L 126.0 93.6 L 125.7 93.9 L 125.4 94.1 L 125.1 94.4 L 124.8 94.7 L 124.5 95.0 L 124.3 95.3 L 124.1 95.6 L 123.9 95.9 L 123.7 96.2 L 123.6 96.6 L 123.5 96.9 L 123.3 97.2 L 123.3 97.6 L 123.2 97.9 L 123.2 98.2 L 123.2 98.5 L 123.2 98.9 L 123.2 99.2 L 123.2 99.5 L 123.3 99.8 L 123.3 100.1 L 123.4 100.4 L 123.5 100.6 L 123.7 100.9 L 123.8 101.1 L 123.9 101.4 L 124.1 101.6 L 124.2 101.8 L 124.4 102.0 L 124.6 102.2 L 124.8 102.3 L 125.0 102.5 L 125.2 102.6 L 125.4 102.8 L 125.6 102.9 L 125.8 103.0 L 126.0 103.1 L 126.2 103.1 L 126.5 103.2 L 126.7 103.2 L 126.9 103.3 L 127.1 103.3 L 127.3 103.3 L 127.5 103.3 L 127.7 103.2 L 127.9 103.2 L 128.1 103.2 L 128.3 103.1 L 128.5 103.0 L 128.7 103.0 L 128.9 102.9 L 129.0 102.8 L 129.2 102.7 L 129.3 102.6 L 129.5 102.5 L 129.6 102.4 L 129.7 102.2 L 129.8 102.1 L 129.9 102.0 L 130.0 101.8 L 130.1 101.7 L 130.2 101.5 L 130.3 101.4 L 130.3 101.2 L 130.4 101.1 L 130.4 100.9 L 130.4 100.8 L 130.4 100.6 L 130.4 100.4 L 130.4 100.3 L 130.4 100.1 L 130.4 100.0 L 130.4 99.8 L 130.4 99.7 L 130.3 99.6 L 130.3 99.4 L 130.2 99.3 L 130.1 99.2 L 130.1 99.0 L 130.0 98.9 L 129.9 98.8 L 129.8 98.7 L 129.7 98.6 L 129.6 98.5 L 129.5 98.4 L 129.4 98.4 L 129.3 98.3 L 129.2 98.2 L 129.1 98.2 L 128.9 98.1 L 128.8 98.1 L 128.7 98.0 L 128.6 98.0 L 128.4 98.0 L 128.3 98.0 L 128.2 98.0 L 128.1 98.0 L 127.9 98.0 L 127.8 98.1 L 127.7 98.1 L 127.6 98.1 L 127.5 98.2 L 127.4 98.2 L 127.3 98.3 L 127.2 98.3 L 127.1 98.4 L 127.0 98.5 L 126.9 98.6 L 126.9 98.7 L 126.8 98.8 L 126.7 98.9 Z" fill="url(#cream)" stroke="url(#gold)" stroke-width="2.5" stroke-linejoin="round"/>
    <g transform="translate(135.1 37.9) rotate(726.5)">
    <ellipse cx="0" cy="0" rx="21.1" ry="11.6" fill="url(#cream)" stroke="url(#gold)" stroke-width="2.5"/>
    <ellipse cx="0" cy="0" rx="12.6" ry="6.7" fill="#1B0F3C" opacity="0.42"/>
    </g>`,
  linga: `
    <circle cx="120" cy="116" r="82" fill="url(#glow)"/>
    <path d="M150 44 A26 26 0 1 0 150 92 A20 20 0 1 1 150 44 Z" fill="url(#gold)" opacity="0.65"/>
    <ellipse cx="120" cy="176" rx="72" ry="20" fill="url(#gold)"/>
    <path d="M120 158 C160 158 176 168 176 176 L120 176 Z" fill="url(#saffron)" opacity="0.5"/>
    <path d="M176 176 L206 182" stroke="url(#gold)" stroke-width="8" stroke-linecap="round"/>
    <path d="M92 172 C92 118 96 92 120 78 C144 92 148 118 148 172 Z" fill="url(#cream)"/>
    <ellipse cx="120" cy="80" rx="28" ry="14" fill="url(#cream)"/>
    <path d="M100 120 H140 M100 132 H140 M100 144 H140" stroke="url(#saffron)" stroke-width="4" stroke-linecap="round"/>
    <ellipse cx="120" cy="110" rx="4" ry="6" fill="url(#red)"/>
    <path d="M120 74 C112 60 114 48 120 40 C126 48 128 60 120 74 Z" fill="url(#green)"/>`,
  damaru: `
    <circle cx="120" cy="116" r="80" fill="url(#glow)"/>
    <path d="M120 116 C150 108 168 128 150 150" fill="none" stroke="url(#gold)" stroke-width="3"/>
    <path d="M120 116 C90 108 72 128 90 150" fill="none" stroke="url(#gold)" stroke-width="3"/>
    <circle cx="150" cy="150" r="7" fill="url(#red)"/>
    <circle cx="90" cy="150" r="7" fill="url(#red)"/>
    <path d="M120 116 L74 62 C96 50 144 50 166 62 Z" fill="url(#saffron)"/>
    <path d="M120 116 L74 170 C96 182 144 182 166 170 Z" fill="url(#saffron)"/>
    <ellipse cx="120" cy="62" rx="46" ry="12" fill="url(#cream)"/>
    <ellipse cx="120" cy="170" rx="46" ry="12" fill="url(#cream)"/>
    <rect x="108" y="108" width="24" height="16" rx="4" fill="url(#gold)"/>
    <path d="M120 74 V158" stroke="#D9952A" stroke-width="2" opacity="0.5"/>`,
  jhula: `
    <circle cx="120" cy="116" r="84" fill="url(#glow)"/>
    <rect x="44" y="44" width="152" height="12" rx="6" fill="url(#gold)"/>
    <circle cx="52" cy="50" r="9" fill="url(#saffron)"/><circle cx="188" cy="50" r="9" fill="url(#saffron)"/>
    <path d="M78 54 L84 150" stroke="url(#gold)" stroke-width="5"/>
    <path d="M162 54 L156 150" stroke="url(#gold)" stroke-width="5"/>
    <g fill="url(#green)"><path d="M70 56 q8 14 16 0 Z"/><path d="M110 56 q8 14 16 0 Z"/><path d="M150 56 q8 14 16 0 Z"/></g>
    <circle cx="96" cy="60" r="5" fill="url(#red)"/><circle cx="136" cy="60" r="5" fill="url(#red)"/>
    <rect x="64" y="150" width="112" height="16" rx="6" fill="url(#saffron)"/>
    <rect x="64" y="150" width="112" height="16" rx="6" fill="none" stroke="url(#gold)" stroke-width="2"/>
    <g fill="url(#gold)"><circle cx="84" cy="178" r="6"/><circle cx="120" cy="184" r="6"/><circle cx="156" cy="178" r="6"/></g>
    <path d="M84 166 V172 M120 166 V178 M156 166 V172" stroke="url(#gold)" stroke-width="2"/>`,
  kite: `
    <circle cx="112" cy="96" r="86" fill="url(#glow)"/>
    <path d="M112 30 L70 100 L112 100 Z" fill="url(#saffron)"/>
    <path d="M112 30 L154 100 L112 100 Z" fill="url(#gold)"/>
    <path d="M112 100 L70 100 L112 186 Z" fill="url(#gold)"/>
    <path d="M112 100 L154 100 L112 186 Z" fill="url(#saffron)"/>
    <path d="M112 30 L70 100 L112 186 L154 100 Z" fill="none" stroke="url(#gold)" stroke-width="3" stroke-linejoin="round"/>
    <path d="M112 30 V186 M70 100 H154" stroke="#FFF6D8" stroke-width="2.4" opacity="0.75"/>
    <circle cx="112" cy="100" r="5" fill="#2A1560"/>
    <path d="M112 186 C104 198 120 206 110 218 C102 228 118 232 112 240" fill="none" stroke="#C9B78A" stroke-width="2.4"/>
    <path d="M110 206 l-9 -5 v10 Z M110 206 l9 -5 v10 Z" fill="url(#teal)"/>
    <path d="M112 226 l-9 -5 v10 Z M112 226 l9 -5 v10 Z" fill="url(#saffron)"/>`,
};

/** Which motif to draw for each festival id. Unmapped ids fall back to emoji. */
export const FESTIVAL_ART: Record<string, string> = {
  // Light festivals
  diwali: 'diya',
  'kartik-purnima': 'diya',
  dhanteras: 'kalash', // day of buying gold — a wealth pot
  // Ganesha
  'ganesh-chaturthi': 'ganesha',
  sankashti: 'ganesha',
  // Vishnu
  'rath-yatra': 'chariot',
  janmashtami: 'krishna',
  govardhan: 'mountain',
  ekadashi: 'shankha', // Vishnu's conch
  // Shiva — each vrat gets its own motif
  'maha-shivaratri': 'trishul',
  pradosh: 'linga',
  'masik-shivaratri': 'damaru',
  // Devi
  navaratri: 'durga',
  'durga-ashtami': 'durga',
  // Teej vrats (Parvati) — the festive swing
  'hariyali-teej': 'jhula',
  'hartalika-teej': 'jhula',
  // Rama
  ramnavami: 'bow',
  dussehra: 'bow',
  'hanuman-jayanti': 'gada',
  // Surya (only true sun festivals)
  chhath: 'surya',
  'makar-sankranti': 'kite',
  // Holy water / wealth
  'ganga-dussehra': 'kalash',
  'akshaya-tritiya': 'kalash',
  // Knowledge & scripture
  'vasant-panchami': 'veena',
  'guru-purnima': 'book',
  'gita-jayanti': 'book',
  ugadi: 'om',
  // Moon nights
  'sharad-purnima': 'moon',
  'karva-chauth': 'moon',
  // Others
  'nag-panchami': 'snake',
  'raksha-bandhan': 'rakhi',
  holika: 'bonfire',
  'tulsi-vivah': 'lotus',
  mahalaya: 'lotus',
  'buddha-purnima': 'wheel',
};

export function artNameForFestival(id: string): string | undefined {
  return FESTIVAL_ART[id];
}

/**
 * Festival → licensed icon-pack slug (assets/icons, inlined in festival-pack).
 * These take priority over the built-in custom art; anything not listed here
 * falls back to FESTIVAL_ART, then to the emoji.
 */
export const FESTIVAL_PACK: Record<string, string> = {
  diwali: 'diya',
  dhanteras: 'dhan-kumbh',
  'kartik-purnima': 'diya',
  'ganesh-chaturthi': 'lord-ganesh',
  sankashti: 'lord-ganesh',
  janmashtami: 'lord-krishna',
  'gita-jayanti': 'lord-krishna',
  ekadashi: 'sankh',
  'maha-shivaratri': 'lord-shiva',
  navaratri: 'goddess-kali',
  'durga-ashtami': 'goddess-durga',
  dussehra: 'lord-ram',
  ramnavami: 'lord-ram',
  'hanuman-jayanti': 'lord-hanuman',
  'vasant-panchami': 'goddess-saraswati',
  ugadi: 'lord-brahma',
  'akshaya-tritiya': 'goddess-laxmi',
};

/** Resolve a festival's artwork: pack SVG first, then custom art, else null
 *  (caller shows the emoji). Pack SVGs are self-contained so need no uid. */
export function festivalXml(id: string, uid: string): string | null {
  const slug = FESTIVAL_PACK[id];
  if (slug && PACK[slug]) return PACK[slug];
  const name = artNameForFestival(id);
  return name ? festivalArtXml(name, uid) : null;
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
