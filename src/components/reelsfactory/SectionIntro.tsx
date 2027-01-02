import type { ReactNode } from "react";

import { TONE_CLASSES } from "@/components/reelsfactory/SectionShell";
import SectionTitle from "@/components/reelsfactory/SectionTitle";
import { cn } from "@/lib/utils";
import { RevealGroup, RevealItem } from "@/components/reelsfactory/Reveal";

interface SectionIntroProps {
  /** 섹션 id. 제목 id는 `${sectionId}-title`로 만들어진다 */
  sectionId: string;
  title: string;
  tone: keyof typeof TONE_CLASSES;
  /** 제목 아래 소개 문단 */
  paragraphs: string[];
  /** 소개 문단 아래에 이어 붙일 요소(툴 칩 등) */
  children?: ReactNode;
}

// 섹션 머리말: 제목과 소개 문단 묶음
export default function SectionIntro({
  sectionId,
  title,
  tone,
  paragraphs,
  children,
}: SectionIntroProps) {
  return (
    <div className="flex flex-col gap-3 md:gap-4">
      {/* Italiana는 대문자 아래에 빈 글자 상자가 남아 gap보다 멀어 보이므로 그만큼 당겨 올린다 */}
      <SectionTitle sectionId={sectionId} size="md" className="-mb-[0.2em]">
        {title}
      </SectionTitle>
      {/* 큰 제목 바로 아래라 흐린 muted 대신 본문색을 쓰고, 크기와 행간을 키워 위계를 맞춘다 */}
      <RevealGroup
        className={cn(
          "flex max-w-xl flex-col gap-4 text-lg leading-relaxed md:text-xl md:leading-relaxed",
          TONE_CLASSES[tone].text,
        )}
      >
        {paragraphs.map((paragraph) => (
          <RevealItem as="p" key={paragraph}>
            {paragraph}
          </RevealItem>
        ))}
      </RevealGroup>
      {children}
    </div>
  );
}
