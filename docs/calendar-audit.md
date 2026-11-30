# Calendar audit — 12 October 2026

## Findings and changes

- Home previously presented the instantaneous tithi as the day's headline, whereas calendar cells use sunrise. A genuine evening transition therefore looked one day early. The headline now explicitly shows the sunrise tithi, with the live tithi and its end date/time separately. Time refreshes every minute and on foregrounding.
- Solar timings now use noon of the selected civil date, avoiding the solar library's adjacent-day rounding near midnight.
- Day-only festival queries previously resolved competing candidates without their neighbours. A three-day margin on both ends now ensures resolution is independent of query boundaries, including derived Holi/Randhan dates.
- Removed suppression of every generic vrat on any named festival date. Coinciding observances remain visible.
- Added skipped-tithi handling across both paksha and month boundaries. In Delhi, Pratipada between the sunrises of 19–20 March 2026 previously omitted Ugadi entirely.
- Evening observances no longer depend on a sunrise month/tithi gate. Moonrise now uses calculated moonrise in the sunrise-to-next-sunrise interval; polar no-rise cases use the existing sunrise fallback rather than an invented moonrise.
- All twelve Sankrantis use calculated sidereal solar ingress dates, replacing a permanently fixed January 14 entry.
- Expanded annual festivals, jayantis, monthly vrats, Gujarati observances, and the nine Navadurga tithi observances for both Chaitra and Sharad Navaratri. There are 110 distinct observance IDs in the Delhi 2026 result, producing 248 entries.
- Akshaya Tritiya and Maha Navami use midday; Sharad Purnima uses night. Ganga Dussehra uses Adhik Jyeshtha when present. Holika prioritizes an evening without Bhadra (including Bhadra ending before Hindu midnight), with the sunrise fallback; Holi is the next day.
- Festival browsing now covers 400 days, refreshes its date after midnight/foregrounding, and includes regional entries under Festivals.

## Verification

`npm test` includes external date assertions, all 365 daily-query/annual-query comparisons for Delhi 2026, monthly observance counts, coinciding vrat preservation, leap-month Ekadashi names, twelve Sankrantis, metadata/link completeness, duplicate detection, the October 18 evening transition, and stable solar timings across the day.

Additional annual scans for Delhi 2025–2028 each returned all 110 IDs (248–249 entries). These scans establish coverage, not independent verification of every date.

References used for dates and observance rules:

- [Delhi Hindu calendar 2026](https://www.drikpanchang.com/calendars/hindu/hinducalendar.html?geoname-id=1273294&year=2026)
- [Holika Dahan timing and Bhadra rules](https://www.drikpanchang.com/festivals/holi/festivals-holika-dahan-timings.html?geoname-id=1277333&year=2026)
- [Ganga Dussehra and Adhik-month exception](https://www.drikpanchang.com/festivals/ganga-dussehra/ganga-dussehra-date-time.html?time-format=12hour&year=2026)
- [Gujarati festival rules](https://www.drikpanchang.com/gujarati/calendar/gujarati-calendar.html?geoname-id=1263594)
- [Randhan Chhath relationship to Shitala Satam](https://www.drikpanchang.com/gujarati/festivals/randhan-chhath/randhan-chhath-date-time.html?lang=en&year=2026)

## Coverage limits still requiring a tradition-specific audit

This is an expanded calculated calendar, not a claim that every Hindu community's observance has been independently verified. The app currently has no regional/sect calendar preference or timezone field for selected locations. Civil dates and formatted times follow the device timezone; selecting a city in another timezone is not yet fully supported.

Tamil/Malayalam solar-month and nakshatra festivals (for example Onam, Vishu, Karthigai Deepam and regional Hanuman Jayantis), temple-specific festivals, eclipses, and all sect-specific fasting variants are not complete. Vaishnava/Smarta Ekadashi distinctions, parana windows, Bhadra Punchha/Mukha, detailed festival observance intervals, sunrise definitions, and high-latitude exceptions need dedicated solvers and independent fixtures. The new Holika rule does not compute a ritual muhurta or all rare exceptions. The underlying ephemerides remain approximations.

Future coverage work should explicitly select a regional/sect tradition, add independently sourced multi-year/location fixtures, and ship reviewed rule/data changes through OTA. Do not silently treat one city's published date as valid worldwide.
