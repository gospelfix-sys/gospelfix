import { CalendarClock, ListChecks, Receipt, Wrench } from "lucide-react";
import { FeatureCard } from "@/components/marketing/FeatureCard";
import { LayerSectionHeader } from "@/components/marketing/LayerSectionHeader";
import { LAYER_PROMISE_ITEMS } from "@/components/marketing/layerContent";
import { HighlightedText } from "@/components/ui/HighlightMark";

// 약속 항목 순서와 1:1로 대응하는 아이콘
const PROMISE_ICONS = [ListChecks, CalendarClock, Receipt, Wrench] as const;

export function LayerPromise() {
  return (
    <section className="bg-gf-bg px-6 pt-20 pb-24">
      <div className="mx-auto max-w-5xl">
        <LayerSectionHeader label="Promise" title="계약 전에 약속드립니다" />

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {LAYER_PROMISE_ITEMS.map((item, index) => (
            <FeatureCard
              key={item.title}
              icon={PROMISE_ICONS[index]}
              title={item.title}
              description={<HighlightedText text={item.description} highlight={item.highlight} />}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
