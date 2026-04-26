/* global React, CD_DATA, SectionHeader, TypePill */
/* ==========================================================================
   Badge Case v2 — 6 earned (3 projects + 3 internships) + 3 locked.
   Adds shapes: web, flask.
   ========================================================================== */

const { useState: useStateB } = React;

function BadgeShape({ shape, color, earned = true, active = false }) {
  const stroke = "var(--forest)";
  const fill = earned ? color : "#78685E";
  const inner = earned ? "rgba(255,255,255,0.55)" : "rgba(255,255,255,0.15)";
  const size = 78;
  const cp = { stroke, strokeWidth: 3, fill };

  const shapes = {
    hex:      <polygon points="39,6 70,22 70,56 39,72 8,56 8,22" {...cp}/>,
    cross:    <polygon points="30,8 48,8 48,28 68,28 68,50 48,50 48,70 30,70 30,50 10,50 10,28 30,28" {...cp}/>,
    fist:     <polygon points="12,18 26,10 52,10 66,18 66,52 58,62 42,70 36,70 20,62 12,52" {...cp}/>,
    diamond:  <polygon points="39,6 72,39 39,72 6,39" {...cp}/>,
    star:     <polygon points="39,6 48,30 72,30 52,46 60,70 39,56 18,70 26,46 6,30 30,30" {...cp}/>,
    gear: (
      <g>
        <polygon points="39,6 47,12 57,10 60,20 69,23 68,33 73,41 66,48 66,58 57,61 51,69 41,66 31,69 25,61 16,58 16,48 9,41 14,33 13,23 22,20 25,10 35,12" {...cp}/>
        <circle cx="39" cy="39" r="10" fill="var(--cream)" stroke={stroke} strokeWidth="2"/>
      </g>
    ),
    controller: (
      <g>
        <rect x="6" y="20" width="66" height="38" rx="8" {...cp}/>
        <circle cx="20" cy="39" r="5" fill="var(--cream)" stroke={stroke} strokeWidth="2"/>
        <circle cx="58" cy="39" r="5" fill="var(--cream)" stroke={stroke} strokeWidth="2"/>
      </g>
    ),
    web: (
      <g>
        <polygon points="39,6 72,28 60,68 18,68 6,28" {...cp}/>
        <g stroke="var(--cream)" strokeWidth="1.5" fill="none">
          <line x1="39" y1="6" x2="39" y2="68"/>
          <line x1="6" y1="28" x2="72" y2="28"/>
          <line x1="6" y1="28" x2="60" y2="68"/>
          <line x1="72" y1="28" x2="18" y2="68"/>
        </g>
      </g>
    ),
    flask: (
      <g>
        <polygon points="28,8 50,8 50,28 66,62 12,62 28,28" {...cp}/>
        <rect x="20" y="46" width="38" height="8" fill="var(--cream)" opacity="0.65"/>
      </g>
    ),
  };

  return (
    <div className="relative" style={{ width: size, height: size }}>
      <svg viewBox="0 0 78 78" width={size} height={size} style={{ imageRendering: "pixelated" }}>
        {shapes[shape] || shapes.hex}
        {earned && <polygon points="18,16 30,14 34,20 22,22" fill={inner} opacity="0.9"/>}
      </svg>
      {active && (
        <span className="absolute inset-0 pulse-glow" style={{ border: "3px solid var(--amber)", borderRadius: 6 }}/>
      )}
      {!earned && (
        <span style={{
          position: "absolute", top: -4, right: -4, width: 22, height: 22,
          background: "var(--forest)", color: "var(--cream)",
          border: "2px solid var(--cream)", display: "grid", placeItems: "center",
          fontFamily: "'Press Start 2P'", fontSize: 9,
        }}>🔒</span>
      )}
    </div>
  );
}

