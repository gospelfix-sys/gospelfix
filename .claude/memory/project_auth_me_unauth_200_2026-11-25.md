---
name: project-auth-me-unauth-200-2026-11-25
description: GET /api/auth/me가 비로그인·만료 토큰이면 401 대신 200 {user:null,profile:null}을 돌려주도록 바꾼 결정(2026-11-25, 미커밋) — 콘솔 401 제거 목적, 호출부 영향 확인 결과와 남은 확인 항목
metadata:
  type: project
---

`src/app/api/auth/me/route.ts`의 GET을 바꿨다. 토큰이 없거나 cms.api가 401을 주면 200과 `{ user: null, profile: null }`을 돌려주고, 그 외 4xx/5xx는 기존대로 상태 코드를 전달한다. PATCH·DELETE의 401은 그대로다.

**Why:** 비로그인 방문자가 어느 공개 페이지를 열어도 `AuthProvider`가 `/api/auth/me`를 부르고, 401이 브라우저 콘솔에 빨간 에러로 남았다(2026-11-25 `/reelsfactory`에서 발견, 개발 모드는 Strict Mode로 2건). 서버 쪽에서도 `getMe()`가 throw→`[getMe] 호출 실패` 로그를 남기고 있었다. 사용자가 "콘솔 401 정리해줘"로 직접 요청했다.

**How to apply:**
- 호출부는 모두 `user ?? null` / `me?.user ?? null`로 읽고 `res.status !== 200`을 로그아웃으로 처리하므로 안전하다고 확인했다. 새 호출부를 만들 때도 "비로그인 = 200 + user null"을 전제로 쓴다. `getMe()`는 이제 비로그인에도 null이 아니라 `{user:null,profile:null}`을 돌려줄 수 있어 `if (!me)`로 로그인 여부를 판단하면 안 된다(`me?.user`로 본다).
- axios 전역 401 인터셉터(→ `/login` 리다이렉트)는 이 엔드포인트와 무관해졌지만 다른 API용으로 그대로 둔다.
- **미커밋 상태(2026-11-25)**: 커밋 전 `code-reviewer` APPROVED가 필요하다. tsc·eslint·비로그인 curl·`/reelsfactory` 콘솔 확인만 했고 **로그인 상태 동작은 직접 테스트하지 못했다.**
- robots에서 `/api/auth/me` 예외를 넣었다 뺀 이력과 같은 엔드포인트다 → [[naver-searchadvisor-seo-fixes-2026-11-19]]. 이제 크롤러가 호출해도 4xx가 아니라 200을 받는다.
