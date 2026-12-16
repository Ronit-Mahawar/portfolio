"use client";

import { useEffect, useRef } from "react";
import { profile } from "@/content/profile";
import { isFestive } from "@/lib/festive";
import { mascotBus } from "@/lib/mascotBus";

/*
  A little Claude-style pixel critter that lives on the page's lines.
  - It only ever stands on the horizontal rules ([data-rail]) or climbs the
    column's vertical side lines to get from one rule to another.
  - It wanders, follows the section you scroll to, and runs towards your
    cursor when you hover near the line it's on.
  - Click it and it hops and talks.
  - Grab it and it dangles from your cursor. Let go (or throw it) and it falls
    onto the first line below; drop it under the last line and it jumps back.
*/

const W = 44; // sprite box, px (11 x 8 pixel grid at 4px)
const H = 32;
const C = "#D97757";
const EYE = "#141413";
const GRAVITY = 2600; // px/s²

const LINES: Record<string, string> = {
  hero: "drag the letters up there ↑",
  work: "real projects, real demos",
  experience: "intern → engineer",
  activity: "green squares = shipped",
  contact: "he replies fast, promise",
  name: "hover the name ↓",
};
const XMAS_LINES: Record<string, string> = {
  hero: "ho ho ho! drag the letters ↑",
  activity: "my lines are all snowy",
  contact: "send a christmas hello",
  name: "the name has snow on it ↓",
};
const CLICKS = [
  "hi! i live on the lines",
  "try ⌘K, ask anything",
  "you can pick me up, you know",
  "pick an accent below",
  "i only walk on rules",
  "wheee",
  `${profile.firstName.toLowerCase()} built me`,
];
const XMAS_CLICKS = ["ho ho ho!", "merry christmas!", "it's snowing on my lines", "throw me, i'll land", "brrr", "i ploughed that"];
const GRABS = ["whoa!", "put me down!", "wheee", "hey!", "i'm flying"];
const LANDS = ["landed it", "oof", "nailed it", "10/10 landing", "back on the line"];
const XMAS_LANDS = ["poof, snow!", "soft landing", "back on the line"];

const pick = <T,>(a: T[]) => a[Math.floor(Math.random() * a.length)];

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

