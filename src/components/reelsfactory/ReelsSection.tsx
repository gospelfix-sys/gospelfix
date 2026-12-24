import { REELS, REELS_INTRO } from "@/lib/reelsfactory/resumeContent";
import ReelCard from "@/components/reelsfactory/ReelCard";
import SectionShell, { TONE_CLASSES } from "@/components/reelsfactory/SectionShell";
import SectionTitle from "@/components/reelsfactory/SectionTitle";
import { cn } from "@/lib/utils";
import { RevealGroup, RevealItem } from "@/components/reelsfactory/Reveal";

const tone = TONE_CLASSES.ink;

export default function ReelsSection() {
  // 작업이 아직 없을 때 빈 섹션이나 허위 콘텐츠가 노출되지 않도록 섹션 자체를 그리지 않는다
  if (REELS.length === 0) return null;

  return (
    // 다음 About 섹션도 ink라 경계가 흐려지므로 하단에 구분선을 둔다
    <SectionShell id="reels" tone="ink" className={cn("gap-12 border-b", tone.rule)}>
      <div className="flex flex-col gap-8">
        <SectionTitle sectionId="reels" size="md">
          Reels
        </SectionTitle>
        <RevealGroup className={cn("flex max-w-xl flex-col gap-3", tone.muted)}>
          {REELS_INTRO.map((paragraph) => (
            <RevealItem as="p" key={paragraph}>
              {paragraph}
            </RevealItem>
          ))}
        </RevealGroup>
      </div>

      {/* 카드가 1~3개여도 칸 크기가 고정돼 한쪽으로 늘어나지 않고 왼쪽부터 채워진다 */}
      <RevealGroup as="ul" className="grid grid-cols-2 gap-x-4 gap-y-10 lg:grid-cols-4 lg:gap-x-6">
        {REELS.map((reel) => (
          <RevealItem as="li" key={reel.slug}>
            <ReelCard reel={reel} />
          </RevealItem>
        ))}
      </RevealGroup>
    </SectionShell>
  );
}
