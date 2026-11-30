# Hindu Calendar

OTA setup and release commands: [docs/ota-updates.md](docs/ota-updates.md).

Calendar changes, verification, sources and remaining regional coverage gaps: [docs/calendar-audit.md](docs/calendar-audit.md).

Run `npm run typecheck`, `npm run lint`, and `npm test` before publishing updates.

# 🕉️ Panchang — Hindu Calendar

A modern, astronomically-accurate **Hindu calendar & Panchang** app built with Expo / React Native. Tithi, nakshatra, festivals, muhurats, grahas, an interactive 3D solar system, and kundli — wrapped in a cosmic, gold-accented UI.

## ✨ Features

- **Today** — live panchang: tithi, nakshatra, yoga, karana, vara, paksha, lunar month, ritu, samvat, sunrise/sunset, moonrise/moonset, an accurate SVG moon phase, the Sun's rashi and the next Sankranti.
- **Calendar** — Hindu-month (amanta) view with a moon-phase per tithi, plus a mixed English+Hindu grid. Festivals & Ekadashi marked.
- **Festivals** — accurate, observance-rule-based dates (sunrise / madhyahna / pradosh / nishita / aparahna), with named Ekadashis (Nirjala, Kamika, Mokshada…), vrats and Sankrantis.
- **Muhurat** — Rahu Kaal, Yamaganda, Gulika, Abhijit, Brahma Muhurat, day/night Choghadiya, planetary Hora and auspicious yogas (Sarvartha Siddhi, Ravi/Guru Pushya…).
- **Cosmos** — an interactive **3D solar system** (drag to rotate, pinch to zoom) with real planet positions, the live Navagraha table, and tap-for-details on each graha.
- **Kundli** — janma kundli (North-Indian chart) with Lagna, grahas in houses, and a daily transit panel (Chandra Bala & Tara Bala).

## 🔭 Accuracy

- **Lunar month & Adhik Maas** are computed from new-moon instants + solar sankrantis (not the library's month field), so leap months are handled correctly.
- **Graha positions** use Schlyter's orbital elements → sidereal (Lahiri); validated against real ephemeris transits. Reliable for rashi/nakshatra (~1° — not Swiss-Ephemeris grade; the UI discloses this).
- Festival dates follow proper tithi-at-observance-time conventions, validated against published panchangs.

## 🛠️ Tech

React Native · Expo (SDK 54) · Expo Router · TypeScript · react-native-reanimated · react-native-svg · expo-gl + three.js · suncalc · mhah-panchang.

## 🚀 Run

```bash
npm install
npx expo start            # dev (Expo Go for JS-only screens)

# Native build (for the 3D, custom icon/splash, etc.)
npx expo prebuild
npx expo run:android      # or run:ios
```

Regenerate the app icon / splash artwork: `node scripts/gen-icons.js` (needs `sharp`).

## 🙏 Credits

Built with devotion by **Khilan Patel**. Free & ad-free.

> Calculations are astronomical approximations for general guidance. For ceremonies and important muhurats, consult a qualified pandit and your regional panchang.