/** Pixel Santa hat, only shown in Christmas mode (CSS). */
function Hat() {
  return (
    <svg className="hat" width={W} height={20} viewBox="0 0 11 5" shapeRendering="crispEdges" aria-hidden="true">
      <rect x="2" y="3" width="7" height="1" fill="#D93B3B" />
      <rect x="3" y="2" width="5" height="1" fill="#D93B3B" />
      <rect x="5" y="1" width="3" height="1" fill="#C22F2F" />
      <rect x="7" y="0" width="2" height="1" fill="#C22F2F" />
      <rect x="9" y="0" width="2" height="2" fill="#F4F4F5" />
      <rect x="1" y="4" width="9" height="1" fill="#F4F4F5" />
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
      mode: "idle" as "idle" | "walk" | "toEdge" | "climb" | "held" | "fall",
      dir: 1,
      target: 0,
      run: false,
      side: "L" as "L" | "R",
      dest: 0,
      idleUntil: 0,
      lastSaid: "",
      // free movement (held / falling): top-left corner, page coords
      fx: 0,
      fy: 0,
      vx: 0,
      vy: 0,
      ang: 0, // dangle angle, degrees
      angV: 0,
    };
    const pos = { x: 0, y: 0 }; // where it was last drawn (top-left)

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
    const clampX = (x: number) => Math.min(Math.max(x, minX()), maxX());
    const inView = (y: number) => y > scrollY + 70 && y < scrollY + innerHeight - 10;
    const free = () => s.mode === "held" || s.mode === "fall";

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
      if (free()) {
        pos.x = s.fx;
        pos.y = s.fy;
        p.style.transform = `rotate(${s.ang.toFixed(2)}deg)`;
        flip.current!.style.transform = s.dir < 0 ? "scaleX(-1)" : "";
      } else if (s.mode === "climb") {
        const cx = s.side === "L" ? colL + H / 2 : colR - H / 2;
        pos.x = cx - W / 2;
        pos.y = s.cy - H / 2;
        const goingDown = s.dest > s.rail;
        p.style.transform = `rotate(${s.side === "L" ? 90 : -90}deg)`;
        flip.current!.style.transform = (s.side === "L") === goingDown ? "scaleX(-1)" : "";
      } else {
        pos.x = s.x;
        pos.y = rails[s.rail].y - H + 1;
        p.style.transform = "";
        flip.current!.style.transform = s.dir < 0 ? "scaleX(-1)" : "";
      }
      el.style.transform = `translate3d(${pos.x}px, ${pos.y}px, 0)`;
      el.classList.toggle("air", free());
      mascotBus.x = pos.x;
      mascotBus.y = pos.y;
      mascotBus.grounded = !free() && s.mode !== "climb";
    };

    const setAnim = (walking: boolean) => {
      el.classList.toggle("walking", walking);
      el.classList.toggle("idle", !walking);
      mascotBus.walking = walking;
    };

    const squash = () => {
      const h = hop.current!;
      h.getAnimations().forEach((a) => a.cancel());
      h.animate(
        [
          { transform: "scale(1.25, 0.7)" },
          { transform: "scale(0.9, 1.12)", offset: 0.45 },
          { transform: "scale(1, 1)" },
        ],
        { duration: 360, easing: "ease-out" },
      );
    };

    const land = (i: number, t: number) => {
      s.rail = i;
      s.x = s.fx;
      s.ang = 0;
      s.angV = 0;
      s.mode = "idle";
      s.idleUntil = t + 650;
      s.dir = s.vx < 0 ? -1 : 1;
      mascotBus.landings++;
      squash();
      say(isFestive() ? pick(XMAS_LANDS) : pick(LANDS), 1600);
    };

    /* ---------- grabbing ---------- */
    type Drag = { id: number; sx: number; sy: number; cx: number; cy: number; lt: number; moved: boolean; vx: number; vy: number };
    let drag: Drag | null = null;
    let swallowClick = false;

    const onDown = (e: PointerEvent) => {
      if (e.button !== 0 || drag) return;
      e.preventDefault(); // no text selection while dragging (click still fires)
      el.setPointerCapture(e.pointerId);
      drag = { id: e.pointerId, sx: e.clientX, sy: e.clientY, cx: e.clientX, cy: e.clientY, lt: performance.now(), moved: false, vx: 0, vy: 0 };
    };
    const onDragMove = (e: PointerEvent) => {
      if (!drag || e.pointerId !== drag.id) return;
      const now = performance.now();
      const dt = Math.max(1, now - drag.lt) / 1000;
      drag.vx = drag.vx * 0.5 + ((e.clientX - drag.cx) / dt) * 0.5;
      drag.vy = drag.vy * 0.5 + ((e.clientY - drag.cy) / dt) * 0.5;
      drag.cx = e.clientX;
      drag.cy = e.clientY;
      drag.lt = now;
      if (!drag.moved && Math.hypot(e.clientX - drag.sx, e.clientY - drag.sy) > 5) {
        drag.moved = true;
        s.mode = "held";
        s.fx = pos.x;
        s.fy = pos.y;
        s.vx = s.vy = 0;
        el.classList.add("held");
        setAnim(true);
        say(pick(GRABS), 1400);
      }
      if (drag.moved && reduce) {
        s.fx = drag.cx + scrollX - W / 2;
        s.fy = drag.cy + scrollY - 8;
        place();
      }
    };
    const onUp = (e: PointerEvent) => {
      if (!drag || e.pointerId !== drag.id) return;
      const d = drag;
      drag = null;
      if (el.hasPointerCapture(e.pointerId)) el.releasePointerCapture(e.pointerId);
      el.classList.remove("held");
      if (!d.moved) return; // plain click, handled by onClick
      swallowClick = true;
      setTimeout(() => (swallowClick = false), 0);
      // stale velocity if the pointer paused before letting go
      const still = performance.now() - d.lt > 80;
      const cap = (v: number) => Math.max(-1800, Math.min(1800, v));
      s.vx = still ? 0 : cap(d.vx) * 0.7;
      s.vy = still ? 0 : cap(d.vy) * 0.7;
      s.mode = "fall";
      if (reduce) snapToRail();
    };

    // reduced motion: no physics, just put it on the nearest line
    const snapToRail = () => {
      measure();
      const feet = s.fy + H;
      let best = 0, bd = Infinity;
      rails.forEach((r, i) => {
        const d = Math.abs(r.y - feet) + (r.y < feet - 4 ? 400 : 0); // prefer lines below
        if (d < bd) { bd = d; best = i; }
      });
      s.fx = clampX(s.fx);
      land(best, performance.now());
      setAnim(false);
      place();
    };

    el.addEventListener("pointerdown", onDown);
    el.addEventListener("pointermove", onDragMove);
    el.addEventListener("pointerup", onUp);
    el.addEventListener("pointercancel", onUp);

    let ci = 0;
    const onClick = () => {
      if (swallowClick) return;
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
      const xmas = isFestive() && ci % 2 === 0;
      say(xmas ? XMAS_CLICKS[(ci / 2) % XMAS_CLICKS.length] : CLICKS[ci % CLICKS.length]);
      ci++;
    };
    el.addEventListener("click", onClick);

    const welcome = setTimeout(() => say(isFestive() ? "ho ho ho! merry christmas" : "hi! i'm on the lines"), 2200);

    const detach = () => {
      clearTimeout(welcome);
      clearTimeout(bubbleTimer);
      el.removeEventListener("pointerdown", onDown);
      el.removeEventListener("pointermove", onDragMove);
      el.removeEventListener("pointerup", onUp);
      el.removeEventListener("pointercancel", onUp);
      el.removeEventListener("click", onClick);
    };

    if (reduce) {
      setAnim(false);
      place();
      const onScroll = () => {
        if (free()) return;
        measure();
        s.rail = pickRail();
        s.x = clampX(s.x);
        place();
      };
      addEventListener("scroll", onScroll, { passive: true });
      addEventListener("resize", onScroll);
      return () => {
        detach();
        removeEventListener("scroll", onScroll);
        removeEventListener("resize", onScroll);
      };
    }

    const STEP = 1 / 120;

    // hang from the cursor by the top of the head
    const heldStep = (d: Drag, h: number) => {
      const tx = d.cx + scrollX - W / 2;
      const ty = d.cy + scrollY - 6;
      const k = Math.min(1, h * 22);
      const nx = s.fx + (tx - s.fx) * k;
      const vx = (nx - s.fx) / h;
      s.fx = nx;
      s.fy += (ty - s.fy) * k;
      if (Math.abs(vx) > 30) s.dir = vx > 0 ? 1 : -1;
      // pendulum: swings opposite to the way you move it
      const want = Math.max(-55, Math.min(55, -vx * 0.06));
      s.angV += (want - s.ang) * 140 * h;
      s.angV *= Math.exp(-5 * h);
      s.ang += s.angV * h;
    };

    const fallStep = (h: number, t: number) => {
      const prevFeet = s.fy + H;
      const prevX = s.fx;
      s.vy = Math.min(s.vy + GRAVITY * h, 2400);
      s.vx *= Math.exp(-0.9 * h);
      s.fx += s.vx * h;
      s.fy += s.vy * h;
      // the column's side lines are walls; bounce off them
      if (s.fx < minX() && prevX >= minX()) { s.fx = minX(); s.vx = Math.abs(s.vx) * 0.45; }
      if (s.fx > maxX() && prevX <= maxX()) { s.fx = maxX(); s.vx = -Math.abs(s.vx) * 0.45; }
      // settle the swing, tilt with the throw
      s.angV += (s.vx * 0.012 - s.ang) * 90 * h;
      s.angV *= Math.exp(-6 * h);
      s.ang += s.angV * h;

      const feet = s.fy + H;
      if (s.vy <= 0) return;
      let hit = -1;
      rails.forEach((r, i) => {
        if (prevFeet <= r.y + 1 && feet >= r.y && (hit < 0 || r.y < rails[hit].y)) hit = i;
      });
      if (hit >= 0) {
        s.fy = rails[hit].y - H + 1;
        land(hit, t);
      } else if (!rails.some((r) => r.y >= feet)) {
        // below the last line: jump back up onto it
        const top = rails[rails.length - 1].y;
        s.vy = -Math.sqrt(2 * GRAVITY * Math.max(60, feet - top + 50));
        s.vx = (clampX(s.fx) - s.fx) * 1.2;
        say("boing!", 1200);
      }
    };

    let last = performance.now();
    let lastMeasure = 0;
    let raf = 0;
    let blinkAt = last + 2500;

    const loop = (t: number) => {
      const dt = Math.min(0.25, (t - last) / 1000) || 0.016;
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

      if (s.mode === "held" && drag) {
        // auto-scroll when carried to the top or bottom edge
        const edge = 70;
        if (drag.cy < edge) scrollBy(0, -Math.ceil((edge - drag.cy) * 14 * dt));
        else if (drag.cy > innerHeight - edge) scrollBy(0, Math.ceil((drag.cy - innerHeight + edge) * 14 * dt));
        // physics in small fixed steps so a slow frame can't blow up the swing
        const n = Math.ceil(dt / STEP);
        for (let i = 0; i < n; i++) heldStep(drag, dt / n);
        setAnim(true);
      } else if (s.mode === "fall") {
        const n = Math.ceil(dt / STEP);
        for (let i = 0; i < n && s.mode === "fall"; i++) fallStep(dt / n, t);
        setAnim(s.mode === "fall");
      } else if (s.mode === "climb") {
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
          const line = (isFestive() && XMAS_LINES[id]) || LINES[id];
          if (id && line && s.lastSaid !== id) {
            s.lastSaid = id;
            say(line);
          }
        }
      } else {
        const want = pickRail();
        // dropped outside the column: walk back in first
        const outside = s.x < minX() - 0.5 || s.x > maxX() + 0.5;
        if (want !== s.rail && !outside) {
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
          if (outside && s.mode === "idle" && t > s.idleUntil) {
            s.mode = "walk";
            s.target = clampX(s.x);
          }
          const ry = rails[s.rail].y;
          const near = my > 0 && Math.abs(my - ry) < 90 && mx > colL && mx < colR;
          if (near && !outside) {
            s.target = clampX(mx - W / 2);
            s.run = true;
            s.mode = "walk";
          }
          if (s.mode === "walk") {
            const d = s.target - s.x;
            s.dir = d >= 0 ? 1 : -1;
            s.x += s.dir * Math.min(Math.abs(d), (s.run || outside ? 200 : 55) * dt);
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
              s.target = clampX(s.x + (Math.random() < 0.5 ? -span : span));
            }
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
    addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("pointerleave", onLeave);

    return () => {
      cancelAnimationFrame(raf);
      detach();
      removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  return (
    <div className="mascot-layer" aria-live="polite">
      <button ref={root} className="mascot idle" aria-label="Claude mascot. Click to make it hop and talk, or drag to pick it up.">
        <div ref={hop} className="hop" style={{ width: W, height: H }}>
          <div ref={pose} className="body" style={{ width: W, height: H, position: "relative" }}>
            <span className="mascot-tag">{profile.handle}</span>
            <span ref={bubble} className="mascot-bubble" />
            <div ref={flip} style={{ width: W, height: H, position: "relative" }}>
              <Hat />
              <Sprite />
            </div>
            <span aria-hidden="true" className="mascot-glow" />
          </div>
        </div>
      </button>
    </div>
  );
}
