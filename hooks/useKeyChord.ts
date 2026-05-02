"use client";

import { useEffect, useRef } from "react";

interface BufferEntry {
  key: string;
  t: number;
}

export function useKeyChord(
  keys: string[],
  windowMs: number,
  onTrigger: () => void,
): void {
  const onTriggerRef = useRef(onTrigger);
  useEffect(() => {
    onTriggerRef.current = onTrigger;
  }, [onTrigger]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const buffer: BufferEntry[] = [];
    const expected = keys.map((k) => k.toLowerCase());

    const handler = (e: KeyboardEvent) => {
      const now = Date.now();
      const key = e.key.toLowerCase();
      buffer.push({ key, t: now });
      while (buffer.length > expected.length) buffer.shift();

      if (buffer.length === expected.length) {
        const span = now - buffer[0].t;
        const matches = buffer.every((entry, i) => entry.key === expected[i]);
        if (matches && span <= windowMs) {
          buffer.length = 0;
          onTriggerRef.current();
        }
      }
    };

    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [keys, windowMs]);
}
