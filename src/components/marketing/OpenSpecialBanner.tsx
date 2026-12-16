"use client";

import { useEffect, useState } from "react";
import { ArrowRight } from "lucide-react";
import {
  motion,
  MotionConfig,
  useReducedMotion,
  type HTMLMotionProps,
  type Variants,
} from "motion/react";
import { Button } from "@/components/ui/button";
import {
  PANEL_ENTER_TRANSITION,
  PRESS_SCALE,
  PRESS_TRANSITION,
} from "@/components/ui/motionPresets";
import { LAYER_OPEN_SPECIAL } from "@/components/marketing/layerContent";
import { cn } from "@/lib/utils";

export type OpenSpecialBannerVariant = "section" | "floating";

// 마감 CTA 섹션의 바 래퍼 id. 플로팅 바가 이 요소의 노출 여부를 감시한다
export const LAYER_OPEN_SPECIAL_ID = "layer-open-special";

// 등장 연출 순서: 바 도착(0.3초) → 숫자가 0부터 굴러 현재 값에 안착 → 버튼 화살표가 한 번 밀렸다 돌아옴.
// 시선이 한 곳씩 차례로 가도록 겹치지 않게 이어 붙이고, 반복하지 않는다.
const DIGIT_ROLL_TRANSITION = { duration: 0.5, ease: "easeOut", delay: 0.15 } as const;
const ARROW_NUDGE_X = 4;
const ARROW_NUDGE_TRANSITION = { duration: 0.45, ease: "easeInOut", delay: 0.75 } as const;

// 섹션 배너만 스스로 등장한다. 플로팅 바는 바깥(LayerFloatingCta)의 슬라이드가 등장을 맡는다
const SECTION_ROOT_VARIANTS: Variants = {
  hidden: { opacity: 0, y: 16 },
  shown: { opacity: 1, y: 0, transition: PANEL_ENTER_TRANSITION },
};

const ARROW_VARIANTS: Variants = {
  hidden: { x: 0 },
  shown: { x: [0, ARROW_NUDGE_X, 0], transition: ARROW_NUDGE_TRANSITION },
};

// 숫자 띠(0..digit)를 위로 밀어 마지막 칸(현재 숫자)에서 멈춘다. y %는 띠(=칸 하나) 높이 기준
function digitRollVariants(digit: number): Variants {
  return {
    hidden: { y: "0%" },
    shown: { y: `${-digit * 100}%`, transition: DIGIT_ROLL_TRANSITION },
  };
}

// 플로팅 바는 스크롤 방향에 따라 여러 번 들어왔다 나간다. 매번 숫자가 굴러가면 산만하므로
// 페이지 세션(새로고침 전까지)에서 처음 나타날 때 한 번만 연출한다
let floatingIntroPlayed = false;

// md 미만에서는 섹션 바가 세로로 쌓인 카드형이라, 가로 알약인 플로팅 바에서 모핑하면 내용 배치가
// 통째로 바뀌어 어색하다. 그 폭에서는 합치지 않고 기존 슬라이드 퇴장을 쓴다
const MERGE_MEDIA_QUERY = "(min-width: 768px)";

// 하단 플로팅 바가 마감 CTA의 큰 바로 커지며 합쳐지는 연출을 쓸지. 플로팅 바(LayerFloatingCta)와
// 섹션 바가 같은 기준을 봐야 하므로 여기 한 곳에 둔다. 움직임 감소 설정이면 쓰지 않는다.
// 서버 렌더와 첫 클라이언트 렌더는 false로 맞춰 hydration 불일치를 피하고, 마운트 후 실제 값으로 바꾼다
export function useOpenSpecialMergeEnabled() {
  const shouldReduceMotion = useReducedMotion();
  const [wide, setWide] = useState(false);

  useEffect(() => {
    const media = window.matchMedia(MERGE_MEDIA_QUERY);
    const sync = () => setWide(media.matches);
    sync();
    media.addEventListener("change", sync);
    return () => media.removeEventListener("change", sync);
  }, []);

  return wide && !shouldReduceMotion;
}

interface OpenSpecialBannerProps {
  onChatOpen: () => void;
  // section: 마감 CTA 섹션 안의 큰 바, floating: 화면 하단에 고정되는 낮은 바
  variant?: OpenSpecialBannerVariant;
  // 섹션 바가 플로팅 바와 합쳐지는 연출의 도착점인지(마감 CTA). 합쳐질 때는 스스로 등장하지 않는다
  mergeTarget?: boolean;
  className?: string;
}

