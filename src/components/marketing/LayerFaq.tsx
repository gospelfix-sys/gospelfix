"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";
import { LayerSectionHeader } from "@/components/marketing/LayerSectionHeader";
import { LAYER_FAQ_ITEMS } from "@/components/marketing/layerContent";
import { cn } from "@/lib/utils";

// 아코디언 프리미티브가 ui에 없어 button + aria-expanded로 직접 구현한다. 한 번에 하나만 펼친다
export function LayerFaq() {
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  return (
    <section className="bg-gf-white px-6 pt-20 pb-24">
      <div className="mx-auto max-w-3xl">
        <LayerSectionHeader label="FAQ" title="자주 묻는 질문" />

        <div className="flex flex-col gap-3">
          {LAYER_FAQ_ITEMS.map((item, index) => {
            const isOpen = openIndex === index;
            const panelId = `layer-faq-panel-${index}`;
            return (
              <div
                key={item.question}
                className={cn(
                  "overflow-hidden rounded-2xl border bg-gf-bg",
                  isOpen ? "border-gf-orange" : "border-gf-border",
                )}
              >
                <h3>
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={panelId}
                    onClick={() => setOpenIndex(isOpen ? null : index)}
                    className="flex w-full items-center justify-between gap-4 rounded-2xl px-5 py-5 text-left text-base font-extrabold text-gf-black outline-none focus-visible:ring-2 focus-visible:ring-gf-orange sm:px-7 sm:py-6 sm:text-lg"
                  >
                    {item.question}
                    <ChevronDown
                      className={cn(
                        "h-5 w-5 shrink-0 text-gf-gray2",
                        isOpen && "rotate-180 text-gf-orange",
                      )}
                      aria-hidden="true"
                    />
                  </button>
                </h3>
                <div
                  id={panelId}
                  hidden={!isOpen}
                  className="mx-5 border-t border-gf-border py-5 sm:mx-7 sm:py-6"
                >
                  {/* 회색 배경 위에서 연회색(gray2) 본문은 읽기 어려워 본문색(black)을 쓴다 */}
                  <p className="text-[15px] leading-8 text-gf-black sm:text-base">{item.answer}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
