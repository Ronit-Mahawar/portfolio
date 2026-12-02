"use client";

import { useMemo, useRef, useState } from "react";
import type { Activity } from "@/lib/activity";

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

function fmt(date: string) {
  const [y, m, d] = date.split("-");
  return `${d} ${MONTHS[Number(m) - 1]} ${y}`;
}

export function ActivityGraph({
  data,
  title,
  unit,
  href,
  icon,
}: {
  data: Activity;
  title: string;
  unit: string;
  href?: string;
  icon: React.ReactNode;
}) {
  const wrap = useRef<HTMLDivElement>(null);
  const [tip, setTip] = useState<{ x: number; y: number; text: string } | null>(null);

  const { levels, peak, months, streak, active } = useMemo(() => {
    const today = data.today;
    const counts = data.days.map((d) => d.count);
    const max = Math.max(1, ...counts);
    const levels = data.days.map((d) =>
      d.date > today ? -1 : d.count === 0 ? 0 : Math.min(4, Math.ceil((d.count / max) * 4)),
    );
    let peak = data.days[0];
    for (const d of data.days) if (d.count > peak.count) peak = d;
    // month label at the first week whose first day starts a new month
    const months: { col: number; label: string }[] = [];
    let last = -1;
    for (let w = 0; w < 53; w++) {
      const m = Number(data.days[w * 7].date.slice(5, 7)) - 1;
      if (m !== last) {
        if (w < 51) months.push({ col: w, label: MONTHS[m] });
        last = m;
      }
    }
    let streak = 0;
    let run = 0;
    for (const d of data.days) {
      if (d.date > today) break;
      run = d.count ? run + 1 : 0;
      streak = Math.max(streak, run);
    }
    const active = data.days.filter((d) => d.count > 0).length;
    return { levels, peak, months, streak, active };
  }, [data]);

  const onOver = (e: React.MouseEvent) => {
    const t = e.target as HTMLElement;
    const i = t.dataset.i;
    if (i === undefined || !wrap.current) return setTip(null);
    const d = data.days[Number(i)];
    const r = t.getBoundingClientRect();
    const w = wrap.current.getBoundingClientRect();
    setTip({
      x: r.left - w.left + r.width / 2,
      y: r.top - w.top,
      text: `${d.count} ${unit}${d.count === 1 ? "" : "s"} · ${fmt(d.date)}`,
    });
  };

  const stats = data.extra ?? [
    { label: `${unit}s`, value: data.total.toLocaleString("en-IN") },
    { label: "active days", value: String(active) },
    { label: "longest streak", value: `${streak}d` },
    { label: "peak day", value: `${peak.count}` },
  ];

  return (
    <div className="px-[var(--gutter)] py-7">
      <div className="mb-5 flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-[15px] font-medium">
            <span className="text-faint">{icon}</span>
            {href ? (
              <a href={href} target="_blank" rel="noreferrer" className="link-u">
                {title}
              </a>
            ) : (
              title
            )}
            {data.sample && (
              <span className="mono rounded border border-dashed border-line px-1.5 text-[10px] text-faint" title="Set your username in src/content/profile.ts">
                sample data
              </span>
            )}
          </div>
          <p className="mt-1 text-[14px] text-faint">
            <span className="text-fg">{data.total.toLocaleString("en-IN")}</span> {unit}s in the last year · peak{" "}
            <span className="text-fg">{peak.count}</span> on {fmt(peak.date)}
          </p>
        </div>
        <dl className="mono flex flex-wrap gap-x-6 gap-y-1 text-[11px]">
          {stats.map((s) => (
            <div key={s.label} className="flex flex-col">
              <dt className="tracking-[0.08em] text-faint uppercase">{s.label}</dt>
              <dd className="text-[15px] text-fg">{s.value}</dd>
            </div>
          ))}
        </dl>
      </div>

      <div className="overflow-x-auto pb-1 [scrollbar-width:thin]">
        <div ref={wrap} className="relative min-w-[640px]" onMouseOver={onOver} onMouseLeave={() => setTip(null)}>
          <div className="mono relative mb-2 h-4 text-[11px] text-faint" aria-hidden="true">
            {months.map((m) => (
              <span key={m.col} className="absolute" style={{ left: `${(m.col / 53) * 100}%` }}>
                {m.label}
              </span>
            ))}
          </div>
          <div className="contrib contrib-reveal" role="img" aria-label={`${title}: ${data.total} ${unit}s in the last year`}>
            {levels.map((l, i) => (
              <span
                key={i}
                data-i={i}
                data-l={l > 0 ? l : undefined}
                data-future={l < 0 ? "" : undefined}
                style={{ animationDelay: `${Math.floor(i / 7) * 12}ms` }}
              />
            ))}
          </div>
          {tip && (
            <div
              className="mono pointer-events-none absolute z-10 -translate-x-1/2 -translate-y-full rounded-md border border-line bg-panel px-2 py-1 text-[11px] whitespace-nowrap"
              style={{ left: tip.x, top: tip.y - 6 }}
            >
              {tip.text}
            </div>
          )}
          <div className="mono mt-3 flex items-center justify-end gap-1.5 text-[11px] text-faint" aria-hidden="true">
            less
            {[0, 1, 2, 3, 4].map((l) => (
              <span key={l} className="contrib !flex">
                <span data-l={l || undefined} className="!h-[10px] !w-[10px]" />
              </span>
            ))}
            more
          </div>
        </div>
      </div>
    </div>
  );
}
