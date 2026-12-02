"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { fullName, profile } from "@/content/profile";
import { ArrowUpRight, GitHubIcon, LinkedInIcon } from "./Icons";
import { openPalette } from "./Nav";

type Guides = { cap: number; x: number; base: number; desc: number; width: number };
type Box = { left: number; top: number; w: number; h: number; ch: string } | null;

function Clock() {
  const [t, setT] = useState("--:--:--");
  useEffect(() => {
    const f = new Intl.DateTimeFormat("en-GB", {
      timeZone: "Asia/Kolkata",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hour12: false,
    });
    const tick = () => setT(f.format(new Date()));
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, []);
  return <span suppressHydrationWarning>{t} IST</span>;
}

export function Hero() {
  const wrap = useRef<HTMLDivElement>(null);
  const h1 = useRef<HTMLHeadingElement>(null);
  const probe = useRef<HTMLSpanElement>(null);
  const ctx = useRef<CanvasRenderingContext2D | null>(null);
  const [g, setG] = useState<Guides | null>(null);
  const [box, setBox] = useState<Box>(null);
  const drag = useRef<{ el: HTMLElement; x: number; y: number; id: number } | null>(null);

  const font = () => {
    const cs = getComputedStyle(h1.current!);
    return `${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
  };
  const metrics = useCallback((s: string) => {
    if (!ctx.current) ctx.current = document.createElement("canvas").getContext("2d");
    const c = ctx.current!;
    c.font = font();
    return c.measureText(s);
  }, []);

  // Typographic guide lines (cap height, x-height, baseline, descender).
  useEffect(() => {
    const measure = () => {
      if (!h1.current || !probe.current || !wrap.current) return;
      const wr = wrap.current.getBoundingClientRect();
      const base = probe.current.getBoundingClientRect().bottom - wr.top;
      setG({
        cap: base - metrics("H").actualBoundingBoxAscent,
        x: base - metrics("x").actualBoundingBoxAscent,
        base,
        desc: base + metrics("gjpy").actualBoundingBoxDescent,
        width: Math.round(h1.current.getBoundingClientRect().width),
      });
    };
    document.fonts.ready.then(measure);
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, [metrics]);

  // Dashed measuring box around the letter under the pointer.
  const frame = useCallback(
    (el: HTMLElement) => {
      if (!wrap.current || !g) return;
      const wr = wrap.current.getBoundingClientRect();
      const r = el.getBoundingClientRect();
      const ch = el.textContent ?? "";
      const m = metrics(ch);
      // the glyph's baseline moves with it while dragged
      const dy = Number(el.dataset.dy) || 0;
      const top = g.base + dy - m.actualBoundingBoxAscent;
      const h = m.actualBoundingBoxAscent + m.actualBoundingBoxDescent;
      setBox({ left: r.left - wr.left, top, w: r.width, h, ch });
    },
    [g, metrics],
  );

  const onDown = (e: React.PointerEvent<HTMLSpanElement>) => {
    const el = e.currentTarget;
    el.setPointerCapture(e.pointerId);
    el.classList.add("dragging");
    drag.current = { el, x: e.clientX, y: e.clientY, id: e.pointerId };
    frame(el);
    window.addEventListener("pointerup", onUp, { once: true });
  };
  const onMove = (e: React.PointerEvent<HTMLSpanElement>) => {
    const d = drag.current;
    if (!d || d.el !== e.currentTarget) {
      if (!drag.current && e.pointerType === "mouse") frame(e.currentTarget);
      return;
    }
    const dx = e.clientX - d.x;
    const dy = e.clientY - d.y;
    d.el.dataset.dy = String(dy);
    d.el.style.transform = `translate(${dx}px, ${dy}px) rotate(${dx * 0.04}deg)`;
    frame(d.el);
  };
  const onUp = () => {
    const d = drag.current;
    if (!d) return;
    d.el.classList.remove("dragging");
    d.el.style.transform = "";
    d.el.dataset.dy = "0";
    drag.current = null;
    // let it spring back, then re-measure the box in place
    const el = d.el;
    setTimeout(() => frame(el), 720);
  };

  const words = fullName.split(" ");
  let n = 0;

  return (
    <header id="top" className="relative px-[var(--gutter)] pt-14 pb-16 sm:pt-20 sm:pb-20">
      <div className="mono flex flex-wrap items-center gap-x-2 text-[12px] text-faint sm:text-[13px]">
        <span className="inline-flex items-center gap-2">
          <span className="relative inline-flex h-1.5 w-1.5">
            <span className="absolute inset-0 animate-ping rounded-full bg-[#22c55e] opacity-60" />
            <span className="relative h-1.5 w-1.5 rounded-full bg-[#22c55e]" />
          </span>
          {profile.status}
        </span>
        <span>·</span>
        <span>{profile.coords}</span>
        <span>·</span>
        <Clock />
      </div>

      <div ref={wrap} className="relative mt-14 sm:mt-16" onPointerLeave={() => !drag.current && setBox(null)}>
        {g && (
          <>
            <div className="mono pointer-events-none absolute left-0 flex items-center text-[11px] text-faint" style={{ top: g.cap - 34, width: g.width }} aria-hidden="true">
              <span className="h-2 border-l border-faint" />
              <span className="h-px flex-1 bg-[var(--line)]" />
              <span className="px-2">{g.width}px</span>
              <span className="h-px flex-1 bg-[var(--line)]" />
              <span className="h-2 border-r border-faint" />
            </div>
            {(
              [
                ["cap height", g.cap, 0],
                ["x-height", g.x, 0.08],
                ["baseline", g.base, 0.16],
                ["descender", g.desc, 0.24],
              ] as const
            ).map(([label, y, delay]) => (
              <div key={label} className="guide" style={{ top: y, animationDelay: `${delay}s` }} aria-hidden="true">
                <span>{label}</span>
              </div>
            ))}
          </>
        )}

        <h1
          ref={h1}
          className="hero-name relative"
          style={{ fontSize: "min(118px, calc((100vw - 2 * var(--gutter) - 4px) / 7.4))" }}
          aria-label={fullName}
        >
          {words.map((w, wi) => (
            <span key={w} aria-hidden="true">
              {w.split("").map((ch) => {
                const i = n++;
                return (
                  <span
                    key={i}
                    className="glyph glyph-intro"
                    style={{ animationDelay: `${0.15 + i * 0.05}s` }}
                    onAnimationEnd={(e) => e.currentTarget.classList.remove("glyph-intro")}
                    onPointerDown={onDown}
                    onPointerMove={onMove}
                    onPointerUp={onUp}
                    onPointerCancel={onUp}
                    onLostPointerCapture={onUp}
                  >
                    {ch}
                  </span>
                );
              })}
              {wi < words.length - 1 && <span className="inline-block w-[0.26em]" />}
            </span>
          ))}
          <span ref={probe} className="inline-block h-0 w-0" />
        </h1>

        {box && (
          <div className="measure-box" style={{ left: box.left, top: box.top, width: box.w, height: box.h }} aria-hidden="true">
            <b>
              {box.ch} · {Math.round(box.w)} × {Math.round(box.h)}
            </b>
            <i style={{ left: -3, top: -3 }} />
            <i style={{ right: -3, top: -3 }} />
            <i style={{ left: -3, bottom: -3 }} />
            <i style={{ right: -3, bottom: -3 }} />
          </div>
        )}
      </div>

      <p className="mt-12 max-w-[620px] text-[17px] text-muted sm:text-[19px]">{profile.tagline}</p>
      <p className="mt-3 max-w-[620px] text-[15px] text-faint">{profile.intro}</p>

      <div className="mt-8 flex flex-wrap items-center gap-2">
        <a href={profile.resume} className="btn btn-primary" download>
          Resume
          <span className="arrow">
            <ArrowUpRight size={16} />
          </span>
        </a>
        <button className="btn" onClick={() => openPalette("?")}>
          Ask about me <kbd>⌘K</kbd>
        </button>
        <a className="icon-btn" href={profile.github ? `https://github.com/${profile.github}` : "#"} aria-label="GitHub" target="_blank" rel="noreferrer">
          <GitHubIcon size={22} />
        </a>
        <a className="icon-btn" href={profile.linkedin} aria-label="LinkedIn" target="_blank" rel="noreferrer">
          <LinkedInIcon size={22} />
        </a>
      </div>

      <TitleBlock />
    </header>
  );
}

function TitleBlock() {
  const [date, setDate] = useState("");
  useEffect(() => {
    const d = new Date();
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setDate(`${String(d.getDate()).padStart(2, "0")}.${String(d.getMonth() + 1).padStart(2, "0")}.${d.getFullYear()}`);
  }, []);
  const rows: [string, string][] = [
    ["DRAWN", `${profile.firstName[0]}. ${profile.lastName.toUpperCase()}`],
    ["PROJECT", profile.domain],
    ["SCALE", "1:1"],
    ["REV", "1.0"],
    ["DATE", date || "—"],
  ];
  return (
    <div className="absolute right-[var(--gutter)] bottom-8 hidden w-[230px] lg:block" aria-hidden="true">
     <div className="title-block grid grid-cols-[76px_1fr]">
      {rows.flatMap(([k, v]) => [<span key={k}>{k}</span>, <span key={k + "v"} className="tracking-[0.12em]">{v}</span>])}
      <span>STATUS</span>
      <span className="flex items-center gap-2">
        <span className="flex gap-[2px]">
          {Array.from({ length: 10 }, (_, i) => (
            <span key={i} className="h-[6px] w-[5px]" style={{ background: i < 9 ? "var(--accent)" : "var(--line)" }} />
          ))}
        </span>
        <span>shipping</span>
      </span>
     </div>
    </div>
  );
}
