import { useEffect, useState } from 'react';
import { ApiError, fetchSnapshot } from '../../lib/api.js';
import type { OpsSnapshot } from '../../lib/api-types.js';
import { getOpsSnapshot, saveOpsSnapshot } from '../../lib/offline-store.js';

interface PollState {
  snapshot: OpsSnapshot | null;
  snapshotError: string | null;
  needsToken: boolean;
  refresh: () => void;
}

export function useSnapshotPolling(isOffline: boolean, token: string): PollState {
  const [snapshot, setSnapshot] = useState<OpsSnapshot | null>(null);
  const [snapshotError, setError] = useState<string | null>(null);
  const [needsToken, setNeedsToken] = useState(false);
  const [request, refresh] = useState(0);
  useEffect(() => {
    let active = true;
    let timer: ReturnType<typeof setTimeout>;
    let failures = 0;
    if (isOffline) {
      setSnapshot((prev) => prev ?? getOpsSnapshot());
      setError(null);
      return;
    }
    async function poll(): Promise<void> {
      try {
        const next = await fetchSnapshot(token);
        if (!active) return;
        failures = 0;
        setNeedsToken(false);
        setSnapshot(next);
        saveOpsSnapshot(next);
        setError(null);
      } catch (error) {
        if (!active) return;
        if (error instanceof ApiError && error.code === 'STAFF_ONLY') {
          setNeedsToken(true);
          setSnapshot(null);
          setError(error.message);
          return;
        }
        failures++;
        setSnapshot((prev) => prev ?? getOpsSnapshot());
        setError(error instanceof ApiError ? error.message : 'Unable to load operations data.');
      }
      const delay = failures ? Math.min(5000 * 2 ** (failures - 1), 60000) : 30000;
      timer = setTimeout(() => {
        void poll();
      }, delay);
    }
    void poll();
    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [isOffline, token, request]);
  return {
    snapshot,
    snapshotError,
    needsToken,
    refresh: () => {
      refresh((i) => i + 1);
    },
  };
}
