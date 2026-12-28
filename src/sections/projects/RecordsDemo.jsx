/* Doc-EMR in miniature: search the list, or add a record from the phone and watch it arrive.
   Every patient here is made up. */
import { useEffect, useRef, useState } from "react";
import { Icon, useApp, useMedia, useReducedMotion } from "../../ui/kit.jsx";
import { Console } from "./Console.jsx";

const PATIENTS = [
  ["Lakshmi Iyer", "Follow-up"],
  ["Harpreet Singh", "Blood test"],
  ["Fatima Shaikh", "Vaccination"],
  ["Joseph Fernandes", "Annual check-up"],
  ["Ritu Das", "Eye test"],
  ["Aarav Mehta", "Follow-up"],
  ["Kavya Reddy", "Dental check"],
  ["Imran Qureshi", "Blood test"],
];
const ON_PHONE = [
  ["Neha Joshi", "Follow-up"],
  ["Thomas Kurian", "Blood test"],
  ["Anjali Patil", "Vaccination"],
  ["Yusuf Ansari", "Eye test"],
];
const ROWS = 5;
const TRAVEL = 480;

export function RecordsDemo() {
  const { sfx } = useApp();
  const reduced = useReducedMotion();
  const beside = useMedia("(min-width: 620px)"); // the phone sits next to the list, not under it
  const [query, setQuery] = useState("");
  const [sent, setSent] = useState(0); // records that reached the list
  const [sending, setSending] = useState(false);
  const [news, setNews] = useState("");
  const input = useRef(null);

  const deliver = () => {
    const [name] = ON_PHONE[sent];
    setSending(false);
    setSent(sent + 1);
    setQuery(""); // a filter could hide the new arrival
    setNews(`${name} arrived from the phone.`);
    sfx("win");
  };
  useEffect(() => {
    if (!sending) return undefined;
    const timer = setTimeout(deliver, TRAVEL);
    return () => clearTimeout(timer);
  }, [sending, sent]);

  const press = () => {
    if (sent === ON_PHONE.length) { setSent(0); setNews("Back to where we started."); sfx("back"); return; }
    if (reduced) { deliver(); return; }
    // Pressed again before the last one landed: land it now and send the next.
    if (sending) deliver();
    else sfx("select");
    setSending(sent + (sending ? 1 : 0) < ON_PHONE.length);
  };

  // New records land where the eye already is: on top, or at the end nearest the phone below.
  const arrived = ON_PHONE.slice(0, sent);
  const records = beside
    ? [...arrived.reverse(), ...PATIENTS]
    : [...PATIENTS.slice(0, ROWS - sent), ...arrived, ...PATIENTS.slice(ROWS - sent)];
  const wanted = query.trim().toLowerCase();
  const found = records.filter((record) => record.join(" ").toLowerCase().includes(wanted));
  const shown = found.slice(0, ROWS);
  const next = ON_PHONE[sent];
  let count = `${records.length} records`;
  if (wanted) count = found.length === 1 ? "1 match" : `${found.length} matches`;
  if (found.length > ROWS) count += `, ${ROWS} shown`;
  if (news) count = `${news} ${count}`;

  return (
    <div className="projects-pair">
      <Console shell="paper" label="Doc-EMR patient list with sample data" className="projects-emr">
        <div className="projects-screen projects-screen--light">
          <div className="projects-bar"><span>Patients</span><span className="projects-label">Sample data</span></div>
          <div className="projects-search">
            <Icon name="search" size={24} />
            <input ref={input} type="text" value={query} placeholder="Name or visit" aria-label="Search sample patients"
              autoComplete="off" spellCheck="false" enterKeyHint="search"
              onChange={(event) => { setQuery(event.target.value); setNews(""); }}
              onKeyDown={(event) => { if (event.key === "Escape") setQuery(""); if (event.key === "Enter") event.currentTarget.blur(); }} />
            {query && (
              <button type="button" onClick={() => { setQuery(""); input.current.focus(); }}><Icon name="close" size={24} title="Clear the search" /></button>
            )}
          </div>
          <div className="projects-records">
            {shown.length > 0 ? (
              <ul>
                {shown.map(([name, visit]) => (
                  <li key={name} className={ON_PHONE.some(([other]) => other === name) ? "projects-record projects-record--new" : "projects-record"}>
                    <span>{name}</span><span>{visit}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="projects-none">No record matches “{query.trim()}”. Try a surname, or a visit like “blood test”.</p>
            )}
          </div>
          <p className="projects-count" role="status">{count}</p>
        </div>
      </Console>
      <div className={sending ? "projects-link projects-link--busy" : "projects-link"} aria-hidden="true"><i /><i /><i /><i /><i /></div>
      <Console shell="velvet" label="Phone with a new sample record" className="projects-phone" controls={
        <button type="button" className="btn btn--amber btn--small" onClick={press}>{next ? "Add from phone" : "Start over"}</button>
      }>
        <div className="projects-screen projects-screen--light">
          <div className="projects-bar"><span>New record</span></div>
          <dl className="projects-form">
            {next ? (
              <>
                <div><dt>Name</dt><dd>{next[0]}</dd></div>
                <div><dt>Visit</dt><dd>{next[1]}</dd></div>
              </>
            ) : <div><dt>Sent</dt><dd>All of them</dd></div>}
          </dl>
        </div>
      </Console>
    </div>
  );
}
