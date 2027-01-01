import { REELS, REELS_INTRO } from "@/lib/reelsfactory/resumeContent";
import {
  AI_WORK,
  CAFE24_WORK,
  DETAIL_PAGE,
  HAS_DETAIL_PAGE,
  HAS_PROMO,
  MAYBINS_HERO_TAGLINE,
  MAYBINS_REELS,
  PROMO,
} from "@/lib/reelsfactory/maybinsContent";
import AiBeforeAfterSection from "@/components/reelsfactory/AiBeforeAfterSection";
import Cafe24SkinSection from "@/components/reelsfactory/Cafe24SkinSection";
import ContactSection from "@/components/reelsfactory/ContactSection";
import DetailPageSection from "@/components/reelsfactory/DetailPageSection";
import HeroSection, { type HeroLink } from "@/components/reelsfactory/HeroSection";
import PromoBannerSection from "@/components/reelsfactory/PromoBannerSection";
import ReelsSection from "@/components/reelsfactory/ReelsSection";
import SideRail from "@/components/reelsfactory/SideRail";
import { MAYBINS_SECTIONS } from "@/components/reelsfactory/sections";

// 히어로 큰 링크는 핵심 섹션만 노출한다. 실제로 그려지는 섹션만 남긴다
const HERO_LINK_IDS = ["ai-work", "detail", "reels", "contact"];

export default function MaybinsPage() {
  // 내용이 없는 섹션은 렌더되지 않으므로 레일과 헤로 링크에서도 뺀다
  const visibleIds = new Set<string>(["home", "ai-work", "contact"]);
  if (HAS_DETAIL_PAGE) visibleIds.add("detail");
  if (HAS_PROMO) visibleIds.add("promo");
  if (REELS.length > 0) visibleIds.add("reels");
  if (CAFE24_WORK) visibleIds.add("cafe24");

  const sections = MAYBINS_SECTIONS.filter((section) => visibleIds.has(section.id));
  const heroLinks: HeroLink[] = sections
    .filter((section) => HERO_LINK_IDS.includes(section.id))
    .map((section) => ({ label: section.label, href: `#${section.id}` }));

  return (
    <div className="bg-rf-ink font-sans">
      <SideRail sections={sections} />
      <main>
        <HeroSection tagline={MAYBINS_HERO_TAGLINE} links={heroLinks} />
        <AiBeforeAfterSection content={AI_WORK} />
        <DetailPageSection content={DETAIL_PAGE} />
        <PromoBannerSection content={PROMO} />
        <ReelsSection reels={REELS} intro={REELS_INTRO} tools={MAYBINS_REELS.tools} />
        {CAFE24_WORK && <Cafe24SkinSection work={CAFE24_WORK} />}
        <ContactSection />
      </main>
    </div>
  );
}
