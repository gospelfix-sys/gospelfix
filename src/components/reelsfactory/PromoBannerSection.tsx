import Image from "next/image";

import type { PromoContent } from "@/types/maybins.types";
import SectionShell, { FOCUS_RING, TONE_CLASSES } from "@/components/reelsfactory/SectionShell";
import SectionIntro from "@/components/reelsfactory/SectionIntro";
import { cn } from "@/lib/utils";
import { RevealGroup, RevealItem } from "@/components/reelsfactory/Reveal";

interface PromoBannerSectionProps {
  content: PromoContent;
}

const tone = TONE_CLASSES.cream;

export default function PromoBannerSection({ content }: PromoBannerSectionProps) {
  // 항목이 없으면 빈 섹션이 노출되지 않도록 그리지 않는다
  if (content.items.length === 0) return null;

  return (
    <SectionShell id="promo" tone="cream" className="gap-12">
      <SectionIntro
        sectionId="promo"
        title="Banner"
        tone="cream"
        paragraphs={
          content.resizeNote !== "" ? [...content.intro, content.resizeNote] : content.intro
        }
      />

      <RevealGroup as="ul" amount="some" className="grid gap-x-8 gap-y-12 lg:grid-cols-2">
        {content.items.map((item) => (
          <RevealItem as="li" key={`${item.client}-${item.title}`} className="flex flex-col gap-4">
            {item.image && (
              <Image
                src={item.image.src}
                alt={item.image.alt}
                width={item.image.width}
                height={item.image.height}
                sizes="(min-width: 1024px) 45vw, 100vw"
                className={cn("h-auto w-full border", tone.rule)}
              />
            )}
            <div className="flex flex-col gap-1">
              <p lang="en" className={cn("text-sm uppercase tracking-[0.2em]", tone.muted)}>
                {item.category}
              </p>
              <h3 className="text-xl font-medium text-inherit">{item.title}</h3>
              <p className={cn("text-sm", tone.muted)}>{item.client}</p>
            </div>
            <p className={cn("leading-relaxed", tone.muted)}>{item.summary}</p>
            {item.href && (
              <a
                href={item.href}
                target="_blank"
                rel="noopener noreferrer"
                className={cn(
                  "w-fit underline underline-offset-4 hover:text-rf-ink/70",
                  FOCUS_RING,
                )}
              >
                자세히 보기
                <span className="sr-only"> (새 탭에서 열림)</span>
              </a>
            )}
          </RevealItem>
        ))}
      </RevealGroup>
    </SectionShell>
  );
}
