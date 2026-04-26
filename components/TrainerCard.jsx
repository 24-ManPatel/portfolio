/* global React, CD_DATA */
/* ==========================================================================
   Trainer Card — Gen-era-inspired, fully original art + palette
   ========================================================================== */

const { useState: useStateTC, useEffect: useEffectTC } = React;

function MonogramSprite({ glyph, type, size = 88, bob = true, mythic = false }) {
  const t = CD_DATA.types[type] || CD_DATA.types.iron;
  const frame = (
    <div
      className={"mono-tile " + (bob ? "bob " : "")}
      style={{
        width: size, height: size,
        background: `linear-gradient(180deg, ${t.color}33 0%, ${t.color}22 50%, ${t.color}11 100%), var(--cream-deep)`,
        color: t.ink,
        fontSize: size * 0.45,
        borderColor: mythic ? "transparent" : "var(--forest)",
        borderWidth: mythic ? 0 : 3,
      }}
    >
      {/* Pixel shadow under the glyph */}
      <span style={{
        display: "inline-block",
        transform: "translateY(-4%)",
        textShadow: `3px 3px 0 ${t.ink === "#F4E7C5" ? "rgba(0,0,0,0.35)" : "rgba(255,255,255,0.35)"}`,
      }}>{glyph}</span>
      {/* ground shadow ellipse */}
      <span style={{
        position: "absolute", left: "50%", bottom: 6,
        width: size * 0.55, height: 4,
        background: "rgba(31,46,29,0.30)",
        transform: "translateX(-50%)",
        borderRadius: "50%",
        filter: "blur(1px)",
      }} />
    </div>
  );

  if (!mythic) return frame;

  return (
    <div className="relative" style={{ width: size, height: size }}>
      <div className="holo-border absolute inset-0" style={{ padding: 3 }}>
        <div className="w-full h-full" style={{ background: "var(--cream)" }} />
      </div>
      <div className="absolute inset-[3px]">{frame}</div>
      {/* orbiting sparkles */}
      {[0, 72, 144, 216, 288].map((deg, i) => (
        <span key={i} className="sparkle" style={{
          animationDelay: `${-i * 0.8}s`,
          animationDuration: "4s",
        }}>✦</span>
      ))}
    </div>
  );
}

function TrainerCard({ onChallenge }) {
  const { trainer } = CD_DATA;
  return (
    <section className="relative mx-auto max-w-[1100px] px-6 pt-10 pb-8">
      <div className="pixel-frame-amber relative overflow-hidden" style={{ padding: 0 }}>
        {/* gold inner frame */}
        <div style={{
          border: "3px solid var(--amber)",
          margin: 6,
          padding: 0,
          position: "relative",
        }}>
          <div className="relative crt" style={{
            padding: "28px 28px 24px",
            background: "linear-gradient(180deg, var(--cream) 0%, var(--cream-deep) 100%)",
            backgroundImage: "repeating-linear-gradient(0deg, rgba(31,46,29,0.05) 0 2px, transparent 2px 4px)",
          }}>
            {/* holo shimmer overlay */}
            <div className="absolute inset-0 holo-shimmer" />

            {/* Top strip */}
            <div className="flex items-center justify-between mb-6 relative">
              <div className="font-display text-[11px] text-[var(--forest)]">
                TRAINER CARD
              </div>
              <div className="font-display text-[11px] text-[var(--copper-deep)]">
                ID · {trainer.id}
              </div>
            </div>

            <div className="flex gap-8 relative">
              {/* Left — portrait slot */}
              <div className="shrink-0">
                <div className="pixel-inset" style={{ padding: 10, width: 220 }}>
                  <div style={{
                    width: "100%", aspectRatio: "1/1",
                    background: `repeating-linear-gradient(45deg, var(--cream-deep) 0 8px, var(--cream) 8px 16px)`,
                    border: "2px solid var(--forest)",
                    display: "grid", placeItems: "center",
                    color: "var(--moss-deep)",
                    position: "relative",
                  }}>
                    <div className="text-center">
                      <div className="font-display text-[10px]">[ PORTRAIT ]</div>
                      <div className="font-mono text-[10px] mt-2 opacity-70">drop pixel<br/>avatar here</div>
                    </div>
                    {/* Corner marks */}
                    {["tl","tr","bl","br"].map((c) => (
                      <span key={c} style={{
                        position: "absolute",
                        top: c.startsWith("t") ? 4 : "auto",
                        bottom: c.startsWith("b") ? 4 : "auto",
                        left: c.endsWith("l") ? 4 : "auto",
                        right: c.endsWith("r") ? 4 : "auto",
                        width: 10, height: 10,
                        borderTop: c.startsWith("t") ? "2px solid var(--forest)" : "none",
                        borderBottom: c.startsWith("b") ? "2px solid var(--forest)" : "none",
                        borderLeft: c.endsWith("l") ? "2px solid var(--forest)" : "none",
                        borderRight: c.endsWith("r") ? "2px solid var(--forest)" : "none",
                      }}/>
                    ))}
                  </div>
                  <div className="mt-3 font-display text-[10px] text-center text-[var(--forest)]">
                    CODÉDEX LEAGUE
                  </div>
                </div>
              </div>

              {/* Right — stats */}
              <div className="flex-1 min-w-0">
                <div className="font-display text-[26px] text-[var(--forest)] leading-tight">
                  {trainer.name.toUpperCase()}
                </div>
                <div className="font-dialog text-[22px] text-[var(--moss-deep)] mt-1">
                  {trainer.class} · {trainer.region}
                </div>

                <div className="mt-5 grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-2 font-dialog text-[22px]">
                  <Row label="CURRENT GYM" value={
                    <span className="inline-flex items-center gap-2">
                      {trainer.currentGym}
                      {trainer.gymActive && (
                        <span className="font-display text-[9px] px-2 py-1 text-[var(--forest)] bg-[var(--amber)] border-2 border-[var(--forest)] pulse-glow">ACTIVE</span>
                      )}
                    </span>
                  }/>
                  <Row label="BADGES" value={`${trainer.badges} EARNED`} />
                  <Row label="CODÉDEX" value={
                    <span className="inline-flex items-center gap-2">
                      <span>{trainer.dexProgress.caught} / {trainer.dexProgress.total}</span>
                      <span className="inline-block w-[90px] hp-bar" aria-hidden>
                        <span className="block hp-bar-fill" style={{ width: `${(trainer.dexProgress.caught / trainer.dexProgress.total) * 100}%` }}/>
                      </span>
                    </span>
                  }/>
                  <Row label="EDUCATION" value={trainer.cgpa} />
                </div>

                <div className="mt-5 font-mono text-[13px] text-[var(--forest)] opacity-85 leading-relaxed max-w-[520px]">
                  <span className="font-display text-[10px] text-[var(--copper-deep)]">GOAL ·</span>{" "}
                  {trainer.goal}
                </div>

                <div className="mt-6 flex items-center gap-3 flex-wrap">
                  <button className="btn-pixel" onClick={onChallenge}>
                    VIEW MY TEAM <span aria-hidden>▶</span>
                  </button>
                  <a href="#badges" className="btn-pixel ghost">BADGES</a>
                  <a href="#contact" className="btn-pixel moss">TRADE</a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function Row({ label, value }) {
  return (
    <div className="flex items-baseline gap-3 min-w-0">
      <span className="font-display text-[9px] text-[var(--copper-deep)] shrink-0 whitespace-nowrap">
        {label}
      </span>
      <span className="text-[var(--forest)]">{value}</span>
    </div>
  );
}

window.TrainerCard = TrainerCard;
window.MonogramSprite = MonogramSprite;
