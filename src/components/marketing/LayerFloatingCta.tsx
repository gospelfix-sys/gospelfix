"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import {
  AnimatePresence,
  motion,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
} from "motion/react";
import { QuoteChatModal } from "@/components/quote/chat/QuoteChatModal";
import { QuoteFloatingButton } from "@/components/marketing/QuoteFloatingButton";
import { LAYER_OPEN_SPECIAL_ID, OpenSpecialBanner } from "@/components/marketing/OpenSpecialBanner";
import { PANEL_ENTER_TRANSITION, PANEL_EXIT_TRANSITION } from "@/components/ui/motionPresets";
import { COOKIE_BANNER_HIDDEN_PATHS, useCookieConsent } from "@/hooks/useCookieConsent";
import { cn } from "@/lib/utils";

// 플로팅 바 높이(h-16 = 64px) + 바와 상담 카드 사이 간격 12px.
// 플로팅 바가 보이는 동안 QuoteFloatingButton이 바에 가리지 않도록 이만큼 위로 올린다.
const FLOATING_BAR_CARD_OFFSET = 76;

// 첫 화면 로딩 연출과 겹치지 않도록 이만큼 스크롤한 뒤에 바를 처음 띄운다
const FLOATING_BAR_REVEAL_SCROLL_Y = 120;

// 바는 아래에서 짧게 올라오며 나타나고, 들어온 방향(아래)으로 더 빠르게 빠진다.
// 상담 카드의 오프셋 이동도 같은 PANEL 프리셋을 써서 두 요소가 한 덩어리처럼 움직인다.
const BAR_SLIDE_Y = 24;

// /layer 하단 플로팅 영역. 오픈특가 바와 상담 카드, 챗봇 모달 상태를 함께 관리한다
export function LayerFloatingCta() {
  const [chatOpen, setChatOpen] = useState(false);
  // 마감 CTA의 주황 바가 화면에 보이면 중복이라 플로팅 바를 숨긴다. 요소가 없으면 항상 표시
  const [closingBarInView, setClosingBarInView] = useState(false);
  // 한 번 스크롤해 바가 나타난 뒤에는 위로 돌아가도 다시 숨기지 않는다(깜빡임 방지)
  const [hasScrolled, setHasScrolled] = useState(false);
  const consentStatus = useCookieConsent();
  const pathname = usePathname();
  const shouldReduceMotion = useReducedMotion();
  const { scrollY } = useScroll();
  // 배너가 숨겨진 경로에서는 배너 높이만큼 띄울 필요가 없다 (QuoteFloatingButton과 같은 기준)
  const cookieBannerShown =
    consentStatus === null && !COOKIE_BANNER_HIDDEN_PATHS.includes(pathname);
  const barVisible = hasScrolled && !closingBarInView;

  // 매 프레임 setState하지 않도록 임계값을 처음 넘는 순간에만 상태를 바꾼다
  useMotionValueEvent(scrollY, "change", (latest) => {
    if (!hasScrolled && latest > FLOATING_BAR_REVEAL_SCROLL_Y) setHasScrolled(true);
  });

  useEffect(() => {
    // 새로고침 등으로 이미 스크롤된 위치에서 시작하면 바로 표시한다
    if (window.scrollY > FLOATING_BAR_REVEAL_SCROLL_Y) setHasScrolled(true);

    const target = document.getElementById(LAYER_OPEN_SPECIAL_ID);
    if (!target) return;

    const observer = new IntersectionObserver(([entry]) => {
      setClosingBarInView(entry.isIntersecting);
    });
    observer.observe(target);
    return () => observer.disconnect();
  }, []);

  const slideY = shouldReduceMotion ? 0 : BAR_SLIDE_Y;

  return (
    <>
      {/* 위치용 flex 래퍼는 항상 두고(transform 충돌 방지) 안쪽 바만 등장·퇴장시킨다 */}
      <div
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
              className="pointer-events-auto w-full max-w-5xl"
            >
              <OpenSpecialBanner variant="floating" onChatOpen={() => setChatOpen(true)} />
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <QuoteFloatingButton bottomOffset={barVisible ? FLOATING_BAR_CARD_OFFSET : 0} />

      <QuoteChatModal open={chatOpen} onOpenChange={setChatOpen} />
    </>
  );
}
