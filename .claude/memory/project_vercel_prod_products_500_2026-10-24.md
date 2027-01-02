---
name: project-vercel-prod-products-500-2026-10-24
description: 2026-10-24 Vercel 프로덕션 홈이 Application error — /api/products가 cms.api 호출 실패(500), 미해결 상태와 확인 순서
metadata:
  type: project
---

2026-10-24 기준 프로덕션(`https://gospelfix-ashy.vercel.app`) 홈(`/`)이 "Application error: a server-side exception" 화면이다. 직접 `curl`로 확인한 결과 `/api/products`만 500(`상품 목록 조회에 실패했습니다.`), `/api/categories`는 200(실패를 삼키고 빈 값 반환), `/`는 HTTP 200이지만 본문에 에러 digest가 들어 있다(스트리밍).

**진행 경과:** 처음엔 `CMS_API_BASE_URL` 미설정 에러였고, 사용자가 환경변수를 넣고 재배포한 뒤 `CmsApiError: 요청 처리에 실패했습니다.`로 바뀌었다. 즉 환경변수는 읽히지만 cms.api 호출이 실패한다. 원인은 미확정이다. 후보: `CMS_API_BASE_URL` 값 오류(localhost, `/api/v1` 중복 포함), cms.api 미배포·접근 불가, `CMS_API_KEY` 불일치.

**Why:** `cmsApiFetch`(`src/lib/cmsApi/client.ts:71`)가 `error.response?.status ?? 500`이라 네트워크 오류와 cms.api의 500이 구분되지 않고, Vercel 로그 표는 메시지가 잘려 보여 원인을 못 읽었다. 로그 줄을 펼치거나 cms.api에 직접 `curl`해야 판별된다. 코드에 실패 상세(상태, 경로, 에러 코드) 로깅을 추가하는 보강안은 제안만 하고 아직 미착수.

**How to apply:** 이 증상이 다시 나오면 환경변수 재설정부터 되풀이하지 말고, 먼저 `curl https://gospelfix-ashy.vercel.app/api/products`와 cms.api 주소 직접 호출 결과로 후보를 좁힌다. 아직 남은 후속: Vercel 환경변수에서 불필요한 `SUPABASE_SERVICE_ROLE_KEY` 삭제(이 앱은 Supabase 미사용, 코드/문서의 언급은 제거 완료), `CMS_API_KEY`는 Sensitive로 저장 권장. 관련: [[project-vercel-image-optimization-402]]
