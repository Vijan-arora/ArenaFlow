// State and side effects for the fan assistant conversation. Keeps the page
// component declarative: it renders whatever this hook exposes.
import { useCallback, useState } from 'react';

import { ApiError, askAssistant } from '../../lib/api.js';
import type { SupportedLanguage } from '../../lib/api-types.js';
import { getOfflineAssistantResponse } from '../../lib/offline-store.js';
import { useOnlineStatus } from '../../lib/use-online-status.js';
import { useCachedVenueTime } from './useCachedVenueTime.js';

/** A single turn in the assistant conversation. */
export interface ChatTurn {
  id: string;
  role: 'fan' | 'assistant';
  text: string;
  lang?: SupportedLanguage;
}

interface UseAssistantResult {
  turns: ChatTurn[];
  language: SupportedLanguage;
  isLoading: boolean;
  error: string | null;
  setLanguage: (language: SupportedLanguage) => void;
  ask: (question: string, lang?: SupportedLanguage) => Promise<void>;
  retry: (() => Promise<void>) | null;
  isOffline: boolean;
  lastKnownTime: string | null;
}

function makeId(): string {
  return crypto.randomUUID();
}

/** Manages the assistant conversation, language selection and request state. */
export function useAssistant(): UseAssistantResult {
  const [turns, setTurns] = useState<ChatTurn[]>([]);
  const [language, setLanguage] = useState<SupportedLanguage>('en');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const isOffline = useOnlineStatus();
  const [failed, setFailed] = useState<{ text: string; lang: SupportedLanguage } | null>(null);
  const lastKnownTime = useCachedVenueTime(isOffline);

  const ask = useCallback(
    async (question: string, lang = language): Promise<void> => {
      const trimmed = question.trim();
      if (trimmed === '' || isLoading) {
        return;
      }
      setError(null);
      setFailed(null);
      setIsLoading(true);
      setTurns((prev) => [...prev, { id: makeId(), role: 'fan', text: trimmed, lang }]);

      const local = (): void => {
        const text = getOfflineAssistantResponse(trimmed, lang);
        setTurns((prev) => [...prev, { id: makeId(), role: 'assistant', text, lang }]);
      };
      try {
        if (isOffline) {
          local();
          return;
        }
        const reply = await askAssistant(trimmed, lang);
        setTurns((prev) => [
          ...prev,
          { id: makeId(), role: 'assistant', text: reply.answer, lang: reply.language },
        ]);
      } catch (caught) {
        setFailed({ text: trimmed, lang });
        setError(
          caught instanceof ApiError
            ? caught.message
            : 'The assistant is unavailable right now. Please try again.',
        );
        local();
      } finally {
        setIsLoading(false);
      }
    },
    [language, isLoading, isOffline],
  );

  return {
    retry: failed ? () => ask(failed.text, failed.lang) : null,
    turns,
    language,
    isLoading,
    error,
    setLanguage,
    ask,
    isOffline,
    lastKnownTime,
  };
}
