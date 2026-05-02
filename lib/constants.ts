export const BOOT_LINES = [
  "Booting Stark Systems...",
  "Loading neural interface...",
  "Calibrating arc reactor...",
  "System online.",
] as const;

export const SYSTEM_MESSAGES = [
  "Satellite link established.",
  "Thermal imaging active.",
  "Defense grid stable.",
  "Perimeter scan complete.",
  "Arc reactor output nominal.",
  "Encryption protocols engaged.",
  "Biometric lock verified.",
  "Quantum processor synced.",
  "Weapons systems on standby.",
  "Flight stabilizers calibrated.",
] as const;

export const THEMES = [
  { key: "arc-blue", label: "ARC BLUE", className: "" },
  { key: "mark3", label: "MARK III", className: "theme-mark3" },
  { key: "warmachine", label: "WAR MACHINE", className: "theme-warmachine" },
] as const;

export type ThemeIndex = 0 | 1 | 2;
