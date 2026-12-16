"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { profile } from "@/content/profile";
import { openBooking } from "@/lib/booking";
import { toggleFestive } from "@/lib/festive";
import { BotIcon, SearchIcon, UserIcon } from "./Icons";

type Cmd = { id: string; label: string; hint: string; run: () => void };

function go(id: string) {
  document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
}

/** ⌘K palette, the human/agent view toggle, and the floating search button. */
export function Overlay({ markdown }: { markdown: string }) {
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const [sel, setSel] = useState(0);
  const [agent, setAgent] = useState(false);
  const [ans, setAns] = useState<{ answer?: string; sources?: string[]; error?: string; loading?: boolean } | null>(null);
  const input = useRef<HTMLInputElement>(null);

  const cmds: Cmd[] = useMemo(
    () => [
      { id: "top", label: "Go to top", hint: "/", run: () => go("top") },
      { id: "work", label: "Selected work", hint: "/work", run: () => go("work") },
      { id: "experience", label: "Experience", hint: "/experience", run: () => go("experience") },
      { id: "education", label: "Education", hint: "/education", run: () => go("education") },
      { id: "activity", label: "GitHub & LeetCode activity", hint: "/activity", run: () => go("activity") },
      { id: "contact", label: "Get in touch", hint: "/contact", run: () => go("contact") },
      { id: "resume", label: "Download resume", hint: "pdf", run: () => window.open(profile.resume, "_blank") },
      { id: "book", label: "Book a 15 min call", hint: "cal.com", run: () => openBooking() },
      {
        id: "theme",
        label: "Toggle light / dark",
        hint: "theme",
        run: () => {
          const r = document.documentElement;
          const next = r.dataset.theme === "light" ? "dark" : "light";
          r.dataset.theme = next;
          try { localStorage.setItem("theme", next); } catch {}
        },
      },
      { id: "xmas", label: "Let it snow (Christmas mode)", hint: "❄ on / off", run: toggleFestive },
      { id: "agent", label: "View as an agent (Markdown)", hint: "view", run: () => setAgent(true) },
      { id: "email", label: "Copy email", hint: profile.email, run: () => navigator.clipboard?.writeText(profile.email) },
    ],
    [],
  );

  const isQuestion = q.trim().endsWith("?") || q.trim().split(/\s+/).length > 3;
  const list = q.trim() && !isQuestion ? cmds.filter((c) => (c.label + c.hint).toLowerCase().includes(q.toLowerCase())) : cmds;

  useEffect(() => {
    const onOpen = (e: Event) => {
      const d = (e as CustomEvent<string | undefined>).detail;
      setOpen(true);
      setQ(d === "?" ? "" : (d ?? ""));
      setAns(null);
      setSel(0);
    };
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement;
      const typing = t.tagName === "INPUT" || t.tagName === "TEXTAREA" || t.isContentEditable;
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setOpen((o) => !o);
        setAns(null);
      } else if (e.key === "/" && !typing) {
        e.preventDefault();
        setOpen(true);
      } else if (e.key === "Escape") {
        setOpen(false);
        setAgent(false);
      }
    };
    window.addEventListener("open-palette", onOpen);
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("open-palette", onOpen);
      window.removeEventListener("keydown", onKey);
    };
  }, []);

  useEffect(() => {
    if (open) setTimeout(() => input.current?.focus(), 10);
  }, [open]);

  const ask = async () => {
    setAns({ loading: true });
    try {
      const r = await fetch("/api/ask", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ q }) });
      setAns(await r.json());
    } catch {
      setAns({ error: "Couldn't reach the server." });
    }
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown") { e.preventDefault(); setSel((s) => Math.min(s + 1, list.length - 1)); }
    if (e.key === "ArrowUp") { e.preventDefault(); setSel((s) => Math.max(s - 1, 0)); }
    if (e.key === "Enter") {
      e.preventDefault();
      if (isQuestion || !list.length) ask();
      else { list[sel]?.run(); setOpen(false); }
    }
  };

  return (
    <>
      {/* floating view toggle */}
      <div className="fixed bottom-5 left-1/2 z-50 flex -translate-x-1/2 items-center border border-line bg-bg/90 backdrop-blur">
        <span className="mono hidden px-4 text-[12px] tracking-[0.25em] text-muted sm:block">VIEW</span>
        <button
          className={`grid h-11 w-12 place-items-center transition-colors ${!agent ? "bg-accent text-[#0e0e10]" : "text-muted hover:text-fg"}`}
          onClick={() => setAgent(false)}
          aria-pressed={!agent}
          aria-label="Human view"
        >
          <UserIcon />
        </button>
        <button
          className={`grid h-11 w-12 place-items-center transition-colors ${agent ? "bg-accent text-[#0e0e10]" : "text-muted hover:text-fg"}`}
          onClick={() => setAgent(true)}
          aria-pressed={agent}
          aria-label="Agent view"
        >
          <BotIcon />
        </button>
        <span className="mono w-[86px] px-4 text-[12px] tracking-[0.25em] text-fg">{agent ? "AGENT" : "HUMAN"}</span>
      </div>

      <button
        onClick={() => { setOpen(true); setAns(null); }}
        className="fixed right-5 bottom-5 z-50 grid h-12 w-12 place-items-center border border-line bg-bg/90 text-muted backdrop-blur transition-colors hover:border-accent hover:text-accent"
        aria-label="Search and ask (⌘K)"
      >
        <SearchIcon size={20} />
      </button>

      {agent && (
        <div className="agent-view fixed inset-0 z-[55] overflow-auto bg-bg" role="dialog" aria-label="Agent view">
          <div className="frame min-h-full">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-[var(--gutter)] py-4">
              <span className="label">FIG. 97 · agent view · GET /llms.txt · 200</span>
              <div className="flex gap-2">
                <button className="btn !min-h-8 !text-[12px]" onClick={() => navigator.clipboard?.writeText(markdown)}>
                  copy markdown
                </button>
                <button className="btn !min-h-8 !text-[12px]" onClick={() => setAgent(false)}>
                  close · esc
                </button>
              </div>
            </div>
            <pre className="mono px-[var(--gutter)] py-6 pb-28 text-[13px] leading-[1.9] text-muted">
              {markdown.split("\n").map((l, i) => (
                <div key={i} className="flex gap-5">
                  <span className="w-6 shrink-0 text-right text-faint select-none">{i + 1}</span>
                  <span className={l.startsWith("#") ? "text-accent" : l.startsWith(">") ? "text-fg" : ""}>{l || " "}</span>
                </div>
              ))}
            </pre>
          </div>
        </div>
      )}

      {open && (
        <div className="palette-backdrop" onMouseDown={(e) => e.target === e.currentTarget && setOpen(false)}>
          <div className="palette" role="dialog" aria-label="Command palette">
            <div className="flex items-center gap-3 border-b border-line px-4">
              <SearchIcon size={18} />
              <input
                ref={input}
                value={q}
                onChange={(e) => { setQ(e.target.value); setSel(0); setAns(null); }}
                onKeyDown={onKeyDown}
                placeholder="Jump somewhere, or ask a question about me…"
                className="h-14 flex-1 bg-transparent text-[15px] outline-none placeholder:text-faint"
                aria-label="Command or question"
              />
              <kbd>esc</kbd>
            </div>

            {isQuestion || ans ? (
              <div className="min-h-[120px] px-4 py-4">
                {!ans && (
                  <p className="mono text-[12px] text-faint">
                    press <kbd>enter</kbd> to ask
                  </p>
                )}
                {ans?.loading && <p className="mono text-[12px] text-faint">thinking…</p>}
                {ans?.error && <p className="text-[14px] text-[#ef4444]">{ans.error}</p>}
                {ans?.answer && (
                  <>
                    <p className="text-[15px] leading-relaxed">{ans.answer}</p>
                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {ans.sources?.map((s) => (
                        <span key={s} className="chip">
                          ↳ {s}
                        </span>
                      ))}
                    </div>
                  </>
                )}
              </div>
            ) : (
              <ul className="max-h-[50vh] overflow-auto py-2" role="listbox">
                {list.map((c, i) => (
                  <li
                    key={c.id}
                    role="option"
                    aria-selected={i === sel}
                    className="palette-item flex cursor-pointer items-center justify-between px-4 py-2.5 text-[14px]"
                    onMouseEnter={() => setSel(i)}
                    onClick={() => { c.run(); setOpen(false); }}
                  >
                    {c.label}
                    <span className="mono text-[11px] text-faint">{c.hint}</span>
                  </li>
                ))}
                {!list.length && <li className="px-4 py-3 text-[14px] text-faint">No match — press enter to ask it as a question.</li>}
              </ul>
            )}
            <div className="mono flex justify-between border-t border-line px-4 py-2 text-[11px] text-faint">
              <span>↑↓ navigate · enter select</span>
              <span>end with ? to ask</span>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
