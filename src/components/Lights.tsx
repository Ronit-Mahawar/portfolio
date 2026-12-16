"use client";

import { useEffect, useState } from "react";
import { useFestive } from "@/lib/festive";

/*
  A string of fairy lights hanging from the top line in Christmas mode.
  Bulbs twinkle, swing when you brush past them, and pop when clicked
  (they light back up a few seconds later).
*/

const COLORS = ["#ff5a5f", "#3ddc84", "#ffc940", "#5b9dff"];
const SPAN = 132; // px between hooks
const SAG = 16; // px the wire droops
const PER = 3; // bulbs per span

type Bulb = { x: number; y: number; rot: number; color: string; dur: number; delay: number };

function layout(w: number) {
  // centre the hooks on the page so the string is symmetric around the column
  const start = ((w / 2) % SPAN) - SPAN;
  let d = `M ${start} 0`;
  const bulbs: Bulb[] = [];
  let n = 0;
  for (let x0 = start; x0 < w + SPAN; x0 += SPAN) {
    d += ` Q ${x0 + SPAN / 2} ${SAG * 2} ${x0 + SPAN} 0`;
    for (let k = 1; k <= PER; k++) {
      const t = k / (PER + 1);
      const slope = (4 * SAG * (1 - 2 * t)) / SPAN;
      bulbs.push({
        x: x0 + t * SPAN,
        y: 4 * SAG * t * (1 - t),
        rot: (Math.atan(slope) * 180) / Math.PI,
        color: COLORS[n % COLORS.length],
        dur: 1.4 + ((n * 37) % 11) / 7,
        delay: -((n * 53) % 17) / 6,
      });
      n++;
    }
  }
  return { d, bulbs };
}

export function Lights() {
  const festive = useFestive();
  const [w, setW] = useState(0);

  useEffect(() => {
    if (!festive) return;
    const on = () => setW(document.documentElement.clientWidth);
    on();
    addEventListener("resize", on);
    return () => removeEventListener("resize", on);
  }, [festive]);

  if (!festive || !w) return null;
  const { d, bulbs } = layout(w);

  const swing = (e: React.PointerEvent<HTMLSpanElement>) => {
    const b = e.currentTarget;
    if (b.classList.contains("swing")) return;
    b.classList.add("swing");
    b.addEventListener("animationend", () => b.classList.remove("swing"), { once: true });
  };
  const pop = (e: React.PointerEvent<HTMLSpanElement>) => {
    const b = e.currentTarget;
    if (b.classList.contains("popped")) return;
    b.classList.add("popped");
    setTimeout(() => b.classList.remove("popped"), 3200);
  };

  return (
    <div className="xmas-lights" aria-hidden="true">
      <div style={{ width: w }}>
        <svg width={w} height={SAG + 2}>
          <path d={d} fill="none" />
        </svg>
        {bulbs.map((b, i) => (
          <span
            key={i}
            className="bulb"
            style={{
              left: b.x,
              top: b.y,
              color: b.color,
              rotate: `${b.rot}deg`,
              ["--d" as string]: `${b.dur}s`,
              ["--dl" as string]: `${b.delay}s`,
            }}
            onPointerEnter={swing}
            onPointerDown={pop}
          >
            <i />
          </span>
        ))}
      </div>
    </div>
  );
}
