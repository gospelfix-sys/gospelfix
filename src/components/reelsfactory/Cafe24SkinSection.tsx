import Image from "next/image";

import type { WorkProject } from "@/types/reelsfactory.types";
import SectionShell, { FOCUS_RING, TONE_CLASSES } from "@/components/reelsfactory/SectionShell";
import SectionTitle from "@/components/reelsfactory/SectionTitle";
import ToolChipList from "@/components/reelsfactory/ToolChipList";
import { cn } from "@/lib/utils";
import { RevealGroup, RevealItem } from "@/components/reelsfactory/Reveal";

interface Cafe24SkinSectionProps {
  /** 이력서의 작업 서술. 카페24 작업 한 건을 짧게 보여준다 */
  work: WorkProject;
}

const tone = TONE_CLASSES.cream;

// FeaturedProjectSection의 3칸·Figma 시안 없이 요약과 작업 내용만 담은 축약판
export default function Cafe24SkinSection({ work }: Cafe24SkinSectionProps) {
  const links = [
    ...(work.siteUrl ? [{ label: "쇼핑몰 보기", href: work.siteUrl }] : []),
    ...(work.extraLinks ?? []),
  ];

  return (
    <SectionShell id="cafe24" tone="cream" className="gap-12">
      <div className="grid gap-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)] lg:gap-16">
        <div className="flex flex-col gap-8">
          <SectionTitle sectionId="cafe24" size="md">
            Cafe24
          </SectionTitle>
          {/* 화면 내용을 단정할 수 없는 대표 이미지라 alt는 작품명만 적는다 */}
          <div
            className={cn(
              "relative aspect-[4/3] w-full max-w-sm overflow-hidden border",
              tone.rule,
            )}
          >
            <Image
              src={work.thumbnail}
              alt={`${work.nameKo} 쇼핑몰 대표 이미지`}
              fill
              sizes="(min-width: 1024px) 384px, 100vw"
              className="object-cover"
            />
          </div>
        </div>

        <RevealGroup className="flex max-w-2xl flex-col gap-6">
          <RevealItem className="flex flex-col gap-2">
            <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
              <p className="font-rf-display text-[clamp(1.75rem,3.5vw,2.75rem)] leading-none tracking-wide">
                {work.nameEn}
              </p>
              <p className="text-[clamp(1.5rem,3vw,2.25rem)] font-light leading-snug">
                {work.nameKo}
              </p>
            </div>
            <p className={cn("text-sm", tone.muted)}>
              {work.category} · {work.duration}
            </p>
          </RevealItem>

          <RevealItem as="p" className={cn("leading-relaxed", tone.muted)}>
            {work.summary}
          </RevealItem>

          <RevealItem as="ul" className={cn("flex flex-col gap-2 leading-relaxed", tone.muted)}>
            {work.actions.map((action) => (
              <li key={action}>{action}</li>
            ))}
          </RevealItem>

          {work.tools.length > 0 && (
            <RevealItem>
              <ToolChipList tools={work.tools} chipClassName={tone.chip} />
            </RevealItem>
          )}

          {links.length > 0 && (
            <RevealItem as="ul" className="flex flex-wrap gap-x-8 gap-y-3">
              {links.map((link) => (
                <li key={`${link.label}-${link.href}`}>
                  <a
                    href={link.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={cn("underline underline-offset-4 hover:text-rf-ink/70", FOCUS_RING)}
                  >
                    {link.label}
                    <span className="sr-only"> (새 탭에서 열림)</span>
                  </a>
                </li>
              ))}
            </RevealItem>
          )}
        </RevealGroup>
      </div>
    </SectionShell>
  );
}
