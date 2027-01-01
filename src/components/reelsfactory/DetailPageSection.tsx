import Image from "next/image";

import type { FeaturedFigmaShot } from "@/types/reelsfactory.types";
import type { DetailPageContent, MaybinsImage } from "@/types/maybins.types";
import { FEATURED_PROJECT } from "@/lib/reelsfactory/resumeContent";
import SectionBlock from "@/components/reelsfactory/SectionBlock";
import SectionShell, { FOCUS_RING, TONE_CLASSES } from "@/components/reelsfactory/SectionShell";
import SectionTitle from "@/components/reelsfactory/SectionTitle";
import { cn } from "@/lib/utils";
import { RevealGroup, RevealItem } from "@/components/reelsfactory/Reveal";

interface DetailPageSectionProps {
  content: DetailPageContent;
}

const tone = TONE_CLASSES.ink;

interface ShotFigureProps {
  image: MaybinsImage;
  caption: string;
  sizes: string;
}

function ShotFigure({ image, caption, sizes }: ShotFigureProps) {
  return (
    <figure className="flex flex-col gap-3">
      {/* 화면 속 글씨가 작아서 원본 크기로 볼 수 있게 새 탭으로 연다 */}
      <a
        href={image.src}
        target="_blank"
        rel="noopener noreferrer"
        className={cn("block overflow-hidden border", tone.rule, FOCUS_RING)}
      >
        <Image
          src={image.src}
          alt={image.alt}
          width={image.width}
          height={image.height}
          sizes={sizes}
          className="h-auto w-full"
        />
        <span className="sr-only"> (원본 이미지 새 탭에서 열림)</span>
      </a>
      <figcaption className={cn("text-sm leading-relaxed", tone.muted)}>{caption}</figcaption>
    </figure>
  );
}

export default function DetailPageSection({ content }: DetailPageSectionProps) {
  // 연습작이 없으면 섹션 자체를 그리지 않는다(보조 Figma만 덩그러니 남지 않게)
  if (content.practiceShots.length === 0) return null;

  // 보조 Figma는 이력서에 이미 있는 화면 중 지정한 것만 쓴다
  const allShots: FeaturedFigmaShot[] = FEATURED_PROJECT.figmaShots ?? [];
  const figmaShots = allShots.filter((shot) => content.figmaShotSrcs.includes(shot.src));
  const wideShots = figmaShots.filter((shot) => shot.device !== "mobile");
  const mobileShots = figmaShots.filter((shot) => shot.device === "mobile");

  return (
    <SectionShell id="detail" tone="ink" className="gap-12">
      <div className="flex flex-col gap-8">
        <SectionTitle sectionId="detail" size="md">
          Detail
        </SectionTitle>
        <RevealGroup className={cn("flex max-w-xl flex-col gap-3", tone.muted)}>
          <RevealItem as="p" className="text-sm uppercase tracking-[0.2em]">
            여성의류 상세페이지 · 개인 연습작
          </RevealItem>
          {content.title !== "" && (
            <RevealItem as="p" className="text-xl text-rf-cream">
              {content.title}
            </RevealItem>
          )}
          <RevealItem as="p">
            위 연습작 이미지는 실제 브랜드의 이미지와 자산을 쓰지 않았습니다.
            {content.imageSource !== "" && ` 이미지는 ${content.imageSource}입니다.`}
          </RevealItem>
        </RevealGroup>
      </div>

      <RevealGroup amount="some" className="flex max-w-2xl flex-col gap-10">
        <RevealItem as="ul" className="flex flex-col gap-8">
          {content.practiceShots.map((shot) => (
            <li key={shot.src}>
              <ShotFigure
                image={shot}
                caption={shot.caption}
                sizes="(min-width: 1024px) 672px, 100vw"
              />
            </li>
          ))}
        </RevealItem>

        {figmaShots.length > 0 && (
          <SectionBlock title="상품상세 Figma 시안 (디어틴트산타)" tone="ink" className="gap-4">
            <ul className="flex flex-col gap-8">
              {wideShots.map((shot) => (
                <li key={shot.src}>
                  <ShotFigure
                    image={shot}
                    caption={shot.caption}
                    sizes="(min-width: 1024px) 672px, 100vw"
                  />
                </li>
              ))}
            </ul>
            {mobileShots.length > 0 && (
              <ul className="grid grid-cols-1 gap-8 sm:grid-cols-2">
                {mobileShots.map((shot) => (
                  <li key={shot.src}>
                    <ShotFigure
                      image={shot}
                      caption={shot.caption}
                      sizes="(min-width: 1024px) 328px, 50vw"
                    />
                  </li>
                ))}
              </ul>
            )}
          </SectionBlock>
        )}
      </RevealGroup>
    </SectionShell>
  );
}
