"use client";

import { useEffect, useRef, useState } from "react";
import { SYSTEM_MESSAGES } from "@/lib/constants";
import { useTheme } from "@/providers/ThemeProvider";

function fmtTime(d: Date): string {
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
}

export default function LiveData() {
  const { systemMessageOverride, breach, failure } = useTheme();
  const [clock, setClock] = useState(() => fmtTime(new Date()));
  const [msgIndex, setMsgIndex] = useState(0);
  const [opacity, setOpacity] = useState(0.7);
  const [displayed, setDisplayed] = useState<string>(`> ${SYSTEM_MESSAGES[0]}`);
  const indexRef = useRef(0);

  useEffect(() => {
    const id = setInterval(() => setClock(fmtTime(new Date())), 1000);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    if (systemMessageOverride !== null) return;

    const fadeOut = () => {
      setOpacity(0);
      setTimeout(() => {
        indexRef.current = (indexRef.current + 1) % SYSTEM_MESSAGES.length;
        setMsgIndex(indexRef.current);
        setDisplayed(`> ${SYSTEM_MESSAGES[indexRef.current]}`);
        setOpacity(0.7);
      }, 300);
    };

    const id = setInterval(fadeOut, 5000);
    return () => clearInterval(id);
  }, [systemMessageOverride]);

  const showMessage = systemMessageOverride ?? displayed;
  const isOverride = systemMessageOverride !== null;
  const messageStyle: React.CSSProperties = {
    opacity: isOverride ? 1 : opacity,
    color: isOverride && (breach || failure) ? "#ff3e3e" : undefined,
  };

  return (
    <footer className="live-data">
      <div id="clock" className="clock">
        {clock}
      </div>
      <div
        id="system-message"
        className="system-message"
        style={messageStyle}
        data-msg-index={msgIndex}
      >
        {showMessage}
      </div>
    </footer>
  );
}
