"use client";

import { useState } from "react";
import type { Swiper as SwiperInstance } from "swiper";
import { ArrowLeft, ArrowRight } from "lucide-react";
import AppSwiper, { SwiperSlide } from "@/components/ui/AppSwiper";
import { Button } from "@/components/ui/button";
import { PricingPlanCard } from "@/components/marketing/PricingPlanCard";
import type { PricingPlan } from "@/components/marketing/pricingData";

interface PricingPlanSliderProps {
  plans: PricingPlan[];
}

// 모바일 전용 가로 슬라이더. 이전/다음 버튼과 "플랜명 · 현재 / 전체" 표시를 함께 둔다
export function PricingPlanSlider({ plans }: PricingPlanSliderProps) {
  const [swiper, setSwiper] = useState<SwiperInstance | null>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [isBeginning, setIsBeginning] = useState(true);
  const [isEnd, setIsEnd] = useState(false);

  const sync = (instance: SwiperInstance) => {
    setActiveIndex(instance.activeIndex);
    setIsBeginning(instance.isBeginning);
    setIsEnd(instance.isEnd);
  };

  // 슬라이드가 뷰포트보다 작게 남아 끝에 닿으면 activeIndex가 마지막까지 못 가므로 끝 상태를 우선한다
  const currentIndex = isEnd ? plans.length - 1 : activeIndex;

  return (
    <div>
      <div className="mb-4 flex items-center justify-between gap-3">
        <Button
          type="button"
          variant="round"
          className="size-11"
          disabled={isBeginning}
          onClick={() => swiper?.slidePrev()}
        >
          <ArrowLeft className="size-5" />
          <span className="sr-only">이전 플랜</span>
        </Button>
        <p aria-live="polite" className="text-sm font-bold text-gf-black">
          {plans[currentIndex]?.name} · {currentIndex + 1} / {plans.length}
        </p>
        <Button
          type="button"
          variant="round"
          className="size-11"
          disabled={isEnd}
          onClick={() => swiper?.slideNext()}
        >
          <ArrowRight className="size-5" />
          <span className="sr-only">다음 플랜</span>
        </Button>
      </div>

      {/* 다음 카드가 살짝 보이도록 섹션 좌우 여백(px-6)만큼 바깥까지 늘린다 */}
      {/* py-2는 추천 카드의 그림자가 Swiper overflow에 잘리지 않게 하는 여백 */}
      <div className="-mx-6 py-2">
        <AppSwiper
          navigation={false}
          swiperClass="pricing-swiper"
          slidesPerView="auto"
          spaceBetween={12}
          slidesOffsetBefore={24}
          slidesOffsetAfter={24}
          onSwiper={(instance) => {
            setSwiper(instance);
            sync(instance);
          }}
          onSlideChange={sync}
          onReachBeginning={sync}
          onReachEnd={sync}
          onFromEdge={sync}
          onResize={sync}
        >
          {plans.map((plan) => (
            <SwiperSlide key={plan.name} className="!h-auto !w-[85%]">
              <PricingPlanCard plan={plan} />
            </SwiperSlide>
          ))}
        </AppSwiper>
      </div>
    </div>
  );
}
