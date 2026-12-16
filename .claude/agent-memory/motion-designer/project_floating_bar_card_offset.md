---
name: floating-bar-card-offset
description: /layer 하단 오픈특가 플로팅 바와 상담 카드 오프셋을 맞물리게 한 결정 — 스크롤 게이팅, 방향별 y transition, Button transform 충돌, resize_window 무효
metadata:
  type: project
---

2026-12-15 LayerFloatingCta / QuoteFloatingButton bottomOffset 모션.

1. 바는 첫 화면에서 띄우지 않고 scrollY 120px를 처음 넘을 때 등장(이후 위로 가도 유지). 카드 오프셋도 같은 상태에서 파생되므로 첫 마운트 점프 문제가 대부분 사라진다. 스크롤 복원 시엔 카드 initial y를 `-offset + 16`으로 둔다.
   **Why:** 페이지 로딩 연출과 겹치지 않게 + 카드가 y=16에서 -76으로 튀는 것 방지.
2. 카드 y는 오프셋이 한 번 바뀐 뒤 0으로 갈 때만 PANEL_EXIT(easeIn 0.2), 그 외 PANEL_ENTER. 렌더 중 prev props 비교 패턴으로 판단(첫 등장이 easeIn이 되는 함정 방지).
3. ui/Button에는 `active:translate-y-px`(CSS transform)가 있어 motion transform을 직접 걸면 충돌 → motion.div 래퍼에 whileHover/whileTap.
4. 검증 함정: Chrome 확장 `resize_window`가 이 환경에서 innerWidth를 바꾸지 못했다(1295 유지). 모바일 배치는 계산으로만 확인됨.

5. 2026-12-16: 숨김 구간을 `HIDE_ZONE_IDS`(마감 CTA 바 + 고객 후기 섹션)로 일반화, IO는 Set 누적. 후기 섹션 id 상수는 서버·클라 공용이라 `"use client"`가 아닌 layerContent.ts에 둠. 바 폭은 max-w-2xl(672px, 내용 480px로 여유).
   **Why:** 바가 후기 카드를 가린다는 요청. 360px 폭에서는 바 내용(304px)이 넘침 — 폭 변경과 무관한 기존 문제로 미해결.

관련: [[quote-floating-cta-motion]]
