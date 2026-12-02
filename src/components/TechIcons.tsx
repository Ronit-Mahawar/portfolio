import {
  siDocker,
  siFastapi,
  siGithub,
  siGooglegemini,
  siLangchain,
  siNextdotjs,
  siOpencv,
  siPostgresql,
  siPython,
  siPytorch,
  siReact,
  siRedis,
  siSwift,
  siTwilio,
  siTypescript,
  siVercel,
} from "simple-icons";

type Glyph = { path?: string; svg?: React.ReactNode; title: string };

const brand = (i: { path: string; title: string }): Glyph => ({ path: i.path, title: i.title });
const line = (title: string, d: string): Glyph => ({
  title,
  svg: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
      <path d={d} />
    </svg>
  ),
});

// Stack names from profile.ts -> icon. Unknown names fall back to a text chip.
const ICONS: Record<string, Glyph> = {
  Python: brand(siPython),
  TypeScript: brand(siTypescript),
  "Next.js": brand(siNextdotjs),
  React: brand(siReact),
  "GitHub API": brand(siGithub),
  GitHub: brand(siGithub),
  Gemini: brand(siGooglegemini),
  LangChain: brand(siLangchain),
  FastAPI: brand(siFastapi),
  Docker: brand(siDocker),
  PostgreSQL: brand(siPostgresql),
  Redis: brand(siRedis),
  PyTorch: brand(siPytorch),
  OpenCV: brand(siOpencv),
  Twilio: brand(siTwilio),
  Swift: brand(siSwift),
  Vercel: brand(siVercel),
  LLM: line("LLM", "M12 3c.6 4.6 3.4 7.4 8 8-4.6.6-7.4 3.4-8 8-.6-4.6-3.4-7.4-8-8 4.6-.6 7.4-3.4 8-8z"),
  "STT / TTS": line("Speech to text / text to speech", "M4 10v4M8 7v10M12 4v16M16 8v8M20 11v2"),
  Agents: line("Agents", "M12 5a2 2 0 1 0 0-.01M5 19a2 2 0 1 0 0-.01M19 19a2 2 0 1 0 0-.01M12 7v4M12 11l-5.5 6M12 11l5.5 6"),
  Multimodal: line("Multimodal", "M3 6h7v7H3zM14 6l7 3.5-7 3.5zM3 17h18"),
};

export function TechIcon({ name }: { name: string }) {
  const g = ICONS[name];
  if (!g) return <span className="chip">{name}</span>;
  return (
    <span className="tech-icon" title={g.title} aria-label={g.title} role="img">
      {g.path ? (
        <svg viewBox="0 0 24 24" fill="currentColor">
          <path d={g.path} />
        </svg>
      ) : (
        g.svg
      )}
    </span>
  );
}
