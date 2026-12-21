"use client";

import { useEffect, useRef, type ReactNode } from "react";
import {
  motion,
  useAnimate,
  useInView,
  useReducedMotion,
  type AnimationPlaybackControls,
} from "motion/react";
import { cn } from "@/lib/utils";

export type HeroShowcaseDirection = "up" | "down";

interface HeroShowcaseColumnProps {
  // 같은 이미지 세트를 두 번 이어 붙인 목록(서버에서 그림). 트랙 높이가 정확히 세트 2개여야 이음매가 없다
  children: ReactNode;
  id: string;
  direction: HeroShowcaseDirection;
  // 세트 하나가 다 지나가는 데 걸리는 시간(초)
  duration: number;
  className?: string;
}

// 트랙 높이의 절반 = 세트 하나. 절반 이동한 화면이 시작 화면과 똑같아 반복 지점이 보이지 않는다
const TRACK_RANGE: Record<HeroShowcaseDirection, [string, string]> = {
  up: ["0%", "-50%"],
  down: ["-50%", "0%"],
};

// 쇼케이스 한 열. 스크롤과 무관하게 세트를 무한히 위/아래로 흘려 히어로 높이에 가려진 나머지 장도 보여준다.
// 트랙은 프레임 안 절대 위치라 높이에 영향을 주지 않고, 넘치는 부분은 스택의 overflow-hidden이 자른다
export function HeroShowcaseColumn({
  children,
  id,
  direction,
  duration,
  className,
}: HeroShowcaseColumnProps) {
  const frameRef = useRef<HTMLDivElement>(null);
  const [scope, animate] = useAnimate<HTMLDivElement>();
  const controlsRef = useRef<AnimationPlaybackControls | null>(null);
  const reduceMotion = useReducedMotion();
  // 히어로가 화면 밖이거나 열이 display:none(모바일 3열)이면 교차하지 않아 false → 정지해 프레임 계산을 없앤다
  const inView = useInView(frameRef);
  const [from, to] = TRACK_RANGE[direction];

  // 움직임 감소 설정이면 흐르지 않고 시작 위치(initial)에 정지 배치한다
  useEffect(() => {
    if (reduceMotion) return;
    const controls = animate(
      scope.current,
      { y: [from, to] },
      { duration, ease: "linear", repeat: Infinity },
    );
    controlsRef.current = controls;
    return () => {
      controls.stop();
      controlsRef.current = null;
    };
  }, [animate, scope, from, to, duration, reduceMotion]);

  // pause/play는 현재 위치를 그대로 두므로 화면에 돌아오면 멈췄던 자리에서 이어 흐른다
  useEffect(() => {
    const controls = controlsRef.current;
    if (!controls) return;
    if (inView) controls.play();
    else controls.pause();
  }, [inView, reduceMotion, from, to, duration]);

  return (
    <div
      ref={frameRef}
      data-showcase-column={id}
      className={cn("relative h-full min-w-0 flex-1", className)}
    >
      {/* 아래로 흐르는 열은 -50%에서 시작한다. initial로 두면 SSR 마크업에 같은 위치가 실려
          하이드레이션 직후 트랙이 튀지 않는다 */}
      <motion.div
        ref={scope}
        initial={{ y: from }}
        className="absolute inset-x-0 top-0 flex flex-col"
      >
        {children}
      </motion.div>
    </div>
  );
}
