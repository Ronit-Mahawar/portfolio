// Single source of truth for every section on the site.
// Fill in the TODOs: usernames, links, email, resume path.

export type Project = {
  name: string;
  status: "building" | "agent" | "live" | "shipped";
  desc: string;
  stack: string[]; // names with an icon in TechIcons.tsx show as icons, others as text
  art: "swirl" | "sunburst" | "rings" | "waves"; // hover background
  image?: string; // screenshot in /public/projects, 16:10 works best, e.g. "/projects/affectlens.png"
  video?: string; // optional demo clip, shows a play button, e.g. "/projects/affectlens.mp4"
  badge?: string; // small pill next to the name, e.g. "Startup"
  live?: string;
  source?: string;
};

export type Experience = {
  org: string;
  role: string;
  kind: string;
  when: string;
  now?: boolean;
  points: string[];
  stack?: string[];
};

export const profile = {
  firstName: "Ronit",
  lastName: "Mahawar", 
  handle: "ronit",
  domain: "ronit.dev",
  location: "Delhi, India",
  coords: "28.6139°N, 77.2090°E",
  status: "open to AI engineering roles",
  tagline: "I build agents that pick up the phone, read the code, and ship.",
  intro:
    "Final-year IT at MAIT ’27. Interned at HexaHealth building an internal AI assistant. Now building a voice agent that calls customers and collects reviews.",

  email: "ronnitmahawar14@gmail.com", // TODO: your email (used by the contact form mailto)
  resume: "/resume.pdf", // TODO: drop resume.pdf into /public
  bookCall: "https://cal.com/", // TODO: your booking link
  github: "Ronit-Mahawar",
  leetcode: "RONIT_MAHAWAR",
  linkedin: "https://www.linkedin.com/in/ronitmahawar/", // TODO: full LinkedIn URL
  sourceRepo: "https://github.com/Ronit-Mahawar/portfolio",

  projects: [
    {
      name: "Charcha",
      status: "building",
      desc: "Calls customers after a purchase and turns the conversation into structured review data.",
      stack: ["Python", "STT / TTS", "LLM"],
      art: "swirl",
      image: "/projects/voice-review-agent.webp",
    },
    {
      name: "AI Code Reviewer",
      status: "live",
      desc: "Leaves line-level review comments on GitHub pull requests.",
      stack: ["GitHub API", "LLM"],
      art: "rings",
      image: "/projects/ai-code-reviewer.png",
      live: "https://git-pr-reviewer.vercel.app/",
    },
    {
      name: "AffectLens",
      status: "live",
      desc: "Multimodal sentiment analysis across video, audio and text.",
      stack: ["Multimodal", "Python"],
      art: "waves",
      image: "/projects/affectlens.png",
      live: "https://affectlens-landing.vercel.app/",
    },
  ] as Project[],

  experience: [
    {
      org: "HexaHealth",
      role: "SWE Intern",
      kind: "Intern",
      when: "Summer 2026",
      now: false,
      points: [
        "Built Ask HealthGPT, an internal AI assistant for the team.",
        "Shipped the Employee Dashboard.",
      ],
      stack: ["LLM", "RAG", "Full-stack"],
    },
  ] as Experience[],

  education: [
    {
      org: "MAIT, Delhi",
      role: "B.Tech, Information Technology",
      kind: "Education",
      when: "2023 — 2027",
      now: true,
      points: ["Final year. Building agents on the side, nights and weekends."],
    },
  ] as Experience[],

  stack: [
    "Python", "TypeScript", "Next.js", "React", "Node.js", "FastAPI",
    "LLMs", "RAG", "Agents", "STT / TTS", "PostgreSQL", "Redis",
    "Docker", "Vercel", "Git",
  ],
};

export type Profile = typeof profile;

export const fullName = `${profile.firstName} ${profile.lastName}`;
