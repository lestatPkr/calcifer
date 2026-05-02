"use client";

import { useTheme } from "@/providers/ThemeProvider";
import { useKeyChord } from "@/hooks/useKeyChord";
import { useAudioSynthesis } from "@/hooks/useAudioSynthesis";

export default function FailureOverlay() {
  const { toggleFailure } = useTheme();
  const { playAlarm } = useAudioSynthesis();

  useKeyChord(["f", "f", "f"], 800, () => {
    toggleFailure();
    playAlarm();
  });

  return <div className="failure-overlay" />;
}
