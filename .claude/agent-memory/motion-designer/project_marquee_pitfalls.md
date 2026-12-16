---
name: marquee-pitfalls
description: 무한 마퀴(/layer 후기 TestimonialsMarquee) 결정과 함정 — controls.speed=0이면 다시 안 흐름, reduced motion은 motion-reduce CSS 스왑, 호버 감속 정지
metadata:
  type: project
---

2026-12-15 /layer 후기 섹션을 두 줄 지그재그 마퀴로 바꾸며 확인.

1. `animate()` 컨트롤의 `speed`를 정확히 0으로 두면 motion(JSAnimation)이 holdTime에 시간을 고정해, 이후 speed를 1로 올려도 다시 흐르지 않는다(측정으로 확인). 감속 정지는 MIN_SPEED(0.001)까지만 트윈하고 끝나면 `pause()`, 재개는 `play()` 후 speed 트윈.
   **How to apply:** 재생 속도로 관성 정지/재개를 만들 때 0을 피한다.

2. 마퀴처럼 움직임 감소 시 구조 자체가 다른(복제 없는 정적 그리드) 경우, `useReducedMotion` 분기 렌더 대신 두 구조를 다 그리고 `motion-reduce:hidden` / `hidden motion-reduce:grid`로 바꿔 끼우면 hydration 불일치가 없다. display:none이라 보조기기도 한쪽만 읽는다. JS 애니메이션 시작만 `useReducedMotion`으로 막는다.

3. 이음매: 트랙에 같은 묶음을 짝수(6)번 반복하고 x 0%→-50%. 반 카드 지그재그는 2줄 래퍼의 음수 margin(motion 요소 아님)으로 줬다 — 절반 폭이 (화면폭 + 오프셋)보다 넓어야 오른쪽 끝이 비지 않는다.

4. 검증: 포트 3000에 이미 이 저장소 dev 서버가 떠 있으면 그대로 쓰고 종료하지 않는다(내가 띄운 게 아님). 새 임시 라우트는 첫 요청 404가 날 수 있어 몇 초 뒤 재시도.

5. 호버 정지 감속이 0.4초(약 9px 미끄러짐)면 사용자는 "호버해도 안 멈춘다"고 신고한다 — 정지는 0.15s easeOut(약 2px), 재개 0.4s easeIn으로 확정. Chrome은 포인터가 가만히 있어도 스크롤로 영역을 벗어나면 pointerleave, 돌아오면 스크롤이 끝난 뒤에야 pointerenter를 보낸다 → 화면 밖으로 나가면 호버가 풀렸다가 복귀 직후 잠깐 흐른 뒤 다시 선다(짧은 정지 시간으로 체감 최소화). 들어올 때 enter가 누락되는 경우(hydration 전 진입, blur 후 복귀)는 pointermove로 다시 켠다.
   **How to apply:** 호버 일시정지는 감속을 0.2초 이하로. Playwright MCP 브라우저는 다른 세션과 탭을 공유할 수 있으니(측정 중 URL이 바뀌었음) `page.context().newPage()`로 격리해서 측정하고, 편집 중 Fast Refresh 전체 리로드가 끼면 enter/leave가 같은 ms에 쌍으로 찍히니 안정된 뒤 재측정.

6. 2026-12-15 카드 호버(y -4, 그림자 레이어 opacity, 썸네일 scale 1.03) 추가. 카드는 서버에서 그려 ReactNode로 넘기므로 썸네일은 서버 파일에서 `import * as motion from "motion/react-client"`로 그리고 variants(rest/hover)만 받는다. 클라이언트 모듈의 상수는 서버에서 값으로 import할 수 없어(클라이언트 참조가 됨) 키 이름을 주석으로 맞췄다. 클라이언트 카드 래퍼의 whileHover가 RSC 경계를 넘어 정상 전파됨을 측정으로 확인. 마퀴 컨테이너가 overflow-hidden이라 떠오름·그림자가 잘리지 않게 `-my-4 py-4`로 여유를 줬다. 카드·칩 단위 stagger는 카드가 가장자리에서 계속 들어오므로 넣지 않았다.

7. 2026-12-16 모바일 터치 홀드 정지 추가: hover 분기는 터치를 계속 제외하고, pointerdown(touch)로 같은 hovered를 켜고 pointerup/cancel(touch만)로 끈다. 굳음 방지로 window pointerup/pointercancel(touch만)을 blur 해제 effect에 함께 둔다. 마우스 up은 영역 위에 남아 있을 수 있어 풀면 안 된다. 터치 후 호환 mouse 이벤트는 pointer 이벤트가 아니라 hover 분기를 다시 켜지 않는다.
   **How to apply:** Chrome 확장으로는 실제 터치·스크롤 cancel을 못 만든다 → 합성 PointerEvent(pointerType "touch")로 트랙 transform 이동량을 샘플링하고, 실제 스크롤 cancel은 실기기 확인 항목으로 보고.

관련: [[highlight-mark-inview]], [[inline-text-rolling-pitfalls]], [[quote-floating-cta-motion]]