function BadgeTile({ badge, onOpen }) {
  const color = CD_DATA.types[badge.type].color;
  return (
    <button
      className="pixel-inset p-4 text-left relative group"
      style={{
        background: badge.earned
          ? "linear-gradient(180deg, var(--cream) 0%, var(--cream-deep) 100%)"
          : "linear-gradient(180deg, #D8CDA8 0%, #B8AC84 100%)",
        minHeight: 200,
      }}
      onClick={() => badge.earned && onOpen(badge)}
      disabled={!badge.earned}
    >
      {badge.earned && <span className="glint-bar" style={{ animationDelay: `${Math.random() * 5}s` }}/>}
      <div className="flex flex-col items-center gap-3">
        <BadgeShape shape={badge.shape} color={color} earned={badge.earned} active={badge.active}/>
        <div className="font-display text-[9px] text-center leading-tight text-[var(--forest)]">
          {badge.name.toUpperCase()}
        </div>
        {badge.earned ? (
          <>
            <div className="font-mono text-[10px] text-center text-[var(--moss-deep)] line-clamp-2 leading-tight">
              {badge.project}
            </div>
            {badge.kind && (
              <span className="type-pill" style={{
                background: badge.kind === "INTERNSHIP" ? "var(--moss)" : "var(--copper)",
                color: "var(--cream)",
                fontSize: 7, padding: "2px 6px",
              }}>
                {badge.kind}
              </span>
            )}
          </>
        ) : (
          <div className="font-mono text-[10px] text-center opacity-70 italic">{badge.note}</div>
        )}
      </div>
    </button>
  );
}

function BadgeModal({ badge, onClose }) {
  if (!badge) return null;
  const color = CD_DATA.types[badge.type].color;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4"
         style={{ background: "rgba(20,32,26,0.55)" }} onClick={onClose}>
      <div className="pixel-frame max-w-[720px] w-full p-6 pop-in" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-4">
            <BadgeShape shape={badge.shape} color={color} earned active={badge.active}/>
            <div>
              <div className="font-display text-[10px] text-[var(--copper-deep)]">{badge.name.toUpperCase()}</div>
              <div className="font-display text-[16px] text-[var(--forest)] mt-1">{badge.project}</div>
              <div className="font-dialog text-[20px] text-[var(--moss-deep)] mt-1">{badge.leader}</div>
              {badge.when && <div className="font-mono text-[11px] mt-1 opacity-80">{badge.when}</div>}
            </div>
          </div>
          <button className="font-display text-[10px] px-2 py-2 border-2 border-[var(--forest)] bg-[var(--cream-deep)]"
                  onClick={onClose}>✕</button>
        </div>
        <div className="mt-5 font-mono text-[13px] leading-relaxed text-[var(--forest)]">
          {badge.description}
        </div>
        <div className="mt-4 flex flex-wrap gap-2">
          {badge.tech.map((t) => (
            <span key={t} className="type-pill" style={{ background: "var(--cream-deep)", color: "var(--forest)" }}>{t}</span>
          ))}
        </div>
        {badge.active && (
          <div className="mt-5">
            <span className="font-display text-[9px] px-3 py-2 bg-[var(--amber)] border-2 border-[var(--forest)] pulse-glow">
              ACTIVE BATTLE
            </span>
          </div>
        )}
      </div>
    </div>
  );
}

function BadgeCase() {
  const [open, setOpen] = useStateB(null);
  const earned = CD_DATA.badges.filter((b) => b.earned);
  const locked = CD_DATA.badges.filter((b) => !b.earned);

  return (
    <section id="badges" className="px-6 py-14" style={{ background: "var(--velvet)" }}>
      <div className="mx-auto max-w-[1100px]">
        <div className="text-[var(--cream)]">
          <div className="font-display text-[10px] text-[var(--amber)]">BADGE CASE</div>
          <div className="font-display text-[20px] md:text-[24px] mt-2 text-[var(--cream)]">
            GYMS DEFEATED · INTERNSHIPS & PROJECTS
          </div>
          <div className="font-dialog text-[20px] text-[var(--amber-soft)] mt-1 opacity-90">
            Six earned. Three in training.
          </div>
          <div className="mt-3 h-[3px] w-24 bg-[var(--amber)]" />
        </div>

        <div className="mt-8 pixel-frame-amber p-5" style={{ background: "var(--velvet-deep)" }}>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            {earned.map((b) => <BadgeTile key={b.id} badge={b} onOpen={setOpen}/>)}
          </div>
        </div>

        <div className="mt-6 font-display text-[10px] text-[var(--amber)] mb-3">LOCKED SLOTS</div>
        <div className="grid grid-cols-3 gap-4">
          {locked.map((b) => <BadgeTile key={b.id} badge={b} onOpen={() => {}}/>)}
        </div>
      </div>
      <BadgeModal badge={open} onClose={() => setOpen(null)}/>
    </section>
  );
}

window.BadgeCase = BadgeCase;
