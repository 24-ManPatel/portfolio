/* global React */
/* ==========================================================================
   Intro v2 — 3-screen Professor ROWEN (original name) intro + 2x2 menu
   ========================================================================== */

const { useState: useStateI, useEffect: useEffectI } = React;

function useTyper(text, speed = 28, go = true) {
  const [out, setOut] = useStateI("");
  const [done, setDone] = useStateI(false);
  useEffectI(() => {
    if (!go) return;
    setOut(""); setDone(false);
    let i = 0;
    const iv = setInterval(() => {
      i++;
      setOut(text.slice(0, i));
      if (i >= text.length) { clearInterval(iv); setDone(true); }
    }, speed);
    return () => clearInterval(iv);
  }, [text, go, speed]);
  function skip() { setOut(text); setDone(true); }
  return { out, done, skip };
}

const INTRO_SCREENS = [
  {
    kind: "prof",
    body: "Hello there! Welcome to the world of CODE!\n\nMy name is ROWEN. People around here call me the CODE SCHOLAR!",
  },
  {
    kind: "prof",
    body: "This world is inhabited by creatures called SKILLS. For some people, SKILLS are pets. Others use them for battle.\n\nMyself… I study SKILLS as a profession.\n\nOne trainer in particular has caught my eye. His name is MAN PATEL.",
  },
  {
    kind: "battle",
    lines: [
      "A wild RECRUITER drew near!",
      "MAN sent out PORTFOLIO!",
      "What will MAN do?",
    ],
  },
];

function IntroV2({ onDismiss, onFight, onBag, onDex, onRun }) {
  const [screen, setScreen] = useStateI(0);
  const [battleLine, setBattleLine] = useStateI(0);
  const [showMenu, setShowMenu] = useStateI(false);
  const [cursor, setCursor] = useStateI(0);

  const cur = INTRO_SCREENS[screen];
  const textToType = cur.kind === "prof" ? cur.body : cur.lines[battleLine];
  const { out, done, skip } = useTyper(textToType, 28, true);

  const choices = [
    { label: "FIGHT",   action: onFight },
    { label: "BAG",     action: onBag },
    { label: "CODÉDEX", action: onDex },
    { label: "RUN",     action: onRun },
  ];

  function advance() {
    if (!done) { skip(); return; }
    if (cur.kind === "prof") {
      setScreen((s) => s + 1);
      setBattleLine(0);
      return;
    }
    // battle
    if (battleLine < cur.lines.length - 1) {
      setBattleLine((b) => b + 1);
      return;
    }
    setShowMenu(true);
  }

  useEffectI(() => {
    function onKey(e) {
      if (e.key === "Escape") { onDismiss(); return; }
      if (showMenu) {
        if (e.key === "ArrowRight") setCursor((c) => (c % 2 === 0 ? c + 1 : c));
        if (e.key === "ArrowLeft")  setCursor((c) => (c % 2 === 1 ? c - 1 : c));
        if (e.key === "ArrowDown")  setCursor((c) => (c < 2 ? c + 2 : c));
        if (e.key === "ArrowUp")    setCursor((c) => (c > 1 ? c - 2 : c));
        if (e.key === "Enter" || e.key === " ") choices[cursor].action();
      } else {
        if (e.key === "Enter" || e.key === " ") { e.preventDefault(); advance(); }
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [showMenu, cursor, done, screen, battleLine]);

  const isProf = cur.kind === "prof";

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center"
         style={{ background: "rgba(20,32,26,0.55)" }}
         onClick={advance}>
      <button
        onClick={(e) => { e.stopPropagation(); onDismiss(); }}
        className="absolute bottom-4 right-4 font-display text-[9px] px-3 py-2"
        style={{ background:"var(--cream)", color:"var(--forest)", border:"2px solid var(--forest)", boxShadow:"3px 3px 0 0 var(--forest)" }}
      >
        SKIP INTRO ▶
      </button>

      <div className="w-full max-w-[1100px] mx-auto p-4 pb-8 flex items-end gap-4"
           onClick={(e) => e.stopPropagation()}>

        {isProf && (
          <div className="shrink-0 hidden md:block">
            <div className="mono-tile bob" style={{
              width: 140, height: 140, fontSize: 64,
              background: "linear-gradient(180deg, var(--moss)33, var(--moss)11), var(--cream-deep)",
            }}>R</div>
            <div className="font-display text-[10px] text-center mt-2 text-[var(--cream)]">PROF. ROWEN</div>
          </div>
        )}

        <div className="pixel-frame bg-parchment relative flex-1 p-6 crt cursor-pointer"
             style={{ minHeight: 150 }}
             onClick={advance}>
          <button
            onClick={(e) => { e.stopPropagation(); onDismiss(); }}
            className="absolute top-2 right-2 font-display text-[10px] px-2 py-1 border-2 border-[var(--forest)] bg-[var(--cream-deep)]"
            aria-label="close">✕</button>
          <div className="font-dialog text-[26px] leading-[1.15] text-[var(--forest)] whitespace-pre-wrap">
            {out}
            {done && <span className="blink ml-1">▼</span>}
          </div>
          <div className="mt-3 font-mono text-[10px] text-[var(--moss-deep)] opacity-70">
            {done ? "click / space / enter to continue" : "…typing"}
          </div>
        </div>

        {showMenu && (
          <div className="pixel-frame bg-parchment p-4 pop-in" style={{ width: 300 }}>
            <div className="grid grid-cols-2 gap-2 font-display text-[12px]">
              {choices.map((c, i) => (
                <button
                  key={c.label}
                  onMouseEnter={() => setCursor(i)}
                  onClick={c.action}
                  className="text-left py-3 pl-6 pr-2 relative hover:bg-[var(--cream-deep)]"
                >
                  {cursor === i && (
                    <span className="absolute left-1 top-1/2 -translate-y-1/2 text-[var(--copper)]">▶</span>
                  )}
                  {c.label}
                </button>
              ))}
            </div>
            <div className="mt-3 font-mono text-[10px] text-[var(--moss-deep)] opacity-70">
              ↑↓←→ navigate · ENTER select · ESC close
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

window.IntroV2 = IntroV2;
