"use client";

import { useEffect, useState } from "react";
import { profile } from "@/content/profile";
import { toggleFestive, useFestive, useInSeason } from "@/lib/festive";
import { MoonIcon, SnowflakeIcon, SunIcon } from "./Icons";

export function openPalette(query?: string) {
  window.dispatchEvent(new CustomEvent("open-palette", { detail: query }));
}

export function Nav() {
  const [theme, setTheme] = useState<"dark" | "light">("dark");
  const festive = useFestive();
  const season = useInSeason();

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setTheme((document.documentElement.dataset.theme as "dark" | "light") ?? "dark");
  }, []);

  const toggle = () => {
    const next = theme === "dark" ? "light" : "dark";
    setTheme(next);
    document.documentElement.dataset.theme = next;
    try {
      localStorage.setItem("theme", next);
    } catch {}
  };

  return (
    <nav className="flex flex-wrap items-center justify-between gap-3 px-[var(--gutter)] py-5">
      <a href="#top" className="text-[19px] font-semibold tracking-[-0.03em]">
        {profile.handle}
        <span className="text-accent">.</span>
      </a>
      <div className="flex flex-wrap items-center gap-1 text-[14px] text-muted sm:gap-5">
        <a href="#work" className="px-1.5 py-1 transition-colors hover:text-fg">work</a>
        <a href="#experience" className="px-1.5 py-1 transition-colors hover:text-fg">experience</a>
        <a href="#activity" className="px-1.5 py-1 transition-colors hover:text-fg">activity</a>
        <a href="#contact" className="px-1.5 py-1 transition-colors hover:text-fg">contact</a>
        <button
          onClick={() => openPalette()}
          className="mono hidden items-center gap-1 rounded-md border border-line px-2 py-1 text-[11px] transition-colors hover:border-accent hover:text-accent sm:flex"
          aria-label="Open command palette"
        >
          ⌘ K
        </button>
        {(season || festive) && (
          <button
            onClick={toggleFestive}
            className={`icon-btn ${festive ? "text-accent" : ""}`}
            aria-label={festive ? "Turn off Christmas mode" : "Let it snow"}
            aria-pressed={festive}
            title={festive ? "Stop the snow" : "Let it snow"}
          >
            <SnowflakeIcon size={19} />
          </button>
        )}
        <button onClick={toggle} className="icon-btn" aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}>
          {theme === "dark" ? <SunIcon size={20} /> : <MoonIcon size={18} />}
        </button>
      </div>
    </nav>
  );
}
