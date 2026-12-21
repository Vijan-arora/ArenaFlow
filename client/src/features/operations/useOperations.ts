import { useState } from 'react';
import { ApiError, requestBriefing } from '../../lib/api.js';
import type { OpsBriefing } from '../../lib/api-types.js';
import { useOnlineStatus } from '../../lib/use-online-status.js';
import { useSnapshotPolling } from './useSnapshotPolling.js';

type UseOperationsResult = ReturnType<typeof useSnapshotPolling> & {
  briefing: OpsBriefing | null;
  isBriefingLoading: boolean;
  briefingError: string | null;
  generateBriefing: () => Promise<void>;
  isOffline: boolean;
  lastKnownTime: string | null;
  authorize: (token: string) => void;
};

export function useOperations(): UseOperationsResult {
  const [briefing, setBriefing] = useState<OpsBriefing | null>(null);
  const [isBriefingLoading, setIsBriefingLoading] = useState(false);
  const [briefingError, setBriefingError] = useState<string | null>(null);
  const [token, setToken] = useState('');
  const isOffline = useOnlineStatus();
  const poll = useSnapshotPolling(isOffline, token);

  async function generateBriefing(): Promise<void> {
    if (isBriefingLoading) return;
    setBriefing(null);
    if (isOffline) {
      setBriefingError('Unable to generate a briefing while offline.');
      return;
    }
    setBriefingError(null);
    setIsBriefingLoading(true);
    try {
      setBriefing(await requestBriefing(token));
    } catch (caught) {
      setBriefingError(
        caught instanceof ApiError ? caught.message : 'Unable to generate a briefing right now.',
      );
    } finally {
      setIsBriefingLoading(false);
    }
  }
  return {
    ...poll,
    briefing,
    isBriefingLoading,
    briefingError,
    generateBriefing,
    isOffline,
    lastKnownTime: poll.snapshot ? new Date(poll.snapshot.generatedAt).toLocaleString() : null,
    authorize: (value) => {
      setToken(value);
      poll.refresh();
    },
  };
}
