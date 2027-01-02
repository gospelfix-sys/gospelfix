---
name: layer-23studio-redesign-2026-12-06
description: /layer를 23studio.kr 구조로 개편(오픈 특가 베이직 10만/프로 20만, 선착순 현황 배너)한 결정 사항과, code-reviewer BLOCKED인 채 사용자 지시로 푸시한 미해결 항목 목록
metadata:
  type: project
---

2026-12-06, `/layer`(히어로·포트폴리오 제외)를 참고 사이트 23studio.kr 구조로 개편해 `main`에 푸시했다
(커밋 812b947, 5a9cb3b, 97205b9). 분석 문서는 `docs/23studio-reference.md`.

**사용자가 직접 정한 사업 조건 (코드에 반영됨):**
- 오픈 특가: 베이직 10만(정적) / 프로 20만(동적·DB), **2026-12-06 후속으로 선착순 10곳 중 8곳 남음**으로 변경
  (`layerContent.ts`의 `LAYER_OPEN_SPECIAL`, 수동 상수 — 접수 시 직접 갱신). 선착순 인원 문구는 `layerContent.ts`·
  `pricingData.ts`에 하드코딩이라 인원을 바꾸면 두 파일을 함께 고친다(`LayerClosingCta`만 상수 참조).
  기존 3곳 계약 중 예작음악 신문사는 계약 만료로 슬롯이 비어 7→8곳이 됐다.
  이후 12-07에 7곳, **2026-12-14에 6곳**(`remaining: 6`, 커밋 eaca69e)으로 갱신. 접수 때마다 이 값만 한 줄 고쳐 푸시한다.
  **2026-12-07 사용자 지시로 8곳 → 7곳 남음**으로 다시 갱신(f76883e). 같은 날 문구 강조 모션 2곳(약속 카드 "특가 조건 공개",
  가격표 구축 탭 caption의 "선착순 10곳 한정")을 `ui/HighlightMark.tsx`의 `HighlightedText`로 구현했으나 미커밋·리뷰 전이다
  (강조 구간은 `layerContent.ts`의 `highlight`, `pricingData.ts`의 `captionHighlight`가 문구 안에 그대로 있어야 한다).
- Care Basic 월 8만. Care Standard·Plus는 **프로 구축 고객 전용**. Care Plus "광고소재 제작"의 횟수는 정하지 않고
  "월 횟수는 상담 후 결정"으로 표기(2026-12-07, 54c9209; 챗봇 라벨은 "(월 횟수 상담)").
- 챗봇: 베이직 선택 시 프로 전용 선택지(문의 내역·결제 챗봇 응대, Care Standard·Plus)를 숨김
  (`chatFlow.ts`의 `PRO_ONLY_OPTION_LABELS`). 하단 고정 바 선택지 문구는 "카카오 채널 + 하단 고정 바".
- 비교표 "일반 제작업체" 내용·UI, "Included, free" 8종, FAQ "왜 10만 원인가요?" 문구는 참고 사이트와 동일하게.

**Why:** 사용자가 "참고 사이트와 동일하게"를 반복 요청했다. 상담 접수는 카카오톡이 아니라 견적 챗봇으로 받는다.

**How to apply:** 이 영역을 고칠 때 아래 미해결 항목을 먼저 확인한다. 가격표를 바꾸면
`pricingData.ts`와 `chatFlow.ts`·`layerContent.ts`를 함께 맞춘다.

**미해결 (리뷰어 BLOCKED 상태에서 사용자 지시 "일단 모두 커밋/푸쉬"로 푸시됨 — 규칙 예외):**
- ~~"이번 달 마감까지 N일" 배지~~ — 2026-12-06 후속에서 사용자 요청으로 삭제됨(해결).
- 무료 포함 8종·"광고 컨설팅 49만 원 상당"·퍼널/카피라이팅 기획 "포함"은 실제 제공 여부 미확인.
- "소유권·소스코드 전부 고객님 소유" 문구는 `license-counsel` 미검토.
- 경쟁사 비교 문구("수정할 때마다 10만 원은 기본")와 참고 사이트 문구 복제 부분 재작성 여부 미정.
- 기술 후속: `LayerFaq`의 raw `<button>`→`ui/` 프리미티브, 주황 알약 `ui/Badge` 추출, `layer/loading.tsx`
  스켈레톤 불일치, 챗봇 Care Standard 라벨·"동적 웹사이트·DB" 띄어쓰기를 가격표와 일치, `ReservationAiShowcase.tsx` 미사용,
  `docs/23studio-reference.md`의 경쟁사 `admin.html` 언급 삭제.
- 챗봇 `features`의 "관리자 화면"은 무료 포함 목록의 "관리자 페이지"와 충돌 여부, `branding`의 "정식 브랜딩 가이드"가
  베이직에 포함되는지 사용자 답변 대기.

관련: [[project_quote_chat_modal_feature]], [[project_ai_search_pricing_items_2026-12-04]]
