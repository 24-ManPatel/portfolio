import "../styles/nav.css";
import { useEffect, useRef, useState } from "react";
import { DATA, Icon, useApp } from "../ui/kit.jsx";
import { Trainer } from "../ui/sprite.jsx";
import { REGIONS } from "./AppProvider.jsx";

const LINKS = [
  { id: "work", label: "Work" },
  { id: "projects", label: "Projects" },
  { id: "skills", label: "Skills" },
  { id: "battle", label: "Battle" },
  { id: "awards", label: "Awards" },
  { id: "hobbies", label: "Hobbies" },
  { id: "contact", label: "Contact" },
];
/* What a recruiter needs is one tap away. Battle and Hobbies are signposted in the town. */
const TABS = [
  { id: "town", label: "Town", icon: "town" },
  { id: "work", label: "Work", icon: "work" },
  { id: "projects", label: "Projects", icon: "projects" },
  { id: "skills", label: "Skills", icon: "skills" },
  { id: "awards", label: "Awards", icon: "awards" },
  { id: "contact", label: "Contact", icon: "mail" },
];

/* The section crossing the upper middle of the screen is the current one. */
function useCurrentSection() {
  const [current, setCurrent] = useState("town");
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => entries.forEach((entry) => entry.isIntersecting && setCurrent(entry.target.id)),
      { rootMargin: "-35% 0px -60% 0px" },
    );
    document.querySelectorAll("main > section[id]").forEach((section) => observer.observe(section));
    return () => observer.disconnect();
  }, []);
  return current;
}

function RegionPicker() {
  const { region, setRegion, sfx } = useApp();
  const [open, setOpen] = useState(false);
  const box = useRef(null);
  const button = useRef(null);

  useEffect(() => {
    if (!open) return undefined;
    const close = (event) => { if (!box.current.contains(event.target)) setOpen(false); };
    const onKey = (event) => { if (event.key === "Escape") { setOpen(false); button.current.focus(); } };
    document.addEventListener("pointerdown", close);
    document.addEventListener("keydown", onKey);
    return () => { document.removeEventListener("pointerdown", close); document.removeEventListener("keydown", onKey); };
  }, [open]);

  return (
    <div className="region" ref={box}>
      <button ref={button} type="button" className="nav-tool" aria-expanded={open} onClick={() => setOpen(!open)}>
        <Icon name="palette" title="Change the region colours" />
      </button>
      {open && (
        <div className="frame region-menu" role="group" aria-label="Region colours">
          {REGIONS.map((item) => (
            <button key={item.id} type="button" aria-pressed={region === item.id}
              onClick={() => { setRegion(item.id); sfx("select"); }}>
              <span className="region-swatch" data-swatch={item.id} />
              {item.name}
              {region === item.id && <Icon name="check" size={12} />}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

export function Nav() {
  const { sound, setSound } = useApp();
  const current = useCurrentSection();
  return (
    <>
      <header className="nav on-dark">
        <div className="nav-inner">
          <a className="nav-brand" href="#town">
            <span className="nav-face">
              {DATA.profile.avatar ? <img src={DATA.profile.avatar} alt="" /> : <Trainer scale={2} />}
            </span>
            <span>{DATA.profile.name}</span>
          </a>
          <nav className="nav-links" aria-label="Sections">
            {LINKS.map((link) => (
              <a key={link.id} href={`#${link.id}`} aria-current={current === link.id ? "true" : undefined}>{link.label}</a>
            ))}
          </nav>
          <div className="nav-tools">
            <button type="button" className="nav-tool" aria-pressed={sound} onClick={() => setSound(!sound)}>
              <Icon name={sound ? "soundOn" : "soundOff"} title="Sound effects" />
            </button>
            <RegionPicker />
            <a className="btn btn--amber btn--small" href="#resume">Résumé</a>
          </div>
        </div>
      </header>
      <nav className="tabbar on-dark" aria-label="Main sections">
        {TABS.map((tab) => (
          <a key={tab.id} href={`#${tab.id}`} aria-current={current === tab.id ? "true" : undefined}>
            <Icon name={tab.icon} />
            {tab.label}
          </a>
        ))}
      </nav>
    </>
  );
}
