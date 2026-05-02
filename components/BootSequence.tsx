"use client";

import { useEffect, useRef, useState } from "react";
import { BOOT_LINES } from "@/lib/constants";
import { useAudioSynthesis } from "@/hooks/useAudioSynthesis";

interface Props {
  onComplete: () => void;
}

interface RenderedLine {
  text: string;
  state: "typing" | "done";
}

export default function BootSequence({ onComplete }: Props) {
  const [lines, setLines] = useState<RenderedLine[]>([]);
  const [pct, setPct] = useState(0);
  const [fading, setFading] = useState(false);
  const { playAwakening } = useAudioSynthesis();
  const startedRef = useRef(false);

  useEffect(() => {
    if (startedRef.current) return;
    startedRef.current = true;

    let cancelled = false;
    const timeouts: ReturnType<typeof setTimeout>[] = [];

    const runLine = (idx: number) => {
      if (cancelled) return;
      if (idx >= BOOT_LINES.length) {
        timeouts.push(
          setTimeout(() => {
            if (cancelled) return;
            playAwakening();
            timeouts.push(
              setTimeout(() => {
                if (cancelled) return;
                setFading(true);
                timeouts.push(
                  setTimeout(() => {
                    if (cancelled) return;
                    onComplete();
                  }, 1000),
                );
              }, 600),
            );
          }, 0),
        );
        return;
      }

      setLines((prev) => [...prev, { text: BOOT_LINES[idx], state: "typing" }]);
      setPct(Math.round(((idx + 1) / BOOT_LINES.length) * 100));

      timeouts.push(
        setTimeout(() => {
          if (cancelled) return;
          setLines((prev) =>
            prev.map((l, i) => (i === idx ? { ...l, state: "done" } : l)),
          );
          runLine(idx + 1);
        }, 1000),
      );
    };

    runLine(0);

    return () => {
      cancelled = true;
      timeouts.forEach(clearTimeout);
    };
  }, [onComplete, playAwakening]);

  return (
    <div
      id="boot-overlay"
      className={`boot-overlay${fading ? " fade-out" : ""}`}
    >
      <div id="boot-text" className="boot-text">
        {lines.map((line, i) => (
          <div key={i} className={`line ${line.state}`}>
            {line.text}
          </div>
        ))}
      </div>
      <div className="boot-progress">
        <div
          id="boot-progress-fill"
          className="boot-progress-fill"
          style={{ width: `${pct}%` }}
        />
      </div>
      <div id="boot-percent" className="boot-percent">
        {pct}%
      </div>
    </div>
  );
}
