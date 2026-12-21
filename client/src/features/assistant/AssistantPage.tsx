// Matchday Fan Assistant page: a multilingual, grounded Q&A experience
// covering navigation, accessibility, transport and venue facilities.
import { useState } from 'react';

import { ErrorMessage, LoadingState } from '../../components/StatusMessage.js';
import { OfflineBanner } from '../../components/OfflineBanner.js';
import { ChatMessageList } from './ChatMessageList.js';
import { LanguageSelector } from './LanguageSelector.js';
import { QuickActions } from './QuickActions.js';
import { useAssistant } from './useAssistant.js';

/** Full fan assistant route. */
export function AssistantPage(): React.JSX.Element {
  const { retry, turns, language, isLoading, error, setLanguage, ask, isOffline, lastKnownTime } =
    useAssistant();

  const runQuickAction = (question: string): void => {
    void ask(question);
  };

  return (
    <section aria-labelledby="assistant-heading" className="stack">
      <div>
        <h1 id="assistant-heading">Matchday Fan Assistant</h1>
        <p className="page-intro">
          Ask about gates, accessible routes, transport, food, prayer and family facilities at
          Estadio Azteca. This independent demo uses sample directions. Check actual routes with
          venue staff.
        </p>
      </div>

      {isOffline ? <OfflineBanner lastKnownTime={lastKnownTime} /> : null}

      <div className="card stack">
        <LanguageSelector value={language} onChange={setLanguage} disabled={isLoading} />
        <QuickActions onSelect={runQuickAction} disabled={isLoading} />

        <QuestionForm ask={ask} isLoading={isLoading} />

        {isLoading ? <LoadingState label="Finding the best answer…" /> : null}
        {error && <ErrorMessage message={error} />}
        {retry && (
          <button
            className="button"
            type="button"
            onClick={() => {
              void retry();
            }}
          >
            Retry question
          </button>
        )}
      </div>

      <div className="card">
        <h2>Conversation</h2>
        <ChatMessageList turns={turns} />
      </div>
    </section>
  );
}

function QuestionForm({
  ask,
  isLoading,
}: {
  ask: (q: string) => Promise<void>;
  isLoading: boolean;
}): React.JSX.Element {
  const [draft, setDraft] = useState('');
  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        void ask(draft).then(() => {
          setDraft('');
        });
      }}
    >
      <label className="field-label" htmlFor="assistant-question">
        Your question
      </label>
      <input
        id="assistant-question"
        className="text-input"
        type="text"
        value={draft}
        maxLength={500}
        placeholder="e.g. Where is the accessible entrance?"
        onChange={(event) => {
          setDraft(event.target.value);
        }}
        disabled={isLoading}
      />
      <p className="form-actions">
        <button type="submit" className="button" disabled={isLoading || draft.trim() === ''}>
          {isLoading ? 'Asking…' : 'Ask ArenaFlow'}
        </button>
      </p>
    </form>
  );
}
