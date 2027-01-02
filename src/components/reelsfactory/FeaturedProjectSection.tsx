import Image from "next/image";

import type { FeaturedFigmaShot, WorkProject } from "@/types/reelsfactory.types";
import { FEATURED_PROJECT } from "@/lib/reelsfactory/resumeContent";
import SectionShell, { FOCUS_RING, TONE_CLASSES } from "@/components/reelsfactory/SectionShell";
import SectionTitle from "@/components/reelsfactory/SectionTitle";
import { cn } from "@/lib/utils";
import { RevealGroup, RevealItem } from "@/components/reelsfactory/Reveal";

interface FeaturedProjectSectionProps {
  /** slug로 찾은 대표 프로젝트. 이름과 링크는 mergeWorks가 채운 값을 그대로 쓴다 */
  work: WorkProject;
}

const tone = TONE_CLASSES.cream;

// 공고의 "대표 프로젝트" 3칸 이름을 그대로 쓴다
const BLOCKS = [
  { key: "background", title: "배경과 목표" },
  { key: "role", title: "본인의 역할과 판단" },
  { key: "result", title: "결과와 배운 점" },
] as const;

interface FigmaShotFigureProps {
  shot: FeaturedFigmaShot;
  sizes: string;
}

function FigmaShotFigure({ shot, sizes }: FigmaShotFigureProps) {
  return (
    <figure className="flex flex-col gap-3">
      {/* 화면 속 글씨가 작아서 원본 크기로 볼 수 있게 새 탭으로 연다 */}
      <a
        href={shot.src}
        target="_blank"
        rel="noopener noreferrer"
        className={cn("block overflow-hidden border", tone.rule, FOCUS_RING)}
      >
        <Image
          src={shot.src}
          alt={shot.alt}
          width={shot.width}
          height={shot.height}
          sizes={sizes}
          className="h-auto w-full"
        />
        <span className="sr-only"> (원본 이미지 새 탭에서 열림)</span>
      </a>
      <figcaption className={cn("text-sm leading-relaxed", tone.muted)}>{shot.caption}</figcaption>
    </figure>
  );
}

export default function FeaturedProjectSection({ work }: FeaturedProjectSectionProps) {
  const links = [
    ...(work.siteUrl ? [{ label: "쇼핑몰 보기", href: work.siteUrl }] : []),
    ...(work.extraLinks ?? []),
    ...(FEATURED_PROJECT.links ?? []),
  ];
  const figmaShots = FEATURED_PROJECT.figmaShots ?? [];
  const wideShots = figmaShots.filter((shot) => shot.device !== "mobile");
  const mobileShots = figmaShots.filter((shot) => shot.device === "mobile");

  return (
    // 바로 아래 More Work와 같은 배경이라 맞닿는 쪽 여백을 줄여 한 덩어리로 읽히게 한다
    <SectionShell id="featured" tone="cream" className="pb-8 md:pb-12">
      <div className="grid gap-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)] lg:gap-16">
        {/* 그리드 칸이 오른쪽 열 높이로 늘어나면 sticky가 움직일 여유가 없어 self-start로 내용 높이만 쓴다 */}
        {/* -top-2: 제목 줄간격 때문에 글자 윗선이 박스보다 약 42px 아래라, 좌측 레일 HOME의 H 윗선(32px)에 맞춘다 */}
        <div className="flex flex-col gap-0 lg:sticky lg:-top-2 lg:self-start">
          <SectionTitle sectionId="featured" size="md">
            Featured
          </SectionTitle>
          <RevealGroup className={cn("flex max-w-sm flex-col gap-1", tone.muted)}>
            <RevealItem as="p" className="text-sm uppercase tracking-[0.2em]">
              대표 프로젝트
            </RevealItem>
            {/* 시안이 길어 맨 아래에 두면 안 보이므로 제목 아래에 둔다 */}
            {links.length > 0 && (
              <RevealItem
                as="ul"
                className="mt-6 flex flex-wrap gap-x-8 gap-y-3 text-base normal-case tracking-normal text-rf-ink"
              >
                {links.map((link) => (
                  <li key={`${link.label}-${link.href}`}>
                    <a
                      href={link.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={cn(
                        "underline underline-offset-4 hover:text-rf-ink/70",
                        FOCUS_RING,
                      )}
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

        {/* Figma 시안이 길어 그룹 높이가 화면을 훨씬 넘으므로 한 픽셀만 보여도 시작하게 한다 */}
        <RevealGroup amount="some" className="flex max-w-2xl flex-col gap-10">
          <RevealItem className="flex flex-col gap-2">
            {/* 영문·한글 이름을 한 줄에 두되, 좁은 화면에서는 줄바꿈되게 한다 */}
            <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
              <p className="font-rf-display text-[clamp(1.75rem,3.5vw,2.75rem)] leading-none tracking-wide">
                {work.nameEn}
              </p>
              <p className="text-[clamp(1.5rem,3vw,2.25rem)] font-light leading-snug">
                {work.nameKo}
              </p>
            </div>
            <p className={cn("text-sm", tone.muted)}>{FEATURED_PROJECT.meta}</p>
          </RevealItem>

          {BLOCKS.map(({ key, title }) => {
            const items = FEATURED_PROJECT[key];
            if (items.length === 0) return null;
            return (
              <RevealItem key={key} className={cn("flex flex-col gap-3 border-t pt-4", tone.rule)}>
                <h3 className="text-xl font-medium text-inherit">{title}</h3>
                <ul className={cn("flex flex-col gap-2 leading-relaxed", tone.muted)}>
                  {items.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </RevealItem>
            );
          })}

          {figmaShots.length > 0 && (
            <RevealItem className={cn("flex flex-col gap-4 border-t pt-4", tone.rule)}>
              <h3 className="text-xl font-medium text-inherit">
                Figma에서 UX/UI의 디자인 아이덴티티와 일관성을 고민한 흔적
              </h3>
              <ul className="flex flex-col gap-8">
                {wideShots.map((shot) => (
                  <li key={shot.src}>
                    <FigmaShotFigure shot={shot} sizes="(min-width: 1024px) 672px, 100vw" />
                  </li>
                ))}
              </ul>
              {/* 375px 모바일 화면은 한 칸에 꽉 채우면 흐려지니 두 장을 나란히 둔다 */}
              {mobileShots.length > 0 && (
                <ul className="grid grid-cols-1 gap-8 sm:grid-cols-2">
                  {mobileShots.map((shot) => (
                    <li key={shot.src}>
                      <FigmaShotFigure shot={shot} sizes="(min-width: 1024px) 328px, 50vw" />
                    </li>
                  ))}
                </ul>
              )}
            </RevealItem>
          )}
        </RevealGroup>
      </div>
    </SectionShell>
  );
}
