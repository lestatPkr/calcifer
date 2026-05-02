"use client";

import { useEffect, useState } from "react";
import { useTheme } from "@/providers/ThemeProvider";

const PANEL_KEYS = ["status", "threat", "energy", "location"] as const;
type PanelKey = (typeof PANEL_KEYS)[number];

export default function HUDPanels() {
  const { engaged, threatOverride } = useTheme();
  const [visibleSet, setVisibleSet] = useState<Set<PanelKey>>(new Set());
  const [energy, setEnergy] = useState(88);

  useEffect(() => {
    const timeouts: ReturnType<typeof setTimeout>[] = [];
    PANEL_KEYS.forEach((key, i) => {
      timeouts.push(
        setTimeout(() => {
          setVisibleSet((prev) => {
            const next = new Set(prev);
            next.add(key);
            return next;
          });
        }, 200 * (i + 1)),
      );
    });
    return () => timeouts.forEach(clearTimeout);
  }, []);

  useEffect(() => {
    const update = () => {
      const v = Math.floor(Math.random() * 28) + 72;
      setEnergy(v);
    };
    update();
    const id = setInterval(update, 2000);
    return () => clearInterval(id);
  }, []);

  const cls = (key: PanelKey, base: string) => {
    const parts = ["panel", base];
    if (visibleSet.has(key)) parts.push("visible");
    if (engaged) parts.push("bright");
    return parts.join(" ");
  };

  const threatStatusText = threatOverride?.status ?? "LOW";
  const threatPerimeterText = threatOverride?.perimeter ?? "Secured";
  const threatAlertsText =
    threatOverride !== null ? String(threatOverride.alerts) : "0";
  const threatStatusStyle = threatOverride
    ? { color: "#ff3e3e" }
    : undefined;
  const threatPerimeterStyle = threatOverride
    ? { color: "#ff6b6b" }
    : undefined;
  const threatAlertsStyle = threatOverride
    ? { color: "#ff3e3e" }
    : undefined;

  return (
    <div className="panels">
      <article className={cls("status", "panel--status")}>
        <h2>System Status</h2>
        <p>
          Core: <span className="value highlight">Online</span>
        </p>
        <p>
          Uptime: <span className="value">99.97%</span>
        </p>
        <p>
          Integrity: <span className="value highlight">Nominal</span>
        </p>
      </article>

      <article className={cls("threat", "panel--threat")}>
        <h2>Threat Level</h2>
        <p>
          Status:{" "}
          <span
            id="threat-status"
            className="value highlight"
            style={threatStatusStyle}
          >
            {threatStatusText}
          </span>
        </p>
        <p>
          Perimeter:{" "}
          <span
            id="threat-perimeter"
            className="value"
            style={threatPerimeterStyle}
          >
            {threatPerimeterText}
          </span>
        </p>
        <p>
          Active Alerts:{" "}
          <span
            id="threat-alerts"
            className="value"
            style={threatAlertsStyle}
          >
            {threatAlertsText}
          </span>
        </p>
      </article>

      <article className={cls("energy", "panel--energy")}>
        <h2>Energy Output</h2>
        <p>
          Arc Reactor:{" "}
          <span id="energy-value" className="value highlight">
            {energy}%
          </span>
        </p>
        <div className="energy-bar">
          <div
            id="energy-fill"
            className="energy-bar-fill"
            style={{ width: `${energy}%` }}
          />
        </div>
      </article>

      <article className={cls("location", "panel--location")}>
        <h2>Global Location</h2>
        <p>
          Region: <span className="value">North Atlantic</span>
        </p>
        <p>
          Coordinates: <span className="value highlight">40.7° N, 74.0° W</span>
        </p>
        <p>
          Altitude: <span className="value">Ground Level</span>
        </p>
      </article>
    </div>
  );
}
