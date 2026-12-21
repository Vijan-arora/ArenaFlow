import { useEffect, useRef } from 'react';
// Renders the assistant conversation. New answers are announced politely via
// aria-live so screen-reader users hear responses without moving focus.
import type { ChatTurn } from './useAssistant.js';

interface ChatMessageListProps {
  turns: ChatTurn[];
}

const ROLE_LABEL: Record<ChatTurn['role'], string> = {
  fan: 'You asked',
  assistant: 'ArenaFlow',
};

/** Accessible, live-updating transcript of the fan conversation. */
export function ChatMessageList({ turns }: ChatMessageListProps): React.JSX.Element {
  const log = useRef<HTMLUListElement>(null);
  useEffect(() => {
    if (turns.at(-1)?.role === 'assistant')
      log.current?.lastElementChild?.scrollIntoView({ block: 'nearest', behavior: 'instant' });
  }, [turns]);
  if (turns.length === 0) {
    return (
      <p className="muted" aria-live="polite">
        Ask a question or pick one above to get matchday directions, accessibility guidance and
        transport help.
      </p>
    );
  }

  return (
    <ul ref={log} className="chat-log" aria-live="polite" aria-label="Conversation">
      {turns.map((turn) => (
        <li key={turn.id} className={`chat-message chat-message--${turn.role}`}>
          <p className="chat-message__role">{ROLE_LABEL[turn.role]}</p>
          <p className="chat-message__body" dir="auto" lang={turn.lang}>
            {turn.text}
          </p>
        </li>
      ))}
    </ul>
  );
}
