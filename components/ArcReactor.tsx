"use client";

import { useRef, useState } from "react";
import { useAnimationFrame } from "@/hooks/useAnimationFrame";
import { useAudioSynthesis } from "@/hooks/useAudioSynthesis";
import { useTheme } from "@/providers/ThemeProvider";

export default function ArcReactor() {
  const [angle, setAngle] = useState(0);
  const angleRef = useRef(0);
  const ringRef = useRef<HTMLDivElement | null>(null);
  const { breach, triggerBreach, clearBreach, engaged } = useTheme();
  const { playBreach } = useAudioSynthesis();
  const [breachEngaged, setBreachEngaged] = useState(false);

  useAnimationFrame(() => {
    angleRef.current += 0.3;
    if (ringRef.current) {
      ringRef.current.style.transform = `rotate(${angleRef.current}deg)`;
    } else {
      setAngle(angleRef.current);
    }
  });

  const handleClick = () => {
    if (breach || breachEngaged) {
      setBreachEngaged(false);
      clearBreach();
      return;
    }
    setBreachEngaged(true);
    triggerBreach(() => {
      playBreach();
    });
  };

  const reactorEngaged = engaged || breachEngaged || breach;

  return (
    <section
      className={`reactor-container${reactorEngaged ? " engaged" : ""}`}
      aria-label="Arc Reactor"
      onClick={handleClick}
    >
      <div
        id="outer-ring"
        ref={ringRef}
        className="outer-ring"
        style={{ transform: `rotate(${angle}deg)` }}
      />
      <div className="inner-core" />
      <div className="reactor-glow" />
    </section>
  );
}
