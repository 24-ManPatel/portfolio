/* global React, CD_DATA, TrainerCard, TeamSection, BadgeCase, Codedex, TrophyHall, TradeScreen, SecretBase, IntroV2, RecruiterMode, RegionSwitcher */
/* ==========================================================================
   Codédex League — App shell v2
   ========================================================================== */

const { useState: useStateApp, useEffect: useEffectApp } = React;

const TWEAK_DEFAULTS = /*EDITMODE-BEGIN*/{
  "region":       "meadow",
  "density":      "comfy",
  "shinyStyle":   "holo",
  "scanlines":    true,
  "introOnLoad":  true
}/*EDITMODE-END*/;

function BootSplash({ onDone }) {
  useEffectApp(() => { const t = setTimeout(onDone, 650); return () => clearTimeout(t); }, []);
  return (
    <div className="fixed inset-0 z-[100] grid place-items-center" style={{ background: "var(--forest)" }}>
      <div className="flex flex-col items-center gap-4">
        <svg viewBox="0 0 64 64" width="72" height="72" className="spin">
          <circle cx="32" cy="32" r="28" fill="var(--copper)" stroke="var(--cream)" strokeWidth="4"/>
          <path d="M4 32 h56" stroke="var(--cream)" strokeWidth="4"/>
          <circle cx="32" cy="32" r="9" fill="var(--cream)" stroke="var(--forest)" strokeWidth="3"/>
          <circle cx="32" cy="32" r="3" fill="var(--forest)"/>
        </svg>
        <div className="font-display text-[12px] text-[var(--cream)]">MAN PATEL — TRAINER CARD</div>
        <div className="font-dialog text-[18px] text-[var(--amber-soft)] blink">loading trainer data…</div>
      </div>
    </div>
  );
}

