"use client";

import { useCallback, useRef } from "react";

interface AudioSynthesis {
  playAwakening: () => void;
  playEngage: () => void;
  playBreach: () => void;
  playAlarm: () => void;
}

export function useAudioSynthesis(): AudioSynthesis {
  const ctxRef = useRef<AudioContext | null>(null);

  const getCtx = useCallback((): AudioContext | null => {
    if (typeof window === "undefined") return null;
    const Ctor =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctor) return null;
    if (!ctxRef.current) {
      ctxRef.current = new Ctor();
    }
    if (ctxRef.current.state === "suspended") {
      void ctxRef.current.resume();
    }
    return ctxRef.current;
  }, []);

  const playAwakening = useCallback(() => {
    try {
      const ctx = getCtx();
      if (!ctx) return;
      const now = ctx.currentTime;
      const dur = 2.0;

      const osc1 = ctx.createOscillator();
      const g1 = ctx.createGain();
      osc1.type = "sine";
      osc1.frequency.setValueAtTime(200, now);
      osc1.frequency.exponentialRampToValueAtTime(1200, now + dur * 0.7);
      osc1.frequency.exponentialRampToValueAtTime(800, now + dur);
      g1.gain.setValueAtTime(0, now);
      g1.gain.linearRampToValueAtTime(0.08, now + 0.3);
      g1.gain.linearRampToValueAtTime(0.04, now + dur * 0.8);
      g1.gain.linearRampToValueAtTime(0, now + dur);
      osc1.connect(g1).connect(ctx.destination);
      osc1.start(now);
      osc1.stop(now + dur);

      const osc2 = ctx.createOscillator();
      const g2 = ctx.createGain();
      osc2.type = "triangle";
      osc2.frequency.setValueAtTime(400, now);
      osc2.frequency.exponentialRampToValueAtTime(2400, now + dur * 0.7);
      osc2.frequency.exponentialRampToValueAtTime(1600, now + dur);
      g2.gain.setValueAtTime(0, now);
      g2.gain.linearRampToValueAtTime(0.03, now + 0.4);
      g2.gain.linearRampToValueAtTime(0, now + dur);
      osc2.connect(g2).connect(ctx.destination);
      osc2.start(now);
      osc2.stop(now + dur);

      const chime = ctx.createOscillator();
      const gc = ctx.createGain();
      chime.type = "sine";
      chime.frequency.setValueAtTime(1047, now + dur - 0.3);
      gc.gain.setValueAtTime(0, now);
      gc.gain.setValueAtTime(0.06, now + dur - 0.3);
      gc.gain.linearRampToValueAtTime(0, now + dur + 0.5);
      chime.connect(gc).connect(ctx.destination);
      chime.start(now + dur - 0.3);
      chime.stop(now + dur + 0.5);
    } catch {
      // swallow — Web Audio not available
    }
  }, [getCtx]);

  const playEngage = useCallback(() => {
    try {
      const ctx = getCtx();
      if (!ctx) return;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(660, now);
      osc.frequency.linearRampToValueAtTime(880, now + 0.1);
      gain.gain.setValueAtTime(0.06, now);
      gain.gain.linearRampToValueAtTime(0, now + 0.2);
      osc.connect(gain).connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.2);
    } catch {
      // swallow
    }
  }, [getCtx]);

  const playBreach = useCallback(() => {
    try {
      const ctx = getCtx();
      if (!ctx) return;
      const now = ctx.currentTime;

      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(220, now);
      osc.frequency.linearRampToValueAtTime(440, now + 0.4);
      osc.frequency.linearRampToValueAtTime(220, now + 0.8);
      osc.frequency.linearRampToValueAtTime(440, now + 1.2);
      osc.frequency.linearRampToValueAtTime(220, now + 1.6);
      g.gain.setValueAtTime(0, now);
      g.gain.linearRampToValueAtTime(0.1, now + 0.1);
      g.gain.setValueAtTime(0.1, now + 1.4);
      g.gain.linearRampToValueAtTime(0, now + 1.8);
      osc.connect(g).connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 1.8);

      const osc2 = ctx.createOscillator();
      const g2 = ctx.createGain();
      osc2.type = "sine";
      osc2.frequency.setValueAtTime(60, now);
      g2.gain.setValueAtTime(0.15, now);
      g2.gain.linearRampToValueAtTime(0, now + 0.4);
      osc2.connect(g2).connect(ctx.destination);
      osc2.start(now);
      osc2.stop(now + 0.4);
    } catch {
      // swallow
    }
  }, [getCtx]);

  const playAlarm = useCallback(() => {
    try {
      const ctx = getCtx();
      if (!ctx) return;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(440, now);
      gain.gain.setValueAtTime(0.08, now);
      gain.gain.linearRampToValueAtTime(0, now + 0.3);
      osc.connect(gain).connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.3);
    } catch {
      // swallow
    }
  }, [getCtx]);

  return { playAwakening, playEngage, playBreach, playAlarm };
}
