---
name: project-ai-search-pricing-items-2026-12-04
description: 가격표(pricingData.ts)에 "AI 검색"·"상세페이지" 항목을 넣은 범위 결정(2026-12-04)과 "노출 보장" 표현 금지 원칙, 챗봇 chatFlow.ts 동기화 미완료
metadata:
  type: project
---

2026-12-04 사용자가 "GPT 검색 노출" 서비스를 가격표에 반영하기로 했다(커밋 d42834a). 사용자가 고른 범위:
- **구축 Standard·Advanced**: "AI 검색" 항목 = "AI 검색이 읽기 좋은 구조화 데이터 기본 세팅"
- **구축 Advanced만**: "상세페이지" 항목 = "상품 상세페이지 제작" (Basic·Standard에는 없음)
- **유지보수 Care Plus만**: 추가 포함에 "AI 검색 언급 여부 월간 점검"
- 가격·수정 횟수·기간은 건드리지 않았다.

**Why:** ChatGPT·Gemini에는 고정 순위가 없고 답변이 매번 달라, "노출 보장"은 검증 불가능하고 표시광고법 리스크가 있다. 그래서 결과가 아니라 작업("세팅", "점검")을 약속하는 문구만 쓴다. "대표 질문 기준" 같은 괄호 설명은 고객에게 낯설다는 이유로 빼고 "언급 여부 월간 점검"으로 확정했다. [[feedback-honest-copywriting-no-exaggeration]]
**How to apply:** AI 검색 관련 문구를 더 쓸 때 "노출 보장·상위 노출·언급되도록 관리·개선" 표현을 쓰지 않는다(code-reviewer도 같은 기준으로 허용). Standard에 AI 검색을 넣었으니 구조화 데이터(JSON-LD)·llms.txt 등을 실제로 템플릿화해 제공할 수 있어야 한다 — 이 앱에는 `public/llms.txt`(마켓 소개용)가 이미 있지만 JSON-LD 구조화 데이터는 src에서 발견되지 않았다(2026-12-04 grep). 가스펄픽스 홈페이지에 JSON-LD·AI 크롤러 허용을 먼저 적용해 자체 사례로 쓰자는 제안은 사용자 답변 대기. 가격표 변경 시 `chatFlow.ts` 동기화 규정([[project-quote-chat-modal-feature]])에 따라 Care Plus 선택지 라벨("Care Plus (광고 통계 리포트·광고소재 제작)")에 AI 검색 점검을 반영하는 일은 2026-12-09에 완료됐다(플랜 구성·가격은 [[project-care-plan-overhaul-2026-12-09]] 기준으로 바뀜). 히어로 롤링 단어는 [[project-layer-hero-rolling-headline-2026-10-30]].
