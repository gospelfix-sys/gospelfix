import { LayerSectionHeader } from "@/components/marketing/LayerSectionHeader";
import { LAYER_INCLUDED_ITEMS } from "@/components/marketing/layerContent";

// 모든 패키지에 공통으로 무료 제공하는 항목 카드 그리드
export function LayerIncluded() {
  return (
    <section className="bg-gf-white px-6 pt-20 pb-24">
      <div className="mx-auto max-w-5xl">
        <LayerSectionHeader
          label="Included, free"
          title="모든 패키지에 무료로 포함됩니다"
          description="베이직·프로 어느 쪽을 선택하셔도 아래 항목은 별도 비용 없이 제공합니다."
        />

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {LAYER_INCLUDED_ITEMS.map((item) => (
            <div
              key={item.title}
              className="flex flex-col gap-3 rounded-2xl border border-gf-border bg-gf-bg p-5"
            >
              <span className="w-fit rounded-full bg-gf-orange-bg px-2 py-0.5 text-[11px] font-extrabold text-gf-orange">
                {item.tag}
              </span>
              <h3 className="text-base font-bold text-gf-black">{item.title}</h3>
              <p className="text-sm leading-relaxed text-gf-gray2">{item.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
