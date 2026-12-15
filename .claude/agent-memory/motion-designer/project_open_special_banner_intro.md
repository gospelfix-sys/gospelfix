---
name: open-special-banner-intro
description: /layer 오픈특가 배너 숫자 롤링·화살표 강조 1회 연출 결정 — 재생 기준(플로팅=페이지 세션 첫 노출, 섹션=뷰포트 1회), MotionConfig로 reduced motion, IO 영향 없음
metadata:
  type: project
---

2026-12-15 OpenSpecialBanner 보강에서 정한 기준.

1. 재생 기준: 플로팅 바는 AnimatePresence로 여러 번 재마운트되므로 모듈 변수 플래그로 "새로고침 전까지 첫 노출 1회"만 재생(재마운트 땐 `initial={false}`로 최종 상태). 섹션 배너는 `whileInView` once. 루트 라벨 하나로 숫자 띠·화살표 자식에 variants 전파.
   **Why:** 스크롤 방향 따라 바가 들락날락할 때마다 숫자가 구르면 산만하다.
2. reduced motion은 useReducedMotion 분기 대신 배너 안 `MotionConfig reducedMotion="user"`. variants가 서버/클라이언트 동일해 SSR되는 섹션 배너의 hydration 불일치가 없다([[inline-text-rolling-pitfalls]] 2번 회피).
3. `#layer-open-special` 래퍼는 그대로 두고 안쪽 배너만 transform → 래퍼 높이·IO 판정 불변(측정 144px 동일). 플로팅 퇴장(0.2s)과 섹션 페이드인(0.3s)이 자연스럽게 교대된다.
4. 사용자가 다른 에이전트와 같은 Chrome을 쓰므로 새 탭에서만 검증하고 닫는다.

관련: [[floating-bar-card-offset]], [[highlight-mark-inview]]
