"use client";

import { useCallback, useEffect, useRef } from "react";

function rankVoice(voices: SpeechSynthesisVoice[]): SpeechSynthesisVoice | null {
  if (voices.length === 0) return null;
  return (
    voices.find((v) => v.name === "Google UK English Male") ||
    voices.find((v) => v.lang === "en-GB" && /male/i.test(v.name)) ||
    voices.find((v) => v.lang.startsWith("en-")) ||
    voices[0]
  );
}

interface SpeechSynthesisAPI {
  speak: (text: string) => void;
}

export function useSpeechSynthesis(): SpeechSynthesisAPI {
  const voicesRef = useRef<SpeechSynthesisVoice[]>([]);

  useEffect(() => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;

    const syn = window.speechSynthesis;
    const updateVoices = () => {
      voicesRef.current = syn.getVoices();
    };
    updateVoices();
    syn.addEventListener?.("voiceschanged", updateVoices);
    // Some browsers expose only the property assignment form
    if (typeof syn.addEventListener !== "function") {
      syn.onvoiceschanged = updateVoices;
    }

    return () => {
      syn.removeEventListener?.("voiceschanged", updateVoices);
      if (syn.onvoiceschanged === updateVoices) {
        syn.onvoiceschanged = null;
      }
    };
  }, []);

  const speak = useCallback((text: string) => {
    try {
      if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
      const syn = window.speechSynthesis;
      syn.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = 0.92;
      utterance.pitch = 0.85;
      utterance.volume = 0.85;
      const voice = rankVoice(voicesRef.current.length ? voicesRef.current : syn.getVoices());
      if (voice) utterance.voice = voice;
      syn.speak(utterance);
    } catch {
      // swallow
    }
  }, []);

  return { speak };
}
