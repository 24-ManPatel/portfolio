/* A handheld machine. The demo runs on its screen, and the buttons on its body are the real controls. */
export function Console({ shell, label, className = "", controls, children }) {
  return (
    <div className={`projects-console projects-console--${shell} ${className}`} role="group" aria-label={label}>
      <div className="projects-shell">
        <div className="projects-shell-top" aria-hidden="true"><i /><i /><i /><b /></div>
        {children}
        {controls && <div className="projects-deck">{controls}</div>}
      </div>
    </div>
  );
}
