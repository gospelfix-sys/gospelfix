import { Check } from "lucide-react";
import { LayerSectionHeader } from "@/components/marketing/LayerSectionHeader";
import { LAYER_QUALITY_POINTS } from "@/components/marketing/layerContent";

// "지금 보고 계신 이 홈페이지"가 가스펄픽스가 만든 결과물임을 보여주는 자기증명 섹션
export function LayerQuality() {
  return (
    <section className="border-b border-gf-border bg-gf-white px-6 pt-20 pb-24">
      <div className="mx-auto max-w-3xl">
        <LayerSectionHeader
          label="Quality"
          title="지금 보고 계신 이 홈페이지"
          description="가스펄픽스 공식 홈페이지도 가스펄픽스가 직접 만들었습니다."
        />

        <ul className="flex flex-col gap-3">
          {LAYER_QUALITY_POINTS.map((point) => (
            <li
              key={point}
              className="flex items-center gap-3 rounded-2xl border border-gf-border bg-gf-bg px-5 py-4"
            >
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-gf-orange-bg">
                <Check className="h-4 w-4 text-gf-orange" aria-hidden="true" />
              </span>
              <span className="text-sm font-bold text-gf-black">{point}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
