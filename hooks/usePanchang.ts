import { useMemo } from 'react';
import { useSettings } from '../context/SettingsContext';
import { getAuspiciousYogas, getChoghadiya, getHoras, getMuhurats, getPanchang } from '../lib/panchang';

/** Computes panchang + derived muhurats for a date using the active location. */
export function usePanchang(date: Date) {
  const { location } = useSettings();
  return useMemo(() => {
    const panchang = getPanchang(date, location.lat, location.lng);
    return {
      panchang,
      muhurats: getMuhurats(panchang),
      choghadiya: getChoghadiya(panchang),
      horas: getHoras(panchang),
      yogas: getAuspiciousYogas(date, location.lat, location.lng),
    };
  }, [date.getTime(), location.lat, location.lng]); // eslint-disable-line react-hooks/exhaustive-deps
}
