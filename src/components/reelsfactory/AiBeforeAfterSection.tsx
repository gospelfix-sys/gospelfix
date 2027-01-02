import Image from "next/image";

import type { AiWorkContent, BeforeAfterPair, MaybinsImage } from "@/types/maybins.types";
import SectionBlock from "@/components/reelsfactory/SectionBlock";
import SectionIntro from "@/components/reelsfactory/SectionIntro";
import SectionShell, { TONE_CLASSES } from "@/components/reelsfactory/SectionShell";
import TimeComparisonChart from "@/components/reelsfactory/TimeComparisonChart";
import TimeComparisonImageDialog from "@/components/reelsfactory/TimeComparisonImageDialog";
import ToolChipList from "@/components/reelsfactory/ToolChipList";
import { cn } from "@/lib/utils";
import { RevealGroup } from "@/components/reelsfactory/Reveal";

interface AiBeforeAfterSectionProps {
  content: AiWorkContent;
}

const tone = TONE_CLASSES.cream;

interface PairImageProps {
  label: string;
  image: MaybinsImage;
}

function PairImage({ label, image }: PairImageProps) {
  return (
    <div className="flex flex-col gap-2">
      <p lang="en" className="text-sm uppercase tracking-[0.2em]">
        {label}
      </p>
      <Image
        src={image.src}
        alt={image.alt}
        width={image.width}
        height={image.height}
        sizes="(min-width: 1024px) 320px, 45vw"
        className={cn("h-auto w-full border", tone.rule)}
      />
    </div>
  );
}

interface PairFigureProps {
  pair: BeforeAfterPair;
}

function PairFigure({ pair }: PairFigureProps) {
  return (
    <figure className="flex flex-col gap-3">
      <div className="grid grid-cols-2 gap-4">
        <PairImage label="Before" image={pair.before} />
        <PairImage label="After" image={pair.after} />
      </div>
      <figcaption className={cn("text-sm leading-relaxed", tone.muted)}>{pair.caption}</figcaption>
    </figure>
  );
}

export default function AiBeforeAfterSection({ content }: AiBeforeAfterSectionProps) {
  const { intro, tools, steps, timeComparison, pairs, reviewCriteria } = content;
  // 시간 비교는 한쪽만 있으면 비교가 되지 않으므로 둘 다 있을 때만 그린다
  const hasTime = timeComparison.before !== "" && timeComparison.after !== "";
  // 막대 길이는 분 값으로만 계산할 수 있으므로 두 값이 모두 있을 때만 그래프, 아니면 글자 카드로 대신한다
  const hasChart =
    (timeComparison.beforeMinutes ?? 0) > 0 && (timeComparison.afterMinutes ?? 0) > 0;

  return (
    <SectionShell id="ai-work" tone="cream" className="gap-12">
      <SectionIntro sectionId="ai-work" title="AI Work" tone="cream" paragraphs={intro} />

      <RevealGroup amount="some" className="flex max-w-4xl flex-col gap-10">
        {pairs.length > 0 && (
          <SectionBlock title="Before & After" tone="cream">
            <ul className="flex flex-col gap-8">
              {pairs.map((pair) => (
                <li key={pair.before.src}>
                  <PairFigure pair={pair} />
                </li>
              ))}
            </ul>
          </SectionBlock>
        )}

        {hasTime && (
          <SectionBlock title="작업 시간 비교" tone="cream">
            {hasChart ? (
              <TimeComparisonChart comparison={timeComparison} />
            ) : (
              <dl className="grid grid-cols-2 gap-4">
                <div className={cn("flex flex-col gap-1 border p-4", tone.rule)}>
                  <dt className={cn("text-sm", tone.muted)}>{timeComparison.beforeLabel}</dt>
                  <dd className="text-2xl font-light">{timeComparison.before}</dd>
                </div>
                <div className={cn("flex flex-col gap-1 border p-4", tone.rule)}>
                  <dt className={cn("text-sm", tone.muted)}>{timeComparison.afterLabel}</dt>
                  <dd className="text-2xl font-light">{timeComparison.after}</dd>
                </div>
              </dl>
            )}
            {(timeComparison.note !== "" || timeComparison.image) && (
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                {timeComparison.note !== "" && (
                  <p className={cn("flex-1 text-sm leading-relaxed", tone.muted)}>
                    {timeComparison.note}
                  </p>
                )}
                {timeComparison.image && (
                  <TimeComparisonImageDialog image={timeComparison.image} label="작업물 보기" />
                )}
              </div>
            )}
          </SectionBlock>
        )}

        {steps.length > 0 && (
          <SectionBlock title="작업 단계" tone="cream">
            <ol className="flex flex-col gap-4">
              {steps.map((step, index) => (
                <li key={step.title} className="flex gap-4">
                  <span
                    lang="en"
                    className={cn("font-rf-display text-2xl leading-none", tone.muted)}
                  >
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <div className="flex flex-col gap-1">
                    <p className="font-medium">{step.title}</p>
                    <p className={cn("leading-relaxed", tone.muted)}>{step.description}</p>
                  </div>
                </li>
              ))}
            </ol>
          </SectionBlock>
        )}

        {tools.length > 0 && (
          <SectionBlock title="사용 툴" tone="cream">
            <ToolChipList tools={tools} chipClassName={tone.chip} />
          </SectionBlock>
        )}

        {reviewCriteria.length > 0 && (
          <SectionBlock title="상품 디테일 검수 기준" tone="cream">
            <ul className="flex flex-col gap-3">
              {reviewCriteria.map((criterion) => (
                <li key={criterion.label} className="flex flex-col gap-1">
                  <p className="font-medium">{criterion.label}</p>
                  <p className={cn("leading-relaxed", tone.muted)}>{criterion.description}</p>
                </li>
              ))}
            </ul>
          </SectionBlock>
        )}
      </RevealGroup>
    </SectionShell>
  );
}
