/* global React, CD_DATA, SectionHeader */
/* ==========================================================================
   Codédex + Trophy Hall + Trade Screen (v2) + Secret Base
   ========================================================================== */

const { useState: useStateD, useEffect: useEffectD, useRef: useRefD } = React;

/* ---------- Orb icon (original — not a Poké Ball) ---------- */
function Orb({ filled, color = "var(--copper)", label, onHover, onLeave, onClick, delay = 0, size = 44 }) {
  return (
    <button className="relative group" style={{ width: size, height: size, animation: `pop-in 260ms ${delay}ms backwards` }}
            onMouseEnter={onHover} onMouseLeave={onLeave} onClick={onClick} aria-label={label}>
      <svg viewBox="0 0 44 44" width={size} height={size} style={{ imageRendering: "pixelated" }}>
        <circle cx="22" cy="22" r="18" fill={filled ? color : "#A89978"} stroke="var(--forest)" strokeWidth="2.5"/>
        <path d="M4 22 h36" stroke="var(--forest)" strokeWidth="2.5"/>
        <circle cx="22" cy="22" r="6" fill="var(--cream)" stroke="var(--forest)" strokeWidth="2.5"/>
        <circle cx="22" cy="22" r="2.5" fill="var(--forest)"/>
        {filled && <circle cx="15" cy="14" r="2" fill="rgba(255,255,255,0.7)"/>}
        {!filled && <text x="22" y="27" textAnchor="middle" fontFamily="'Press Start 2P'" fontSize="10" fill="var(--forest)">?</text>}
      </svg>
    </button>
  );
}

