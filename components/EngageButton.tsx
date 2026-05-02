"use client";

import { useTheme } from "@/providers/ThemeProvider";
import { useAudioSynthesis } from "@/hooks/useAudioSynthesis";
import { useSpeechSynthesis } from "@/hooks/useSpeechSynthesis";

export default function EngageButton() {
  const { engaged, setEngaged } = useTheme();
  const { playEngage } = useAudioSynthesis();
  const { speak } = useSpeechSynthesis();

  const handleClick = () => {
    const next = !engaged;
    setEngaged(next);
    if (next) {
      playEngage();
      setTimeout(() => speak("Awaiting your command, Sir."), 250);
    } else {
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
    }
  };

  return (
    <button
      id="engage-btn"
      className={`engage-btn${engaged ? " engaged" : ""}`}
      onClick={handleClick}
    >
      {engaged ? "Awaiting your command, Sir." : "Engage AI"}
    </button>
  );
}
