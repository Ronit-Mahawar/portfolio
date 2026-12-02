"use client";

import { useRef, useState } from "react";
import type { Project } from "@/content/profile";
import { ArtBg } from "./ArtBg";
import { GitHubIcon } from "./Icons";
import { TechIcon } from "./TechIcons";

const STATUS: Record<Project["status"], { label: string; color: string }> = {
  live: { label: "Live", color: "#22c55e" },
  building: { label: "Building", color: "#eab308" },
  agent: { label: "Agent", color: "var(--accent)" },
  shipped: { label: "Shipped", color: "#a1a1aa" },
};

function GlobeIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
      <circle cx="12" cy="12" r="9" />
      <path d="M3 12h18M12 3c2.5 2.7 3.8 5.7 3.8 9s-1.3 6.3-3.8 9c-2.5-2.7-3.8-5.7-3.8-9S9.5 5.7 12 3z" />
    </svg>
  );
}

/** Stand-in "app window" until a real screenshot is added to profile.ts. */
function MockWindow({ name }: { name: string }) {
  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center gap-1.5 border-b border-white/10 px-3 py-2">
        <span className="h-2 w-2 rounded-full bg-white/20" />
        <span className="h-2 w-2 rounded-full bg-white/20" />
        <span className="h-2 w-2 rounded-full bg-white/20" />
        <span className="mono ml-auto mr-auto pr-6 text-[9px] text-white/40">{name}</span>
      </div>
      <div className="grid flex-1 grid-cols-[1.6fr_1fr] gap-3 p-3">
        <div className="space-y-2">
          <div className="h-2.5 w-1/3 rounded bg-white/25" />
          {[0, 1, 2].map((i) => (
            <div key={i} className="space-y-1.5 rounded-md border border-white/10 p-2">
              <div className="h-1.5 w-2/3 rounded bg-white/20" />
              <div className="h-1.5 w-1/2 rounded bg-white/10" />
              <div className="flex gap-1.5 pt-0.5">
                <span className="h-2.5 w-10 rounded bg-[var(--accent)]/70" />
                <span className="h-2.5 w-8 rounded bg-white/10" />
              </div>
            </div>
          ))}
        </div>
        <div className="space-y-2">
          <div className="h-2 w-1/2 rounded bg-white/20" />
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="flex items-center gap-1.5">
              <span className="h-1.5 w-1.5 rounded-full bg-white/25" />
              <span className="h-1.5 flex-1 rounded bg-white/10" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function ProjectCard({ p, index }: { p: Project; index: number }) {
  const dlg = useRef<HTMLDialogElement>(null);
  const [playing, setPlaying] = useState(false);
  const status = STATUS[p.status];
  const href = p.live ?? p.source;

  const openMedia = () => {
    if (p.video) {
      setPlaying(true);
      dlg.current?.showModal();
    }
    else if (href) window.open(href, "_blank", "noopener");
  };

  return (
    <article className="pcard w-full">
      <button
        type="button"
        className="pmedia"
        onClick={openMedia}
        aria-label={p.video ? `Play ${p.name} demo` : href ? `Open ${p.name}` : `${p.name} preview`}
      >
        <span className="pmedia-inner">
          <span className="pgrid" />
          <ArtBg kind={p.art} id={`a${index}`} />
          <span className="pview">View project</span>
          <span className="pshot">
            {p.image ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={p.image} alt={`${p.name} screenshot`} loading="lazy" />
            ) : (
              <MockWindow name={p.name} />
            )}
          </span>
          {p.video && (
            <span className="pplay" aria-hidden="true">
              <svg width="26" height="26" viewBox="0 0 24 24">
                <path d="M8 5.5v13l11-6.5z" fill="#111" />
              </svg>
            </span>
          )}
        </span>
      </button>

      <div className="mt-5 flex items-center gap-3 px-2">
        <h3 className="ptitle">{p.name}</h3>
        {p.badge && (
          <span className="inline-flex items-center gap-1.5 rounded-full border border-line px-3 py-1 text-[13px]">
            <span className="text-[#eab308]">★</span>
            {p.badge}
          </span>
        )}
        <span className="flex-1" />
        {p.live && (
          <a href={p.live} target="_blank" rel="noreferrer" className="icon-btn !h-9 !w-9" aria-label={`${p.name} live site`}>
            <GlobeIcon />
          </a>
        )}
        {p.source && (
          <a href={p.source} target="_blank" rel="noreferrer" className="icon-btn !h-9 !w-9" aria-label={`${p.name} source on GitHub`}>
            <GitHubIcon size={22} />
          </a>
        )}
      </div>

      <p className="mt-3 px-2 text-[17px] leading-[1.6] text-muted">{p.desc}</p>

      <div className="mt-auto flex items-center gap-3 px-2 pt-6">
        <div className="flex flex-1 flex-wrap items-center gap-3">
          {p.stack.map((s) => (
            <TechIcon key={s} name={s} />
          ))}
        </div>
        <span className="inline-flex shrink-0 items-center gap-2 rounded-full border border-line px-4 py-1.5 text-[14px]">
          <span className="h-2.5 w-2.5 rounded-full" style={{ background: status.color }} />
          {status.label}
        </span>
      </div>

      {p.video && (
        <dialog
          ref={dlg}
          className="pvideo"
          onClose={() => setPlaying(false)}
          onClick={(e) => e.target === dlg.current && dlg.current?.close()}
        >
          {playing && <video src={p.video} controls autoPlay playsInline />}
          <button className="btn mt-3" onClick={() => dlg.current?.close()}>
            Close
          </button>
        </dialog>
      )}
    </article>
  );
}