// 오픈특가 주황 바. 마감 CTA 섹션과 하단 플로팅 바가 같은 JSX를 공유한다
export function OpenSpecialBanner({
  onChatOpen,
  variant = "section",
  mergeTarget = false,
  className,
}: OpenSpecialBannerProps) {
  const isFloating = variant === "floating";
  const shouldReduceMotion = useReducedMotion();
  const mergeEnabled = useOpenSpecialMergeEnabled();
  // 플로팅 바가 커져 이 자리에 내려앉는 경우, 바는 "원래 여기 있던 것"이어야 한다. 이미 플로팅 바에서
  // 숫자 롤링을 본 뒤라 다시 굴리거나 아래에서 올라오지 않고 처음부터 최종 상태로 둔다
  const isMergeTarget = !isFloating && mergeTarget && mergeEnabled;
  const digits = String(LAYER_OPEN_SPECIAL.remaining).padStart(3, "0").split("").map(Number);
  // 마운트 시점에 한 번만 판단해 고정한다(재생 도중 플래그가 바뀌어도 연출이 끊기지 않게)
  const [playFloatingIntro] = useState(() => !floatingIntroPlayed);

  useEffect(() => {
    if (isFloating) floatingIntroPlayed = true;
  }, [isFloating]);

  // section: 뷰포트에 처음 들어올 때 한 번. floating: 첫 노출이면 마운트 즉시, 이후엔 연출 없이 최종 상태.
  // 합쳐지는 도착점: 처음부터 최종 상태(드러내는 일은 LayerFloatingCta가 래퍼 opacity로 맡는다)
  const revealProps: HTMLMotionProps<"div"> = isFloating
    ? { initial: playFloatingIntro ? "hidden" : false, animate: "shown" }
    : isMergeTarget
      ? { variants: SECTION_ROOT_VARIANTS, initial: false, animate: "shown" }
      : {
          variants: SECTION_ROOT_VARIANTS,
          initial: "hidden",
          whileInView: "shown",
          viewport: { once: true, amount: 0.4 },
        };

  return (
    // /layer에는 공용 MotionConfig가 없다. 움직임 감소 설정이면 숫자 롤링·화살표·섹션 이동이 즉시
    // 최종 값으로 바뀌고 섹션의 opacity 페이드만 남는다(variants가 같아 hydration 불일치도 없음)
    <MotionConfig reducedMotion="user">
      <motion.div
        // 합치기 여부는 마운트 뒤에야 알 수 있어(서버는 항상 false) 바뀌면 새로 마운트해 initial을 다시 적용한다
        key={isMergeTarget ? "merge-target" : "self-reveal"}
        {...revealProps}
        className={cn(
          "bg-gf-orange text-white shadow-xl",
          isFloating
            ? "flex h-16 items-center justify-between gap-3 rounded-full px-4 md:px-8"
            : "flex flex-col items-start gap-6 rounded-[2rem] p-8 md:flex-row md:items-center md:justify-between md:rounded-full md:px-12 md:py-8",
          className,
        )}
      >
        <p
          className={cn(
            "font-extrabold",
            // 플로팅 바는 좁은 모바일에서 한 줄로 유지하려고 문구를 sm 이상에서만 보여 준다
            isFloating ? "hidden text-lg whitespace-nowrap sm:block" : "text-xl sm:text-3xl",
          )}
        >
          오픈특가 10만 원 제작
        </p>

        <div className="flex items-center gap-3">
          <div
            className={cn("flex", isFloating ? "gap-1" : "gap-2")}
            role="img"
            aria-label={`${LAYER_OPEN_SPECIAL.remaining}곳 남음`}
          >
            {/* 칸 크기는 고정하고 안쪽 숫자 띠만 움직여 레이아웃이 흔들리지 않는다.
              overflow-clip은 둥근 모서리 안에서 띠를 자른다. 0인 칸은 띠가 한 칸이라 움직이지 않는다 */}
            {digits.map((digit, index) => (
              <span
                key={index}
                className={cn(
                  "relative overflow-clip bg-white font-black text-gf-orange",
                  isFloating
                    ? "h-9 w-7 rounded-lg text-xl sm:h-10 sm:w-8 sm:text-2xl"
                    : "h-16 w-14 rounded-xl text-4xl sm:h-20 sm:w-16 sm:text-5xl",
                )}
              >
                <motion.span
                  aria-hidden="true"
                  variants={digitRollVariants(digit)}
                  className="absolute inset-0 flex flex-col"
                >
                  {Array.from({ length: digit + 1 }, (_, value) => (
                    <span key={value} className="flex h-full shrink-0 items-center justify-center">
                      {value}
                    </span>
                  ))}
                </motion.span>
              </span>
            ))}
          </div>
          <span
            className={cn(
              "font-extrabold whitespace-nowrap",
              isFloating ? "text-sm sm:text-base" : "text-xl sm:text-2xl",
            )}
          >
            곳 남음
          </span>
        </div>

        {/* 누름 피드백은 래퍼가 맡는다. Button의 active:translate-y-px(CSS transform)와 겹치지 않게
          motion transform을 버튼 요소에 직접 걸지 않는다. 숫자 박스는 클릭 대상이 아니라 피드백 없음 */}
        <motion.div
          // 호버는 2px만 들어 올려 눌러도 된다는 신호만 준다(터치 기기에서는 motion이 무시)
          whileHover={shouldReduceMotion ? undefined : { y: -2 }}
          whileTap={shouldReduceMotion ? undefined : { scale: PRESS_SCALE }}
          transition={PRESS_TRANSITION}
          className={isFloating ? "shrink-0" : "w-full md:w-auto"}
        >
          <Button
            type="button"
            onClick={onChatOpen}
            className={cn(
              "rounded-full bg-gf-black font-extrabold text-gf-white",
              isFloating
                ? "h-10 gap-2 px-4 text-sm whitespace-nowrap"
                : "h-14 w-full gap-3 px-8 text-base",
            )}
          >
            챗봇으로 무료 상담
            {/* 등장 직후 화살표만 한 번 앞으로 밀렸다 돌아와 버튼에 시선을 모은다(반복 없음) */}
            <motion.span variants={ARROW_VARIANTS} className="flex" aria-hidden="true">
              <ArrowRight className={isFloating ? "h-4 w-4" : "h-5 w-5"} />
            </motion.span>
          </Button>
        </motion.div>
      </motion.div>
    </MotionConfig>
  );
}
