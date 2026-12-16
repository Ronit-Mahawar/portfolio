import { profile } from "@/content/profile";
import { getActivity } from "@/lib/activity";
import { toMarkdown } from "@/lib/knowledge";
import { ActivityGraph } from "@/components/ActivityGraph";
import { Contact } from "@/components/Contact";
import { Footer } from "@/components/Footer";
import { HatchStrip, Rule } from "@/components/Frame";
import { Hero } from "@/components/Hero";
import { Lights } from "@/components/Lights";
import { GitHubIcon, LeetCodeIcon } from "@/components/Icons";
import { Mascot } from "@/components/Mascot";
import { Nav } from "@/components/Nav";
import { Overlay } from "@/components/Overlay";
import { Snow } from "@/components/Snow";
import { EducationSection, ExperienceSection, SectionHead, StackSection, Work } from "@/components/Sections";

export default async function Home() {
  const { github, leetcode } = await getActivity();

  return (
    <div className="page-bg min-h-screen">
      <div className="frame">
        <div className="frame-inner">
          <Nav />
          <Rule id="top" />
          <Lights />
          <Hero />
          <Rule id="hero" />

          <section id="activity" aria-label="Activity">
            <SectionHead title="activity" fig="FIG. 01" note="live, cached hourly" />
            <Rule id="activity" />
            <ActivityGraph
              data={github}
              title="GitHub contributions"
              unit="contribution"
              icon={<GitHubIcon size={16} />}
              href={profile.github ? `https://github.com/${profile.github}` : undefined}
            />
            <HatchStrip />
            <ActivityGraph
              data={leetcode}
              title="LeetCode submissions"
              unit="submission"
              icon={<LeetCodeIcon size={16} />}
              href={profile.leetcode ? `https://leetcode.com/u/${profile.leetcode}` : undefined}
            />
          </section>

          <HatchStrip />
          <Work />
          <HatchStrip />
          <ExperienceSection />
          <HatchStrip />
          <EducationSection />
          <HatchStrip />
          <StackSection />
          <Rule id="contact" />
          <Contact />
          <Footer year={github.today.slice(0, 4)} />
        </div>
      </div>
      <Snow />
      <Mascot />
      <Overlay markdown={toMarkdown()} />
    </div>
  );
}
