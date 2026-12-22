"use client";

import { useEffect, useState } from "react";
import Reader from "../reader";
import pages from "../book/pages.json";

export default function StandaloneReader() {
  const [folio, setFolio] = useState("vii");

  useEffect(() => {
    function readHash() {
      const label = window.location.hash.slice(1);
      setFolio(pages.find(page => page.p === label)?.p ?? "vii");
    }
    readHash();
    window.addEventListener("hashchange", readHash);
    return () => window.removeEventListener("hashchange", readHash);
  }, []);

  function navigate(label) {
    window.location.hash = label;
  }

  return <Reader folio={folio} navigate={navigate} />;
}
