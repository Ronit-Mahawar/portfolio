"use client";

import { useEffect, useState } from "react";
import { profile } from "@/content/profile";
import { HatchStrip, Rule } from "./Frame";
import { ArrowUp, FileIcon, GitHubIcon, LinkedInIcon } from "./Icons";
import { PixelName } from "./PixelName";

export const ACCENTS = [
  { name: "Clay", hex: "#D97757" },
  { name: "Byzantium", hex: "#C86AB7" },
  { name: "Teal", hex: "#4AA99B" },
  { name: "Coral", hex: "#E05E5E" },
  { name: "Amber", hex: "#E2A03A" },
  { name: "Steel", hex: "#6F97CF" },
  { name: "Sage", hex: "#7F9E8A" },
];

function AccentPicker() {
  const [hex, setHex] = useState(ACCENTS[0].hex);
  useEffect(() => {
    const cur = getComputedStyle(document.documentElement).getPropertyValue("--accent").trim().toUpperCase();
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (cur) setHex(cur);
  }, []);
  const pick = (h: string) => {
    setHex(h);
    document.documentElement.style.setProperty("--accent", h);
    try {
      localStorage.setItem("accent", h);
    } catch {}
  };
  const cur = ACCENTS.find((a) => a.hex === hex) ?? ACCENTS[0];
  return (
    <div className="flex flex-wrap items-center justify-between gap-4 px-[var(--gutter)] py-6">
      <div className="mono flex items-center gap-3 text-[13px] tracking-[0.22em] uppercase">
        <span className="text-faint">Accent</span>
        <span className="text-faint">/</span>
        <span className="text-fg">{cur.name}</span>
        <span className="text-faint">/</span>
        <span className="tracking-normal text-fg">{cur.hex}</span>
      </div>
      <div className="flex flex-wrap gap-2.5" role="group" aria-label="Accent colour">
        {ACCENTS.map((a) => (
          <button
            key={a.hex}
            className="swatch"
            style={{ background: a.hex }}
            aria-label={a.name}
            aria-pressed={a.hex === cur.hex}
            onClick={() => pick(a.hex)}
          />
        ))}
      </div>
    </div>
  );
}

export function Footer({ year }: { year: string }) {
  return (
    <footer>
      <HatchStrip />
      <div className="flex flex-wrap items-center justify-between gap-4 px-[var(--gutter)] py-5">
        <div className="mono flex items-center gap-3 text-[13px] text-muted">
          <span>© {year}</span>
          <span className="text-faint">/</span>
          <a href={profile.sourceRepo} className="link-u" target="_blank" rel="noreferrer">
            Source
          </a>
          <span className="text-faint">/</span>
          <a href="/llms.txt" className="link-u">
            llms.txt
          </a>
        </div>
        <div className="flex items-center gap-1">
          <a className="icon-btn" href={profile.github ? `https://github.com/${profile.github}` : "#"} aria-label="GitHub" target="_blank" rel="noreferrer">
            <GitHubIcon />
          </a>
          <a className="icon-btn" href={profile.linkedin} aria-label="LinkedIn" target="_blank" rel="noreferrer">
            <LinkedInIcon />
          </a>
          <a className="icon-btn" href={profile.resume} aria-label="Resume" download>
            <FileIcon />
          </a>
          <span className="mx-3 h-5 w-px bg-[var(--line)]" />
          <a href="#top" className="inline-flex items-center gap-2 text-[15px] text-muted transition-colors hover:text-accent">
            Back to top <ArrowUp size={16} />
          </a>
        </div>
      </div>
      <Rule />
      <AccentPicker />
      <Rule id="name" />
      <div className="pt-10">
        <PixelName text={profile.handle} />
      </div>
    </footer>
  );
}
