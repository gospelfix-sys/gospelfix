---
name: highlight-mark-inview
description: 형광펜 강조(ui/HighlightMark) 결정과 함정 — scaleX 0 요소에 whileInView를 걸면 면적 0이라 IO가 트리거하지 않음, /layer엔 MotionConfig 없음
metadata:
  type: project
---

2026-12-07 /layer 약속 카드 "선착순 10곳 한정" 형광펜 강조 작업에서 확인.

1. `initial={{ scaleX: 0 }}` 요소 자체에 `whileInView`를 걸면 IntersectionObserver가 변형된(면적 0) 박스를 재서 영영 트리거되지 않는다. 변형 없는 부모(motion.mark)에 `whileInView`를 걸고 자식은 variants로 전파받는다.
   **How to apply:** scale 0/clip으로 시작하는 reveal은 항상 바깥 래퍼가 뷰포트 트리거를 맡는다.

2. `/layer`(공식홈페이지)는 LayerShell을 쓰지 않아 ReducedMotionConfig가 없다. 그래서 HighlightMark는 자체적으로 `MotionConfig reducedMotion="user"`로 감쌌다(reduce면 띠가 즉시 칠해짐, hydration 경고 없음 확인).

3. 검증 함정: html에 `scroll-behavior: smooth`가 있어 `scrollIntoView` 직후 샘플링하면 스크롤이 끝나기 전이라 "안 움직이는 것"처럼 보인다. `scrollTo({ behavior: "instant" })`로 측정한다.

4. 2026-12-07 가격표 caption(PricingSection)에도 같은 강조를 적용했다. 데이터에 선택 필드(`highlight`/`captionHighlight`) + 공용 `HighlightedText`로 구간만 감싸는 방식으로 통일했다. 가격표는 탭 전환 때 caption이 다시 마운트되므로 "구축" 탭으로 돌아올 때마다 띠가 다시 칠해진다. 내용이 바뀌어 새로 보이는 것이니 의도된 동작으로 두었다.

관련: [[reelsfactory-motion]], [[home-layer-motion]], [[inline-text-rolling-pitfalls]]
