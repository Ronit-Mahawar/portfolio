import { fullName, profile } from "@/content/profile";

/** The whole site as Markdown — used by /llms.txt and the "agent" view. */
export function toMarkdown() {
  const p = profile;
  return [
    `# ${fullName}`,
    ``,
    `> ${p.tagline}`,
    ``,
    `${p.intro}`,
    ``,
    `Status: ${p.status} · ${p.location}`,
    ``,
    `## Work`,
    ``,
    ...p.projects.map((x) => `- **${x.name}** (${x.status}): ${x.desc} Stack: ${x.stack.join(", ")}.`),
    ``,
    `## Experience`,
    ``,
    ...p.experience.map((e) => `- ${e.role}, ${e.org} (${e.when}). ${e.points.join(" ")}`),
    ``,
    `## Education`,
    ``,
    ...p.education.map((e) => `- ${e.role}, ${e.org} (${e.when}). ${e.points.join(" ")}`),
    ``,
    `## Stack`,
    ``,
    p.stack.join(", "),
    ``,
    `## Contact`,
    ``,
    `- Email: ${p.email}`,
    p.github ? `- GitHub: https://github.com/${p.github}` : `- GitHub: (coming soon)`,
    `- LinkedIn: ${p.linkedin}`,
    `- Resume: ${p.resume}`,
    ``,
  ].join("\n");
}

export type Doc = { source: string; text: string };

/** Small documents the ⌘K "ask" mode retrieves from. */
export function docs(): Doc[] {
  const p = profile;
  return [
    { source: "about", text: `${fullName}. ${p.tagline} ${p.intro} Based in ${p.location}. ${p.status}.` },
    ...p.projects.map((x) => ({
      source: `project · ${x.name}`,
      text: `${x.name} (${({ building: "in progress", agent: "agent project", live: "live", shipped: "shipped" } as const)[x.status]}). ${x.desc} Built with ${x.stack.join(", ")}.`,
    })),
    ...p.experience.map((e) => ({
      source: `experience · ${e.org}`,
      text: `${e.role} at ${e.org}, ${e.when}. ${e.points.join(" ")}${e.stack ? ` Worked with ${e.stack.join(", ")}.` : ""}`,
    })),
    ...p.education.map((e) => ({
      source: `education · ${e.org}`,
      text: `Education: ${e.role} at ${e.org}, ${e.when}. ${e.points.join(" ")} College, university, degree, studies.`,
    })),
    { source: "stack", text: `Skills and tools: ${p.stack.join(", ")}.` },
    {
      source: "contact",
      text: `Open to AI engineering and backend roles. Reach out by email (${p.email}) or book a 15 minute call. Resume: ${p.resume}.`,
    },
  ];
}

const STOP = new Set(
  "a an the is are was were do does did what who whom which how why when where he his him ronit you your about of in on for to and or with has have tell me can could please".split(" "),
);

function tokens(s: string) {
  return s
    .toLowerCase()
    .replace(/[^a-z0-9+#.\s]/g, " ")
    .split(/\s+/)
    .map((w) => w.replace(/\.$/, ""))
    .filter((w) => w && !STOP.has(w));
}

/** Keyword retrieval with light stemming. Swap for embeddings + an LLM later. */
export function answer(q: string): { answer: string; sources: string[] } {
  const qt = tokens(q);
  const stem = (w: string) => w.replace(/(ing|ed|es|s)$/, "");
  const qs = new Set(qt.map(stem));
  const ranked = docs()
    .map((d) => {
      const dt = tokens(d.text + " " + d.source).map(stem);
      let score = 0;
      for (const w of dt) if (qs.has(w)) score++;
      return { d, score };
    })
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 2);

  if (!ranked.length) {
    const about = docs()[0];
    return {
      answer: `I don't have a note on that yet. Here's the short version: ${about.text}`,
      sources: [about.source],
    };
  }
  return { answer: ranked.map((r) => r.d.text).join(" "), sources: ranked.map((r) => r.d.source) };
}
