import { useEffect, useState } from 'react';
import { fetchVenueData } from '../../lib/api.js';
import { saveVenueData } from '../../lib/offline-store.js';

export function useCachedVenueTime(isOffline: boolean): string | null {
  const [time, setTime] = useState<string | null>(null);
  useEffect(() => {
    if (isOffline) return;
    let active = true;
    void fetchVenueData()
      .then(({ venue }) => {
        if (active) {
          saveVenueData(venue);
          setTime(new Date().toLocaleString());
        }
      })
      .catch(() => {
        /* Use the bundled venue. */
      });
    return () => {
      active = false;
    };
  }, [isOffline]);
  return time;
}
