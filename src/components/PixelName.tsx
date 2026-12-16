"use client";

import { useEffect, useRef } from "react";

/**
 * The name drawn as a grid of square cells. Cells under the pointer heat up
 * in the accent colour and cool back down (~1.1s). One canvas, one rAF loop
 * that only runs while something is glowing.
 */
export function PixelName({ text }: { text: string }) {
  const host = useRef<HTMLDivElement>(null);
  const cvs = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const el = host.current!;
    const canvas = cvs.current!;
    const ctx = canvas.getContext("2d")!;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

    let pitch = 16, gap = 3, cols = 0, rows = 0, W = 0, H = 0;
    let mask = new Uint8Array(0);
    let heat = new Float32Array(0);
    let raf = 0, running = false, visible = true;
    let accent = "#d97757", base = "rgba(255,255,255,.07)", edge = "rgba(255,255,255,.12)";
    let festive = false, dark = true;
    const XMAS = ["#ff5a5f", "#3ddc84", "#ffc940"];
    let px = -1e4, py = -1e4, lastX = -1e4, lastY = -1e4;

    const readColors = () => {
      const cs = getComputedStyle(document.documentElement);
      accent = cs.getPropertyValue("--accent").trim() || accent;
      base = cs.getPropertyValue("--cell").trim() || base;
      edge = cs.getPropertyValue("--line").trim() || edge;
      festive = document.documentElement.dataset.festive === "xmas";
      dark = document.documentElement.dataset.theme !== "light";
    };

    const build = () => {
      W = el.clientWidth;
      if (W < 40) return; // not laid out yet (hidden tab, first paint)
      pitch = W > 1000 ? 16 : W > 700 ? 13 : W > 480 ? 10 : 8;
      gap = pitch > 12 ? 3 : 2;
      cols = Math.floor(W / pitch);
      const fam = getComputedStyle(document.body).fontFamily;

      // fit the word to the width
      const off = document.createElement("canvas").getContext("2d", { willReadFrequently: true })!;
      off.font = `700 100px ${fam}`;
      const m = off.measureText(text);
      const size = (100 * (cols * pitch * 0.96)) / m.width;
      off.font = `700 ${size}px ${fam}`;
      const mm = off.measureText(text);
      const asc = mm.actualBoundingBoxAscent;
      // crop the bottom of the letters, like the name runs off the page
      const visibleH = asc * 0.8 + pitch;
      rows = Math.ceil(visibleH / pitch);
      H = rows * pitch;

      off.canvas.width = cols * pitch;
      off.canvas.height = H;
      off.font = `700 ${size}px ${fam}`;
      off.fillStyle = "#000";
      off.textBaseline = "alphabetic";
      off.fillText(text, (cols * pitch - mm.width) / 2, pitch + asc);
      if (!off.canvas.width || !off.canvas.height) return;
      const img = off.getImageData(0, 0, off.canvas.width, off.canvas.height).data;

      mask = new Uint8Array(cols * rows);
      for (let r = 0; r < rows; r++)
        for (let c = 0; c < cols; c++) {
          // coverage from 3x3 samples inside the cell
          let hit = 0;
          for (let sy = 1; sy <= 3; sy++)
            for (let sx = 1; sx <= 3; sx++) {
              const x = Math.floor(c * pitch + (sx * pitch) / 4);
              const y = Math.floor(r * pitch + (sy * pitch) / 4);
              if (img[(y * off.canvas.width + x) * 4 + 3] > 128) hit++;
            }
          mask[r * cols + c] = hit >= 4 ? 1 : 0;
        }
      heat = new Float32Array(cols * rows);

      const dpr = Math.min(2, devicePixelRatio || 1);
      canvas.width = Math.round(cols * pitch * dpr);
      canvas.height = Math.round(H * dpr);
      canvas.style.height = `${H}px`;
      canvas.style.width = `${cols * pitch}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      readColors();
      draw();
    };

    const draw = () => {
      ctx.clearRect(0, 0, W, H);
      const s = pitch - gap;
      let hot = false;
      for (let i = 0; i < mask.length; i++) {
        if (!mask[i]) continue;
        const x = (i % cols) * pitch + gap / 2;
        const y = Math.floor(i / cols) * pitch + gap / 2;
        ctx.fillStyle = base;
        ctx.fillRect(x, y, s, s);
        ctx.strokeStyle = edge;
        ctx.lineWidth = 1;
        ctx.strokeRect(x + 0.5, y + 0.5, s - 1, s - 1);
        const h = heat[i];
        if (h > 0.01) {
          hot = true;
          // Christmas: cells glow in red / green / gold diagonal stripes
          const glow = festive ? XMAS[((i % cols) + Math.floor(i / cols)) % 3] : accent;
          ctx.globalAlpha = Math.min(1, h);
          ctx.fillStyle = glow;
          if (h > 0.55) {
            ctx.shadowColor = glow;
            ctx.shadowBlur = 12 * h;
          }
          ctx.fillRect(x, y, s, s);
          ctx.shadowBlur = 0;
          ctx.globalAlpha = 1;
        }
        // Christmas: snow sitting on every cell with nothing above it
        if (festive && (i < cols || !mask[i - cols])) {
          const cap = Math.max(2, s * (0.3 + ((i * 13) % 5) * 0.07));
          ctx.fillStyle = dark ? "rgba(244,246,250,0.92)" : "#ffffff";
          ctx.fillRect(x - 1, y - 2, s + 2, cap);
          if (!dark) {
            ctx.strokeStyle = "rgba(100,116,139,0.4)";
            ctx.strokeRect(x - 0.5, y - 1.5, s + 1, cap);
          }
        }
      }
      return hot;
    };

    const stamp = (x: number, y: number, power = 1) => {
      const R = 2.4;
      const cc = x / pitch, rr = y / pitch;
      for (let r = Math.floor(rr - R); r <= rr + R; r++)
        for (let c = Math.floor(cc - R); c <= cc + R; c++) {
          if (r < 0 || c < 0 || r >= rows || c >= cols) continue;
          const i = r * cols + c;
          if (!mask[i]) continue;
          const d = Math.hypot(c + 0.5 - cc, r + 0.5 - rr);
          const v = Math.max(0, 1 - d / R) * power;
          if (v > heat[i]) heat[i] = v;
        }
    };

    let lastSpark = 0;
    const loop = (t: number) => {
      if (px > -1e3) {
        // fill the gap between pointer samples so fast swipes leave a trail
        const steps = Math.max(1, Math.ceil(Math.hypot(px - lastX, py - lastY) / (pitch / 2)));
        if (lastX < -1e3) { lastX = px; lastY = py; }
        for (let k = 1; k <= steps; k++) stamp(lastX + ((px - lastX) * k) / steps, lastY + ((py - lastY) * k) / steps);
        lastX = px; lastY = py;
      }
      if (!reduce && visible && t - lastSpark > 260) {
        lastSpark = t;
        const i = Math.floor(Math.random() * mask.length);
        if (mask[i]) heat[i] = Math.max(heat[i], 0.5);
      }
      for (let i = 0; i < heat.length; i++) heat[i] *= 0.94;
      const hot = draw();
      if (hot || px > -1e3 || (visible && !reduce)) raf = requestAnimationFrame(loop);
      else running = false;
    };
    const kick = () => {
      if (!running) {
        running = true;
        raf = requestAnimationFrame(loop);
      }
    };

    const onMove = (e: PointerEvent) => {
      const r = canvas.getBoundingClientRect();
      px = e.clientX - r.left;
      py = e.clientY - r.top;
      kick();
    };
    const onLeave = () => {
      px = py = lastX = lastY = -1e4;
    };
    canvas.addEventListener("pointermove", onMove);
    canvas.addEventListener("pointerdown", onMove);
    canvas.addEventListener("pointerleave", onLeave);

    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (visible) kick();
    });
    io.observe(canvas);

    const ro = new ResizeObserver(() => build());
    ro.observe(el);
    const mo = new MutationObserver(() => {
      readColors();
      draw();
    });
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ["style", "data-theme", "data-festive"] });
    document.fonts.ready.then(build);

    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      ro.disconnect();
      mo.disconnect();
      canvas.removeEventListener("pointermove", onMove);
      canvas.removeEventListener("pointerdown", onMove);
      canvas.removeEventListener("pointerleave", onLeave);
    };
  }, [text]);

  return (
    <div ref={host} className="pixel-name flex justify-center overflow-hidden" role="img" aria-label={text}>
      <canvas ref={cvs} />
    </div>
  );
}
