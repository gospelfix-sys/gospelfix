import { LayerSectionHeader } from "@/components/marketing/LayerSectionHeader";
import { LAYER_COMPARE_ROWS } from "@/components/marketing/layerContent";
import { cn } from "@/lib/utils";

// 일반 제작업체 vs 가스펄픽스 비교표. 표 자체는 구분선만 두고, 가스펄픽스 열만 주황 블록으로 채워
// 위아래로 둥글게 튀어나오게 한다. 주황 위 글자는 테마와 무관하게 흰색이라 text-white를 쓴다
export function LayerCompare() {
  const lastIndex = LAYER_COMPARE_ROWS.length - 1;

  return (
    <section className="bg-gf-bg px-6 pt-20 pb-24">
      <div className="mx-auto max-w-4xl">
        <LayerSectionHeader
          label="Compare"
          title="일반 제작업체와 이렇게 다릅니다"
          description="일반 제작업체는 업체마다 조건이 다르니 계약 전에 꼭 확인해 보세요."
        />

        {/* 모바일은 열 너비를 확보하고 가로 스크롤로 넘긴다. sm 이상은 기존처럼 컨테이너에 맞춘다 */}
        <div className="overflow-x-auto">
          <div className="grid min-w-[36rem] grid-cols-[7rem_1fr_1fr] sm:min-w-0 sm:grid-cols-[1fr_1.4fr_1.4fr]">
            <div className="border-b border-gf-border" />
            <div className="flex items-center border-b border-gf-border px-3 py-6 text-xs font-bold text-gf-black sm:px-6 sm:text-sm">
              일반 제작업체
            </div>
            <div className="flex items-center rounded-t-3xl border-b border-white/25 bg-gf-orange px-4 pt-10 pb-6 text-xs font-extrabold text-white sm:px-6 sm:text-sm">
              가스펄픽스
            </div>

            {LAYER_COMPARE_ROWS.map((row, index) => {
              const isLast = index === lastIndex;
              return (
                <div key={row.label} className="contents">
                  <div className="flex items-center border-b border-gf-border px-1 py-6 text-xs font-bold text-gf-black sm:px-3 sm:text-base">
                    {row.label}
                  </div>
                  <div className="flex items-center whitespace-pre-line border-b border-gf-border px-3 py-6 text-xs leading-relaxed text-gf-gray2 sm:px-6 sm:text-base">
                    {row.generic}
                  </div>
                  <div
                    className={cn(
                      "flex items-center bg-gf-orange px-4 py-6 text-xs text-white sm:px-6 sm:text-base",
                      // 핵심 메시지 행은 크고 굵게
                      row.emphasized && "text-sm font-extrabold sm:text-xl",
                      isLast ? "rounded-b-3xl" : "border-b border-white/25",
                    )}
                  >
                    {row.gospelfix}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
