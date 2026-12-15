---
name: pricing-discount-reveal
description: 가격표 할인가 reveal 결정 — Swiper 가로 슬라이드에서도 기본 viewport로 whileInView 동작, 모바일 폭 검증은 같은 출처 390px iframe으로
metadata:
  type: project
---

2026-12-15 가격표 구축 탭 할인가(정가 취소선 그리기 → 칩 → 현재가) reveal 작업에서 확인.

1. 모바일 Swiper(`pricing-swiper`) 안 카드에 `whileInView`를 기본 viewport(root 미지정)로 걸어도 정상 동작한다. IO가 조상의 overflow 클리핑을 반영하므로, 옆으로 살짝 보이는(peek) 카드는 `amount: 0.6`을 못 넘어 대기하다가 "다음 플랜"으로 밀려 들어올 때 재생된다. root를 Swiper 컨테이너로 바꿀 필요 없음.
   **How to apply:** 가로 캐러셀 안 reveal도 기본 viewport + 적당한 amount로 충분하다. peek 영역에 보이는 내용이 숨겨지지 않는지만 확인.

2. 모바일 폭 검증: `resize_window`가 안 먹을 때([[floating-bar-card-offset]]) 같은 출처 `<iframe src="/layer" width=390>`를 페이지에 붙이고 `contentWindow`에서 rAF 샘플링하면 실제 모바일 레이아웃(md:hidden 슬라이더)을 측정할 수 있다.

3. `/layer`는 다른 에이전트가 같은 dev 서버에서 파일을 고치는 중이면 무관한 컴파일 에러 오버레이가 뜰 수 있다. 잠시 기다렸다 다시 불러오면 된다(남의 파일을 고치지 않는다).

관련: [[highlight-mark-inview]], [[marquee-pitfalls]]
