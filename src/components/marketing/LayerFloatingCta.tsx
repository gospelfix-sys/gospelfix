"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import {
  animate,
  AnimatePresence,
  motion,
  motionValue,
  styleEffect,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
} from "motion/react";
import { QuoteChatModal } from "@/components/quote/chat/QuoteChatModal";
import { QuoteFloatingButton } from "@/components/marketing/QuoteFloatingButton";
import {
  LAYER_OPEN_SPECIAL_ID,
  OPEN_SPECIAL_BORDER_WIDTH,
  OPEN_SPECIAL_CONTENT_OPACITY_VAR,
  OPEN_SPECIAL_GLASS_CLASS,
  OpenSpecialBanner,
  useOpenSpecialMergeEnabled,
} from "@/components/marketing/OpenSpecialBanner";
import { LAYER_TESTIMONIALS_ID } from "@/components/marketing/layerContent";
import {
  CROSSFADE_TRANSITION,
  PANEL_ENTER_TRANSITION,
  PANEL_EXIT_TRANSITION,
} from "@/components/ui/motionPresets";
import { COOKIE_BANNER_HIDDEN_PATHS, useCookieConsent } from "@/hooks/useCookieConsent";
import { cn } from "@/lib/utils";

// 플로팅 바 높이(h-16 = 64px) + 바와 상담 카드 사이 간격 12px.
// 플로팅 바가 보이는 동안 QuoteFloatingButton이 바에 가리지 않도록 이만큼 위로 올린다.
const FLOATING_BAR_CARD_OFFSET = 76;

// 우하단 챗봇 상담 카드(인물 이미지 + 상담신청 알약)를 숨긴다. 다시 노출하려면 true로 바꾼다.
const SHOW_CONSULT_CARD = false;

// 첫 화면 로딩 연출과 겹치지 않도록 이만큼 스크롤한 뒤에 바를 처음 띄운다
const FLOATING_BAR_REVEAL_SCROLL_Y = 120;

// 바는 아래에서 짧게 올라오며 나타나고, 들어온 방향(아래)으로 더 빠르게 빠진다.
// 상담 카드의 오프셋 이동도 같은 PANEL 프리셋을 써서 두 요소가 한 덩어리처럼 움직인다.
const BAR_SLIDE_Y = 24;

// 이 요소들 중 하나라도 화면에 보이면 플로팅 바를 숨긴다.
// 합쳐지는 연출을 쓸 때는 마감 CTA 바를 숨김 대상이 아니라 합쳐질 목표로 다룬다
const HIDE_ZONE_IDS = [LAYER_OPEN_SPECIAL_ID, LAYER_TESTIMONIALS_ID];
const MERGE_HIDE_ZONE_IDS = [LAYER_TESTIMONIALS_ID];

// 마감 CTA 큰 바와 합쳐지는 단계. 시간이 아니라 스크롤 위치로만 정해진다.
// idle: 큰 바가 아직 화면 아래 / morphing: 큰 바가 올라오는 만큼 플로팅 바가 그 크기로 자람 /
// landed: 큰 바가 플로팅 바 자리에 닿아 플로팅 바가 빠지고 큰 바만 남음
type MergePhase = "idle" | "morphing" | "landed";

function lerp(from: number, to: number, t: number) {
  return from + (to - from) * t;
}

// 껍데기의 주황 테두리 + 그림자를 화면상 크기로 유지하는 box-shadow.
// CSS border는 크롬이 두께를 기기 픽셀 단위로 내림해서, 스케일로 나눈 값을 넣으면 1.5px → 1px → 0.5px로
// 계단처럼 얇아진다(측정). inset 그림자 오프셋은 내림되지 않으므로 8방향 inset 그림자로 테두리를 그리고
// 축별 스케일로 나눠 비균일 스케일에서도 큰 바의 1.5px border와 같은 두께로 보이게 한다.
// 바깥 그림자(shadow-xl과 같은 값)도 함께 되돌려 큰 바와 교대할 때 그림자가 튀지 않게 한다
function shellShadowAt(scaleX: number, scaleY: number) {
  const width = OPEN_SPECIAL_BORDER_WIDTH;
  const diagonal = width * Math.SQRT1_2;
  const ring = [
    [width, 0],
    [-width, 0],
    [0, width],
    [0, -width],
    [diagonal, diagonal],
    [diagonal, -diagonal],
    [-diagonal, diagonal],
    [-diagonal, -diagonal],
  ].map(([x, y]) => `inset ${x / scaleX}px ${y / scaleY}px 0 0 var(--gf-orange)`);
  // 흐림 반경은 축을 나눌 수 없어 두 스케일의 기하평균으로 근사한다
  const blurScale = Math.sqrt(scaleX * scaleY);
  const outer = [
    `0 ${20 / scaleY}px ${25 / blurScale}px ${-5 / blurScale}px rgb(0 0 0 / 0.1)`,
    `0 ${8 / scaleY}px ${10 / blurScale}px ${-6 / blurScale}px rgb(0 0 0 / 0.1)`,
  ];
  return [...ring, ...outer].join(", ");
}

