"use client";

import { useEffect, useRef } from "react";
import { profile } from "@/content/profile";

/*
  A little Claude-style pixel critter that lives on the page's lines.
  - It only ever stands on the horizontal rules ([data-rail]) or climbs the
    column's vertical side lines to get from one rule to another.
  - It wanders, follows the section you scroll to, and runs towards your
    cursor when you hover near the line it's on.
  - Click it and it hops and talks.
*/

const W = 44; // sprite box, px (11 x 8 pixel grid at 4px)
const H = 32;
const C = "#D97757";
const EYE = "#141413";

const LINES: Record<string, string> = {
  hero: "drag the letters up there ↑",
  work: "real projects, real demos",
  experience: "intern → engineer",
  activity: "green squares = shipped",
  contact: "he replies fast, promise",
  name: "hover the name ↓",
};
const CLICKS = [
  "hi! i live on the lines",
  "try ⌘K, ask anything",
  "pick an accent below",
  "i only walk on rules",
  "wheee",
  `${profile.firstName.toLowerCase()} built me`,
];

type Rail = { y: number; id: string };

function Sprite() {
  return (
    <svg className="sprite" width={W} height={H} viewBox="0 0 11 8" shapeRendering="crispEdges" aria-hidden="true">
      <rect x="1" y="0" width="9" height="6" fill={C} />
      <rect x="0" y="2" width="1" height="2" fill={C} />
      <rect x="10" y="2" width="1" height="2" fill={C} />
      <rect className="eye" x="3" y="1" width="1" height="2" fill={EYE} />
      <rect className="eye" x="7" y="1" width="1" height="2" fill={EYE} />
      <g className="leg-a">
        <rect x="2" y="6" width="1" height="2" fill={C} />
        <rect x="6" y="6" width="1" height="2" fill={C} />
      </g>
      <g className="leg-b">
        <rect x="4" y="6" width="1" height="2" fill={C} />
        <rect x="8" y="6" width="1" height="2" fill={C} />
      </g>
    </svg>
  );
}

