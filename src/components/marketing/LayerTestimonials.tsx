import Image from "next/image";
import * as motion from "motion/react-client";
import type { Variants } from "motion/react";
import { LayerSectionHeader } from "@/components/marketing/LayerSectionHeader";
import { LAYER_TESTIMONIALS, LAYER_TESTIMONIALS_ID } from "@/components/marketing/layerContent";
import { TestimonialsMarquee } from "@/components/marketing/TestimonialsMarquee";
import { cn } from "@/lib/utils";

// 카드 호버 시 썸네일을 아주 약하게 확대한다. rest/hover 키는 TestimonialsMarquee의 카드 래퍼가
// whileHover로 내려 주는 이름과 같아야 한다(서버 파일이라 클라이언트 모듈의 상수를 값으로 가져올 수 없다).
// 정적 그리드(움직임 감소)에는 hover를 내려 주는 부모가 없어 확대되지 않는다
const CARD_MEDIA_VARIANTS = {
  rest: { scale: 1, transition: { duration: 0.2, ease: "easeOut" } },
  hover: { scale: 1.03, transition: { duration: 0.3, ease: "easeOut" } },
} satisfies Variants;

// /layer 고객 후기 섹션. 섹션·헤더·카드는 서버에서 그리고, 흐르는 마퀴만 클라이언트 경계로 내린다.
// 마퀴는 화면 끝까지 흘러야 해서 헤더만 max-w로 가두고, 가로 스크롤은 section의 overflow-hidden으로 막는다
export function LayerTestimonials() {
  const cards = LAYER_TESTIMONIALS.map((item) => {
    const images = item.images ?? [];

    return (
      // 사진을 카드 상단에 꽉 채워 붙이기 위해 둥근 모서리는 figure의 overflow-hidden으로 잘라낸다
      <figure
        key={item.company}
        className="flex w-full flex-col overflow-hidden rounded-2xl border border-gf-border bg-gf-white"
      >
        {images.length > 0 && (
          <div className={cn("grid gap-1", images.length > 1 ? "grid-cols-2" : "grid-cols-1")}>
            {images.map((image) => (
              // overflow-hidden: 확대된 사진이 사진 사이 간격·본문 쪽으로 넘치지 않게 칸마다 자른다
              <div
                key={image.src}
                className="relative h-[120px] overflow-hidden bg-gf-bg sm:h-[172px]"
              >
                <motion.div variants={CARD_MEDIA_VARIANTS} className="absolute inset-0">
                  {/* 사진 1장·2장 카드의 높이가 달라 마퀴 카드가 들쭉날쭉해지지 않도록 비율이 아닌 고정 높이를 쓴다. 마퀴 카드 폭이 320/464px 고정이라 그에 맞춰 sizes를 지정하고, PC 상세처럼 긴 세로 이미지는 윗부분을 보여준다 */}
                  <Image
                    src={image.src}
                    alt={image.alt}
                    fill
                    sizes="(min-width: 768px) 232px, 160px"
                    className={cn(
                      "object-cover",
                      image.focus === "center" ? "object-center" : "object-top",
                    )}
                  />
                </motion.div>
              </div>
            ))}
          </div>
        )}
        <div className="flex flex-1 flex-col gap-3 p-5">
          {item.visitInfo && item.visitInfo.length > 0 && (
            <p className="truncate text-xs text-gf-gray2">{item.visitInfo.join(" · ")}</p>
          )}
          <blockquote className="text-sm leading-relaxed text-gf-gray2">{item.quote}</blockquote>
          {item.keywords.length > 0 && (
            <ul className="flex flex-wrap gap-1.5">
              {item.keywords.map((keyword) => (
                // Chip은 aria-pressed 버튼이라 정적 라벨에는 맞지 않아 span으로 그린다
                <li
                  key={keyword}
                  className="rounded-full bg-gf-bg px-2.5 py-1 text-xs text-gf-gray2"
                >
                  {keyword}
                </li>
              ))}
            </ul>
          )}
          <figcaption className="mt-auto flex flex-wrap items-baseline gap-x-2 pt-1 text-sm">
            <span className="font-bold text-gf-black">{item.company}</span>
            <span className="text-gf-gray2">
              {item.role} {item.maskedName}
            </span>
          </figcaption>
        </div>
      </figure>
    );
  });

  return (
    <section id={LAYER_TESTIMONIALS_ID} className="overflow-hidden bg-gf-bg pt-20 pb-24">
      <TestimonialsMarquee
        header={
          <div className="mx-auto max-w-5xl px-6">
            <LayerSectionHeader
              label="Reviews"
              title="고객 후기"
              description="가스펄픽스와 함께한 대표님들의 이야기를 전합니다."
            />
          </div>
        }
        cards={cards}
      />
    </section>
  );
}
