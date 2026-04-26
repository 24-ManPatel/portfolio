/* global React, CD_DATA */
/* ==========================================================================
   Region switcher — 4 original climate-themed palettes
   ========================================================================== */

function RegionSwitcher({ value, onChange }) {
  const regions = CD_DATA.regions;
  return (
    <div className="flex items-center gap-1 pixel-frame-sm p-1" style={{ background: "var(--cream)" }}>
      {Object.entries(regions).map(([key, r]) => {
        const active = value === key;
        return (
          <button key={key}
            onClick={() => onChange(key)}
            title={r.name}
            aria-label={r.name}
            className="relative"
            style={{
              width: 32, height: 32, border: "2px solid var(--forest)",
              background: active ? "var(--amber-soft)" : "var(--cream-deep)",
              display:"grid", placeItems:"center",
              boxShadow: active ? "0 0 0 2px var(--amber)" : "none",
            }}>
            <svg viewBox="0 0 24 24" width="20" height="20">
              <circle cx="12" cy="12" r="9" fill={r.emblem[0]} stroke="var(--forest)" strokeWidth="2"/>
              <path d="M3 12 A9 9 0 0 1 21 12 Z" fill={r.emblem[1]} stroke="var(--forest)" strokeWidth="2"/>
              <path d="M3 12 h18" stroke="var(--forest)" strokeWidth="2"/>
              <circle cx="12" cy="12" r="3" fill="var(--cream)" stroke="var(--forest)" strokeWidth="1.5"/>
            </svg>
          </button>
        );
      })}
    </div>
  );
}

window.RegionSwitcher = RegionSwitcher;
