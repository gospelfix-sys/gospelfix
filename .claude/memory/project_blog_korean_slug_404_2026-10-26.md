---
name: project-blog-korean-slug-404-2026-10-26
description: 비ASCII(한글) slug 상세 404 — params.slug 미디코딩+이중 인코딩이 원인. 2026-10-27 블로그+상품 상세 모두 수정·푸시 완료(bacecd3)
metadata:
  type: project
---

`/blog/claude-code로-gpt` 처럼 slug에 한글이 한 글자라도 있으면 상세 페이지가 404(`notFound()`)였다. **2026-10-27 블로그·상품 상세(모달 포함) 모두 수정·검증·푸시 완료 (커밋 bacecd3).**

경로: Next 14.2는 동적 라우트 `params.slug`를 디코딩하지 않음(`claude-code%EB%A1%9C-gpt` 그대로) → `page.tsx`가 `encodeURIComponent`(1차) → `/api/news/[slug]` handler가 1회 디코딩 → `cmsApiFetch`가 `encodeURIComponent`(2차) → cms.api가 1회 디코딩해 `%EB%A1%9C`가 글자 그대로 남은 문자열로 `slug` 컬럼을 `.eq()` 조회 → `.single()` null → 404.

수정: `lib/utils.ts`의 `decodeRouteParam()`으로 `params.slug`를 한 번 디코딩 (blog/detail의 page·@modal 4곳, generateMetadata 포함). handler·cms.api는 그대로 둔다.

**Why:** 목록은 slug 조회를 안 해서 정상이고 상세만 깨지므로 새 글만 안 열리는 것처럼 보인다. 상세는 스트리밍이라 `notFound()`여도 HTTP 200이라 상태 코드 모니터링으로 안 잡힌다.

**How to apply:** 새 동적 `[slug]` 페이지를 만들면 `params`를 `decodeRouteParam`으로 감싼다. Next 15+로 올려 params가 이미 디코딩돼 들어오면 이중 디코딩이 되므로 재확인. 리뷰어 Minor(미적용): slug가 `..`/`.`이면 axios가 URL을 정규화해 404 대신 에러 화면이 날 수 있음(실사용 영향 거의 없음).
