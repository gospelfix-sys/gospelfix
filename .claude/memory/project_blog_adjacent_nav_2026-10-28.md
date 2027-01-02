---
name: blog-adjacent-nav-2026-10-28
description: 블로그 상세 이전글/다음글 카드(AdjacentNewsNav)의 설계 제약과 미처리 후속 과제(cms.api 전용 엔드포인트 요청)
metadata:
  type: project
---

2026-10-28 블로그 상세(전체 페이지 + `@modal/(.)blog/[slug]`) 하단에 이전글/다음글 카드를 추가했다
(커밋 f1cd62c). `/api/news` 목록(최신순)에서 현재 slug의 앞뒤 항목을 찾는 방식이며, prev=더 최신, next=더 오래된 글이다.

**Why:** 이전/다음 글 전용 cms.api 엔드포인트가 없어 목록 전체를 받아 계산한다. 글이 늘면 매 상세 진입마다 전체 목록 조회가 부담이 된다(리뷰어 지적, 미처리).
모달 닫기 버튼은 `router.back()`에 의존하므로 카드 링크가 `push`면 히스토리가 쌓여 닫기가 목록이 아니라 직전 글로 돌아간다.

**How to apply:**
- 모달 안에서 글/상품을 서로 넘기는 링크를 새로 만들면 반드시 `replace`를 쓴다 (`RouteModal` 닫기 = `setOpen(false)` → `router.back()`, [[modal-loading-followups-2026-10-26]] 참고).
- 글이 수백 개로 늘거나 상세 TTFB가 느려지면 cms.api에 인접 글 엔드포인트를 요청해 `getAdjacentNews`(`lib/api/news.ts`)를 교체한다.
- `RouteModal` 닫기 버튼(X, 우측 상단 `right-8 top-4 48px`)은 모달을 쓰는 모든 화면 공용이며, `RouteModalLoading` 스켈레톤과 위치·크기를 항상 같이 바꾼다.
