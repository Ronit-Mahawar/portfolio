import { profile, type Experience } from "@/content/profile";
import { Rule } from "./Frame";
import { ProjectCard } from "./ProjectCard";
import { ArrowUpRight } from "./Icons";

function Head({ title, note, fig }: { title: string; note?: string; fig: string }) {
  return (
    <div className="sec-head flex-wrap">
      <h2 className="sec-title">
        {title}
        <span className="dot">.</span>
      </h2>
      <span className="label">
        {fig}
        {note ? ` · ${note}` : ""}
      </span>
    </div>
  );
}


export function Work() {
  return (
    <section id="work" aria-labelledby="work-h">
      <Head title="selected work" fig="FIG. 02" note={`${profile.projects.length} projects`} />
      <Rule id="work" />
      <div className="grid grid-cols-1 gap-6 p-[var(--gutter)] md:grid-cols-2">
        {profile.projects.map((p, i) => (
          <div
            key={p.name}
            className={
              // an odd last card sits centred instead of leaving an empty slot
              profile.projects.length % 2 && i === profile.projects.length - 1
                ? "flex md:col-span-2 md:mx-auto md:w-[calc(50%-12px)]"
                : "flex"
            }
          >
            <ProjectCard p={p} index={i} />
          </div>
        ))}
      </div>
    </section>
  );
}

function Timeline({ items }: { items: Experience[] }) {
  return (
    <ol>
      {items.map((e, i) => (
        <li key={e.org + e.role} className={`grid gap-2 px-[var(--gutter)] py-7 md:grid-cols-[180px_1fr] md:gap-8 ${i ? "border-t border-line" : ""}`}>
          <div className="mono flex items-start gap-3 text-[12px] text-faint">
            <span className={e.now ? "text-accent" : ""}>{e.now ? "now" : String(i + 1).padStart(2, "0")}</span>
            <span>{e.when}</span>
          </div>
          <div>
            <h3 className="text-[19px] font-semibold tracking-[-0.02em]">
              {e.role} <span className="font-normal text-faint">/ {e.org}</span>
            </h3>
            <ul className="mt-2 space-y-1 text-[15px] text-muted">
              {e.points.map((p) => (
                <li key={p}>{p}</li>
              ))}
            </ul>
            {e.stack && (
              <div className="mt-3 flex flex-wrap gap-1.5">
                {e.stack.map((s) => (
                  <span key={s} className="chip">
                    {s}
                  </span>
                ))}
              </div>
            )}
          </div>
        </li>
      ))}
    </ol>
  );
}

export function ExperienceSection() {
  return (
    <section id="experience" aria-label="Experience">
      <Head title="experience" fig="FIG. 03" note="internships" />
      <Rule id="experience" />
      <Timeline items={profile.experience} />
    </section>
  );
}

export function EducationSection() {
  return (
    <section id="education" aria-label="Education">
      <Head title="education" fig="FIG. 04" />
      <Rule id="education" />
      <Timeline items={profile.education} />
    </section>
  );
}

export function StackSection() {
  const row = [...profile.stack, ...profile.stack];
  return (
    <section aria-label="Stack" className="overflow-hidden">
      <Head title="stack" fig="FIG. 05" />
      <Rule />
      <div className="group relative flex overflow-hidden py-5 [mask-image:linear-gradient(90deg,transparent,#000_10%,#000_90%,transparent)]">
        <div className="flex shrink-0 animate-[marquee_40s_linear_infinite] gap-2 pr-2 group-hover:[animation-play-state:paused]">
          {row.map((s, i) => (
            <span key={i} className="mono rounded-md border border-line px-3 py-1.5 text-[13px] whitespace-nowrap text-muted transition-colors hover:border-accent hover:text-accent">
              {s}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}

export function SectionHead(props: { title: string; note?: string; fig: string }) {
  return <Head {...props} />;
}

export { ArrowUpRight };
