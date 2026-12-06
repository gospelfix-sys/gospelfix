"use client";

import { useEffect, useState } from "react";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { QuoteChatModal } from "@/components/quote/chat/QuoteChatModal";
import { LAYER_OPEN_SPECIAL } from "@/components/marketing/layerContent";

// 이번 달 마지막 날까지 남은 일수(오늘 포함). 서버 렌더 시점 값이 캐시에 굳지 않도록 마운트 후 계산한다
function getDaysLeftInMonth(): number {
  const now = new Date();
  const lastDay = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
  return lastDay - now.getDate() + 1;
}

// 마지막 전환 섹션. 서버 페이지에서 모달 상태를 들 수 없어 이 컴포넌트가 직접 챗봇을 연다
export function LayerClosingCta() {
  const [chatOpen, setChatOpen] = useState(false);
  const [daysLeft, setDaysLeft] = useState<number | null>(null);

  useEffect(() => {
    setDaysLeft(getDaysLeftInMonth());
  }, []);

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
          {daysLeft !== null && (
            <div className="absolute -top-5 right-4 z-10 rounded-full bg-gf-white px-5 py-2 text-xs font-bold text-gf-black shadow-md sm:right-10 sm:text-sm">
              이번 달 마감까지 <span className="text-gf-orange">{daysLeft}</span>일
              <span
                className="absolute -bottom-1 right-8 h-3 w-3 rotate-45 bg-gf-white"
                aria-hidden="true"
              />
            </div>
          )}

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
