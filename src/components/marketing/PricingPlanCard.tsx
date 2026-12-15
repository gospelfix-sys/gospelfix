"use client";

import { motion, MotionConfig, type Variants } from "motion/react";
import { cn } from "@/lib/utils";
import { ExtraEditPriceDialog } from "@/components/marketing/ExtraEditPriceDialog";
import type { PricingPlan } from "@/components/marketing/pricingData";

// 할인가 등장 순서: 정가 → 할인 칩 → 현재가 (0.08초 간격). 정가 취소선은 글자가 보인 직후 그어지고,
// 칩은 도착한 뒤 한 번만 살짝 부풀어 시선을 모은다. 전체 약 0.7초 안에 끝난다.
// 칩은 값별(opacity·scale) transition을 따로 쓰므로 stagger 대신 요소별 delay를 직접 줘 타이밍을 한곳에서 읽히게 한다.
const DISCOUNT_ORIGINAL_VARIANTS: Variants = {
  hidden: { opacity: 0, y: 6 },
  shown: { opacity: 1, y: 0, transition: { duration: 0.25, ease: "easeOut" } },
};

const DISCOUNT_STRIKE_VARIANTS: Variants = {
  hidden: { scaleX: 0 },
  shown: { scaleX: 1, transition: { duration: 0.3, ease: "easeOut", delay: 0.12 } },
};

const DISCOUNT_CHIP_VARIANTS: Variants = {
  hidden: { opacity: 0, scale: 0.9 },
  shown: {
    opacity: 1,
    // 0.9 → 1로 도착한 뒤 잠깐 1.06까지 부풀었다 돌아온다(한 번만)
    scale: [0.9, 1, 1, 1.06, 1],
    transition: {
      opacity: { duration: 0.2, ease: "easeOut", delay: 0.08 },
      scale: {
        duration: 0.6,
        ease: "easeOut",
        delay: 0.08,
        times: [0, 0.33, 0.55, 0.75, 1],
      },
    },
  },
};

// 현재가 등장은 할인 카드와 단독 카드(유지보수)가 같은 거리·시간을 써서 탭을 오가도 결이 같게 한다.
// variants 안의 transition이 prop보다 우선하므로 delay만 다른 변형을 따로 둔다.
const PRICE_HIDDEN = { opacity: 0, y: 8 };
const PRICE_SHOWN = { opacity: 1, y: 0 };
const PRICE_TRANSITION = { duration: 0.3, ease: "easeOut" } as const;

const DISCOUNT_PRICE_VARIANTS: Variants = {
  hidden: PRICE_HIDDEN,
  shown: { ...PRICE_SHOWN, transition: { ...PRICE_TRANSITION, delay: 0.16 } },
};

// 할인 정보가 없으면 앞선 요소를 기다릴 이유가 없어 바로 올라온다
const PRICE_VARIANTS: Variants = {
  hidden: PRICE_HIDDEN,
  shown: { ...PRICE_SHOWN, transition: PRICE_TRANSITION },
};

interface PlanPriceProps {
  plan: PricingPlan;
}

// 할인 정보가 없는 플랜(유지보수 등)은 취소선·칩 없이 현재가만 올라오며 나타난다
function PlanPrice({ plan }: PlanPriceProps) {
  const priceContent = (
    <>
      <span
        className={cn("text-3xl font-black tracking-tight", plan.recommended && "text-gf-orange")}
      >
        {plan.price}
      </span>
      <span className="text-sm font-medium text-gf-gray2">{plan.priceUnit}</span>
      <span className="ml-1 text-xs font-medium text-gf-gray2">세전 (부가세 별도)</span>
    </>
  );
  const priceClassName = "flex flex-wrap items-baseline gap-x-1 text-gf-black";

  if (!plan.originalPrice) {
    return (
      // 할인 카드와 같은 기준(MotionConfig·once·amount)으로 맞춘다. 요소가 하나라 자신이 진입을 감지한다
      <MotionConfig reducedMotion="user">
        <motion.p
          className={priceClassName}
          variants={PRICE_VARIANTS}
          initial="hidden"
          whileInView="shown"
          viewport={{ once: true, amount: 0.6 }}
        >
          {priceContent}
        </motion.p>
      </MotionConfig>
    );
  }

  return (
    // /layer에는 상위 MotionConfig가 없어 직접 감싼다. 움직임 감소 설정이면 이동·취소선 그리기·칩 강조는
    // 생략되고 투명도 전환만 남는다(hydration 불일치 없이 처리하려고 훅 분기 대신 MotionConfig를 쓴다).
    <MotionConfig reducedMotion="user">
      {/* 변형 없는 래퍼가 뷰포트 진입을 감지한다. 모바일 Swiper에서는 옆 카드가 가로로 밀려 들어와
          보일 때 재생되고, 탭 전환으로 다시 마운트되면 새 내용으로 한 번 더 재생된다 */}
      <motion.div
        className="flex flex-col gap-2"
        initial="hidden"
        whileInView="shown"
        viewport={{ once: true, amount: 0.6 }}
      >
        <p className="flex items-center gap-2">
          <span className="sr-only">할인 전 가격</span>
          <motion.s
            variants={DISCOUNT_ORIGINAL_VARIANTS}
            className="relative text-sm font-medium text-gf-gray2 no-underline"
          >
            {plan.originalPrice} {plan.priceUnit}
            {/* 기본 취소선 대신 왼쪽에서 오른쪽으로 그어지는 선. <s>는 유지해 의미는 그대로 둔다 */}
            <motion.span
              aria-hidden="true"
              variants={DISCOUNT_STRIKE_VARIANTS}
              className="absolute inset-x-0 top-1/2 h-px origin-left bg-current"
            />
          </motion.s>
          {plan.discountLabel && (
            <motion.span
              variants={DISCOUNT_CHIP_VARIANTS}
              className="rounded-md bg-gf-orange-bg px-1.5 py-0.5 text-xs font-extrabold text-gf-orange"
            >
              {plan.discountLabel}
            </motion.span>
          )}
        </p>
        <motion.p variants={DISCOUNT_PRICE_VARIANTS} className={priceClassName}>
          {priceContent}
        </motion.p>
      </motion.div>
    </MotionConfig>
  );
}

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

interface PricingPlanCardProps {
  plan: PricingPlan;
}

// h-full은 모바일 Swiper에서 슬라이드 높이를 가장 긴 카드에 맞추기 위한 것
export function PricingPlanCard({ plan }: PricingPlanCardProps) {
  return (
    <div
      className={cn(
        "flex h-full flex-col gap-5 rounded-2xl border bg-gf-white p-6 md:p-8",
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
        <PlanPrice plan={plan} />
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
              (line, index, lines) => (
                <dd
                  key={line}
                  className="flex flex-wrap items-center gap-x-2 text-sm break-keep text-gf-black"
                >
                  <EmphasizedText text={line} emphasis={feature.emphasis} />
                  {feature.extraEditPrices && index === lines.length - 1 && (
                    <ExtraEditPriceDialog planName={plan.name} />
                  )}
                </dd>
              ),
            )}
          </div>
        ))}
      </dl>
    </div>
  );
}
