import type { ReactNode } from "react";

import { TONE_CLASSES } from "@/components/reelsfactory/SectionShell";
import { cn } from "@/lib/utils";
import { RevealItem } from "@/components/reelsfactory/Reveal";

interface SectionBlockProps {
  title: string;
  tone: keyof typeof TONE_CLASSES;
  /** 기본 간격(gap-3)을 바꿔야 하는 블록만 넘긴다 */
  className?: string;
  children: ReactNode;
}

// 섹션 안에서 위 구분선과 소제목을 갖는 블록. RevealGroup 안에서 쓴다
export default function SectionBlock({ title, tone, className, children }: SectionBlockProps) {
  return (
    <RevealItem
      className={cn("flex flex-col gap-3 border-t pt-4", TONE_CLASSES[tone].rule, className)}
    >
      <h3 className="text-xl font-medium text-inherit">{title}</h3>
      {children}
    </RevealItem>
  );
}
