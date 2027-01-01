import type { WorkProject } from "@/types/reelsfactory.types";
import {
  AI_PROCESS,
  FEATURED_PROJECT,
  HAS_AI_PROCESS,
  REELS,
} from "@/lib/reelsfactory/resumeContent";
import AboutSection from "@/components/reelsfactory/AboutSection";
import AiBeforeAfterSection from "@/components/reelsfactory/AiBeforeAfterSection";
import ContactSection from "@/components/reelsfactory/ContactSection";
import EducationSection from "@/components/reelsfactory/EducationSection";
import ExperienceSection from "@/components/reelsfactory/ExperienceSection";
import FeaturedProjectSection from "@/components/reelsfactory/FeaturedProjectSection";
import HeroSection from "@/components/reelsfactory/HeroSection";
import ReelsSection from "@/components/reelsfactory/ReelsSection";
import SideRail from "@/components/reelsfactory/SideRail";
import { SECTIONS } from "@/components/reelsfactory/sections";
import SkillsSection from "@/components/reelsfactory/SkillsSection";
import WorkSection from "@/components/reelsfactory/WorkSection";

interface ReelsfactoryPageProps {
  works: WorkProject[];
}

export default function ReelsfactoryPage({ works }: ReelsfactoryPageProps) {
  const featured = works.find((work) => work.slug === FEATURED_PROJECT.slug);
  // 대표 프로젝트는 위에서 보여주므로 Work 목록에서는 뺀다
  const otherWorks = works.filter((work) => work.slug !== FEATURED_PROJECT.slug);
  // 릴스 섹션은 작업이 없으면 렌더되지 않으므로 레일에서도 뺀다
  const sections = SECTIONS.filter(
    (s) => (s.id !== "reels" || REELS.length > 0) && (s.id !== "ai-work" || HAS_AI_PROCESS),
  );

  return (
    <div className="bg-rf-ink font-sans">
      <SideRail sections={sections} />
      <main>
        <HeroSection />
        {HAS_AI_PROCESS && <AiBeforeAfterSection content={AI_PROCESS} />}
        {featured && <FeaturedProjectSection work={featured} />}
        <WorkSection works={otherWorks} />
        <ReelsSection />
        <AboutSection />
        <ExperienceSection />
        <SkillsSection />
        <EducationSection />
        <ContactSection />
      </main>
    </div>
  );
}
