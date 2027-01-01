import type { ReelProject } from "@/types/reelsfactory.types";
import { REELS, REELS_INTRO } from "@/lib/reelsfactory/resumeContent";
import ReelCard from "@/components/reelsfactory/ReelCard";
import SectionShell, { TONE_CLASSES } from "@/components/reelsfactory/SectionShell";
import SectionIntro from "@/components/reelsfactory/SectionIntro";
import ToolChipList from "@/components/reelsfactory/ToolChipList";
import { cn } from "@/lib/utils";
import { RevealGroup, RevealItem } from "@/components/reelsfactory/Reveal";

const tone = TONE_CLASSES.ink;

interface ReelsSectionProps {
  /** 노출할 릴스. 지정하지 않으면 이력서의 릴스를 쓴다 */
  reels?: ReelProject[];
  /** 섹션 소개 문단. 지정하지 않으면 이력서의 기본 문구를 쓴다 */
  intro?: string[];
  /** 실제로 쓴 영상 툴. 비어 있으면 툴 표기를 그리지 않는다 */
  tools?: string[];
}

export default function ReelsSection({
  reels = REELS,
  intro = REELS_INTRO,
  tools = [],
}: ReelsSectionProps) {
  // 작업이 아직 없을 때 빈 섹션이나 허위 콘텐츠가 노출되지 않도록 섹션 자체를 그리지 않는다
  if (reels.length === 0) return null;

  return (
    // 다음 About 섹션도 ink라 경계가 흐려지므로 하단에 구분선을 둔다
    <SectionShell id="reels" tone="ink" className={cn("gap-12 border-b", tone.rule)}>
      <SectionIntro sectionId="reels" title="Reels" tone="ink" paragraphs={intro}>
        {tools.length > 0 && (
          <ToolChipList tools={tools} chipClassName={tone.chip} ariaLabel="사용한 영상 툴" />
        )}
      </SectionIntro>

      {/* 카드가 1~3개여도 칸 크기가 고정돼 한쪽으로 늘어나지 않고 왼쪽부터 채워진다 */}
      <RevealGroup as="ul" className="grid grid-cols-2 gap-x-4 gap-y-10 lg:grid-cols-4 lg:gap-x-6">
        {reels.map((reel) => (
          <RevealItem as="li" key={reel.slug}>
            <ReelCard reel={reel} />
          </RevealItem>
        ))}
      </RevealGroup>
    </SectionShell>
  );
}
