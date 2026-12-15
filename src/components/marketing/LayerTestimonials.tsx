import Image from "next/image";
import { LayerSectionHeader } from "@/components/marketing/LayerSectionHeader";
import { LAYER_TESTIMONIALS } from "@/components/marketing/layerContent";
import { TestimonialsMarquee } from "@/components/marketing/TestimonialsMarquee";
import { cn } from "@/lib/utils";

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
              <div key={image.src} className="relative h-[120px] bg-gf-bg sm:h-[172px]">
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
    <section className="overflow-hidden bg-gf-bg pt-20 pb-24">
      <div className="mx-auto max-w-5xl px-6">
        <LayerSectionHeader
          label="Reviews"
          title="고객 후기"
          description="가스펄픽스와 함께한 대표님들의 이야기를 전합니다."
        />
      </div>
      <TestimonialsMarquee cards={cards} />
    </section>
  );
}
