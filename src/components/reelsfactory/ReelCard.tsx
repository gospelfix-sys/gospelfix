import Image from "next/image";

import type { ReelProject } from "@/types/reelsfactory.types";
import { FOCUS_RING } from "@/components/reelsfactory/SectionShell";
import { ReelCardLink, ReelCardThumbnail } from "@/components/reelsfactory/ReelCardMotion";
import { cn } from "@/lib/utils";

interface ReelCardProps {
  reel: ReelProject;
}

export default function ReelCard({ reel }: ReelCardProps) {
  return (
    <ReelCardLink
      href={reel.href}
      // 썸네일 alt가 길어 링크 이름이 장황해지므로, 제목·플랫폼·새 탭 안내만 읽히도록 명시한다
      ariaLabel={`${reel.title}, ${reel.platform}에서 보기 (새 탭에서 열림)`}
      className={cn("group flex flex-col gap-3", FOCUS_RING)}
    >
      <ReelCardThumbnail>
        <Image
          src={reel.thumbnail}
          alt={reel.thumbnailAlt}
          fill
          // 모바일 2열(섹션 좌우 여백 제외)과 lg 4열(레일 폭 제외)의 대략적인 칸 너비
          sizes="(min-width: 1024px) 22vw, 45vw"
          className="object-cover"
        />
      </ReelCardThumbnail>

      {/* 전역 h1~h6 규칙이 color를 gf-black으로 고정해 어두운 섹션에서 묻히므로 섹션 글자색을 상속한다 */}
      <h3 className="text-lg leading-tight text-inherit">{reel.title}</h3>
    </ReelCardLink>
  );
}
