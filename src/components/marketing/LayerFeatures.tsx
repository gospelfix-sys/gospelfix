import { LayerSectionHeader } from "@/components/marketing/LayerSectionHeader";
import { LAYER_FEATURES } from "@/components/marketing/layerContent";

// 핵심 특징 3개: 큰 강조어 + 한 줄 설명
export function LayerFeatures() {
  return (
    <section className="border-b border-gf-border bg-gf-white px-6 pt-20 pb-24">
      <div className="mx-auto max-w-5xl">
        <LayerSectionHeader label="Why GOSPELFIX" title="처음부터 분명하게 말씀드립니다" />

        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {LAYER_FEATURES.map((item) => (
            <div
              key={item.keyword}
              className="flex flex-col gap-3 rounded-2xl border border-gf-border bg-gf-bg p-6 text-center"
            >
              <p className="text-3xl font-black tracking-tight text-gf-orange">{item.keyword}</p>
              <p className="text-sm leading-relaxed text-gf-gray2">{item.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
