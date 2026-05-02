"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { THEMES, type ThemeIndex } from "@/lib/constants";

export interface ThreatOverride {
  status: string;
  perimeter: string;
  alerts: number;
}

interface ThemeContextValue {
  themeIndex: ThemeIndex;
  cycleTheme: () => void;
  breach: boolean;
  triggerBreach: (onBreachActive: () => void) => void;
  clearBreach: () => void;
  failure: boolean;
  toggleFailure: (onTrigger?: () => void) => void;
  threatOverride: ThreatOverride | null;
  systemMessageOverride: string | null;
  engaged: boolean;
  setEngaged: (v: boolean) => void;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

export function useTheme(): ThemeContextValue {
  const ctx = useContext(ThemeContext);
  if (!ctx) {
    throw new Error("useTheme must be used within ThemeProvider");
  }
  return ctx;
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [themeIndex, setThemeIndex] = useState<ThemeIndex>(0);
  const [breach, setBreach] = useState(false);
  const [failure, setFailure] = useState(false);
  const [threatOverride, setThreatOverride] = useState<ThreatOverride | null>(null);
  const [systemMessageOverride, setSystemMessageOverride] = useState<string | null>(null);
  const [engaged, setEngaged] = useState(false);
  const breachTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    const classes: string[] = [];
    const themeClass = THEMES[themeIndex].className;
    if (themeClass && !breach) classes.push(themeClass);
    if (breach) classes.push("breach-mode");
    if (failure) classes.push("failure");
    document.body.className = classes.join(" ");
  }, [themeIndex, breach, failure]);

  const clearBreach = useCallback(() => {
    if (breachTimeoutRef.current !== null) {
      clearTimeout(breachTimeoutRef.current);
      breachTimeoutRef.current = null;
    }
    setBreach(false);
    setThreatOverride(null);
    setSystemMessageOverride((prev) =>
      prev && prev.includes("BREACH DETECTED — THREAT LEVEL ELEVATED") ? null : prev,
    );
  }, []);

  const triggerBreach = useCallback((onBreachActive: () => void) => {
    if (breachTimeoutRef.current !== null) {
      clearTimeout(breachTimeoutRef.current);
    }
    breachTimeoutRef.current = setTimeout(() => {
      setBreach(true);
      setThreatOverride({ status: "HIGH", perimeter: "COMPROMISED", alerts: 3 });
      setSystemMessageOverride("> ⚠ BREACH DETECTED — THREAT LEVEL ELEVATED");
      onBreachActive();
      breachTimeoutRef.current = null;
    }, 2500);
  }, []);

  const cycleTheme = useCallback(() => {
    if (breach) {
      clearBreach();
    }
    setThemeIndex((prev) => (((prev + 1) % THEMES.length) as ThemeIndex));
  }, [breach, clearBreach]);

  const toggleFailure = useCallback((onTrigger?: () => void) => {
    setFailure((prev) => {
      const next = !prev;
      if (next) {
        setSystemMessageOverride("> CRITICAL SYSTEM FAILURE — BREACH DETECTED");
      } else {
        setSystemMessageOverride((current) =>
          current && current.includes("CRITICAL SYSTEM FAILURE") ? null : current,
        );
      }
      return next;
    });
    onTrigger?.();
  }, []);

  useEffect(() => {
    return () => {
      if (breachTimeoutRef.current !== null) {
        clearTimeout(breachTimeoutRef.current);
      }
    };
  }, []);

  const value = useMemo<ThemeContextValue>(
    () => ({
      themeIndex,
      cycleTheme,
      breach,
      triggerBreach,
      clearBreach,
      failure,
      toggleFailure,
      threatOverride,
      systemMessageOverride,
      engaged,
      setEngaged,
    }),
    [
      themeIndex,
      cycleTheme,
      breach,
      triggerBreach,
      clearBreach,
      failure,
      toggleFailure,
      threatOverride,
      systemMessageOverride,
      engaged,
    ],
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}
