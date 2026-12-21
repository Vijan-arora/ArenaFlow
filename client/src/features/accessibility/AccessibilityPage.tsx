export default function AccessibilityPage(): React.JSX.Element {
  return (
    <section className="stack" aria-labelledby="accessibility-heading">
      <h1 id="accessibility-heading">Accessibility Statement</h1>
      <div className="card stack">
        <h2>Using the demo</h2>
        <p>
          Use Tab to move between links and controls. The first link skips to the main content.
          Crowd status appears in text as well as colour. Assistant answers support right-to-left
          text.
        </p>
        <h2>Testing and limitations</h2>
        <p>
          We aim to meet WCAG 2.1 AA. Automated axe checks cover the four main views. Keyboard and
          screen-reader testing across devices is still needed. Some local guide details are
          available only in English.
        </p>
        <h2 id="contact-heading">Report a barrier</h2>
        <p>
          <a href="https://github.com/Vijan-arora/ArenaFlow/issues/new">Open a GitHub issue</a> with
          the page, browser and steps that caused the problem. Issues are public. Please leave out
          personal information.
        </p>
      </div>
    </section>
  );
}
