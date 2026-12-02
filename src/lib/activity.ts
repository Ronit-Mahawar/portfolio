import { cacheLife } from "next/cache";
import { profile } from "@/content/profile";

export type Day = { date: string; count: number };
export type Activity = {
  source: "github" | "leetcode";
  days: Day[]; // oldest -> newest, exactly 371 days (53 weeks)
  total: number;
  sample: boolean; // true when no username / fetch failed
  today: string; // yyyy-mm-dd when this was generated
  extra?: { label: string; value: string }[];
};

const DAYS = 53 * 7;

function isoDay(d: Date) {
  return d.toISOString().slice(0, 10);
}

/** Last 371 days ending on the Saturday of the current week. */
function window371(): string[] {
  const end = new Date();
  end.setUTCHours(0, 0, 0, 0);
  end.setUTCDate(end.getUTCDate() + (6 - end.getUTCDay()));
  const out: string[] = [];
  for (let i = DAYS - 1; i >= 0; i--) {
    const d = new Date(end);
    d.setUTCDate(end.getUTCDate() - i);
    out.push(isoDay(d));
  }
  return out;
}

function sample(seed: number, source: Activity["source"]): Activity {
  const dates = window371();
  const today = isoDay(new Date());
  let s = seed;
  const rnd = () => ((s = (s * 9301 + 49297) % 233280) / 233280);
  const days = dates.map((date, i) => {
    if (date > today) return { date, count: 0 };
    const ramp = 0.35 + (i / DAYS) * 0.9;
    const r = rnd();
    const count = r < 0.38 / ramp ? 0 : Math.round(rnd() * 9 * ramp);
    return { date, count };
  });
  return { source, days, total: days.reduce((a, d) => a + d.count, 0), sample: true, today };
}

function fill(map: Map<string, number>): Day[] {
  return window371().map((date) => ({ date, count: map.get(date) ?? 0 }));
}

async function github(user: string): Promise<Activity> {
  const token = process.env.GITHUB_TOKEN;
  const map = new Map<string, number>();
  if (token) {
    const res = await fetch("https://api.github.com/graphql", {
      method: "POST",
      headers: { Authorization: `bearer ${token}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        query: `query($u:String!){user(login:$u){contributionsCollection{contributionCalendar{totalContributions weeks{contributionDays{date contributionCount}}}}}}`,
        variables: { u: user },
      }),
    });
    const json = await res.json();
    const cal = json?.data?.user?.contributionsCollection?.contributionCalendar;
    if (!cal) throw new Error("github graphql: no calendar");
    for (const w of cal.weeks) for (const d of w.contributionDays) map.set(d.date, d.contributionCount);
  } else {
    // Public, key-less mirror of the contribution calendar.
    const res = await fetch(`https://github-contributions-api.jogruber.de/v4/${encodeURIComponent(user)}?y=last`);
    if (!res.ok) throw new Error(`github mirror ${res.status}`);
    const json = (await res.json()) as { contributions: { date: string; count: number }[] };
    for (const d of json.contributions) map.set(d.date, d.count);
  }
  const days = fill(map);
  return { source: "github", days, total: days.reduce((a, d) => a + d.count, 0), sample: false, today: isoDay(new Date()) };
}

async function leetcode(user: string): Promise<Activity> {
  const res = await fetch("https://leetcode.com/graphql", {
    method: "POST",
    headers: { "Content-Type": "application/json", Referer: "https://leetcode.com" },
    body: JSON.stringify({
      query: `query($u:String!){matchedUser(username:$u){submitStatsGlobal{acSubmissionNum{difficulty count}} userCalendar{submissionCalendar streak totalActiveDays}}}`,
      variables: { u: user },
    }),
  });
  const json = await res.json();
  const u = json?.data?.matchedUser;
  if (!u) throw new Error("leetcode: user not found");
  const cal = JSON.parse(u.userCalendar.submissionCalendar || "{}") as Record<string, number>;
  const map = new Map<string, number>();
  for (const [ts, n] of Object.entries(cal)) map.set(isoDay(new Date(Number(ts) * 1000)), n);
  const days = fill(map);
  const solved = u.submitStatsGlobal.acSubmissionNum as { difficulty: string; count: number }[];
  const by = (k: string) => String(solved.find((x) => x.difficulty === k)?.count ?? 0);
  return {
    source: "leetcode",
    days,
    total: days.reduce((a, d) => a + d.count, 0),
    sample: false,
    today: isoDay(new Date()),
    extra: [
      { label: "solved", value: by("All") },
      { label: "easy", value: by("Easy") },
      { label: "medium", value: by("Medium") },
      { label: "hard", value: by("Hard") },
      { label: "max streak", value: `${u.userCalendar.streak}d` },
    ],
  };
}

/** Both calendars, cached for an hour. */
export async function getActivity(): Promise<{ github: Activity; leetcode: Activity }> {
  "use cache";
  cacheLife("hours");
  const [gh, lc] = await Promise.all([
    profile.github ? github(profile.github).catch(() => sample(7, "github")) : sample(7, "github"),
    profile.leetcode ? leetcode(profile.leetcode).catch(() => sample(42, "leetcode")) : sample(42, "leetcode"),
  ]);
  return { github: gh, leetcode: lc };
}
