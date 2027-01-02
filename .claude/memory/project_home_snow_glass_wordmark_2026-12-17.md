---
name: home-snow-glass-wordmark-2026-12-17
description: 홈(/) 겨울 연출 푸시(2026-12-17) — 눈 내림·쌓임(SnowEffect), 글래스+주황 테두리 하단 바, 마감 CTA의 거대 GOSPEL FIX 워드마크, 상담 카드 숨김 플래그, 남은 후속(시즌 토글·죽은 코드)
metadata:
  type: project
---

2026-12-17 홈(`/`)에 겨울 연출을 넣고 3커밋으로 푸시했다(8b56c30 눈, 5c32b23 글래스 바+상담 카드 숨김, 9685bb1 워드마크). `yarn build`·code-reviewer 조건부 APPROVED 후 커밋.

- **눈**: `components/marketing/SnowEffect.tsx`(canvas+rAF, `page.tsx`에서만 마운트). 쌓임 대상은 `data-snow-surface`(박스 윗면)와 `data-snow-glyphs`(글자 윤곽, 워드마크 전용)로 표시한다. CLAUDE.md의 "모션은 motion 라이브러리" 규칙의 예외(프레임별 물리 계산 때문)지만 규칙 문서에는 아직 예외로 적지 않았다.
- **글래스 바**: 하단 플로팅 바(`LayerFloatingCta`)와 고정 마감 바(`OpenSpecialBanner`)는 반투명 블러 + 주황(gf-orange) 테두리. 합쳐지는 연출 중 Chrome이 CSS border를 정수 픽셀로 반올림하는 문제 때문에 테두리를 inset shadow로 그리고 scale의 역수로 보정한다. 상수 `OPEN_SPECIAL_BORDER_WIDTH`와 섹션 바의 `border-[1.5px]` 리터럴은 같은 값이어야 한다.
- **워드마크**: 푸터가 아니라 `LayerClosingCta` 하단(처음엔 푸터에 넣었다가 사용자가 "주황색 배경 있는 곳"으로 옮김). `19vw`·`h-[10vw]`로 아래가 잘리고 모바일에도 보인다. Footer는 변경 없음.
- **우하단 챗봇 상담 카드(`QuoteFloatingButton`)**: 사용자 요청으로 숨김. `LayerFloatingCta.tsx`의 `SHOW_CONSULT_CARD = false`로만 막아 컴포넌트·`FLOATING_BAR_CARD_OFFSET`은 죽은 코드로 남았다. 진입 경로는 하단 바·마감 CTA의 챗봇으로 유지.

**Why:** 사용자가 레퍼런스 이미지(norybrand, DROP.STUDIOS, 글래스 토글)를 주며 시각 요소를 하나씩 요청했다. 위치 지시가 모호할 때("여기 위로") 사용자는 이미지 속 영역으로 가리킨다 — 추측하지 말고 한 번 물어 확정했다.

**How to apply / 미결:** (1) 시즌 효과인데 만료일·토글이 없다(크리스마스 후 제거 또는 날짜 게이팅 결정 필요), (2) 상담 카드를 다시 쓰지 않으면 `QuoteFloatingButton` 정리, (3) reduced-motion·바 겹침 시 글자 눈 컷아웃·실기기 FPS·Safari blur는 미검증, (4) 이 작업의 `.claude/agent-memory/` 변경 4건은 내부 메모라 승인 없이 커밋하지 않고 남겨뒀다.

**2026-12-21 후속 — 모바일 스크롤 시 눈 더미 어긋남(e1570c4 → 162004b):** 눈 더미는 `position: fixed` 캔버스에 따로 그린 그림이라, 모바일 터치 스크롤에서 컴포지터가 알약을 먼저 옮기고 캔버스는 메인 스레드에서 한두 프레임 늦는다. 1차로 스크롤 이벤트에서 위치를 재측정해 바로 그렸지만(e1570c4) 사용자가 실기기 스크린샷으로 어긋남이 남는 것을 다시 보여 줬다 — **JS로 위치를 맞추는 방식은 원리상 못 고친다.** 최종은 모바일(`mobile.matches`)에서만 스크롤 중 눈 더미를 즉시 숨기고(`capFade` 0) 140ms 멈추면 0.25초에 걸쳐 복귀(162004b). 쌓인 눈(bins)·눈송이 낙하는 유지, 데스크톱은 그대로.
- 기각한 대안: 눈 더미를 알약 DOM 안(자식 캔버스)으로 옮기기 — 알약이 `overflow-clip`+`backdrop-blur`(스택 컨텍스트)이고 플로팅 바 합치기 모션이 있어 잘림·모션이 깨질 위험이 커서 보류. 스크롤 중에도 보이면서 붙어 있게 하려면 이 구조 변경이 유일한 길이고, 사용자에게 제안만 해 뒀다(미결).
- 같은 날 히어로 손질: 롤링 단어 알약 `my-2`→`mb-2 mt-4`(4ceb724, 눈이 위 줄 글자에 닿지 않게), 설명 문단 `text-balance break-keep`(01c0994, 모바일 "드립니다." 고아 줄 방지). Safari 17.5 이전은 balance 미지원이라 실기기 확인 필요(미확인).

관련: [[project_layer_pricing_copy_floatbar_2026-12-15]], [[project_naver_searchadvisor_seo_fixes_2026-11-19]]
