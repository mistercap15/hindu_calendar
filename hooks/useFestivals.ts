import { useEffect, useMemo, useState } from 'react';
import { addDays } from '../lib/format';
import { cachedFestivals, FestivalOccurrence, getFestivalsAsync } from '../lib/festivals';

/** Cache hits render immediately; cold astronomy scans yield between days. */
export function useFestivals(start: Date, end: Date, lat: number, lng: number) {
  const key = `${start.getTime()}|${end.getTime()}|${lat}|${lng}`;
  const [loaded, setLoaded] = useState<{ key: string; items: FestivalOccurrence[] }>();
  const cached = useMemo(() => cachedFestivals(start, end, lat, lng), [key]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (cached) return;
    const controller = new AbortController();
    void (async () => {
      // Show the next few weeks first, then fill the year without blocking UI.
      const firstPageEnd = addDays(start, 28);
      if (firstPageEnd < end) {
        const firstPage = await getFestivalsAsync(start, firstPageEnd, lat, lng, controller.signal);
        if (controller.signal.aborted) return;
        if (firstPage) setLoaded({ key, items: firstPage });
      }
      const items = await getFestivalsAsync(start, end, lat, lng, controller.signal);
      if (items && !controller.signal.aborted) setLoaded({ key, items });
    })();
    return () => controller.abort();
  }, [key, cached]); // eslint-disable-line react-hooks/exhaustive-deps
  return cached ?? (loaded?.key === key ? loaded.items : undefined);
}
