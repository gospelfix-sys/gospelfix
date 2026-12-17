"use client";

import { useState } from "react";
import { QuoteChatModal } from "@/components/quote/chat/QuoteChatModal";
import { LAYER_OPEN_SPECIAL } from "@/components/marketing/layerContent";
import {
  LAYER_OPEN_SPECIAL_ID,
  OpenSpecialBanner,
} from "@/components/marketing/OpenSpecialBanner";

// 마지막 전환 섹션. 서버 페이지에서 모달 상태를 들 수 없어 이 컴포넌트가 직접 챗봇을 연다
export function LayerClosingCta() {
  const [chatOpen, setChatOpen] = useState(false);

  return (
    <section className="overflow-hidden border-t border-gf-border bg-gf-orange-bg px-6 pt-20">
      <div className="mx-auto flex max-w-5xl flex-col items-center gap-10 text-center">
        <h2 className="text-xl leading-snug font-black tracking-tight text-gf-black sm:text-3xl">
          신규 서비스 런칭 및 대표 포트폴리오 확보를 위해,
          <br />
          선착순 {LAYER_OPEN_SPECIAL.total}분께만 최저시급 수준의 10만 원 정찰제로 제작해 드립니다.
        </h2>

        {/* 플로팅 바(LayerFloatingCta)가 이 영역을 id로 찾아 노출 감시·합쳐지는 연출의 목표로 쓴다.
          합쳐지는 동안 래퍼의 opacity를 플로팅 바가 맡으므로 래퍼에는 다른 모션을 걸지 않는다 */}
        <div id={LAYER_OPEN_SPECIAL_ID} className="w-full">
          <OpenSpecialBanner mergeTarget onChatOpen={() => setChatOpen(true)} />
        </div>
      </div>

      {/* 거대 워드마크 — 장식용이라 스크린리더에서 제외하고, 높이를 글자보다 낮게 고정해 아래쪽을
          섹션 끝에서 잘라낸다. 글자 크기를 vw로 잡아 뷰포트 폭에 비례해 가로를 채운다.
          섹션의 좌우 여백(px-6)을 -mx-6으로 상쇄해 화면 폭 전체를 쓴다.
          data-snow-glyphs: 박스 윗변이 아니라 글자 윗 윤곽(보이는 부분만)에 눈이 쌓인다(SnowEffect) */}
      <div
        aria-hidden="true"
        data-snow-glyphs
        className="-mx-6 mt-20 h-[10vw] select-none overflow-hidden whitespace-nowrap text-center font-kr text-[19vw] leading-[0.75] tracking-[-0.04em]"
      >
        <span className="font-black text-gf-black">GOSPEL</span>
        <span className="font-light text-gf-orange">FIX</span>
      </div>

      <QuoteChatModal open={chatOpen} onOpenChange={setChatOpen} />
    </section>
  );
}