function ScrollProgress() {
  const [pct, setPct] = useStateApp(0);
  useEffectApp(() => {
    function onScroll() {
      const h = document.documentElement;
      const max = h.scrollHeight - h.clientHeight;
      setPct(max > 0 ? (h.scrollTop / max) * 100 : 0);
    }
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  return (
    <div style={{ position: "fixed", top: 0, left: 0, right: 0, height: 3, zIndex: 60, background: "transparent" }}>
      <div style={{ height: "100%", width: `${pct}%`, background: "var(--copper)", transition: "width 80ms linear" }}/>
    </div>
  );
}

function ScrollTop() {
  const [show, setShow] = useStateApp(false);
  useEffectApp(() => {
    function onScroll() {
      const h = document.documentElement;
      setShow(h.scrollTop / (h.scrollHeight - h.clientHeight) > 0.5);
    }
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  if (!show) return null;
  return (
    <button
      onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
      style={{
        position:"fixed", bottom: 80, right: 20, zIndex: 40,
        width: 44, height: 44, border: "2px solid var(--forest)",
        background: "var(--amber)", boxShadow: "3px 3px 0 0 var(--forest)",
        display:"grid", placeItems:"center", cursor:"pointer",
      }}
      aria-label="Back to top">
      <svg viewBox="0 0 24 24" width="22" height="22">
        <polygon points="12,4 20,16 4,16" fill="var(--forest)"/>
      </svg>
    </button>
  );
}

function TopNav({ onRecruiter, region, onRegion }) {
  return (
    <div className="sticky top-0 z-40" style={{ background: "var(--forest)", borderBottom: "3px solid var(--amber)" }}>
      <div className="mx-auto max-w-[1100px] px-6 py-3 flex items-center justify-between gap-3 flex-wrap">
        <div className="flex items-center gap-3">
          <svg viewBox="0 0 44 44" width="28" height="28">
            <circle cx="22" cy="22" r="18" fill="var(--copper)" stroke="var(--cream)" strokeWidth="2.5"/>
            <path d="M4 22 h36" stroke="var(--cream)" strokeWidth="2.5"/>
            <circle cx="22" cy="22" r="6" fill="var(--cream)" stroke="var(--forest)" strokeWidth="2"/>
          </svg>
          <span className="font-display text-[11px] text-[var(--cream)]">MAN PATEL — TRAINER CARD</span>
        </div>
        <div className="hidden md:flex items-center gap-5 font-display text-[9px] text-[var(--amber-soft)]">
          <a href="#team" className="hover:text-[var(--amber)]">TEAM</a>
          <a href="#badges" className="hover:text-[var(--amber)]">BADGES</a>
          <a href="#dex" className="hover:text-[var(--amber)]">DEX</a>
          <a href="#trophies" className="hover:text-[var(--amber)]">HALL</a>
          <a href="#secret-base" className="hover:text-[var(--amber)]">BASE</a>
          <a href="#contact" className="hover:text-[var(--amber)]">TRADE</a>
        </div>
        <div className="flex items-center gap-2">
          <RegionSwitcher value={region} onChange={onRegion}/>
          <button onClick={onRecruiter}
            className="font-display text-[9px] px-3 py-2 border-2 border-[var(--amber)] text-[var(--forest)] bg-[var(--amber)] hover:bg-[var(--amber-soft)]">
            RECRUITER (R)
          </button>
        </div>
      </div>
    </div>
  );
}

function NotFound({ onHome }) {
  return (
    <div className="min-h-screen grid place-items-center bg-parchment p-6">
      <div className="pixel-frame p-8 max-w-[520px] text-center">
        <div className="font-display text-[14px] text-[var(--copper-deep)]">404</div>
        <div className="font-display text-[18px] text-[var(--forest)] mt-3">PATH UNREACHABLE</div>
        <div className="font-dialog text-[22px] text-[var(--moss-deep)] mt-3">
          "This route requires a TIDE-type."
        </div>
        <button className="btn-pixel mt-5" onClick={onHome}>← BACK TO TRAINER CARD</button>
      </div>
    </div>
  );
}

function TweaksPanel({ values, onChange, onClose }) {
  const set = (k, v) => {
    const next = { ...values, [k]: v };
    onChange(next);
    try { window.parent.postMessage({ type: "__edit_mode_set_keys", edits: { [k]: v } }, "*"); } catch(e){}
  };
  return (
    <div className="tweaks-panel pixel-frame p-4" style={{ background: "var(--cream)" }}>
      <div className="flex items-center justify-between mb-3">
        <div className="font-display text-[10px]">TWEAKS</div>
        <button onClick={onClose} className="font-display text-[10px] px-2 py-1 border-2 border-[var(--forest)] bg-[var(--cream-deep)]">✕</button>
      </div>
      <Field label="REGION">
        <Select value={values.region} onChange={(v) => set("region", v)}
          options={[["meadow","Meadow"],["ember","Ember"],["tide","Tide"],["frost","Frost"]]}/>
      </Field>
      <Field label="DENSITY">
        <Select value={values.density} onChange={(v) => set("density", v)}
          options={[["comfy","Comfy"],["compact","Compact"]]}/>
      </Field>
      <Field label="MYTHIC STYLE">
        <Select value={values.shinyStyle} onChange={(v) => set("shinyStyle", v)}
          options={[["holo","Holo rainbow"],["prism","Prism gold"],["none","Off"]]}/>
      </Field>
      <Field label="SCANLINES"><Toggle value={values.scanlines} onChange={(v) => set("scanlines", v)}/></Field>
      <Field label="INTRO ON LOAD"><Toggle value={values.introOnLoad} onChange={(v) => set("introOnLoad", v)}/></Field>
    </div>
  );
}
function Field({ label, children }) {
  return (
    <div className="flex items-center justify-between gap-3 mb-2">
      <div className="font-display text-[8px] text-[var(--copper-deep)]">{label}</div>
      <div>{children}</div>
    </div>
  );
}
function Select({ value, onChange, options }) {
  return (
    <select value={value} onChange={(e) => onChange(e.target.value)}
      className="font-dialog text-[16px] border-2 border-[var(--forest)] bg-[var(--cream-deep)] px-2 py-1">
      {options.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
    </select>
  );
}
function Toggle({ value, onChange }) {
  return (
    <button onClick={() => onChange(!value)}
      className="font-display text-[9px] px-2 py-1 border-2 border-[var(--forest)]"
      style={{ background: value ? "var(--amber)" : "var(--cream-deep)" }}>
      {value ? "ON" : "OFF"}
    </button>
  );
}

function App() {
  const [booting, setBooting] = useStateApp(true);
  const [intro, setIntro] = useStateApp(false);
  const [wiping, setWiping] = useStateApp(false);
  const [recruiter, setRecruiter] = useStateApp(() => localStorage.getItem("cd.recruiter") === "1");
  const [tweaks, setTweaks] = useStateApp(() => {
    const saved = localStorage.getItem("cd.region");
    return { ...TWEAK_DEFAULTS, region: saved || TWEAK_DEFAULTS.region };
  });
  const [tweaksOpen, setTweaksOpen] = useStateApp(false);
  const [notFound, setNotFound] = useStateApp(false);

  // Region persistence
  useEffectApp(() => { localStorage.setItem("cd.region", tweaks.region); }, [tweaks.region]);
  useEffectApp(() => { localStorage.setItem("cd.recruiter", recruiter ? "1" : "0"); }, [recruiter]);

  // Edit mode (tweaks)
  useEffectApp(() => {
    function onMsg(e) {
      const d = e.data || {};
      if (d.type === "__activate_edit_mode") setTweaksOpen(true);
      if (d.type === "__deactivate_edit_mode") setTweaksOpen(false);
    }
    window.addEventListener("message", onMsg);
    try { window.parent.postMessage({ type: "__edit_mode_available" }, "*"); } catch(e){}
    return () => window.removeEventListener("message", onMsg);
  }, []);

  // Intro gating
  useEffectApp(() => {
    if (!booting && tweaks.introOnLoad && !recruiter) {
      const seen = sessionStorage.getItem("cd.introSeen");
      if (!seen) setIntro(true);
    }
  }, [booting, tweaks.introOnLoad, recruiter]);

  // Keyboard shortcuts (R toggles recruiter)
  useEffectApp(() => {
    function onKey(e) {
      if (e.target && ["INPUT","TEXTAREA","SELECT"].includes(e.target.tagName)) return;
      if (e.key === "r" || e.key === "R") { setRecruiter((v) => !v); }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  // 404 handling for unknown hashes
  useEffectApp(() => {
    const VALID = ["", "#team","#badges","#dex","#trophies","#secret-base","#contact"];
    function check() {
      const h = window.location.hash;
      setNotFound(h && !VALID.includes(h));
    }
    check();
    window.addEventListener("hashchange", check);
    return () => window.removeEventListener("hashchange", check);
  }, []);

  function dismissIntro(withWipe = false) {
    sessionStorage.setItem("cd.introSeen", "1");
    if (withWipe) { setWiping(true); setTimeout(() => setWiping(false), 440); }
    setIntro(false);
  }
  function scrollTo(id) {
    setTimeout(() => {
      const el = document.getElementById(id);
      if (el) window.scrollTo({ top: el.offsetTop - 60, behavior: "smooth" });
    }, 200);
  }
  function downloadResume() {
    const a = document.createElement("a");
    a.href = CD_DATA.trainer.resumePdf;
    a.download = CD_DATA.trainer.resumePdf;
    document.body.appendChild(a); a.click(); a.remove();
  }

  const regionsMap = (CD_DATA && CD_DATA.regions) || {};
  const rawRegion = regionsMap[tweaks.region] || regionsMap.meadow || {};
  // Strip non-CSS-var keys (name, emblem) from the palette we spread into style
  const paletteVars = {};
  for (const k in rawRegion) {
    if (k.startsWith("--")) paletteVars[k] = rawRegion[k];
  }
  const density = tweaks.density === "compact" ? 0.9 : 1;

  if (recruiter) return <RecruiterMode onExit={() => setRecruiter(false)}/>;
  if (notFound) return (
    <div style={{ ...paletteVars }}>
      <NotFound onHome={() => { window.location.hash = ""; setNotFound(false); }}/>
    </div>
  );

  return (
    <div style={{ ...paletteVars, fontSize: `${density * 100}%` }}>
      {booting && <BootSplash onDone={() => setBooting(false)}/>}
      {wiping && <div className="battle-wipe"/>}

      <ScrollProgress/>
      <TopNav
        onRecruiter={() => setRecruiter(true)}
        region={tweaks.region}
        onRegion={(r) => setTweaks({ ...tweaks, region: r })}
      />

      <main className={"bg-parchment " + (tweaks.scanlines ? "bg-scanlines" : "")}>
        <TrainerCard onChallenge={() => {
          setWiping(true);
          setTimeout(() => { setWiping(false); scrollTo("team"); }, 420);
        }}/>
        <TeamSection/>
        <BadgeCase/>
        <Codedex/>
        <TrophyHall/>
        <SecretBase/>
        <TradeScreen/>
      </main>

      {intro && (
        <IntroV2
          onDismiss={() => dismissIntro(false)}
          onFight={() => { dismissIntro(true); scrollTo("team"); }}
          onBag={() => { dismissIntro(false); downloadResume(); }}
          onDex={() => { dismissIntro(false); scrollTo("badges"); }}
          onRun={() => { dismissIntro(false); setRecruiter(true); }}
        />
      )}

      <ScrollTop/>

      <div style={{ position: "fixed", bottom: 20, left: 20, zIndex: 30, display: "flex", gap: 8 }}>
        <button onClick={() => setIntro(true)}
          className="font-display text-[9px] px-3 py-2"
          style={{ background:"var(--cream)", color:"var(--forest)", border:"2px solid var(--forest)", boxShadow:"3px 3px 0 0 var(--forest)" }}>
          ↻ REPLAY INTRO
        </button>
        {!tweaksOpen && (
          <button onClick={() => setTweaksOpen(true)}
            className="font-display text-[9px] px-3 py-2"
            style={{ background:"var(--amber)", color:"var(--forest)", border:"2px solid var(--forest)", boxShadow:"3px 3px 0 0 var(--forest)" }}>
            ⚙ TWEAKS
          </button>
        )}
      </div>
      {tweaksOpen && <TweaksPanel values={tweaks} onChange={setTweaks} onClose={() => setTweaksOpen(false)}/>}
    </div>
  );
}

ReactDOM.createRoot(document.getElementById("root")).render(<App/>);
