// AI briefing panel: a button that turns the live snapshot into prioritized
// operational recommendations, with accessible loading and error states.
import { ErrorMessage, LoadingState } from '../../components/StatusMessage.js';
import type { OpsBriefing, OpsSnapshot } from '../../lib/api-types.js';

interface BriefingPanelProps {
  snapshot: OpsSnapshot;
  briefing: OpsBriefing | null;
  isLoading: boolean;
  error: string | null;
  onGenerate: () => void;
}

/** Generate-and-display panel for the AI operations briefing. */
export function BriefingPanel({
  snapshot,
  briefing,
  isLoading,
  error,
  onGenerate,
}: BriefingPanelProps): React.JSX.Element {
  return (
    <div className="card stack">
      <div>
        <h2>AI Operations Briefing</h2>
        <p className="muted">
          Review crowd conditions, incidents and sustainability for this snapshot.
        </p>
      </div>
      <button type="button" className="button" onClick={onGenerate} disabled={isLoading}>
        {isLoading ? 'Generating…' : 'Generate AI briefing'}
      </button>

      {isLoading ? <LoadingState label="Analysing the snapshot…" /> : null}
      {error !== null ? <ErrorMessage message={error} /> : null}

      {error && (
        <div className="briefing" role="status">
          <strong>Local summary · AI unavailable</strong>
          <p>
            {snapshot.zones
              .map((z) => z.name + ' ' + String(z.densityPct) + '% (' + z.status + ')')
              .join(' · ')}
          </p>
          <p>
            Open incidents: {snapshot.incidents.filter((i) => i.status === 'open').length} · Water
            refills: {snapshot.sustainability.waterRefillCount}
          </p>
        </div>
      )}
      {briefing !== null && !isLoading ? (
        <div aria-live="polite">
          <p className="muted briefing__timestamp">
            Snapshot {new Date(briefing.snapshotAt).toLocaleString()} · Generated{' '}
            {new Date(briefing.generatedAt).toLocaleTimeString()}
          </p>
          {briefing.revision === snapshot.revision ? (
            <p className="briefing">{briefing.briefing}</p>
          ) : (
            <p role="status">Snapshot changed. Generate a new briefing.</p>
          )}
        </div>
      ) : null}
    </div>
  );
}
