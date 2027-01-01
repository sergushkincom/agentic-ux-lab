/**
 * Calm desktop behind the usage widget: a flat ground and two quiet windows.
 * Drawn in CSS. No image assets, no blur blobs.
 */
export function DesktopScene() {
  return (
    <div className="desktop-scene" aria-hidden="true">
      <div className="desktop-scene__ground" />

      <div className="desktop-window desktop-window--notes">
        <div className="desktop-window__bar">
          <span className="desktop-window__dots">
            <i />
            <i />
            <i />
          </span>
          <span className="desktop-window__title">Notes</span>
        </div>
        <div className="desktop-window__body">
          <span className="desktop-window__line desktop-window__line--title" />
          <span className="desktop-window__line" />
          <span className="desktop-window__line desktop-window__line--mid" />
          <span className="desktop-window__line desktop-window__line--short" />
        </div>
      </div>

      <div className="desktop-window desktop-window--mail">
        <div className="desktop-window__bar">
          <span className="desktop-window__dots">
            <i />
            <i />
            <i />
          </span>
          <span className="desktop-window__title">Mail</span>
        </div>
        <div className="desktop-window__body desktop-window__body--mail">
          <span className="desktop-window__row" />
          <span className="desktop-window__row" />
          <span className="desktop-window__row desktop-window__row--short" />
        </div>
      </div>
    </div>
  );
}
