---
name: google-oauth-client-setup-2026-10-29
description: 구글 로그인 OAuth 클라이언트 구성(사용자 앱=gospelfix, 관리자=gospelfix-cms-admin)과 앱·cms.api의 GOOGLE_CLIENT_ID 일치 원칙, 실서버 도메인, 증상별 원인 판별표
metadata:
  type: project
---

2026-10-29, 구글 로그인이 로컬·프로덕션 모두 정상 동작하는 것을 사용자가 확인했다. 코드 수정은 없었고
전부 환경변수·콘솔 설정 문제였다.

## 확정된 구성

| 구글 OAuth 클라이언트 | 용도 | 설정 위치 |
|---|---|---|
| `gospelfix` (ID가 `841392668169-13vo5…`로 시작) | **사용자 앱** 구글 로그인 | 앱 `GOOGLE_CLIENT_ID` + **cms.api `.env`의 `GOOGLE_CLIENT_ID`/`GOOGLE_CLIENT_SECRET`** |
| `gospelfix-cms-admin` (`…sjuahvtu…`) | **관리자** 로그인(`/sign/in`, `supabase.auth.signInWithOAuth`) | Supabase 대시보드 Google provider (`.env` 아님) |

- `gospelfix` 클라이언트의 승인된 리디렉션 URI: `http://localhost:3000/api/auth/google/callback`,
  `https://gospelfix-ashy.vercel.app/api/auth/google/callback`. JavaScript 원본은 비워 둔다(서버 리다이렉트 방식).
- 프로덕션(Vercel) 도메인은 `gospelfix-ashy.vercel.app`.

**Why:** 처음엔 cms.api `.env`에 관리자용 클라이언트가 들어 있어, 앱이 `gospelfix`로 받은 code를
`cms-admin`으로 교환하다 구글이 `unauthorized_client`(401)로 거절했다. cms.api에서 `GOOGLE_CLIENT_ID`/`SECRET`을
읽는 곳은 `/api/v1/auth/google` 하나뿐이다(앱 로그인 토큰 교환 전용).

**How to apply:** 구글 로그인 오류는 아래로 판별한다. 앱 `GOOGLE_CLIENT_ID`와 cms.api `GOOGLE_CLIENT_ID`는
항상 같은 값이어야 하고, 시크릿은 cms.api에만 둔다. 시크릿은 채팅에 붙이지 않는다. env 변경 후엔 양쪽 재시작/재배포.

| 증상 | 원인 |
|---|---|
| 모달 "구글 로그인에 실패했습니다"(`oauthError=failed`) | 인가는 통과, cms.api 토큰 교환 실패. cms.api 로그 `[auth/google] 구글 토큰 교환 실패`의 구글 `error` 확인 |
| 구글 화면 `redirect_uri_mismatch` | Vercel `GOOGLE_REDIRECT_URI`가 localhost이거나 콘솔 미등록 |
| `unauthorized_client` / `invalid_client` | 앱·cms.api 클라이언트 불일치 또는 시크릿 불일치 |

- 실서버가 구글/카카오로 보내는 값은 `curl -sD - "https://gospelfix-ashy.vercel.app/api/auth/google?next=%2F&view=login"`의
  `Location` 헤더로 확인할 수 있다(client_id, redirect_uri). 오류 화면 캡처보다 빠르다.
- 커스텀 도메인을 연결하면 그 도메인의 콜백 URI를 구글·카카오 콘솔에 추가하고 Vercel `GOOGLE_REDIRECT_URI`/`KAKAO_REDIRECT_URI`도 바꾼다.
  Preview 배포 주소는 등록 불가라 Preview에서는 소셜 로그인이 안 되는 것이 정상.
- cms.api 로그의 `getAuthApiConfigBySlug: PGRST116 (0 rows)`는 구글 로그인 실패와 무관했다(어떤 slug인지는 미확인).

관련: [[kakao-login-setup]]
