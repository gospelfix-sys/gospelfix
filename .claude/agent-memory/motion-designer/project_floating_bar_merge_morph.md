---
name: floating-bar-merge-morph
description: /layer 오픈특가 플로팅 바 → 마감 CTA 큰 바 합치기(스크롤 연동 모핑) 결정과 함정 — styleEffect로 style= 없이 매 프레임 값, 닿을 자리 목표, 교대 순서
metadata:
  type: project
---

2026-12-16 LayerFloatingCta 합치기 연출에서 정한 것.

1. 스크롤 매 프레임 값은 `styleEffect(el, { x: mv, ... })`(motion/react에서 export됨)로 일반 div에 연결 → 인라인 style= 금지 규칙을 지키면서 setState 없이 갱신. AnimatePresence로 재마운트되는 요소는 effect를 barVisible에 걸어 다시 연결.
2. 목표를 "큰 바의 현재 위치"로 보간하면 진입 초반 큰 바가 화면 아래에 있어 플로팅 바가 아래로 꺼졌다 올라온다. 닿기 전에는 "닿을 자리"(큰 바 아랫변 = 플로팅 바 아랫변)를 목표로, 닿은 뒤에는 실제 위치를 따라가게 해 연속·단조 증가.
3. 껍데기는 비균일 scale + borderRadius `${r/sx}px / ${r/sy}px`로 알약 보정, 내용은 균일 scale(min 비율)만 → 글자 찌그러짐 없음.
4. 교대 순서: 착지 = 큰 바를 아래에 불투명하게 깐 뒤 위 플로팅만 페이드(주황이 옅어지는 깜빡임 없음). 되돌아갈 때 페이드를 기다리면 껍데기가 스크롤로 먼저 떨어져 큰 바 잔상이 남음(측정으로 확인) → 껍데기 즉시 불투명 + 큰 바 즉시 숨김 + 내용만 페이드인. 단계 전환으로 페이드가 끊기면 현재 값에서 이어 가게 처리.
5. 합치기 여부는 matchMedia라 SSR은 false → 섹션 배너는 key를 바꿔 재마운트해야 initial=false가 먹는다.
7. 2026-12-17 두 바 모두 글래스(반투명 흰 면 + 주황 1.5px 테두리)로 바뀜. 함정: 크롬은 border-width를 기기 픽셀로 내림해서 스케일 보정값(1.5/sx)을 넣으면 1.5→1→0.5px로 계단식으로 얇아진다(측정) → 스케일되는 껍데기의 테두리는 8방향 inset box-shadow(오프셋은 내림 안 됨)를 축별 스케일로 나눠 그리고, 바깥 그림자도 같이 보정. 반투명끼리 교대는 면을 겹쳐 페이드하면 두 겹으로 진해지므로 면은 한 프레임에 즉시 교체, 내용만 크로스페이드(큰 바 내용은 래퍼 CSS 변수로 opacity 제어).
6. 측정 함정: 리로드하면 `scrollBehavior` 덮어쓴 게 풀려 scrollTo가 smooth로 중간에 멈춘다. 매번 다시 'auto'로 설정. 모바일은 390px iframe으로 측정.

관련: [[floating-bar-card-offset]], [[open-special-banner-intro]], [[pricing-discount-reveal]]
