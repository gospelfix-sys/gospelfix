"use client";

import { useState } from "react";
import { HighlightedText } from "@/components/ui/HighlightMark";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { cn } from "@/lib/utils";
import { PRICING_TABS, type PricingTabKey } from "@/components/marketing/pricingData";

interface EmphasizedTextProps {
  text: string;
  emphasis?: string;
}

// text 안에서 emphasis와 처음 일치하는 부분만 굵게 강조한다. 일치하지 않으면 그대로 출력
function EmphasizedText({ text, emphasis }: EmphasizedTextProps) {
  const index = emphasis ? text.indexOf(emphasis) : -1;
  if (!emphasis || index === -1) return <>{text}</>;

  return (
    <>
      {text.slice(0, index)}
      <strong className="font-extrabold">{emphasis}</strong>
      {text.slice(index + emphasis.length)}
    </>
  );
}

export function PricingSection() {
  const [activeKey, setActiveKey] = useState<PricingTabKey>("build");
  const activeTab = PRICING_TABS.find((tab) => tab.key === activeKey) ?? PRICING_TABS[0];

  return (
    <section id="pricing" className="bg-gf-bg px-6 pt-20 pb-24">
      <div className="mx-auto max-w-5xl">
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

        <div
          className={cn(
            "grid grid-cols-1 gap-4",
            // 구축 탭은 플랜이 2개라 가운데 정렬된 2열로 둔다
            activeTab.plans.length === 2 ? "mx-auto max-w-3xl md:grid-cols-2" : "md:grid-cols-3",
          )}
        >
          {activeTab.plans.map((plan) => (
            <div
              key={plan.name}
              className={cn(
                "flex flex-col gap-5 rounded-2xl border bg-gf-white p-6",
                plan.recommended
                  ? "border-gf-orange shadow-[0_8px_32px_rgba(0,0,0,0.06)]"
                  : "border-gf-border",
              )}
            >
              <div className="flex flex-col gap-2">
                <div className="flex items-center gap-2">
                  <h3 className="text-base font-bold text-gf-black">{plan.name}</h3>
                  {plan.recommended && (
                    <span className="rounded-full bg-gf-orange-bg px-2 py-0.5 text-[11px] font-extrabold text-gf-orange">
                      추천
                    </span>
                  )}
                  {plan.badge && (
                    <span className="rounded-full bg-gf-orange px-2 py-0.5 text-[11px] font-extrabold text-white">
                      {plan.badge}
                    </span>
                  )}
                </div>
                <p className="flex flex-wrap items-baseline gap-x-1 text-gf-black">
                  <span
                    className={cn(
                      "text-3xl font-black tracking-tight",
                      plan.recommended && "text-gf-orange",
                    )}
                  >
                    {plan.price}
                  </span>
                  <span className="text-sm font-medium text-gf-gray2">{plan.priceUnit}</span>
                  <span className="ml-1 text-xs font-medium text-gf-gray2">세전 (부가세 별도)</span>
                </p>
              </div>

              {plan.tagline && <p className="text-sm font-bold text-gf-black">{plan.tagline}</p>}

              {plan.includes && (
                <p className="rounded-xl bg-gf-orange-bg px-3 py-2 text-sm font-bold text-gf-orange">
                  {plan.includes}
                </p>
              )}

              <dl className="flex flex-col gap-3 border-t border-gf-border pt-5">
                {plan.features.map((feature) => (
                  <div key={feature.label} className="flex flex-col gap-0.5">
                    <dt className="text-[11px] font-bold text-gf-gray2">{feature.label}</dt>
                    {(Array.isArray(feature.value) ? feature.value : [feature.value]).map(
                      (line) => (
                        <dd key={line} className="text-sm text-gf-black">
                          <EmphasizedText text={line} emphasis={feature.emphasis} />
                        </dd>
                      ),
                    )}
                  </div>
                ))}
              </dl>
            </div>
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
