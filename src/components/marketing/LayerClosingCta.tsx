"use client";

import { useState } from "react";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { QuoteChatModal } from "@/components/quote/chat/QuoteChatModal";
import { LAYER_OPEN_SPECIAL } from "@/components/marketing/layerContent";

// 마지막 전환 섹션. 서버 페이지에서 모달 상태를 들 수 없어 이 컴포넌트가 직접 챗봇을 연다
export function LayerClosingCta() {
  const [chatOpen, setChatOpen] = useState(false);

  const digits = String(LAYER_OPEN_SPECIAL.remaining).padStart(3, "0").split("");

  return (
    <section className="border-t border-gf-border bg-gf-orange-bg px-6 pt-20 pb-24">
      <div className="mx-auto flex max-w-5xl flex-col items-center gap-10 text-center">
        <h2 className="text-xl leading-snug font-black tracking-tight text-gf-black sm:text-3xl">
          신규 서비스 런칭 및 대표 포트폴리오 확보를 위해,
          <br />
          선착순 {LAYER_OPEN_SPECIAL.total}분께만 최저시급 수준의 10만 원 정찰제로 제작해 드립니다.
        </h2>

        <div className="relative w-full">
          <div className="flex flex-col items-start gap-6 rounded-[2rem] bg-gf-orange p-8 text-white shadow-xl md:flex-row md:items-center md:justify-between md:rounded-full md:px-12 md:py-8">
            <p className="text-xl font-extrabold sm:text-3xl">오픈특가 10만 원 제작</p>

            <div className="flex items-center gap-3">
              <div
                className="flex gap-2"
                role="img"
                aria-label={`${LAYER_OPEN_SPECIAL.remaining}곳 남음`}
              >
                {digits.map((digit, index) => (
                  <span
                    key={index}
                    className="flex h-16 w-14 items-center justify-center rounded-xl bg-white text-4xl font-black text-gf-orange sm:h-20 sm:w-16 sm:text-5xl"
                  >
                    {digit}
                  </span>
                ))}
              </div>
              <span className="text-xl font-extrabold sm:text-2xl">곳 남음</span>
            </div>

            <Button
              type="button"
              onClick={() => setChatOpen(true)}
              className="h-14 w-full gap-3 rounded-full bg-gf-black px-8 text-base font-extrabold text-gf-white md:w-auto"
            >
              챗봇으로 무료 상담
              <ArrowRight className="h-5 w-5" aria-hidden="true" />
            </Button>
          </div>
        </div>
      </div>

      <QuoteChatModal open={chatOpen} onOpenChange={setChatOpen} />
    </section>
  );
}
