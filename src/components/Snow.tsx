"use client";

import { useEffect, useRef } from "react";
import { useFestive } from "@/lib/festive";
import { mascotBus } from "@/lib/mascotBus";

/*
  Christmas snow. Flakes drift with the wind (move the mouse fast for a gust),
  dodge the cursor, and some of them settle on the page's lines, so the rules
  slowly gather drifts. The mascot ploughs the snow as it walks and sends up a
  puff when it lands after a throw.
*/

const BIN = 3; // px per drift column
const MAX_DRIFT = 7; // px
const GRAVITY = 520;

type Flake = { x: number; y: number; r: number; vy: number; sway: number; freq: number; phase: number; depth: number };
type Rail = { y: number; pile: Float32Array; max: number };
type Puff = { x: number; y: number; vx: number; vy: number; life: number; r: number };

export function Snow() {
  const festive = useFestive();
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (!festive) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const canvas = ref.current!;
    const ctx = canvas.getContext("2d")!;

    let w = 0, h = 0;
    const flakes: Flake[] = [];
    let rails: Rail[] = [];
    const puffs: Puff[] = [];
    let wind = 8, gust = 0;
    let mx = -1e4, my = -1e4, lastMx = -1e4;

    const spawn = (f: Partial<Flake> = {}, anywhere = false): Flake => {
      const depth = Math.random();
      return {
        x: Math.random() * (w + 120) - 60,
        y: anywhere ? Math.random() * h : -8 - Math.random() * 60,
        r: 0.7 + depth * 2.1,
        vy: 20 + depth * 42 + Math.random() * 10,
        sway: 6 + Math.random() * 22,
        freq: 0.6 + Math.random() * 1.4,
        phase: Math.random() * Math.PI * 2,
        depth,
        ...f,
      };
    };

    const measure = (reset = false) => {
      const bins = Math.ceil(w / BIN) + 1;
      const nodes = [...document.querySelectorAll<HTMLElement>("[data-rail]")];
      rails = nodes.map((n, i) => {
        const old = rails[i];
        const keep = !reset && old && old.pile.length === bins;
        return { y: n.getBoundingClientRect().top + scrollY, pile: keep ? old.pile : new Float32Array(bins), max: keep ? old.max : 0 };
      });
    };

    const resize = () => {
      const dpr = Math.min(2, devicePixelRatio || 1);
      const resized = w !== innerWidth;
      w = innerWidth;
      h = innerHeight;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const target = Math.round(Math.min(180, (w * h) / 7500));
      while (flakes.length < target) flakes.push(spawn({}, true));
      flakes.length = target;
      measure(resized);
    };
    resize();

    const deposit = (r: Rail, bin: number, amt: number) => {
      const wts = [0.25, 0.6, 1, 0.6, 0.25];
      for (let k = -2; k <= 2; k++) {
        const i = bin + k;
        if (i < 0 || i >= r.pile.length) continue;
        r.pile[i] = Math.min(MAX_DRIFT - (i % 5) * 0.35, r.pile[i] + amt * wts[k + 2]);
        if (r.pile[i] > r.max) r.max = r.pile[i];
      }
    };

    const burst = (x: number, y: number, n: number, spread = 1) => {
      for (let i = 0; i < n; i++) {
        const a = -Math.PI / 2 + (Math.random() - 0.5) * 2.4 * spread;
        const v = 60 + Math.random() * 150;
        puffs.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 1, r: 0.8 + Math.random() * 1.6 });
      }
    };

    let lastLandings = mascotBus.landings;
    let lastBusX = mascotBus.x;

    const mascot = (dt: number) => {
      const feet = mascotBus.y + mascotBus.h - 1 - scrollY;
      const x0 = mascotBus.x - scrollX;
      const dx = mascotBus.x - lastBusX;
      lastBusX = mascotBus.x;
      const rail = rails.find((r) => Math.abs(r.y - scrollY - feet) < 3);

      if (mascotBus.landings !== lastLandings) {
        lastLandings = mascotBus.landings;
        if (rail) {
          // flatten the drift under it and throw the snow up
          for (let i = Math.floor(x0 / BIN); i <= (x0 + mascotBus.w) / BIN; i++) if (rail.pile[i]) rail.pile[i] *= 0.2;
        }
        burst(x0 + mascotBus.w / 2, feet - 1, 26, 1.1);
      }

      if (!rail || !mascotBus.grounded || !mascotBus.walking || Math.abs(dx) < 0.05) return;
      // plough: scoop snow from under the feet and push it ahead
      const dir = dx > 0 ? 1 : -1;
      const a = Math.max(0, Math.floor((x0 + 6) / BIN));
      const b = Math.min(rail.pile.length - 1, Math.floor((x0 + mascotBus.w - 6) / BIN));
      let moved = 0;
      for (let i = a; i <= b; i++) {
        const take = rail.pile[i] * Math.min(1, dt * 10);
        rail.pile[i] -= take;
        moved += take;
      }
      const front = dir > 0 ? b + 1 : a - 1;
      if (moved > 0.01) {
        for (let k = 0; k < 3; k++) {
          const i = front + dir * k;
          if (i >= 0 && i < rail.pile.length) rail.pile[i] = Math.min(MAX_DRIFT + 2, rail.pile[i] + (moved * (3 - k)) / 6);
        }
        if (moved > 0.4 && Math.random() < 0.5) burst(front * BIN, rail.y - scrollY - 3, 1, 0.5);
      }
    };

    let raf = 0;
    let last = performance.now();
    let lastMeasure = 0;
    let running = true;

    const loop = (t: number) => {
      const dt = Math.min(0.05, (t - last) / 1000) || 0.016;
      last = t;
      if (t - lastMeasure > 1000) {
        measure();
        lastMeasure = t;
      }
      const sy = scrollY;
      const dark = document.documentElement.dataset.theme !== "light";

      // wind: a slow breeze plus gusts from fast mouse moves
      gust *= Math.exp(-1.6 * dt);
      wind = 10 + Math.sin(t / 5200) * 14 + gust;

      ctx.clearRect(0, 0, w, h);

      // flakes
      ctx.fillStyle = dark ? "#ffffff" : "#94a3b8";
      for (const f of flakes) {
        const prevY = f.y;
        f.phase += f.freq * dt;
        f.y += f.vy * dt;
        f.x += (wind * (0.35 + f.depth * 0.65) + Math.cos(f.phase) * f.sway) * dt;
        const ddx = f.x - mx, ddy = f.y - my;
        const d2 = ddx * ddx + ddy * ddy;
        if (d2 < 90 * 90) {
          const d = Math.sqrt(d2) || 1;
          const push = (1 - d / 90) * 160 * dt;
          f.x += (ddx / d) * push;
          f.y += (ddy / d) * push * 0.6;
        }

        let settled = false;
        if (f.depth > 0.4) {
          const bin = Math.round(f.x / BIN);
          for (const r of rails) {
            const ry = r.y - sy;
            if (ry < -10 || ry > h + 10 || bin < 0 || bin >= r.pile.length) continue;
            const top = ry - r.pile[bin];
            if (prevY < top && f.y >= top) {
              deposit(r, bin, f.r * 0.22);
              settled = true;
              break;
            }
          }
        }
        if (settled || f.y > h + 10) Object.assign(f, spawn());
        else if (f.x > w + 70) f.x = -60;
        else if (f.x < -70) f.x = w + 60;

        ctx.globalAlpha = (dark ? 0.35 : 0.45) + f.depth * 0.55;
        if (f.r > 2.4) {
          // the biggest flakes get arms
          ctx.strokeStyle = ctx.fillStyle as string;
          ctx.lineWidth = 0.9;
          ctx.beginPath();
          for (let k = 0; k < 3; k++) {
            const a = f.phase * 0.3 + (k * Math.PI) / 3;
            const ax = Math.cos(a) * f.r * 1.5, ay = Math.sin(a) * f.r * 1.5;
            ctx.moveTo(f.x - ax, f.y - ay);
            ctx.lineTo(f.x + ax, f.y + ay);
          }
          ctx.stroke();
        } else {
          ctx.beginPath();
          ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.globalAlpha = 1;

      mascot(dt);

      // drifts on the lines
      const melt = Math.exp(-dt / 300);
      for (const r of rails) {
        const ry = r.y - sy;
        if (r.max < 0.15 || ry < -12 || ry > h + 12) continue;
        const p = r.pile;
        let max = 0;
        // let steep drifts slump a little so they read as mounds, and melt slowly
        for (let i = 0; i < p.length - 1; i++) {
          const diff = p[i] - p[i + 1];
          if (diff > 1.4) { const m = (diff - 1.4) * 0.25; p[i] -= m; p[i + 1] += m; }
          else if (diff < -1.4) { const m = (-diff - 1.4) * 0.25; p[i] += m; p[i + 1] -= m; }
          p[i] *= melt;
          if (p[i] > max) max = p[i];
        }
        r.max = max;
        ctx.beginPath();
        ctx.moveTo(0, ry + 0.5);
        for (let i = 0; i < p.length; i++) ctx.lineTo(i * BIN, ry + 0.5 - p[i]);
        ctx.lineTo(w, ry + 0.5);
        ctx.closePath();
        ctx.fillStyle = dark ? "rgba(244,246,250,0.93)" : "#ffffff";
        ctx.fill();
        if (!dark) {
          ctx.strokeStyle = "rgba(100,116,139,0.45)";
          ctx.lineWidth = 1;
          ctx.stroke();
        }
      }

      // puffs of snow
      ctx.fillStyle = dark ? "#ffffff" : "#94a3b8";
      for (let i = puffs.length - 1; i >= 0; i--) {
        const q = puffs[i];
        q.vy += GRAVITY * dt;
        q.vx *= Math.exp(-2 * dt);
        q.x += q.vx * dt;
        q.y += q.vy * dt;
        q.life -= dt * 1.4;
        if (q.life <= 0) { puffs.splice(i, 1); continue; }
        ctx.globalAlpha = Math.max(0, q.life);
        ctx.beginPath();
        ctx.arc(q.x, q.y, q.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      if (running) raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      if (lastMx > -1e3) gust = Math.max(-160, Math.min(160, gust + (e.clientX - lastMx) * 0.9));
      lastMx = mx = e.clientX;
      my = e.clientY;
    };
    const onLeave = () => { mx = my = lastMx = -1e4; };
    const onVis = () => {
      cancelAnimationFrame(raf);
      running = !document.hidden;
      if (running) {
        last = performance.now();
        raf = requestAnimationFrame(loop);
      }
    };
    addEventListener("resize", resize);
    addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("pointerleave", onLeave);
    document.addEventListener("visibilitychange", onVis);

    return () => {
      running = false;
      cancelAnimationFrame(raf);
      removeEventListener("resize", resize);
      removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerleave", onLeave);
      document.removeEventListener("visibilitychange", onVis);
      ctx.clearRect(0, 0, w, h);
    };
  }, [festive]);

  if (!festive) return null;
  return <canvas ref={ref} className="snow" aria-hidden="true" />;
}
