"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { styleEffect, useReducedMotion, useScroll, useTransform } from "motion/react";

interface HeroIntroLayerProps {
  children: ReactNode;
}

// 텍스트 레이어(첫 화면 높이)가 화면 위로 빠져나가는 진행도(0~1) 중 텍스트·오버레이가 걷히는 구간.
// 0.5 = 텍스트 중심이 화면 윗변에 닿는 지점이라 글자가 잘려 나가기 전에 다 사라진다.
// 시작을 조금 늦춰 살짝 스크롤해도 흐려지지 않게 한다
const FADE_RANGE = [0.05, 0.5];
// 사라지는 동안 텍스트가 페이지보다 조금 더 빨리 올라가는 거리(px)
const LIFT_DISTANCE = 40;

// 히어로 텍스트 레이어. 쇼케이스 위 첫 화면 높이로 겹쳐 놓이고, 첫 화면을 벗어나는 스크롤에 맞춰
// 텍스트는 페이드+살짝 위로, 가독성 오버레이는 페이드만 해서 이미지가 온전히 드러나게 한다.
// 내용(children)은 서버 컴포넌트로 그대로 렌더되고 이 컴포넌트는 움직임만 맡는다
export function HeroIntroLayer({ children }: HeroIntroLayerProps) {
  const layerRef = useRef<HTMLDivElement>(null);
  const overlayRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const reduceMotion = useReducedMotion();

  const { scrollYProgress } = useScroll({ target: layerRef, offset: ["start start", "end start"] });
  const opacity = useTransform(scrollYProgress, FADE_RANGE, [1, 0]);
  const y = useTransform(scrollYProgress, FADE_RANGE, [0, -LIFT_DISTANCE]);
  // 다 사라진 버튼이 보이지 않는 채로 눌리지 않게 한다
  const pointerEvents = useTransform(opacity, (value) => (value < 0.05 ? "none" : "auto"));

  useEffect(() => {
    const overlay = overlayRef.current;
    const content = contentRef.current;
    if (!overlay || !content) return;
    // 움직임 감소 설정이면 위치 이동은 빼고 페이드만 남긴다(위치 변화 없는 opacity는 유지)
    const unbinds = [
      styleEffect(overlay, { opacity }),
      styleEffect(
        content,
        reduceMotion ? { opacity, pointerEvents } : { opacity, y, pointerEvents },
      ),
    ];
    return () => unbinds.forEach((unbind) => unbind());
  }, [reduceMotion, opacity, y, pointerEvents]);

  return (
    <>
      {/* 가독성용 어두운 오버레이. 2열 이미지는 경계가 텍스트 레이어(첫 화면 높이)와 맞지 않아, 레이어 높이로
        자르면 스크롤하자마자 오버레이 아랫변이 이미지를 가로지르는 선으로 보인다 → 히어로 전체(가장 가까운
        relative 조상인 section)를 덮고 텍스트와 같은 구간에서 균일하게 걷힌다 */}
      <div
        ref={overlayRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-black/55"
      />

      <div ref={layerRef} className="absolute inset-x-0 top-0 h-svh text-gf-white">
        <div
          ref={contentRef}
          className="relative flex h-full flex-col items-center justify-center gap-8 px-6 pt-16 pb-12 text-center"
        >
          {children}
        </div>
      </div>
    </>
  );
}
