"use client";

import { useEffect, useRef } from "react";

export function useAnimationFrame(callback: (delta: number) => void): void {
  const cbRef = useRef(callback);

  useEffect(() => {
    cbRef.current = callback;
  }, [callback]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    let raf = 0;
    let last = performance.now();
    const loop = (t: number) => {
      const delta = t - last;
      last = t;
      cbRef.current(delta);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, []);
}
