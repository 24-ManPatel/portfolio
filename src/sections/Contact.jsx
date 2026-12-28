import "../styles/contact.css";
import { useEffect, useRef, useState } from "react";
import { DATA, Icon, Logo, SectionHead, useApp } from "../ui/kit.jsx";
import { Trainer } from "../ui/sprite.jsx";

const { profile } = DATA;

/* Written from the visitor's side, and fine to send without editing. */
const TOPICS = [
  {
    id: "role", label: "A role",
    subject: "A role to discuss",
    message: "Hi Man,\n\nI found your portfolio and would like to talk to you about a role.\n\nWhen would be a good time for a call?",
  },
  {
    id: "project", label: "A project",
    subject: "A project in mind",
    message: "Hi Man,\n\nI have a project in mind and would like to hear what you think of it.\n\nCan I send you the details?",
  },
  {
    id: "hi", label: "Just saying hi",
    subject: "Hi from your portfolio",
    message: "Hi Man,\n\nI took a walk around your town and wanted to say hi.",
  },
];

/* The page unmounts while the résumé is open. This keeps a half-written postcard. */
let kept = { topic: "role", drafts: {} };

function mailto(subject, message) {
  const body = message.replace(/\r?\n/g, "\r\n");
  return `mailto:${profile.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

/* Copies from a hidden field when the clipboard API is missing or refuses. */
async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const field = document.createElement("textarea");
    field.value = text;
    field.readOnly = true;
    field.className = "sr-only";
    document.body.append(field);
    const returnTo = document.activeElement;
    field.select();
    let copied = false;
    try { copied = document.execCommand("copy"); } catch { /* handled by the caller */ }
    field.remove();
    returnTo?.focus?.({ preventScroll: true });
    return copied;
  }
}

function Lines({ stamped }) {
  const { openResume, toast, sfx } = useApp();
  const address = useRef(null);

  const copy = async () => {
    if (await copyText(profile.email)) { sfx("select"); toast("Email copied"); return; }
    window.getSelection().selectAllChildren(address.current);
    sfx("miss");
    toast("Your browser blocked the copy. The address is selected for you.");
  };

  return (
    <div className="contact-lines">
      <div className="frame contact-book">
        <div className="contact-email">
          <h3>Email</h3>
          <a ref={address} href={`mailto:${profile.email}`}>{profile.email}</a>
          <button type="button" className="btn btn--small" onClick={copy}>
            <Icon name="copy" size={12} />Copy email
          </button>
        </div>
        <ul>
          <li>
            <a href={profile.linkedin} target="_blank" rel="noreferrer">
              <Logo name="linkedin" size={32} />
              <span><strong>LinkedIn</strong> {profile.linkedinLabel}</span>
              <Icon name="external" title="Opens in a new tab" />
            </a>
          </li>
          <li>
            <a href={profile.github} target="_blank" rel="noreferrer">
              <Logo name="github" size={32} />
              <span><strong>GitHub</strong> {profile.githubLabel}</span>
              <Icon name="external" title="Opens in a new tab" />
            </a>
          </li>
        </ul>
      </div>
      <div className="btn-row on-dark">
        <button type="button" className="btn btn--amber" onClick={openResume}>Read my résumé</button>
        <a className="btn btn--paper" href={profile.resumePdf} download><Icon name="download" size={12} />Download PDF</a>
      </div>
      <Postbox stamped={stamped} />
    </div>
  );
}

/* ---------- Postcard art, one SVG unit per pixel ---------- */
const STAMP_W = 24;
const STAMP_H = 29;
function Stamp() {
  const holes = [];
  for (let x = 2; x < STAMP_W; x += 4) holes.push([x, 0], [x, STAMP_H - 1]);
  for (let y = 2; y < STAMP_H; y += 4) holes.push([0, y], [STAMP_W - 1, y]);
  const punched = new Set(holes.map(String));
  const edge = [];
  for (let y = 0; y < STAMP_H; y++) for (let x = 0; x < STAMP_W; x++) {
    const onEdge = x === 0 || y === 0 || x === STAMP_W - 1 || y === STAMP_H - 1;
    if (onEdge && !punched.has(`${x},${y}`)) edge.push(`M${x} ${y}h1v1h-1z`);
  }
  return (
    <div className="contact-stamp">
      <svg viewBox={`0 0 ${STAMP_W} ${STAMP_H}`} shapeRendering="crispEdges">
        <path className="contact-stamp-paper" d={`${edge.join("")}M1 1h${STAMP_W - 2}v${STAMP_H - 2}h-${STAMP_W - 2}z`} />
        <path className="contact-stamp-sky" d={`M3 3h${STAMP_W - 6}v${STAMP_H - 6}h-${STAMP_W - 6}z`} />
        <path className="contact-stamp-ground" d={`M3 20h${STAMP_W - 6}v6h-${STAMP_W - 6}z`} />
      </svg>
      <Trainer scale={3} />
    </div>
  );
}

const MARK_CELLS = (() => {
  const cells = [];
  for (let y = 0; y < 25; y++) for (let x = 0; x < 25; x++) {
    const distance = Math.hypot(x - 12, y - 12);
    if (Math.abs(distance - 11.6) < 0.55 || Math.abs(distance - 9.2) < 0.45) cells.push(`M${x} ${y}h1v1h-1z`);
  }
  // The wavy lines that cancel the stamp.
  for (const row of [6, 10, 14, 18]) for (let x = 25; x < 52; x++) {
    cells.push(`M${x} ${row + [0, 0, 1, 1, 1, 0][x % 6]}h1v1h-1z`);
  }
  return cells.join("");
})();
function Postmark({ inked }) {
  const today = new Date();
  return (
    <div className={`contact-mark${inked ? " is-inked" : ""}`} key={inked}>
      <svg viewBox="0 0 52 25" shapeRendering="crispEdges"><path d={MARK_CELLS} /></svg>
      <span>
        {today.getDate()}<br />{today.toLocaleString("en", { month: "short" })}
      </span>
    </div>
  );
}

/* A pillar box. The card drops into the slot when the visitor presses send. */
const POSTBOX = [
  "......KKKKKKKKKK......",
  "....KKLLLLCCCCDDKK....",
  "...KLLCCCCCCCCCCDDK...",
  "..KLCCCCCCCCCCCCCDDK..",
  "..KKKKKKKKKKKKKKKKKK..",
  "...KLCCCCCCCCCCCDDK...",
  "...KLKKKKKKKKKKKDDK...",
  "...KLKKKKKKKKKKKDDK...",
  "...KLCCCCCCCCCCCDDK...",
  "...KLCCCCCCCCCCCDDK...",
  "...KLKKKKKKKKKKKDDK...",
  "...KLKKPPPPPPPKKDDK...",
  "...KLKPKPPPPPKPKDDK...",
  "...KLKPPKPPPKPPKDDK...",
  "...KLKPPPKKKPPPKDDK...",
  "...KLKPPPPPPPPPKDDK...",
  "...KLKKKKKKKKKKKDDK...",
  ...Array(7).fill("...KLCCCCCCCCCCCDDK..."),
  "..KKKKKKKKKKKKKKKKKK..",
  "..KDDDDDDDDDDDDDDDDK..",
  "..KKKKKKKKKKKKKKKKKK..",
];
const POSTBOX_FILL = { K: "#0d0a0d", L: "var(--amber)", C: "var(--copper)", D: "var(--copper-deep)", P: "var(--paper)" };
function Postbox({ stamped }) {
  return (
    <div className="contact-postbox" aria-hidden="true">
      <svg viewBox="0 0 22 27" shapeRendering="crispEdges">
        {Object.entries(POSTBOX_FILL).map(([key, fill]) => (
          <path key={key} style={{ fill }} d={POSTBOX.flatMap((row, y) =>
            [...row].map((cell, x) => (cell === key ? `M${x} ${y}h1v1h-1z` : ""))).join("")} />
        ))}
      </svg>
      {stamped > 0 && <span key={stamped} className="contact-drop" />}
    </div>
  );
}

function Postcard({ stamped, setStamped }) {
  const { sfx } = useApp();
  const [topic, setTopic] = useState(kept.topic);
  const [drafts, setDrafts] = useState(kept.drafts);
  useEffect(() => { kept = { topic, drafts }; }, [topic, drafts]);

  const starter = TOPICS.find((item) => item.id === topic);
  const { subject, message } = { ...starter, ...drafts[topic] };
  const edit = (field) => (event) => {
    const { value } = event.target;
    setDrafts((all) => ({ ...all, [topic]: { ...all[topic], [field]: value } }));
  };

  return (
    <form className="contact-post" onSubmit={(event) => event.preventDefault()}>
      <h3>Or send a postcard</h3>
      <fieldset className="contact-topics on-dark">
        <legend>What is it about?</legend>
        {TOPICS.map((item) => (
          <label key={item.id}>
            <input type="radio" name="contact-topic" value={item.id} checked={topic === item.id}
              onChange={() => { setTopic(item.id); setStamped(0); sfx("move"); }} />
            <span>{item.label}</span>
          </label>
        ))}
      </fieldset>

      <div className="contact-card">
        <div className="contact-card-face">
          <div className="contact-address">
            <div className="contact-postage" aria-hidden="true">
              <Stamp />
              <Postmark inked={stamped} />
            </div>
            <p>
              <span className="sr-only">To: </span>
              <span>{profile.name}</span>
              {profile.location.split(", ").map((line) => <span key={line}>{line}</span>)}
            </p>
          </div>
          <div className="contact-write">
            <label htmlFor="contact-subject">Subject</label>
            <input id="contact-subject" type="text" value={subject} onChange={edit("subject")} maxLength={120} autoComplete="off" />
            <label htmlFor="contact-message">Message</label>
            <textarea id="contact-message" rows={8} value={message} onChange={edit("message")} maxLength={1000} />
          </div>
        </div>
      </div>

      <div className="contact-send on-dark">
        <a className="btn btn--amber" href={mailto(subject, message)} onClick={() => { setStamped((n) => n + 1); sfx("hit"); }}>
          <Icon name="mail" />Send by email
        </a>
        <p aria-live="polite">
          {stamped
            ? "Stamped. Press send in your email app to post it. If no app opened, copy my address instead."
            : "This opens your email app with the postcard filled in. Nothing is sent from this page."}
        </p>
      </div>
    </form>
  );
}

export function Contact() {
  const [stamped, setStamped] = useState(0); // how many times "Send by email" was pressed
  return (
    <section id="contact" className="section section--dark contact">
      <div className="contact-awning" aria-hidden="true" />
      <div className="wrap">
        <SectionHead title="Contact">
          My inbox is open. Email is the direct route, and the postcard is the scenic one.
        </SectionHead>
        <div className="contact-counter">
          <Lines stamped={stamped} />
          <Postcard stamped={stamped} setStamped={setStamped} />
        </div>
        <footer className="contact-foot on-dark">
          <p>{profile.name}, {new Date().getFullYear()}</p>
          <a href="#town">Back to the town</a>
        </footer>
      </div>
    </section>
  );
}
