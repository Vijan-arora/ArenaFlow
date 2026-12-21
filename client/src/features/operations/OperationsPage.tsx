import { ErrorMessage, LoadingState } from '../../components/StatusMessage.js';
import { OfflineBanner } from '../../components/OfflineBanner.js';
import { BriefingPanel } from './BriefingPanel.js';
import { DensityBoard } from './DensityBoard.js';
import { IncidentList } from './IncidentList.js';
import { SustainabilityMeters } from './SustainabilityMeters.js';
import { useOperations } from './useOperations.js';

type Operations = ReturnType<typeof useOperations>;

function Dashboard({ state }: { state: Operations }): React.JSX.Element | null {
  const { snapshot, briefing, briefingError, isBriefingLoading, generateBriefing } = state;
  if (!snapshot) return null;
  return (
    <>
      <p className="muted">
        Retrieved {state.lastKnownTime} ·{' '}
        {snapshot.observedAt
          ? 'Simulated at ' + new Date(snapshot.observedAt).toLocaleString()
          : 'No observation time supplied'}
      </p>
      <div className="grid-two">
        <div className="card">
          <h2>Zone crowd density</h2>
          <DensityBoard zones={snapshot.zones} />
        </div>
        <div className="card">
          <h2>Incidents</h2>
          <IncidentList incidents={snapshot.incidents} />
        </div>
      </div>
      <div className="card">
        <h2>Sustainability</h2>
        <SustainabilityMeters metrics={snapshot.sustainability} />
      </div>
      <BriefingPanel
        snapshot={snapshot}
        briefing={briefing}
        isLoading={isBriefingLoading}
        error={briefingError}
        onGenerate={() => {
          void generateBriefing();
        }}
      />
    </>
  );
}

export function OperationsPage(): React.JSX.Element {
  const state = useOperations();
  const { snapshot, needsToken, authorize } = state;
  const staff = needsToken || snapshot?.demo === false;

  return (
    <section aria-labelledby="operations-heading" className="stack">
      <div>
        <h1 id="operations-heading">Operations Command Center</h1>
        <p className="page-intro">
          {staff
            ? 'Staff operations'
            : 'Independent demo · Simulated crowd, incidents and sustainability figures. Do not use for real decisions.'}
        </p>
      </div>
      {needsToken && <StaffAccess authorize={authorize} />}
      <RefreshState state={state} />
      <Dashboard state={state} />
    </section>
  );
}

function StaffAccess({ authorize }: { authorize: Operations['authorize'] }): React.JSX.Element {
  return (
    <form
      className="card stack"
      onSubmit={(event) => {
        event.preventDefault();
        const token = new FormData(event.currentTarget).get('token');
        if (typeof token === 'string') authorize(token);
        event.currentTarget.reset();
      }}
    >
      <label htmlFor="staff-token">Staff access token</label>
      <input
        id="staff-token"
        name="token"
        className="text-input"
        type="password"
        required
        autoComplete="off"
      />
      <button className="button" type="submit">
        Unlock dashboard
      </button>
    </form>
  );
}

function RefreshState({ state }: { state: Operations }): React.JSX.Element {
  const { isOffline, snapshot, snapshotError, needsToken } = state;
  const loading = !isOffline && !snapshot && !snapshotError;
  return (
    <>
      {' '}
      {isOffline && <OfflineBanner lastKnownTime={state.lastKnownTime} />}
      {snapshotError && <ErrorMessage message={snapshotError} />}
      {isOffline && !snapshot && <p>No saved snapshot. Reconnect to load the dashboard.</p>}
      {loading && <LoadingState label="Loading operations data…" />}
      {!isOffline && !needsToken && (
        <div>
          <button type="button" className="button" onClick={state.refresh}>
            Refresh dashboard
          </button>
        </div>
      )}
    </>
  );
}
