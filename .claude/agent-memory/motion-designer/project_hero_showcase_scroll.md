---
name: hero-showcase-scroll
description: 홈 히어로 이미지 쇼케이스 결정과 함정 — 열별 무한 세로 마키(위/아래/위), 아래 열 initial -50%로 SSR 위치 고정, 보이는 세트에만 priority, 오버레이는 section 전체, -z-10 stacking 함정
metadata:
  type: project
---

2026-12-21 홈 히어로 쇼케이스(HeroShowcaseColumn / HeroIntroLayer). 같은 날 1열 패럴랙스 → 2열 스크롤 drift → **3열(모바일 2열) 무한 세로 마키**로 확정. 히어로가 100svh로 고정돼 스크롤로는 나머지 장을 볼 수 없어서 사용자가 자동 흐름(왼쪽 위·가운데 아래·오른쪽 위)을 골랐다. 스크롤 연동 drift와 반 장 엇갈림 margin은 폐기.

1. 이음매: 서버가 열마다 6장 세트를 2번 그리고, 세트는 `gap + 같은 값 pb`, 트랙엔 gap 없음 → 트랙 = 정확히 세트 2개(측정 일치). y `0%→-50%`(위) / `-50%→0%`(아래), linear, repeat Infinity. 세트 1개가 프레임보다 길어야 #111 빈틈이 없다(320×568에서 세트 1153px, 1440×900에서 3570px).
2. 아래로 흐르는 열은 `motion.div initial={{ y: "-50%" }}` → SSR에 `transform:translateY(-50%)`가 실려 하이드레이션 때 튀지 않는다. 그래서 첫 화면에 보이는 건 **두 번째 세트**라 priority도 그 세트에 준다(위 열은 첫 세트).
3. 흐름은 useAnimate 컨트롤, `useInView(frame)`로 pause/play(위치 유지). display:none 열(모바일 c)은 IO가 교차 안 해 정지. reduced motion이면 애니메이션을 만들지 않고 initial 위치 정지. Chrome 확장으로는 reduced 실화면 미검증.
4. 속도는 세트 높이/시간이라 화면 폭에 비례한다(40초 기준 390px ≈ 35px/s, 1440px ≈ 89px/s, 1920px ≈ 119px/s). 넓은 화면에서 빠르다는 피드백이 오면 duration을 폭 기반으로 바꾸는 것을 검토.
5. 오버레이를 텍스트 레이어 높이로 두면 이미지 경계와 안 맞아 가로선이 보인다 → section 전체 `absolute inset-0`.
6. 텍스트 레이어 안 오버레이가 `-z-10`이면 루트 stacking으로 내려가 이미지 뒤에 깔리고, 부모에 opacity/transform이 걸리면 순서가 바뀐다 → 음수 z 쓰지 말 것.

**How to apply:** 쇼케이스를 다시 손볼 때 이음매 조건(트랙=세트×2, 세트≥프레임)과 아래 열 priority 위치를 같이 확인한다.

관련: [[marquee-pitfalls]], [[floating-bar-merge-morph]], [[snow-effect]]
