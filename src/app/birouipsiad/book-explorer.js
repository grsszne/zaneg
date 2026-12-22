"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import styles from "./page.module.css";

const Reader = dynamic(() => import("./reader"), {
  loading: () => <div className={styles.drawer} role="status">Opening book…</div>,
});

export default function BookExplorer({ children }) {
  // Undefined until the first opening, null after dismissal.
  const [folio, setFolio] = useState();
  const [trigger, setTrigger] = useState(null);

  useEffect(() => {
    if (folio !== undefined) return;
    function reveal() {
      if (window.scrollY >= 160) setFolio(current => current === undefined ? "vii" : current);
    }
    window.addEventListener("scroll", reveal, { passive: true });
    return () => window.removeEventListener("scroll", reveal);
  }, [folio]);

  function open(event) {
    const button = event.target.closest("[data-book-page]");
    if (!button) return;
    setTrigger(button);
    setFolio(button.dataset.bookPage);
    requestAnimationFrame(() => button.scrollIntoView({ block: "center" }));
  }

  function close() {
    setFolio(null);
    if (!trigger) return;
    trigger.focus({ preventScroll: true });
    requestAnimationFrame(() => trigger.scrollIntoView({ block: "nearest" }));
  }

  return (
    <div className={folio ? styles.open : undefined}>
      <main className="container-page min-h-screen py-16 sm:py-20" onClick={open}>
        {children}
      </main>
      {folio && <Reader folio={folio} navigate={setFolio} close={close} autoFocus={!!trigger} />}
    </div>
  );
}
