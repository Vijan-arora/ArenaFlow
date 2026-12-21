// Landing page: a short orientation and entry points into the two personas.
import { Link } from 'react-router-dom';

/** Home route introducing ArenaFlow and linking to both experiences. */
export function HomePage(): React.JSX.Element {
  return (
    <section aria-labelledby="home-heading" className="stack">
      <div>
        <h1 id="home-heading">Smart Stadiums &amp; Tournament Operations</h1>
        <p className="page-intro">
          Independent demo · Explore a sample stadium guide and a dashboard with simulated crowd and
          incident data. ArenaFlow is not affiliated with FIFA or the venue.
        </p>
      </div>
      <div className="grid-two">
        <div className="card stack">
          <h2>For fans</h2>
          <p className="muted">
            Ask for your gate, a step-free route, the nearest prayer room or how to reach the metro
            — with five AI answer languages and a local guide when AI is unavailable.
          </p>
          <p>
            <Link className="button" to="/assistant">
              Open the Fan Assistant
            </Link>
          </p>
        </div>
        <div className="card stack">
          <h2>For organizers</h2>
          <p className="muted">
            Monitor zone crowd density, track incidents and sustainability, and generate a
            prioritized AI briefing for this simulation.
          </p>
          <p>
            <Link className="button" to="/operations">
              Open Operations
            </Link>
          </p>
        </div>
      </div>
    </section>
  );
}
