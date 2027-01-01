/**
 * Large caption next to the widget. A recruiter should be able to read
 * this and know what the three rings are for, without opening the README.
 */
export function RingsExplain() {
  return (
    // On a short screen this column scrolls, so it takes focus for the arrow keys.
    <aside className="rings-explain" aria-labelledby="rings-explain-title" tabIndex={0}>
      <p className="rings-explain__kicker">02 · Usage widget</p>
      <h2 id="rings-explain-title" className="rings-explain__title">
        What the three rings show
      </h2>
      <p className="rings-explain__lead">
        Each ring is one model. The fill is how much of the limit that runs out
        first is already used. The line under the name is the number that
        matters: time.
      </p>

      <ul className="rings-explain__keys">
        <li>
          <span className="rings-explain__swatch rings-explain__swatch--ok" />
          <div>
            <strong>43m left</strong>
            <span>You last until that limit resets.</span>
          </div>
        </li>
        <li>
          <span className="rings-explain__swatch rings-explain__swatch--tight" />
          <div>
            <strong>18m early</strong>
            <span>You hit the limit this long before it resets.</span>
          </div>
        </li>
        <li>
          <span className="rings-explain__swatch rings-explain__swatch--empty" />
          <div>
            <strong>Limit · 0m</strong>
            <span>That window is already empty.</span>
          </div>
        </li>
      </ul>

      <p className="rings-explain__note">
        Percent sits above the name, but 73% used does not say whether you will
        make it to the reset. Two clocks run at once — a 5-hour session and a
        7-day week — and the widget always reports the one that binds first.
      </p>
      <p className="rings-explain__note">
        Effort is on the widget because High burns the allowance faster. Right-click
        to change size or scenario.
      </p>
    </aside>
  );
}
