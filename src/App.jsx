import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { AppProvider } from "./shell/AppProvider.jsx";
import { Nav } from "./shell/Nav.jsx";
import { Resume } from "./shell/Resume.jsx";
import { Town } from "./sections/Town.jsx";
import { Work } from "./sections/Work.jsx";
import { Projects } from "./sections/Projects.jsx";
import { Skills } from "./sections/Skills.jsx";
import { Battle } from "./sections/Battle.jsx";
import { Awards } from "./sections/Awards.jsx";
import { Hobbies } from "./sections/Hobbies.jsx";
import { Contact } from "./sections/Contact.jsx";

/* Links shared before the redesign still land in the right place. */
const MOVED = { team: "skills", dex: "skills", badges: "work", trophies: "awards", "secret-base": "hobbies" };

function currentHash() {
  const hash = decodeURIComponent(window.location.hash.slice(1));
  // Swapped without a navigation, so the browser does not start a scroll of its own.
  if (MOVED[hash]) window.history.replaceState(null, "", `#${MOVED[hash]}`);
  return MOVED[hash] || hash;
}

export default function App() {
  const [hash, setHash] = useState(currentHash);
  const onResume = hash === "resume";
  const left = useRef({ hash: "", y: 0 }); // where the reader was before opening the résumé

  useEffect(() => {
    const update = () => setHash(currentHash());
    window.addEventListener("hashchange", update);
    return () => window.removeEventListener("hashchange", update);
  }, []);

  /* Fonts arriving late push a directly linked section out of place, and Safari does not
     correct for it. Line it up again, unless the visitor has already started moving. */
  useEffect(() => {
    if (!currentHash() || !document.fonts) return undefined;
    const gestures = ["wheel", "touchstart", "keydown", "pointerdown"];
    let settled = false;
    const settle = () => { settled = true; gestures.forEach((name) => window.removeEventListener(name, settle)); };
    gestures.forEach((name) => window.addEventListener(name, settle, { passive: true }));
    document.body.getBoundingClientRect(); // lays the page out, which is what requests the fonts
    document.fonts.ready.then(() => {
      if (!settled) document.getElementById(currentHash())?.scrollIntoView({ behavior: "instant" });
      settle();
    });
    return settle;
  }, []);

  /* R opens and closes the résumé. Ctrl+R and Cmd+R must stay "refresh". */
  useEffect(() => {
    const onKey = (event) => {
      if (event.ctrlKey || event.metaKey || event.altKey || event.repeat) return;
      if (event.target.closest?.("input, textarea, select, [contenteditable]")) return;
      if (event.key.toLowerCase() === "r") window.location.hash = onResume ? left.current.hash || "town" : "resume";
      else if (event.key === "Escape" && onResume) window.location.hash = left.current.hash || "town";
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onResume]);

  /* The page unmounts while the résumé is open, so put the reader back where they were. */
  const first = useRef(true);
  useLayoutEffect(() => {
    const jump = (top) => window.scrollTo({ top, behavior: "instant" });
    if (onResume) jump(0);
    else if (!first.current && hash === left.current.hash) jump(left.current.y);
    else if (hash) document.getElementById(hash)?.scrollIntoView({ behavior: "instant" });
    first.current = false;
  }, [onResume]);
  useEffect(() => {
    if (onResume) return undefined;
    left.current.hash = hash;
    const remember = () => { left.current.y = window.scrollY; };
    window.addEventListener("scroll", remember, { passive: true });
    return () => window.removeEventListener("scroll", remember);
  }, [onResume, hash]);

  if (onResume) return <AppProvider><Resume /></AppProvider>;
  return (
    <AppProvider>
      <a className="btn skip-link" href="#work">Skip to experience</a>
      <Nav />
      <main>
        <Town />
        <Work />
        <Projects />
        <Skills />
        <Battle />
        <Awards />
        <Hobbies />
        <Contact />
      </main>
    </AppProvider>
  );
}