export function Mascot() {
  const root = useRef<HTMLButtonElement>(null);
  const pose = useRef<HTMLDivElement>(null);
  const flip = useRef<HTMLDivElement>(null);
  const hop = useRef<HTMLDivElement>(null);
  const bubble = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = root.current!;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

    let rails: Rail[] = [];
    let colL = 0, colR = 0;
    const measure = () => {
      const frame = document.querySelector<HTMLElement>(".frame");
      if (!frame) return;
      const fr = frame.getBoundingClientRect();
      colL = fr.left + scrollX;
      colR = fr.right + scrollX;
      rails = [...document.querySelectorAll<HTMLElement>("[data-rail]")].map((n) => ({
        y: n.getBoundingClientRect().top + scrollY,
        id: n.dataset.rail ?? "",
      }));
    };
    measure();
    if (!rails.length) return;

    const s = {
      rail: 0,
      x: colL + (colR - colL) * (0.35 + Math.random() * 0.3),
      cy: 0, // centre y while climbing
      cx: 0,
      mode: "idle" as "idle" | "walk" | "toEdge" | "climb",
      dir: 1,
      target: 0,
      run: false,
      side: "L" as "L" | "R",
      dest: 0,
      idleUntil: 0,
      lastSaid: "",
    };

    let mx = -1, my = -1; // pointer, page coords
    let bubbleTimer = 0;
    const say = (text: string, ms = 2200) => {
      const b = bubble.current!;
      b.textContent = text;
      b.classList.add("show");
      clearTimeout(bubbleTimer);
      bubbleTimer = window.setTimeout(() => b.classList.remove("show"), ms);
    };

    const minX = () => colL + 6;
    const maxX = () => colR - W - 6;
    const inView = (y: number) => y > scrollY + 70 && y < scrollY + innerHeight - 10;

    const pickRail = () => {
      // prefer the current rail if visible, else the visible rail closest to 60% down the screen
      if (inView(rails[s.rail].y)) return s.rail;
      const focus = scrollY + innerHeight * 0.6;
      let best = s.rail, bd = Infinity;
      rails.forEach((r, i) => {
        const d = Math.abs(r.y - focus) + (inView(r.y) ? 0 : 5000);
        if (d < bd) { bd = d; best = i; }
      });
      return best;
    };

    // start on the rail nearest the first screen
    s.rail = pickRail();

    const place = () => {
      const p = pose.current!;
      if (s.mode === "climb") {
        const cx = s.side === "L" ? colL + H / 2 : colR - H / 2;
        el.style.transform = `translate3d(${cx - W / 2}px, ${s.cy - H / 2}px, 0)`;
        const goingDown = s.dest > s.rail;
        p.style.transform = `rotate(${s.side === "L" ? 90 : -90}deg)`;
        flip.current!.style.transform = (s.side === "L") === goingDown ? "scaleX(-1)" : "";
      } else {
        el.style.transform = `translate3d(${s.x}px, ${rails[s.rail].y - H + 1}px, 0)`;
        p.style.transform = "";
        flip.current!.style.transform = s.dir < 0 ? "scaleX(-1)" : "";
      }
    };

    const setAnim = (walking: boolean) => {
      el.classList.toggle("walking", walking);
      el.classList.toggle("idle", !walking);
    };

    if (reduce) {
      setAnim(false);
      place();
      const onScroll = () => {
        measure();
        s.rail = pickRail();
        s.x = Math.min(Math.max(s.x, minX()), maxX());
        place();
      };
      addEventListener("scroll", onScroll, { passive: true });
      addEventListener("resize", onScroll);
      return () => {
        removeEventListener("scroll", onScroll);
        removeEventListener("resize", onScroll);
      };
    }

    let last = performance.now();
    let lastMeasure = 0;
    let raf = 0;
    let blinkAt = last + 2500;

    const loop = (t: number) => {
      const dt = Math.min(0.25, (t - last) / 1000);
      last = t;
      if (t - lastMeasure > 400) {
        measure();
        lastMeasure = t;
      }

      // blink
      if (t > blinkAt) {
        el.classList.add("blink");
        setTimeout(() => el.classList.remove("blink"), 120);
        blinkAt = t + 2200 + Math.random() * 3000;
      }

      const want = pickRail();

      if (s.mode === "climb") {
        const ty = rails[s.dest].y - H / 2;
        const dist = ty - s.cy;
        const speed = Math.max(700, Math.abs(dist) * 2.2);
        const step = Math.sign(dist) * Math.min(Math.abs(dist), speed * dt);
        s.cy += step;
        setAnim(true);
        if (Math.abs(ty - s.cy) < 0.5) {
          s.rail = s.dest;
          s.x = s.side === "L" ? minX() : maxX();
          s.dir = s.side === "L" ? 1 : -1;
          s.mode = "walk";
          s.run = false;
          s.target = s.x + s.dir * (80 + Math.random() * 220);
          const id = rails[s.rail].id;
          if (id && LINES[id] && s.lastSaid !== id) {
            s.lastSaid = id;
            say(LINES[id]);
          }
        }
      } else if (want !== s.rail) {
        // head to the nearest side line, then climb
        if (s.mode !== "toEdge") {
          s.mode = "toEdge";
          s.side = s.x + W / 2 - colL < colR - (s.x + W / 2) ? "L" : "R";
        }
        s.dest = want;
        const edge = s.side === "L" ? minX() : maxX();
        s.dir = edge > s.x ? 1 : -1;
        s.x += s.dir * Math.min(Math.abs(edge - s.x), 520 * dt);
        setAnim(true);
        if (Math.abs(edge - s.x) < 0.5) {
          s.mode = "climb";
          s.cy = rails[s.rail].y - H / 2;
        }
      } else {
        if (s.mode === "toEdge") s.mode = "idle";
        const ry = rails[s.rail].y;
        const near = my > 0 && Math.abs(my - ry) < 90 && mx > colL && mx < colR;
        if (near) {
          s.target = Math.min(Math.max(mx - W / 2, minX()), maxX());
          s.run = true;
          s.mode = "walk";
        }
        if (s.mode === "walk") {
          const d = s.target - s.x;
          s.dir = d >= 0 ? 1 : -1;
          s.x += s.dir * Math.min(Math.abs(d), (s.run ? 200 : 55) * dt);
          s.x = Math.min(Math.max(s.x, minX()), maxX());
          setAnim(Math.abs(d) > 0.5);
          if (Math.abs(s.target - s.x) < 0.5) {
            s.mode = "idle";
            s.idleUntil = t + (near ? 400 : 1500 + Math.random() * 3500);
            s.run = false;
          }
        } else {
          setAnim(false);
          if (t > s.idleUntil) {
            s.mode = "walk";
            const span = 120 + Math.random() * 320;
            s.target = Math.min(Math.max(s.x + (Math.random() < 0.5 ? -span : span), minX()), maxX());
          }
        }
      }

      place();
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      mx = e.pageX;
      my = e.pageY;
    };
    const onLeave = () => { mx = my = -1; };
    let ci = 0;
    const onClick = () => {
      const h = hop.current!;
      h.getAnimations().forEach((a) => a.cancel());
      h.animate(
        [
          { transform: "translateY(0)" },
          { transform: "translateY(-26px)", offset: 0.4 },
          { transform: "translateY(0)", offset: 0.75 },
          { transform: "translateY(-5px)", offset: 0.87 },
          { transform: "translateY(0)" },
        ],
        { duration: 650, easing: "ease-out" },
      );
      say(CLICKS[ci++ % CLICKS.length]);
    };
    addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("pointerleave", onLeave);
    el.addEventListener("click", onClick);
    const welcome = setTimeout(() => say("hi! i'm on the lines"), 2200);

    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(welcome);
      clearTimeout(bubbleTimer);
      removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerleave", onLeave);
      el.removeEventListener("click", onClick);
    };
  }, []);

  return (
    <div className="mascot-layer" aria-live="polite">
      <button ref={root} className="mascot idle" aria-label="Claude mascot. Click to make it hop and talk.">
        <div ref={hop} style={{ width: W, height: H }}>
          <div ref={pose} className="body" style={{ width: W, height: H, position: "relative" }}>
            <span className="mascot-tag">{profile.handle}</span>
            <span ref={bubble} className="mascot-bubble" />
            <div ref={flip} style={{ width: W, height: H }}>
              <Sprite />
            </div>
            <span
              aria-hidden="true"
              className="pointer-events-none absolute"
              style={{
                left: -14,
                right: -14,
                bottom: -1,
                height: 1,
                background: "linear-gradient(90deg, transparent, var(--accent), transparent)",
                boxShadow: "0 0 8px var(--accent)",
              }}
            />
          </div>
        </div>
      </button>
    </div>
  );
}
