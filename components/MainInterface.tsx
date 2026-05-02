"use client";

import { useEffect, useState } from "react";
import ArcReactor from "./ArcReactor";
import HUDPanels from "./HUDPanels";
import EngageButton from "./EngageButton";
import ThemeToggle from "./ThemeToggle";
import LiveData from "./LiveData";

export default function MainInterface() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const raf = requestAnimationFrame(() => setVisible(true));
    return () => cancelAnimationFrame(raf);
  }, []);

  return (
    <main
      id="interface"
      className={`interface${visible ? " visible" : ""}`}
    >
      <header className="branding">
        <h1>Stark Industries</h1>
        <p className="subtitle">Advanced AI Systems</p>
      </header>

      <ThemeToggle />

      <ArcReactor />

      <HUDPanels />

      <EngageButton />

      <LiveData />
    </main>
  );
}