function Codedex() {
  const [hoverName, setHoverName] = useStateD(null);
  const [hoverCtx, setHoverCtx] = useStateD(null);
  const [status, setStatus] = useStateD(null);

  function setHover(name, captured) {
    setHoverName(name);
    setStatus(captured ? "Captured" : "In Training");
    const ctx = captured ? CD_DATA.codedex.context[name] : null;
    setHoverCtx(ctx || null);
  }
  function clearHover() { setHoverName(null); setHoverCtx(null); setStatus(null); }

  return (
    <section id="dex" className="mx-auto max-w-[1100px] px-6 py-14">
      <SectionHeader eyebrow="CODÉDEX" title="SKILLS · CAUGHT & IN-TRAINING"
        sub="Captured skills deployed in real projects. Training candidates on deck."/>

      <div className="mt-8 relative">
        <div className="relative p-5" style={{
          background: "linear-gradient(180deg, #8A3D12 0%, #B4541F 100%)",
          border: "3px solid var(--forest)", boxShadow: "6px 6px 0 0 var(--forest)",
        }}>
          <div className="flex items-center gap-3 mb-4">
            <div style={{ width: 44, height: 44, borderRadius: "50%",
              background: "radial-gradient(circle at 30% 30%, #BFEBFF, #3C6D8F 70%)",
              border: "3px solid var(--forest)" }}/>
            <div className="flex gap-2">
              <span style={{ width: 12, height: 12, borderRadius: "50%", background: "#DC5555", border: "2px solid var(--forest)" }}/>
              <span style={{ width: 12, height: 12, borderRadius: "50%", background: "#E6B800", border: "2px solid var(--forest)" }}/>
              <span style={{ width: 12, height: 12, borderRadius: "50%", background: "#7AC74C", border: "2px solid var(--forest)" }}/>
            </div>
            <div className="ml-auto font-display text-[10px] text-[var(--cream)]">CODÉDEX v2.6</div>
          </div>

          <div className="pixel-inset p-5 relative crt"
               style={{ background: "linear-gradient(180deg, #E8EBD0 0%, #D4DDB8 100%)" }}>
            <div className="flex items-center justify-between mb-3 flex-wrap gap-2">
              <div className="font-display text-[10px] text-[var(--forest)]">
                CAPTURED · {CD_DATA.codedex.caught.length} / 40
              </div>
              <div className="font-dialog text-[18px] text-[var(--moss-deep)] min-h-[24px]">
                {hoverName ? (
                  <span>
                    » <b>{hoverName}</b>
                    <span className="ml-2 type-pill" style={{
                      background: status === "Captured" ? "var(--moss)" : "var(--cream-deep)",
                      color: status === "Captured" ? "var(--cream)" : "var(--forest)",
                      fontSize: 8,
                    }}>{status}</span>
                    {hoverCtx && <span className="ml-2 font-mono text-[12px] opacity-80">· {hoverCtx}</span>}
                  </span>
                ) : "hover an orb for entry"}
              </div>
            </div>

            <div className="grid grid-cols-7 md:grid-cols-10 gap-2 mb-5">
              {CD_DATA.codedex.caught.map((name, i) => (
                <Orb key={name} filled
                  color={["#B4541F","#3C6D8F","#5A8A3A","#D89B2C","#6B3E8A","#B96A8A"][i % 6]}
                  label={name}
                  onHover={() => setHover(name, true)}
                  onLeave={clearHover}
                  delay={i * 20}/>
              ))}
            </div>

            <div className="h-[2px] bg-[var(--forest)] opacity-40 my-4" />

            <div className="font-display text-[10px] text-[var(--forest)] mb-2">
              IN TRAINING · {CD_DATA.codedex.training.length}
            </div>
            <div className="grid grid-cols-7 md:grid-cols-10 gap-2">
              {CD_DATA.codedex.training.map((name, i) => (
                <Orb key={name} filled={false} label={name}
                  onHover={() => setHover(name, false)}
                  onLeave={clearHover}
                  delay={i * 18}/>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ---------- Trophies ---------- */
function Trophy({ t }) {
  const gold = t.medal === "GOLD";
  return (
    <div className="pixel-frame-sm p-4 flex gap-3 items-start" style={{
      background: gold ? "linear-gradient(180deg, #FFE290 0%, #D89B2C 100%)"
                       : "linear-gradient(180deg, #E0E0EA 0%, #9DA2B6 100%)",
    }}>
      <div className="shrink-0" style={{
        width: 48, height: 48, border: "2px solid var(--forest)",
        background: gold ? "#FFE290" : "#E0E0EA", display: "grid", placeItems: "center",
      }}>
        <svg width="36" height="36" viewBox="0 0 36 36">
          <path d="M8 6 h20 v10 a10 10 0 0 1 -20 0 z" fill="var(--forest)" stroke="var(--forest)" strokeWidth="2"/>
          <rect x="14" y="22" width="8" height="4" fill="var(--forest)"/>
          <rect x="10" y="26" width="16" height="4" fill="var(--forest)"/>
          <circle cx="18" cy="14" r="3" fill={gold ? "#FFE290" : "#E0E0EA"}/>
        </svg>
      </div>
      <div className="min-w-0">
        <div className="font-display text-[9px] text-[var(--forest)]">{t.title.toUpperCase()}</div>
        <div className="font-mono text-[11px] text-[var(--forest)] mt-1 opacity-90 leading-relaxed">{t.detail}</div>
      </div>
    </div>
  );
}
function TrophyHall() {
  return (
    <section id="trophies" className="px-6 py-14" style={{ background: "var(--velvet-deep)" }}>
      <div className="mx-auto max-w-[1100px]">
        <div className="text-[var(--cream)]">
          <div className="font-display text-[10px] text-[var(--amber)]">HALL OF FAME</div>
          <div className="font-display text-[20px] md:text-[24px] mt-2">TROPHIES & CERTIFICATIONS</div>
          <div className="font-dialog text-[20px] text-[var(--amber-soft)] mt-1 opacity-90">
            Recorded achievements in the League archive.
          </div>
          <div className="mt-3 h-[3px] w-24 bg-[var(--amber)]" />
        </div>
        <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-4">
          {CD_DATA.trophies.map((t) => <Trophy key={t.title} t={t}/>)}
        </div>
      </div>
    </section>
  );
}

/* ---------- Secret Base ---------- */
function SecretBase() {
  const [sel, setSel] = useStateD(null);
  const { secretBase } = CD_DATA;
  const COLS = 7, ROWS = 5;
  const TILE = 72;

  return (
    <section id="secret-base" className="mx-auto max-w-[1100px] px-6 py-14">
      <SectionHeader eyebrow="SECRET BASE" title="MAN'S HIDEOUT"
        sub="Every trainer needs a place to recharge."/>

      {/* Dialog box */}
      <div className="mt-6 pixel-frame bg-parchment p-4">
        <div className="font-dialog text-[22px] leading-tight">
          {secretBase.greeting}
          <span className="blink ml-1">▼</span>
        </div>
      </div>

      <div className="mt-6 grid md:grid-cols-[auto_1fr] gap-6 items-start">
        {/* Room grid */}
        <div className="pixel-frame p-4 mx-auto" style={{ background: "#6B4A2A" }}>
          <div style={{
            position: "relative",
            width: COLS * TILE, maxWidth: "100%",
            height: ROWS * TILE,
            background: `
              repeating-linear-gradient(0deg,  #8A6A3A 0 ${TILE}px, #7A5A2A ${TILE}px ${TILE*2}px),
              repeating-linear-gradient(90deg, rgba(0,0,0,0.12) 0 1px, transparent 1px ${TILE}px),
              repeating-linear-gradient(0deg,  rgba(0,0,0,0.12) 0 1px, transparent 1px ${TILE}px)
            `,
            border: "3px solid var(--forest)",
            boxShadow: "inset 0 0 0 3px #4A2E18",
          }}>
            {/* back wall band */}
            <div style={{ position:"absolute", top:0, left:0, right:0, height: TILE * 0.6,
              background: "linear-gradient(180deg, #C9A26A 0%, #A88445 100%)",
              borderBottom: "3px solid #4A2E18" }}/>

            {/* trainer sprite (center) */}
            <div style={{
              position:"absolute", left: COLS*TILE/2 - 24, top: ROWS*TILE/2 - 24,
              width: 48, height: 48,
            }} className="bob">
              <div className="mono-tile" style={{ width: 48, height: 48, fontSize: 22, borderWidth:2 }}>M</div>
            </div>

            {/* furniture */}
            {secretBase.items.map((it) => {
              const active = sel?.id === it.id;
              return (
                <button key={it.id}
                  onClick={() => setSel(it)}
                  className="absolute grid place-items-center"
                  style={{
                    left: it.x * TILE + 6, top: it.y * TILE + 6,
                    width: TILE - 12, height: TILE - 12,
                    background: active ? "var(--amber)" : "var(--cream)",
                    border: "2px solid var(--forest)",
                    boxShadow: active ? "0 0 0 3px var(--amber-soft)" : "2px 2px 0 0 var(--forest)",
                    fontSize: 28, cursor: "pointer",
                  }}
                  aria-label={it.label}
                  title={it.label}
                >
                  {it.icon}
                </button>
              );
            })}
          </div>
          <div className="font-mono text-[10px] text-[var(--moss-deep)] text-center mt-2 opacity-70">
            click items to examine
          </div>
        </div>

        {/* Info panel */}
        <div className="pixel-frame bg-parchment p-5 min-h-[260px]">
          {sel ? (
            <>
              <div className="flex items-center gap-3">
                <div style={{ fontSize: 36 }}>{sel.icon}</div>
                <div>
                  <div className="font-display text-[11px] text-[var(--forest)]">{sel.label.toUpperCase()}</div>
                  <div className="font-dialog text-[22px] text-[var(--moss-deep)]">{sel.title}</div>
                </div>
              </div>
              <div className="mt-4 pixel-inset p-3">
                <div className="font-display text-[8px] text-[var(--copper-deep)] mb-2">ENTRIES</div>
                <ul className="font-dialog text-[20px] leading-snug">
                  {sel.lines.map((l, i) => <li key={i}>· {l}</li>)}
                </ul>
                <div className="font-mono text-[10px] opacity-60 mt-3 italic">{sel.hint}</div>
              </div>
            </>
          ) : (
            <div className="font-dialog text-[22px] text-[var(--moss-deep)] opacity-80">
              Examine an item in the room to learn more about MAN.
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

/* ---------- Trade Screen v2 ---------- */
function PixelTrainer({ label, glyph = "M", accent = "var(--moss)" }) {
  return (
    <div className="flex flex-col items-center gap-2">
      <div className="mono-tile bob" style={{
        width: 120, height: 120, fontSize: 60,
        background: `linear-gradient(180deg, ${accent}33, ${accent}11), var(--cream-deep)`,
      }}>{glyph}</div>
      <div className="font-display text-[10px]">{label}</div>
    </div>
  );
}

function LinkCable() {
  return (
    <div className="w-full max-w-[340px] relative h-16">
      <svg viewBox="0 0 340 64" width="100%" height="64" preserveAspectRatio="none">
        <path d="M 0 32 Q 85 0 170 32 T 340 32" stroke="var(--forest)" strokeWidth="4" fill="none"/>
        <path d="M 0 32 Q 85 0 170 32 T 340 32" stroke="var(--amber)" strokeWidth="2" fill="none" strokeDasharray="6 6">
          <animate attributeName="stroke-dashoffset" from="0" to="-24" dur="1s" repeatCount="indefinite"/>
        </path>
        <circle r="6" fill="var(--amber)" stroke="var(--forest)" strokeWidth="2">
          <animateMotion dur="2.2s" repeatCount="indefinite"
            path="M 0 32 Q 85 0 170 32 T 340 32"/>
        </circle>
      </svg>
      <div className="font-dialog text-[20px] text-[var(--moss-deep)] text-center">◂ connecting ▸</div>
    </div>
  );
}

function TradeOrb({ colorA, colorB, label, value, href, onHover, onLeave }) {
  return (
    <a href={href} target="_blank" rel="noreferrer"
       onMouseEnter={onHover} onMouseLeave={onLeave}
       className="pixel-inset p-3 flex items-center gap-3 hover:bg-[var(--amber-soft)] transition-colors">
      <svg viewBox="0 0 44 44" width="40" height="40">
        <circle cx="22" cy="22" r="18" fill={colorA} stroke="var(--forest)" strokeWidth="2.5"/>
        <path d="M4 22 A18 18 0 0 1 40 22 Z" fill={colorB} stroke="var(--forest)" strokeWidth="2.5"/>
        <path d="M4 22 h36" stroke="var(--forest)" strokeWidth="2.5"/>
        <circle cx="22" cy="22" r="6" fill="var(--cream)" stroke="var(--forest)" strokeWidth="2"/>
        <circle cx="15" cy="14" r="2" fill="rgba(255,255,255,0.7)"/>
      </svg>
      <div className="min-w-0">
        <div className="font-display text-[8px] text-[var(--copper-deep)]">{label}</div>
        <div className="font-dialog text-[18px] truncate">{value}</div>
      </div>
    </a>
  );
}

function TradeScreen() {
  const { trainer } = CD_DATA;
  const [hover, setHover] = useStateD(null);

  return (
    <section id="contact" className="mx-auto max-w-[1100px] px-6 py-14">
      <SectionHeader eyebrow="TRADE" title="LINK-CABLE REQUEST"
        sub="Initiate a connection to discuss collaboration, roles, or side-quests."/>

      <div className="mt-8 pixel-frame p-6" style={{
        background: `
          linear-gradient(180deg, rgba(255,205,210,0.45), rgba(232,184,170,0.55)),
          repeating-conic-gradient(#F2C9C5 0% 25%, #E6B3AE 0% 50%)`,
        backgroundSize: "auto, 40px 40px",
      }}>
        <div className="pixel-inset p-6" style={{ background: "var(--cream)" }}>
          {/* dialogue */}
          <div className="pixel-frame-sm p-3 mb-5" style={{ background: "var(--cream-deep)" }}>
            <div className="font-dialog text-[20px] leading-tight">
              "You are about to trade contacts with MAN."<br/>
              "Is this OK?"<span className="blink ml-1">▼</span>
            </div>
          </div>

          <div className="flex items-center justify-between gap-6 flex-wrap">
            <PixelTrainer label="MAN" glyph="M" accent="var(--moss)"/>
            <LinkCable/>
            <PixelTrainer label="VISITOR" glyph="?" accent="var(--copper)"/>
          </div>

          <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-3">
            <TradeOrb colorA="#D4A84B" colorB="#8B6A1F" label="SIGNAL ORB · EMAIL"
                      value={trainer.email} href={`mailto:${trainer.email}`}
                      onHover={() => setHover("email")} onLeave={() => setHover(null)}/>
            <TradeOrb colorA="#3C6D8F" colorB="#1F3A50" label="NETWORK ORB · LINKEDIN"
                      value="@manpatel" href={trainer.linkedin}
                      onHover={() => setHover("li")} onLeave={() => setHover(null)}/>
            <TradeOrb colorA="#6B3E8A" colorB="#3A1E4F" label="SOURCE ORB · GITHUB"
                      value="@manpatel240406" href={trainer.github}
                      onHover={() => setHover("gh")} onLeave={() => setHover(null)}/>
          </div>

          <div className="mt-6 flex items-center gap-3 flex-wrap">
            <a className="btn-pixel" href={`mailto:${trainer.email}`}>
              CONFIRM TRADE ▶
            </a>
            <button className="btn-pixel ghost" onClick={() => navigator.clipboard?.writeText(trainer.email)}>
              COPY EMAIL
            </button>
            <a className="btn-pixel amber" href={trainer.resumePdf} download>
              DOWNLOAD RÉSUMÉ
            </a>
          </div>
        </div>
      </div>

      <div className="mt-10 text-center font-mono text-[11px] text-[var(--moss-deep)] opacity-70">
        Codédex League · Region of Gujarat · © MAN 2026 · Built with cream, moss, and amber.
      </div>
    </section>
  );
}

window.Codedex = Codedex;
window.TrophyHall = TrophyHall;
window.TradeScreen = TradeScreen;
window.SecretBase = SecretBase;
