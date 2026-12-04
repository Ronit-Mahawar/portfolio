"use client";

import { useState } from "react";
import { profile } from "@/content/profile";
import { openBooking, preloadBooking } from "@/lib/booking";
import { ArrowUpRight } from "./Icons";

const WHEN = ["in 8 weeks", "in 3 months", "whenever it's right"];

export function Contact() {
  const [what, setWhat] = useState("");
  const [who, setWho] = useState("");
  const [when, setWhen] = useState(WHEN[0]);

  const subject = what ? `Building ${what}` : "Hiring for an AI / backend role";
  const body = `Hi ${profile.firstName},\n\nI'm building ${what || "____"} for ${who || "____"}, and I need it ${when}.\n\n`;
  const href = `mailto:${profile.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;

  return (
    <section id="contact" className="px-[var(--gutter)] py-16 sm:py-20" aria-labelledby="contact-h">
      <span className="label">FIG. 06 · get in touch</span>
      <h2 id="contact-h" className="sec-title mt-3">
        Tell me what you&apos;re making<span className="dot">.</span>
      </h2>
      <p className="mt-8 max-w-[860px] text-[22px] leading-[1.9] tracking-[-0.01em] text-muted sm:text-[28px]">
        I&apos;m building{" "}
        <input
          className="blank"
          aria-label="What you're building"
          placeholder="a voice agent"
          value={what}
          onChange={(e) => setWhat(e.target.value)}
          size={Math.max(12, what.length + 1)}
        />{" "}
        for{" "}
        <input
          className="blank"
          aria-label="Who it's for"
          placeholder="our customers"
          value={who}
          onChange={(e) => setWho(e.target.value)}
          size={Math.max(12, who.length + 1)}
        />
        , and I need it{" "}
        {WHEN.map((w, i) => (
          <span key={w}>
            <button type="button" className="pill-opt" aria-pressed={when === w} onClick={() => setWhen(w)}>
              {w}
            </button>
            {i < WHEN.length - 1 && <span className="text-faint"> / </span>}
          </span>
        ))}
        .
      </p>
      <div className="mt-10 flex flex-wrap items-center gap-2">
        <a href={href} className="btn btn-primary">
          Send it
          <span className="arrow">
            <ArrowUpRight size={16} />
          </span>
        </a>
        <a
          href={profile.bookCall}
          target="_blank"
          rel="noreferrer"
          className="btn"
          onMouseEnter={preloadBooking}
          onFocus={preloadBooking}
          onClick={(e) => {
            e.preventDefault();
            openBooking();
          }}
        >
          Book 15 min
        </a>
        <span className="mono ml-2 text-[12px] text-faint">opens your mail app, pre-filled</span>
      </div>
    </section>
  );
}
