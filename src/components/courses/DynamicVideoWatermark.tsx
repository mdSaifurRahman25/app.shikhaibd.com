"use client";

import { useEffect, useState } from "react";

interface DynamicVideoWatermarkProps {
  phone?: string;
  email?: string;
  name?: string;
}

interface WatermarkPosition {
  top: number;
  left: number;
}

const SAFE_POSITIONS: WatermarkPosition[] = [
  { top: 10, left: 8 },
  { top: 12, left: 56 },
  { top: 36, left: 14 },
  { top: 42, left: 52 },
  { top: 68, left: 10 },
  { top: 66, left: 54 },
  { top: 24, left: 32 },
  { top: 55, left: 30 },
];

/**
 * Anti-Piracy Dynamic Floating Watermark:
 * Periodically moves the authenticated student's Phone Number & Email to random
 * positions across the video player so screen recordings can always be traced.
 */
export default function DynamicVideoWatermark({
  phone,
  email,
  name,
}: DynamicVideoWatermarkProps) {
  const [posIndex, setPosIndex] = useState(0);
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    let fadeTimer: ReturnType<typeof setTimeout> | null = null;
    const interval = setInterval(() => {
      setVisible(false);
      fadeTimer = setTimeout(() => {
        setPosIndex((prev) => {
          let next = Math.floor(Math.random() * SAFE_POSITIONS.length);
          if (next === prev) {
            next = (prev + 1) % SAFE_POSITIONS.length;
          }
          return next;
        });
        setVisible(true);
      }, 700);
    }, 12000);

    return () => {
      clearInterval(interval);
      if (fadeTimer) clearTimeout(fadeTimer);
    };
  }, []);

  if (!phone && !email && !name) return null;

  const pos = SAFE_POSITIONS[posIndex] || SAFE_POSITIONS[0];
  const primaryLine = [phone, email].filter(Boolean).join(" • ") || name;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-20 overflow-hidden select-none"
    >
      <div
        style={{
          top: `${pos.top}%`,
          left: `${pos.left}%`,
          color: "rgba(255, 255, 255, 0.38)",
          textShadow:
            "0 1px 2px rgba(0, 0, 0, 0.45), 0 0 1px rgba(0, 0, 0, 0.35)",
        }}
        className={`absolute max-w-[85%] bg-transparent font-mono text-[11px] font-semibold tracking-wide transition-opacity duration-700 ease-in-out sm:text-xs ${
          visible ? "opacity-100" : "opacity-0"
        }`}
      >
        <span className="block truncate">{primaryLine}</span>
      </div>
    </div>
  );
}
