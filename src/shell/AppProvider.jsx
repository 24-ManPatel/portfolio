import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AppContext } from "../ui/kit.jsx";
import { play } from "../ui/sfx.js";

export const REGIONS = [
  { id: "meadow", name: "Meadow" },
  { id: "ember", name: "Ember" },
  { id: "tide", name: "Tide" },
  { id: "frost", name: "Frost" },
];

/* Storage can be blocked (private windows), and the site must work without it. */
const read = (key) => { try { return localStorage.getItem(key); } catch { return null; } };
const write = (key, value) => { try { localStorage.setItem(key, value); } catch { /* fine */ } };

export function AppProvider({ children }) {
  const [region, setRegionState] = useState(() => {
    const saved = read("cd.region");
    return REGIONS.some((item) => item.id === saved) ? saved : "meadow";
  });
  const [sound, setSoundState] = useState(() => read("cd.sound") === "on");
  const [message, setMessage] = useState(null);
  const timer = useRef(0);

  useEffect(() => { document.documentElement.dataset.region = region; }, [region]);
  useEffect(() => () => clearTimeout(timer.current), []);

  const sfx = useCallback((name) => { if (sound) play(name); }, [sound]);
  const toast = useCallback((text) => {
    clearTimeout(timer.current);
    setMessage({ text, key: Date.now() });
    timer.current = setTimeout(() => setMessage(null), 2600);
  }, []);
  const go = useCallback((id) => {
    if (window.location.hash === `#${id}`) document.getElementById(id)?.scrollIntoView();
    else window.location.hash = id;
  }, []);

  const value = useMemo(() => ({
    region, sound, sfx, toast, go,
    openResume: () => go("resume"),
    setRegion: (id) => { document.documentElement.dataset.region = id; setRegionState(id); write("cd.region", id); },
    setSound: (on) => { setSoundState(on); write("cd.sound", on ? "on" : "off"); if (on) play("select"); },
  }), [region, sound, sfx, toast, go]);

  return (
    <AppContext.Provider value={value}>
      {children}
      <div role="status">
        {message && <div key={message.key} className="frame toast">{message.text}</div>}
      </div>
    </AppContext.Provider>
  );
}
