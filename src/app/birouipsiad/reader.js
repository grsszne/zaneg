import { useEffect, useRef, useState } from "react";
import pages from "./book/pages.json";
import "./book/pages.css";
import styles from "./page.module.css";

// Both the front matter and the main text start on a right-hand page.
const spreads = [];
for (let start = 0; start < pages.length;) {
  const size = ["i", "1"].includes(pages[start].p) ? 1 : 2;
  spreads.push(pages.slice(start, start + size));
  start += size;
}

export default function Reader({ folio, navigate, close, autoFocus = true }) {
  const [text, setText] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const standalone = !close;
  const [wide, setWide] = useState(false);
  const paired = standalone && wide && !text && !expanded;
  const Panel = standalone ? "main" : "aside";
  const panel = useRef(null);
  const index = pages.findIndex(page => page.p === folio);
  const page = pages[index];
  const spread = spreads.findIndex(group => group.includes(page));
  const visible = paired ? spreads[spread] : [page];
  const previous = paired ? spreads[spread - 1]?.[0] : pages[index - 1];
  const next = paired ? spreads[spread + 1]?.[0] : pages[index + 1];

  useEffect(() => {
    if (autoFocus) panel.current.focus({ preventScroll: true });
    if (!standalone) return;
    const desktop = window.matchMedia("(min-width: 901px)");
    const resize = () => setWide(desktop.matches);
    resize();
    desktop.addEventListener("change", resize);
    return () => desktop.removeEventListener("change", resize);
  }, [standalone, autoFocus]);

  function onKeyDown(event) {
    if (event.key === "Escape" && close) return close();
    if (event.target.tagName === "SELECT" || event.metaKey || event.altKey) return;
    if (event.key === "ArrowLeft" && previous) navigate(previous.p);
    if (event.key === "ArrowRight" && next) navigate(next.p);
  }

  return (
    <Panel ref={panel} tabIndex={-1} aria-label="Birouïpsiad, Book One" onKeyDown={onKeyDown}
      className={`${styles.drawer} ${standalone || expanded ? styles.expanded : ""} ${standalone ? styles.reader : ""}`}>
      <div className={styles.bar}>
        <strong>{standalone && "Birouïpsiad · "}Book One</strong>
        <button onClick={() => setText(!text)}>{text ? "Original" : "Text view"}</button>
        {standalone ? (
          !text && <button onClick={() => setExpanded(!expanded)}>{expanded ? "Fit page" : "Zoom in"}</button>
        ) : (
          <>
            <button onClick={() => setExpanded(!expanded)}>{expanded ? "Shrink" : "Expand"}</button>
            <button aria-label="Close book" onClick={close}>✕</button>
          </>
        )}
      </div>
      <div key={folio + text} className={styles.sheet} tabIndex={0}>
        <div className={visible.length === 2 ? styles.spread : undefined}>
          {visible.map(item => (
            <div key={item.p} className={text ? styles.text : `${styles.leaf} ${standalone && expanded ? styles.zoom : ""}`}
              dangerouslySetInnerHTML={{ __html: text ? item.flow : item.html }} />
          ))}
        </div>
      </div>
      <div className={styles.bar}>
        <button aria-label="Previous page" disabled={!previous} onClick={() => navigate(previous.p)}>←</button>
        <select aria-label="Book page" value={folio} onChange={event => navigate(event.target.value)}>
          {pages.map(item => <option key={item.p} value={item.p}>{item.p} · {item.name}</option>)}
        </select>
        <button aria-label="Next page" disabled={!next} onClick={() => navigate(next.p)}>→</button>
      </div>
    </Panel>
  );
}
