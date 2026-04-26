/* global React, CD_DATA, MonogramSprite */
/* ==========================================================================
   Team cards (6) with flip-to-moves. Slot 6 (Prysm) = mythic.
   ========================================================================== */

const { useState: useStateT } = React;

function TypePill({ type }) {
  const t = CD_DATA.types[type];
  if (!t) return null;
  return (
    <span className="type-pill" style={{ background: t.color, color: t.ink }}>
      {t.label}
    </span>
  );
}

function MoveButton({ move }) {
  const t = CD_DATA.types[move.type];
  return (
    <div
      className="p-2 border-2 border-[var(--forest)] flex flex-col justify-between"
      style={{
        background: t.color + "22",
        minHeight: 54,
      }}
    >
      <div className="font-display text-[8px] leading-tight" style={{ color: "var(--forest)" }}>
        {move.name}
      </div>
      <div className="flex justify-between items-center font-mono text-[10px] mt-1">
        <span className="type-pill" style={{ background: t.color, color: t.ink, fontSize: 7, padding: "2px 5px" }}>
          {t.label}
        </span>
        <span className="text-[var(--forest)] opacity-80">PWR {move.power}</span>
      </div>
    </div>
  );
}

function TeamCard({ mon }) {
  const [flipped, setFlipped] = useStateT(false);
  const [reveal, setReveal] = useStateT(false);
  const t = CD_DATA.types[mon.type];
  const pct = Math.round((mon.level / mon.maxLevel) * 100);

  React.useEffect(() => {
    const obs = new IntersectionObserver((es) => {
      es.forEach((e) => { if (e.isIntersecting) setReveal(true); });
    }, { threshold: 0.35 });
    const el = document.getElementById(`team-${mon.id}`);
    if (el) obs.observe(el);
    return () => obs.disconnect();
  }, [mon.id]);

  return (
    <div
      id={`team-${mon.id}`}
      className="flip-card group"
      style={{ height: 340 }}
      onClick={() => setFlipped((f) => !f)}
    >
      <div className={"flip-inner " + (flipped ? "flipped" : "")}>
        {/* FRONT */}
        <div className="flip-face">
          <div
            className={"pixel-frame h-full p-4 flex flex-col " + (mon.mythic ? "relative" : "")}
            style={{
              background: mon.mythic
                ? "var(--cream)"
                : `linear-gradient(180deg, var(--cream) 0%, ${t.color}15 100%)`,
              transition: "transform 160ms, box-shadow 160ms",
            }}
          >
            {mon.mythic && (
              <div className="absolute -inset-[3px] holo-border -z-0"
                   style={{ padding: 3 }} aria-hidden>
                <div className="w-full h-full" style={{ background: "var(--cream)" }} />
              </div>
            )}
            <div className="relative z-10 flex flex-col h-full">
              {/* top row */}
              <div className="flex items-start justify-between">
                <div className="font-display text-[11px] text-[var(--forest)]">
                  {mon.name}
                </div>
                <div className="flex items-center gap-1">
                  <TypePill type={mon.type} />
                  {mon.mythic && (
                    <span className="type-pill" style={{ background: "var(--amber)", color: "var(--forest)" }}>
                      ✦ MYTHIC
                    </span>
                  )}
                </div>
              </div>

              {/* sprite */}
              <div className="flex-1 grid place-items-center my-3">
                <MonogramSprite glyph={mon.glyph} type={mon.type} size={128} mythic={!!mon.mythic} />
              </div>

              {/* level + hp bar */}
              <div className="font-display text-[9px] text-[var(--forest)] mb-1 flex justify-between">
                <span>LV. {mon.level}</span>
                <span className="opacity-70">EXP {pct}%</span>
              </div>
              <div className="hp-bar" aria-label={`level ${mon.level}`}>
                <div className="hp-bar-fill" style={{
                  width: reveal ? `${pct}%` : "0%",
                  background: t.color,
                }}/>
              </div>

              <div className="mt-3 font-dialog text-[18px] text-[var(--forest)] leading-[1.05]">
                {mon.skill}
              </div>
              <div className="font-mono text-[10px] text-[var(--moss-deep)] mt-1 opacity-80">
                {mon.tagline}
              </div>

              <div className="mt-2 font-mono text-[9px] text-[var(--copper-deep)] opacity-80 text-right">
                ▸ tap for moves
              </div>
            </div>
          </div>
        </div>

        {/* BACK */}
        <div className="flip-face flip-back">
          <div
            className="pixel-frame h-full p-4 flex flex-col"
            style={{ background: "var(--cream)" }}
          >
            <div className="flex items-center justify-between">
              <div className="font-display text-[11px] text-[var(--forest)]">
                {mon.name} · MOVES
              </div>
              <span className="font-mono text-[10px] opacity-70">tap to flip</span>
            </div>
            <div className="grid grid-cols-2 gap-2 mt-3 flex-1">
              {mon.moves.map((m) => <MoveButton key={m.name} move={m} />)}
            </div>
            <div className="mt-3 pixel-inset p-2 font-dialog text-[18px] leading-tight">
              <span className="font-display text-[8px] text-[var(--copper-deep)]">ABILITY ·</span>{" "}
              {mon.skill}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function TeamSection() {
  return (
    <section id="team" className="mx-auto max-w-[1100px] px-6 py-14">
      <SectionHeader eyebrow="PARTY" title="MY TEAM OF SIX" sub="Six fully-evolved stack-mates. Click a card to reveal their moves." />
      <div className="grid grid-cols-2 md:grid-cols-3 gap-5 mt-8">
        {CD_DATA.team.map((m) => <TeamCard key={m.id} mon={m} />)}
      </div>

      {/* PC Box */}
      <div className="mt-12 pixel-frame p-5">
        <div className="flex items-center justify-between mb-4">
          <div className="font-display text-[11px] text-[var(--forest)]">STORAGE · BOX A</div>
          <div className="font-dialog text-[18px] text-[var(--moss-deep)]">extra tools in the PC</div>
        </div>
        <div className="grid grid-cols-4 md:grid-cols-7 gap-2">
          {CD_DATA.pcBox.map((name, i) => (
            <div key={name} className="pixel-inset p-2 flex flex-col items-center gap-1"
                 style={{ animation: `pop-in 240ms ${i * 40}ms backwards` }}>
              <div style={{
                width: 28, height: 28,
                border: "2px solid var(--forest)",
                background: "var(--cream)",
                display: "grid", placeItems: "center",
                fontFamily: "'Press Start 2P'", fontSize: 12,
                color: "var(--forest)",
              }}>
                {name[0]}
              </div>
              <div className="font-mono text-[10px] text-center leading-tight">{name}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function SectionHeader({ eyebrow, title, sub }) {
  return (
    <div className="relative">
      <div className="font-display text-[10px] text-[var(--copper-deep)]">{eyebrow}</div>
      <div className="font-display text-[20px] md:text-[24px] text-[var(--forest)] mt-2">
        {title}
      </div>
      {sub && <div className="font-dialog text-[20px] text-[var(--moss-deep)] mt-1">{sub}</div>}
      <div className="mt-3 h-[3px] w-24 bg-[var(--forest)]" />
    </div>
  );
}

window.TeamSection = TeamSection;
window.SectionHeader = SectionHeader;
window.TypePill = TypePill;