// 바 형태 껍데기(shell)와 내용(content), 큰 바의 opacity·내용 opacity. 스크롤마다 바뀌는 값이라
// React state 대신 motion value로 두고 styleEffect로 요소에 그린다(인라인 style= 없이)
function createMorphValues() {
  return {
    shellX: motionValue(0),
    shellY: motionValue(0),
    shellScaleX: motionValue(1),
    shellScaleY: motionValue(1),
    shellRadius: motionValue("9999px"),
    shellShadow: motionValue(shellShadowAt(1, 1)),
    shellOpacity: motionValue(1),
    contentX: motionValue(0),
    contentY: motionValue(0),
    contentScale: motionValue(1),
    contentOpacity: motionValue(1),
    targetOpacity: motionValue(1),
    targetContentOpacity: motionValue(1),
    targetPointerEvents: motionValue("auto"),
  };
}

// /layer 하단 플로팅 영역. 오픈특가 바와 상담 카드, 챗봇 모달 상태를 함께 관리한다
export function LayerFloatingCta() {
  const [chatOpen, setChatOpen] = useState(false);
  // 숨김 구간(고객 후기 섹션은 후기 카드를 가림, 합치기를 안 쓸 때는 마감 CTA 바도 중복 노출)이
  // 보이는 동안 플로팅 바를 숨긴다. 감시 대상 요소가 없으면 숨길 이유가 없어 항상 표시
  const [hideZoneInView, setHideZoneInView] = useState(false);
  // 한 번 스크롤해 바가 나타난 뒤에는 위로 돌아가도 다시 숨기지 않는다(깜빡임 방지)
  const [hasScrolled, setHasScrolled] = useState(false);
  const [mergePhase, setMergePhase] = useState<MergePhase>("idle");
  const mergePhaseRef = useRef<MergePhase>("idle");
  const [morph] = useState(createMorphValues);
  const anchorRef = useRef<HTMLDivElement>(null);
  // 플로팅 바 전체(눈 쌓임 표면 루트, inert 대상)
  const barRef = useRef<HTMLDivElement>(null);
  const shellRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const consentStatus = useCookieConsent();
  const pathname = usePathname();
  const shouldReduceMotion = useReducedMotion();
  // md 이상 + 움직임 감소 아님일 때만 합친다. 그 외에는 마감 CTA에서도 기존 슬라이드 퇴장
  const mergeEnabled = useOpenSpecialMergeEnabled();
  const { scrollY } = useScroll();
  // 배너가 숨겨진 경로에서는 배너 높이만큼 띄울 필요가 없다 (QuoteFloatingButton과 같은 기준)
  const cookieBannerShown =
    consentStatus === null && !COOKIE_BANNER_HIDDEN_PATHS.includes(pathname);
  const barVisible = hasScrolled && !hideZoneInView;
  const mergeActive = mergeEnabled && barVisible;
  // 합치기 중(morphing·landed)에는 바가 하단 자리를 떠났으므로 상담 카드도 제자리로 내린다
  const barResting = barVisible && (!mergeActive || mergePhase === "idle");

  // 스크롤 위치에서 합치기 진행도를 계산해 껍데기·내용 transform을 맞춘다.
  // 목표(큰 바)는 스크롤로 계속 움직이므로 진입 순간 한 번 재서 트윈하지 않고 매 스크롤 프레임 다시 잰다
  const updateMorph = useCallback(() => {
    const anchor = anchorRef.current;
    const bar = barRef.current;
    const target = document.getElementById(LAYER_OPEN_SPECIAL_ID);
    let raw = 0;

    if (mergeActive && anchor && bar && target) {
      const viewportHeight = window.innerHeight;
      // 플로팅 바 자리: 고정 래퍼는 transform이 없어 위치 기준으로 쓰고, 크기는 transform 영향이 없는 offset 값
      const anchorRect = anchor.getBoundingClientRect();
      const fromWidth = bar.offsetWidth;
      const fromHeight = bar.offsetHeight;
      const fromLeft = anchorRect.left + (anchorRect.width - fromWidth) / 2;
      const fromBottom = anchorRect.bottom;
      const fromTop = fromBottom - fromHeight;
      // 큰 바 래퍼(transform 없음)의 실제 위치
      const to = target.getBoundingClientRect();

      // 진행도 0: 큰 바 윗변이 화면 아래 끝에 닿음 / 1: 큰 바 아랫변이 플로팅 바 아랫변까지 올라옴.
      // 큰 바가 플로팅 바 자리에서 멈춰 보이는 순간에 정확히 겹치도록 끝점을 잡았다
      const travel = viewportHeight - (fromBottom - to.height);
      raw = travel > 0 ? (viewportHeight - to.top) / travel : 1;
      const progress = Math.min(Math.max(raw, 0), 1);

      // 닿기 전에는 "닿을 자리"(아랫변 = 플로팅 바 아랫변)를 목표로 해 아래로 꺼지지 않고 위로만 자란다.
      // 닿은 뒤에는 실제 위치를 따라가 크로스페이드 동안 두 바가 어긋나지 않는다(진행도 1에서 두 값이 같아 연속)
      const toBottom = raw >= 1 ? to.bottom : fromBottom;
      const left = lerp(fromLeft, to.left, progress);
      const width = lerp(fromWidth, to.width, progress);
      const height = lerp(fromHeight, to.height, progress);
      const top = lerp(fromTop, toBottom - to.height, progress);
      const scaleX = width / fromWidth;
      const scaleY = height / fromHeight;

      // 껍데기: 왼쪽 위 기준으로 이동·비균일 스케일. 알약 모양이 늘어나 찌그러지지 않도록
      // 화면상 반지름(높이/2)을 각 축 스케일로 나눠 되돌린다
      morph.shellX.set(left - fromLeft);
      morph.shellY.set(top - fromTop);
      morph.shellScaleX.set(scaleX);
      morph.shellScaleY.set(scaleY);
      morph.shellRadius.set(`${height / 2 / scaleX}px / ${height / 2 / scaleY}px`);
      // 테두리·그림자도 같은 방식으로 보정해 커지는 동안 화면상 두께를 유지한다
      morph.shellShadow.set(shellShadowAt(scaleX, scaleY));
      // 내용: 글자가 찌그러지지 않게 균일 스케일만 쓰고 껍데기 중앙을 따라간다.
      // 큰 바 안에 들어가는 쪽 비율(가로·세로 중 작은 쪽)까지만 키운다
      morph.contentX.set(left + width / 2 - (fromLeft + fromWidth / 2));
      morph.contentY.set(top + height / 2 - (fromTop + fromHeight / 2));
      morph.contentScale.set(
        lerp(1, Math.min(to.width / fromWidth, to.height / fromHeight), progress),
      );
    } else {
      morph.shellX.set(0);
      morph.shellY.set(0);
      morph.shellScaleX.set(1);
      morph.shellScaleY.set(1);
      morph.shellRadius.set("9999px");
      morph.shellShadow.set(shellShadowAt(1, 1));
      morph.contentX.set(0);
      morph.contentY.set(0);
      morph.contentScale.set(1);
    }

    // 단계가 바뀌는 순간에만 setState한다(매 스크롤 프레임 리렌더 방지)
    const nextPhase: MergePhase = raw <= 0 ? "idle" : raw >= 1 ? "landed" : "morphing";
    if (nextPhase !== mergePhaseRef.current) {
      mergePhaseRef.current = nextPhase;
      setMergePhase(nextPhase);
    }
  }, [mergeActive, morph]);

  // 매 프레임 setState하지 않도록 임계값을 처음 넘는 순간에만 상태를 바꾼다
  useMotionValueEvent(scrollY, "change", (latest) => {
    if (!hasScrolled && latest > FLOATING_BAR_REVEAL_SCROLL_Y) setHasScrolled(true);
    if (mergeActive) updateMorph();
  });

  useEffect(() => {
    // 새로고침 등으로 이미 스크롤된 위치에서 시작하면 바로 표시한다
    if (window.scrollY > FLOATING_BAR_REVEAL_SCROLL_Y) setHasScrolled(true);

    const targets = (mergeEnabled ? MERGE_HIDE_ZONE_IDS : HIDE_ZONE_IDS)
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => el !== null);
    if (targets.length === 0) return;

    // 콜백에는 이번에 교차 상태가 바뀐 entry만 넘어오므로, 보이는 대상을 Set에 누적해 두고
    // 하나라도 남아 있으면 숨긴다. 한 대상이 빠져도 다른 대상이 보이는 중이면 계속 숨김 상태다.
    // rootMargin은 두지 않는다: 후기 섹션 위쪽은 pt-20 여백이라 첫 겹침 지점이 바 뒤에 가려진 구간이고,
    // 바로 다음 섹션(가격표)이 길어 경계에서 바가 잠깐 떴다 숨는 틈도 없다.
    // 경계에서 앞뒤로 스크롤해도 AnimatePresence가 현재 값에서 이어 받아 튀지 않는다
    const visibleTargets = new Set<Element>();
    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) visibleTargets.add(entry.target);
        else visibleTargets.delete(entry.target);
      }
      setHideZoneInView(visibleTargets.size > 0);
    });
    targets.forEach((target) => observer.observe(target));
    return () => observer.disconnect();
  }, [mergeEnabled]);

  // 큰 바 래퍼의 opacity·클릭 가능 여부를 합치기 단계에 맞춰 그린다
  useEffect(() => {
    const target = document.getElementById(LAYER_OPEN_SPECIAL_ID);
    if (!target) return;
    const unbind = styleEffect(target, {
      opacity: morph.targetOpacity,
      pointerEvents: morph.targetPointerEvents,
      [OPEN_SPECIAL_CONTENT_OPACITY_VAR]: morph.targetContentOpacity,
    });
    return () => {
      morph.targetOpacity.set(1);
      morph.targetContentOpacity.set(1);
      morph.targetPointerEvents.set("auto");
      unbind();
    };
  }, [morph]);

  // 바가 (다시) 마운트될 때마다 새 요소에 값을 연결하고 현재 스크롤 위치로 맞춘다
  useEffect(() => {
    const shell = shellRef.current;
    const content = contentRef.current;
    if (!barVisible || !shell || !content) return;
    const unbinds = [
      styleEffect(shell, {
        x: morph.shellX,
        y: morph.shellY,
        scaleX: morph.shellScaleX,
        scaleY: morph.shellScaleY,
        borderRadius: morph.shellRadius,
        boxShadow: morph.shellShadow,
        opacity: morph.shellOpacity,
      }),
      styleEffect(content, {
        x: morph.contentX,
        y: morph.contentY,
        scale: morph.contentScale,
        opacity: morph.contentOpacity,
      }),
    ];
    return () => unbinds.forEach((unbind) => unbind());
  }, [barVisible, morph]);

  useEffect(() => {
    updateMorph();
    window.addEventListener("resize", updateMorph);
    return () => window.removeEventListener("resize", updateMorph);
  }, [updateMorph, barVisible]);

  // 큰 바가 제자리에 닿은 순간에만 짧게 교대한다. 이 구간에서는 껍데기가 큰 바와 정확히 겹쳐 있고
  // 두 바의 글래스 면·테두리·그림자가 같으므로, 면은 그 자리에서 즉시 바꾸고(반투명 글래스가 두 겹으로
  // 겹쳐 진해지는 순간이 없다) 글자 등 내용만 플로팅 → 큰 바로 크로스페이드한다.
  // 되돌아갈 때도 겹쳐 있는 그 순간 면을 즉시 플로팅 껍데기로 바꾸고 큰 바를 숨긴 뒤 내용만 페이드인한다
  // (페이드를 기다리면 껍데기가 스크롤로 먼저 떨어져 큰 바가 잔상으로 남는다)
  useEffect(() => {
    if (!mergeActive) {
      morph.shellOpacity.set(1);
      morph.contentOpacity.set(1);
      morph.targetOpacity.set(1);
      morph.targetContentOpacity.set(1);
      morph.targetPointerEvents.set("auto");
      return;
    }
    if (mergePhase === "landed") {
      morph.shellOpacity.set(0);
      morph.targetOpacity.set(1);
      morph.targetPointerEvents.set("auto");
      // 단계 전환으로 이전 페이드가 끊겨도 현재 값에서 이어 간다
      const controls = [
        animate(morph.contentOpacity, 0, CROSSFADE_TRANSITION),
        animate(morph.targetContentOpacity, 1, CROSSFADE_TRANSITION),
      ];
      return () => controls.forEach((control) => control.stop());
    }
    morph.shellOpacity.set(1);
    morph.targetOpacity.set(0);
    // 큰 바가 숨은 동안 내용을 0으로 맞춰 두어 다음 착지 때 내용이 0부터 페이드인한다
    morph.targetContentOpacity.set(0);
    morph.targetPointerEvents.set("none");
    if (morph.contentOpacity.get() >= 1) return;
    const controls = animate(morph.contentOpacity, 1, CROSSFADE_TRANSITION);
    return () => controls.stop();
  }, [mergeActive, mergePhase, morph]);

  // 큰 바와 합쳐진 뒤에는 보이지 않는 플로팅 바 버튼에 키보드 포커스가 가지 않게 한다
  const barLanded = mergeActive && mergePhase === "landed";
  useEffect(() => {
    if (barRef.current) barRef.current.inert = barLanded;
  }, [barLanded, barVisible]);

  const slideY = shouldReduceMotion ? 0 : BAR_SLIDE_Y;

  return (
    <>
      {/* 위치용 flex 래퍼는 항상 두고(transform 충돌 방지) 안쪽 바만 등장·퇴장시킨다.
        transform은 요소마다 나눈다: 슬라이드(motion.div) / 합치기 껍데기(shell) / 합치기 내용(content) */}
      <div
        ref={anchorRef}
        className={cn(
          "pointer-events-none fixed inset-x-0 z-30 flex justify-center px-4",
          cookieBannerShown ? "bottom-36" : "bottom-4",
        )}
      >
        <AnimatePresence>
          {barVisible && (
            <motion.div
              key="floating-open-special"
              initial={{ opacity: 0, y: slideY }}
              animate={{ opacity: 1, y: 0, transition: PANEL_ENTER_TRANSITION }}
              exit={{ opacity: 0, y: slideY, transition: PANEL_EXIT_TRANSITION }}
              className="pointer-events-auto w-full max-w-2xl"
            >
              {/* data-snow-surface/-shape: 눈 더미는 합치기 중 커지는 배경(shell)의 윗면을 따라간다(SnowEffect) */}
              <div
                ref={barRef}
                data-snow-surface
                className={cn("relative", barLanded && "pointer-events-none")}
              >
                {/* 글래스 알약 배경만 따로 둬서 비균일 스케일로 큰 바 크기까지 늘린다(큰 바와 같은 면).
                  backdrop-filter는 transform이 걸린 요소 자신에서는 정상 동작하고, 조상 opacity가 1 미만인
                  등장·퇴장 순간에만 블러가 빠진다(그때는 바 전체가 옅어지는 중이라 눈에 띄지 않음).
                  테두리·그림자는 border·shadow 클래스 대신 shellShadowAt()의 box-shadow로 그린다 */}
                <div
                  ref={shellRef}
                  data-snow-shape
                  aria-hidden="true"
                  className={cn(
                    "absolute inset-0 origin-top-left rounded-full",
                    OPEN_SPECIAL_GLASS_CLASS,
                  )}
                />
                <div ref={contentRef} className="relative">
                  <OpenSpecialBanner variant="floating" onChatOpen={() => setChatOpen(true)} />
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {SHOW_CONSULT_CARD && (
        <QuoteFloatingButton bottomOffset={barResting ? FLOATING_BAR_CARD_OFFSET : 0} />
      )}

      <QuoteChatModal open={chatOpen} onOpenChange={setChatOpen} />
    </>
  );
}
