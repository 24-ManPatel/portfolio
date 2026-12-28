/* The conversation: a typed line in a handheld-game text box, and the menu of replies. */
import { useEffect, useRef, useState } from "react";
import { Icon, useApp, useTyper } from "../../ui/kit.jsx";

/* One line being typed. Give it a new key for each line. The rest of the line is laid out
   but invisible, so words never jump to the next row as they appear. */
function Speech({ text, skip, onDone }) {
  const { shown, done } = useTyper(text, 17);
  const finished = skip || done;
  useEffect(() => { if (finished) onDone(); }, [finished]);
  const visible = finished ? text : shown;
  return <>{visible}<span className="town-unsaid">{text.slice(visible.length)}</span></>;
}

function Menu({ choices, hidden, onChoose, focusFirst }) {
  const { sfx } = useApp();
  const list = useRef(null);
  const [active, setActive] = useState(0);
  const buttons = () => [...list.current.querySelectorAll("button")];

  useEffect(() => {
    if (!focusFirst.current || hidden) return;
    focusFirst.current = false;
    buttons()[0]?.focus({ preventScroll: true });
  }, [hidden]);

  const onKeyDown = (event) => {
    const step = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[event.key];
    if (!step) return;
    event.preventDefault();
    const from = buttons().indexOf(document.activeElement);
    buttons()[(from + step + choices.length) % choices.length].focus();
    sfx("move");
  };
  return (
    <div className="town-menu" ref={list} role="group" aria-label="Replies" onKeyDown={onKeyDown}>
      {choices.map((choice, index) => (
        <button key={choice.label} type="button" data-active={index === active || undefined}
          onFocus={() => setActive(index)} onPointerMove={() => setActive(index)}
          onClick={() => onChoose(choice)}>
          <Icon name="cursor" size={12} />
          <span>{choice.label}</span>
        </button>
      ))}
    </div>
  );
}

/* `lines` are said one at a time. The menu opens after the first line, or at the first tap,
   and stays open. `chatty` lets the lines run on by themselves until somebody taps. */
export function TextBox({ lines, choices, startAt = 0, menuFirst, chatty, onChoose, onLine, onTalking, focusFirst, boxRef, menuRef }) {
  const [line, setLine] = useState(startAt);
  const [skipped, setSkipped] = useState(false);
  const [said, setSaid] = useState(false);
  const [open, setOpen] = useState(menuFirst);
  const [auto, setAuto] = useState(chatty);
  const more = line < lines.length - 1;

  const goTo = (index) => { setSkipped(false); setSaid(false); setLine(index); };
  const onDone = () => { setSaid(true); setOpen(true); };

  useEffect(() => {
    onTalking(!said);
    if (!said || !auto || !more) return undefined;
    const timer = setTimeout(() => goTo(line + 1), 700 + lines[line].length * 26);
    return () => clearTimeout(timer);
  }, [said, line, auto]);
  useEffect(() => () => onTalking(false), []);
  useEffect(() => onLine(lines[line]), [line]);

  const advance = () => {
    setAuto(false);
    setOpen(true);
    if (!said) setSkipped(true);
    else if (more) goTo(line + 1);
    else menuRef.current?.querySelector("button")?.focus({ preventScroll: true });
  };

  return (
    <div className="town-talk">
      <div className="frame dialog town-box" ref={boxRef}>
        <div className="town-line">
          {/* Every line is laid out here, so the box is as tall as the longest from the start. */}
          {lines.map((text) => <p key={text} className="town-ghost" aria-hidden="true">{text}</p>)}
          <p aria-hidden="true"><Speech key={line} text={lines[line]} skip={skipped} onDone={onDone} /></p>
          <button type="button" className="town-next" onClick={advance}>
            <span className="sr-only">{!said ? "Finish the line" : more ? "Next line" : "Go to the replies"}</span>
            {said && more && <Icon name="down" size={12} className="more" />}
          </button>
        </div>
      </div>
      <div className="frame town-choices" ref={menuRef} data-closed={!open || undefined}>
        <Menu choices={choices} hidden={!open} onChoose={onChoose} focusFirst={focusFirst} />
      </div>
    </div>
  );
}
