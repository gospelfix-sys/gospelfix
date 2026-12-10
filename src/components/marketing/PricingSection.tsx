"use client";

import { useState } from "react";
import { HighlightedText } from "@/components/ui/HighlightMark";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { cn } from "@/lib/utils";
import { PricingPlanCard } from "@/components/marketing/PricingPlanCard";
import { PricingPlanSlider } from "@/components/marketing/PricingPlanSlider";
import { PRICING_TABS, type PricingTabKey } from "@/components/marketing/pricingData";

export function PricingSection() {
  const [activeKey, setActiveKey] = useState<PricingTabKey>("build");
  const activeTab = PRICING_TABS.find((tab) => tab.key === activeKey) ?? PRICING_TABS[0];

  return (
    <section id="pricing" className="bg-gf-bg px-6 pt-20 pb-24">
      <div className="mx-auto max-w-7xl">
        <div className="mb-10 text-center">
          <span className="gf-section-label">Pricing</span>
          <h2 className="gf-section-title">구축부터 유지보수까지, 단계별로 선택하세요</h2>
          <p className="mt-2 text-sm text-gf-gray2">
            <HighlightedText text={activeTab.caption} highlight={activeTab.captionHighlight} /> 모든
            가격은 세전(부가세 별도)입니다.
          </p>
        </div>

        {/* 단일 선택 토글: 이미 선택된 항목을 다시 눌러 빈 배열이 되면 무시해 항상 하나가 켜져 있게 한다 */}
        <ToggleGroup
          aria-label="가격 구분"
          value={[activeKey]}
          onValueChange={(value) => {
            const next = PRICING_TABS.find((tab) => tab.key === value[0]);
            if (next) setActiveKey(next.key);
          }}
          className="mx-auto mb-8 gap-1 rounded-full border border-gf-border bg-gf-white p-1"
        >
          {PRICING_TABS.map((tab) => (
            <ToggleGroupItem
              key={tab.key}
              value={tab.key}
              // 가격 구분은 이 섹션의 첫 선택이라 일반 토글보다 크고 굵게, 켜진 쪽은 주황으로 채운다
              className="h-12 rounded-full px-8 text-sm font-extrabold text-gf-gray2 data-[pressed]:bg-gf-orange data-[pressed]:text-white sm:px-12 sm:text-base"
            >
              {tab.label}
            </ToggleGroupItem>
          ))}
        </ToggleGroup>

        {/* 모바일은 다음 카드가 살짝 보이는 가로 스와이프, md 이상은 그리드로 펼친다.
            탭을 바꾸면 key로 Swiper를 새로 만들어 첫 카드부터 보이게 한다 */}
        <div className="md:hidden">
          <PricingPlanSlider key={activeKey} plans={activeTab.plans} />
        </div>

        <div
          className={cn(
            "hidden gap-6 md:grid",
            // 구축 탭은 플랜이 2개라 가운데 정렬된 2열로 둔다
            activeTab.plans.length === 2 ? "mx-auto max-w-4xl md:grid-cols-2" : "md:grid-cols-3",
          )}
        >
          {activeTab.plans.map((plan) => (
            <PricingPlanCard key={plan.name} plan={plan} />
          ))}
        </div>

        {activeTab.promo && (
          <p className="mx-auto mt-5 w-fit max-w-full rounded-lg bg-gf-orange-bg px-3 py-2 text-center text-xs font-bold text-gf-orange sm:text-sm">
            {activeTab.promo}
          </p>
        )}

        {activeTab.footnotes && (
          <ul className="mx-auto mt-6 flex max-w-3xl flex-col gap-1 text-xs text-gf-gray2">
            {activeTab.footnotes.map((note) => (
              <li key={note}>※ {note}</li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
