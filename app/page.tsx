"use client";

import { useState } from "react";
import BootSequence from "@/components/BootSequence";
import MainInterface from "@/components/MainInterface";
import FailureOverlay from "@/components/FailureOverlay";

export default function Page() {
  const [booted, setBooted] = useState(false);

  return (
    <>
      <div className="background" />
      <FailureOverlay />
      {!booted && <BootSequence onComplete={() => setBooted(true)} />}
      {booted && <MainInterface />}
    </>
  );
}
